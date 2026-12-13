// Events: plan (needs, lineup), sign up, decide (confirm / bench / reject / place).
// Every permission check uses the pair (user, server of the event).

import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../db.js";
import { canAdmin, canOrganize, isMember, loadSession, roleFor, type AuthContext } from "../auth.js";
import { getPack } from "../packs/index.js";
import type { GamePack } from "../packs/types.js";
import { buildView, coverageByNeed, eventInclude, loadEvent, toLineup, totalCoverage, type FullEvent } from "../view.js";
import { fail, Id, parse, requireUser } from "../http.js";
import type { AuditDto, EffectiveRole, EventListItem, EventStatus, MemberOptionDto, SignupStatus, TemplateDto } from "../../shared/types.js";

const EVENT_STATUS = ["entwurf", "offen", "geschlossen", "laeuft", "beendet", "abgesagt"] as const;
const OPEN_FOR_SIGNUP: readonly string[] = ["offen", "laeuft"];

const NeedSchema = z.object({
  kind: Id,
  typeKey: Id.nullable().optional(),
  count: z.number().int().min(1).max(60),
  perNode: z.number().int().min(1).max(40).nullable().optional(),
});

const EventFields = {
  title: z.string().trim().min(1).max(120),
  description: z.string().max(8000),
  startsAt: z.string().datetime({ offset: true }),
  location: z.string().trim().max(200),
  visibility: z.enum(["server", "public"]),
};

type Ctx = { auth: AuthContext | null; ev: FullEvent; pack: GamePack; role: EffectiveRole };

/** Load the event and the caller's role for its server. Sends 404 itself. */
async function context(req: FastifyRequest, reply: FastifyReply): Promise<Ctx | null> {
  const p = parse(z.object({ id: Id }).passthrough(), req.params, reply);
  if (!p) return null;
  const ev = await loadEvent(p.id);
  const pack = ev ? getPack(ev.gameId) : undefined;
  if (!ev || !pack || !ev.guild.active) {
    fail(reply, 404, "not_found", "Event nicht gefunden.");
    return null;
  }
  const auth = await loadSession(req);
  const role = await roleFor(auth?.user ?? null, ev.guildId);
  // Drafts are for organizers. Server-internal events are for members.
  const hidden = (ev.status === "entwurf" && !canOrganize(role)) || (ev.visibility !== "public" && !isMember(role));
  if (hidden) {
    fail(reply, auth ? 404 : 401, auth ? "not_found" : "unauthorized", auth ? "Event nicht gefunden." : "Bitte zuerst anmelden.");
    return null;
  }
  return { auth, ev, pack, role };
}

async function organizer(req: FastifyRequest, reply: FastifyReply, adminOnly = false): Promise<(Ctx & { auth: AuthContext }) | null> {
  const c = await context(req, reply);
  if (!c) return null;
  if (!c.auth) {
    fail(reply, 401, "unauthorized", "Bitte zuerst anmelden.");
    return null;
  }
  if (adminOnly ? !canAdmin(c.role) : !canOrganize(c.role)) {
    fail(reply, 403, "forbidden", adminOnly ? "Das dürfen nur Eventadmins dieses Servers." : "Das dürfen nur Eventadmins und Eventhelferadmins dieses Servers.");
    return null;
  }
  return { ...c, auth: c.auth };
}

async function audit(c: { ev: FullEvent; auth: AuthContext; role: EffectiveRole }, action: string, detail = ""): Promise<void> {
  await prisma.auditLog.create({
    data: { eventId: c.ev.id, actorId: c.auth.user.id, actorName: c.auth.user.username, actorRole: c.role, action, detail: detail.slice(0, 500) },
  });
}

async function sendView(reply: FastifyReply, c: Ctx): Promise<FastifyReply> {
  const fresh = await loadEvent(c.ev.id);
  if (!fresh) return fail(reply, 404, "not_found", "Event nicht gefunden.");
  return reply.send(await buildView(fresh, c.pack, c.role, c.auth?.user.id ?? null));
}

function isUniqueViolation(e: unknown): boolean {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
}

/** Create a need and the empty nodes / slots it stands for. */
async function addNeed(eventId: string, pack: GamePack, input: z.infer<typeof NeedSchema>): Promise<string | null> {
  const def = pack.pub.needKinds.find((k) => k.key === input.kind);
  if (!def) return "Diese Art von Bedarf gibt es in diesem Spiel nicht.";
  const typeKey = def.typeOptions ? (input.typeKey ?? def.typeOptions[0]?.key ?? null) : null;
  if (def.typeOptions && !def.typeOptions.some((o) => o.key === typeKey)) return "Unbekannte Auswahl beim Bedarf.";
  let perNode: number | null = null;
  if (def.perNode) {
    perNode = input.perNode ?? def.perNode.default;
    if (perNode < def.perNode.min || perNode > def.perNode.max) return `${def.perNode.label}: erlaubt sind ${def.perNode.min} bis ${def.perNode.max}.`;
  }
  const shape = { kind: input.kind, typeKey, count: input.count, perNode };

  const ev = await loadEvent(eventId);
  if (!ev) return "Event nicht gefunden.";
  const lineup = toLineup(ev);
  const plan = pack.materialize(shape, lineup);

  await prisma.$transaction(async (tx) => {
    const need = await tx.need.create({
      data: { eventId, ...shape, label: pack.needLabel(shape), order: ev.needs.length },
    });
    const refs = new Map<string, string>();
    let nodeOrder = ev.nodes.length;
    let slotOrder = ev.slots.length;
    for (const n of plan.nodes) {
      const parentId = n.parent ? ("id" in n.parent ? n.parent.id : (refs.get(n.parent.ref) ?? null)) : null;
      const node = await tx.node.create({
        data: {
          eventId,
          parentId,
          needId: n.bindNeed ? need.id : null,
          type: n.type,
          name: n.name,
          capacity: n.capacity ?? null,
          status: "bestaetigt",
          order: nodeOrder++,
        },
      });
      refs.set(n.ref, node.id);
      for (const s of n.slots) {
        await tx.slot.create({
          data: { eventId, nodeId: node.id, needId: s.bindNeed ? need.id : null, kind: s.kind, label: s.label, required: s.required, order: slotOrder++ },
        });
      }
    }
    for (const s of plan.slots) {
      await tx.slot.create({
        data: { eventId, nodeId: s.nodeId, needId: s.bindNeed ? need.id : null, kind: s.spec.kind, label: s.spec.label, required: s.spec.required, order: slotOrder++ },
      });
    }
  });
  return null;
}

/** Confirm a signup: its requests become firm, its offered nodes get placed. */
async function confirmSignup(ev: FullEvent, pack: GamePack, signupId: string, deciderId: string): Promise<void> {
  await prisma.signup.update({
    where: { id: signupId },
    data: { status: "bestaetigt", reason: null, decidedById: deciderId, decidedAt: new Date() },
  });
  await prisma.assignment.updateMany({ where: { signupId }, data: { confirmed: true } });
  const offered = await prisma.node.findMany({ where: { offeredBySignupId: signupId, status: "angeboten" } });
  for (const node of offered) {
    await prisma.node.update({ where: { id: node.id }, data: { status: "bestaetigt" } });
    // Recompute against the current lineup so two fighters do not land in the same free place.
    const fresh = await loadEvent(ev.id);
    if (!fresh) continue;
    const where = suggestFor(pack, fresh, node.id);
    if (where && (where.parentId || where.needId)) {
      await prisma.node.update({ where: { id: node.id }, data: { parentId: where.parentId ?? null, needId: where.needId ?? null } });
    }
  }
}

/**
 * Where an offered node should go. The node's own tentative need binding is
 * ignored while counting, otherwise it would block the very place it holds.
 * null = the organizer already placed it by hand.
 */
function suggestFor(pack: GamePack, ev: FullEvent, nodeId: string): { parentId?: string; needId?: string } | null {
  const lineup = toLineup(ev);
  const self = lineup.nodes.find((n) => n.id === nodeId);
  if (!self || self.parentId) return null;
  self.needId = null;
  const open: Record<string, number> = {};
  for (const [needId, c] of coverageByNeed(pack, lineup)) open[needId] = c.offen + c.unvollstaendig;
  return pack.suggestPlacement(self, { nodes: lineup.nodes, needs: lineup.needs, openByNeed: open });
}

/** Drop everything a signup holds that is not confirmed yet. */
async function clearRequests(signupId: string): Promise<void> {
  await prisma.assignment.deleteMany({ where: { signupId, confirmed: false } });
  await prisma.node.deleteMany({ where: { offeredBySignupId: signupId, status: "angeboten" } });
}

/** Withdraw or reject: the person leaves every place and takes their offered nodes along. */
async function releaseAll(signupId: string): Promise<void> {
  await prisma.assignment.deleteMany({ where: { signupId } });
  await prisma.node.deleteMany({ where: { offeredBySignupId: signupId } });
}

export function registerEventRoutes(app: FastifyInstance): void {
  // ── list ─────────────────────────────────────────────────────────
  app.get("/api/events", async (req, reply) => {
    const auth = await loadSession(req);
    const memberships = auth ? await prisma.membership.findMany({ where: { userId: auth.user.id } }) : [];
    const roleByGuild = new Map(memberships.map((m) => [m.guildId, m.role]));
    const admin = auth?.user.platformAdmin === true;
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const events = await prisma.event.findMany({
      where: {
        guild: { active: true },
        startsAt: { gte: since },
        ...(admin ? {} : { OR: [{ visibility: "public" }, { guildId: { in: [...roleByGuild.keys()] } }] }),
      },
      include: eventInclude,
      orderBy: { startsAt: "asc" },
      take: 200,
    });
    const out: EventListItem[] = [];
    for (const ev of events) {
      const pack = getPack(ev.gameId);
      if (!pack) continue;
      const serverRole = roleByGuild.get(ev.guildId);
      const organizes = admin || serverRole === "eventadmin" || serverRole === "eventhelper";
      if (ev.status === "entwurf" && !organizes) continue;
      out.push({
        id: ev.id,
        guildId: ev.guildId,
        guildName: ev.guild.name,
        gameId: ev.gameId,
        title: ev.title,
        startsAt: ev.startsAt.toISOString(),
        location: ev.location,
        status: ev.status as EventStatus,
        visibility: ev.visibility === "public" ? "public" : "server",
        total: totalCoverage(pack, toLineup(ev)),
        myStatus: auth ? ((ev.signups.find((s) => s.userId === auth.user.id)?.status as SignupStatus | undefined) ?? null) : null,
      });
    }
    return reply.send(out);
  });

  // ── create / read / edit / delete ────────────────────────────────
  app.post("/api/events", async (req, reply) => {
    const auth = await requireUser(req, reply);
    if (!auth) return reply;
    const body = parse(z.object({ guildId: Id, gameId: Id, ...EventFields, needs: z.array(NeedSchema).max(30), open: z.boolean().default(false) }), req.body, reply);
    if (!body) return reply;
    const role = await roleFor(auth.user, body.guildId);
    if (!canAdmin(role)) return fail(reply, 403, "forbidden", "Events legen nur Eventadmins dieses Servers an.");
    const guild = await prisma.guild.findUnique({ where: { id: body.guildId } });
    const pack = getPack(body.gameId);
    if (!guild || !guild.active) return fail(reply, 404, "not_found", "Server nicht gefunden.");
    if (!pack || !guild.games.split(",").includes(body.gameId)) return fail(reply, 400, "bad_request", "Dieses Spiel ist für den Server nicht freigeschaltet.");
    const ev = await prisma.event.create({
      data: {
        guildId: guild.id,
        gameId: pack.pub.id,
        packVersion: pack.pub.version,
        title: body.title,
        description: body.description,
        startsAt: new Date(body.startsAt),
        location: body.location,
        visibility: body.visibility,
        // "Create and open" in one step; a draft stays the second way.
        status: body.open ? "offen" : "entwurf",
        createdById: auth.user.id,
      },
    });
    for (const need of body.needs) {
      const problem = await addNeed(ev.id, pack, need);
      if (problem) {
        await prisma.event.delete({ where: { id: ev.id } });
        return fail(reply, 400, "bad_request", problem);
      }
    }
    await prisma.auditLog.create({
      data: { eventId: ev.id, actorId: auth.user.id, actorName: auth.user.username, actorRole: role, action: "Event angelegt", detail: body.title },
    });
    return reply.send({ id: ev.id });
  });

  app.get("/api/events/:id", async (req, reply) => {
    const c = await context(req, reply);
    if (!c) return reply;
    return reply.send(await buildView(c.ev, c.pack, c.role, c.auth?.user.id ?? null));
  });

  app.patch("/api/events/:id", async (req, reply) => {
    const c = await organizer(req, reply, true);
    if (!c) return reply;
    const body = parse(z.object({ ...EventFields, status: z.enum(EVENT_STATUS) }).partial(), req.body, reply);
    if (!body) return reply;
    await prisma.event.update({
      where: { id: c.ev.id },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.startsAt !== undefined ? { startsAt: new Date(body.startsAt) } : {}),
        ...(body.location !== undefined ? { location: body.location } : {}),
        ...(body.visibility !== undefined ? { visibility: body.visibility } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
      },
    });
    await audit(c, body.status && body.status !== c.ev.status ? `Status: ${body.status}` : "Eckdaten geändert");
    return sendView(reply, c);
  });

  app.delete("/api/events/:id", async (req, reply) => {
    const c = await organizer(req, reply, true);
    if (!c) return reply;
    await prisma.event.delete({ where: { id: c.ev.id } });
    return reply.send({ ok: true });
  });

  app.get("/api/events/:id/audit", async (req, reply) => {
    const c = await organizer(req, reply);
    if (!c) return reply;
    const rows = await prisma.auditLog.findMany({ where: { eventId: c.ev.id }, orderBy: { createdAt: "desc" }, take: 200 });
    const dto: AuditDto[] = rows.map((r) => ({ actorName: r.actorName, actorRole: r.actorRole, action: r.action, detail: r.detail, createdAt: r.createdAt.toISOString() }));
    return reply.send(dto);
  });

  // ── needs ────────────────────────────────────────────────────────
  app.post("/api/events/:id/needs", async (req, reply) => {
    const c = await organizer(req, reply, true);
    if (!c) return reply;
    const body = parse(NeedSchema, req.body, reply);
    if (!body) return reply;
    if (c.ev.needs.length >= 30) return fail(reply, 400, "limit", "Mehr als 30 Bedarfszeilen sind nicht möglich.");
    const problem = await addNeed(c.ev.id, c.pack, body);
    if (problem) return fail(reply, 400, "bad_request", problem);
    await audit(c, "Bedarf hinzugefügt", c.pack.needLabel({ kind: body.kind, typeKey: body.typeKey ?? null, count: body.count, perNode: body.perNode ?? null }));
    return sendView(reply, c);
  });

  // Removing a need removes the EMPTY places it created. Occupied slots and
  // nodes that hold something stay on the lineup, just no longer counted.
  app.delete("/api/events/:id/needs/:needId", async (req, reply) => {
    const c = await organizer(req, reply, true);
    if (!c) return reply;
    const p = parse(z.object({ needId: Id }).passthrough(), req.params, reply);
    if (!p) return reply;
    const need = c.ev.needs.find((n) => n.id === p.needId);
    if (!need) return fail(reply, 404, "not_found", "Bedarf nicht gefunden.");
    await prisma.slot.deleteMany({ where: { needId: need.id, assignment: null } });
    const boundNodes = c.ev.nodes.filter((n) => n.needId === need.id && !n.offeredBySignupId);
    for (const n of boundNodes) {
      const holds = (await prisma.node.count({ where: { parentId: n.id } })) + (await prisma.slot.count({ where: { nodeId: n.id } }));
      if (holds === 0) await prisma.node.delete({ where: { id: n.id } });
    }
    await prisma.need.delete({ where: { id: need.id } });
    // Groups left without any slot are noise.
    const empties = await prisma.node.findMany({ where: { eventId: c.ev.id, capacity: { not: null }, slots: { none: {} }, children: { none: {} }, needId: null, offeredBySignupId: null } });
    if (empties.length) await prisma.node.deleteMany({ where: { id: { in: empties.map((n) => n.id) } } });
    await audit(c, "Bedarf entfernt", need.label);
    return sendView(reply, c);
  });

  // ── lineup: nodes ────────────────────────────────────────────────
  app.post("/api/events/:id/nodes", async (req, reply) => {
    const c = await organizer(req, reply);
    if (!c) return reply;
    const body = parse(
      z.object({
        type: Id,
        name: z.string().trim().min(1).max(80),
        parentId: Id.nullable().optional(),
        catalogKey: Id.nullable().optional(),
        capacity: z.number().int().min(1).max(60).nullable().optional(),
      }),
      req.body,
      reply,
    );
    if (!body) return reply;
    if (!c.pack.pub.manualNodeTypes.includes(body.type)) return fail(reply, 400, "bad_request", "Diese Art von Element lässt sich hier nicht anlegen.");
    if (c.ev.nodes.length >= 400) return fail(reply, 400, "limit", "Die Aufstellung ist zu groß.");
    const parent = body.parentId ? c.ev.nodes.find((n) => n.id === body.parentId) : undefined;
    if (body.parentId && !parent) return fail(reply, 404, "not_found", "Übergeordnetes Element nicht gefunden.");
    if (parent && !c.pack.pub.nodeTypes[parent.type]?.contains.includes(body.type)) {
      return fail(reply, 400, "bad_request", `${c.pack.pub.nodeTypes[parent.type]?.label ?? "Dieses Element"} kann das nicht aufnehmen.`);
    }
    const catalog = body.catalogKey ? c.pack.pub.catalog.find((e) => e.key === body.catalogKey) : undefined;
    const specs = c.pack.manualNode(body.type, body.catalogKey ?? null);
    const node = await prisma.node.create({
      data: {
        eventId: c.ev.id,
        parentId: parent?.id ?? null,
        // A ship placed into a Staffel counts for that Staffel's need.
        needId: parent && parent.capacity != null && parent.needId ? parent.needId : null,
        type: body.type,
        name: body.name,
        catalogKey: catalog?.key ?? null,
        klass: catalog?.klass ?? null,
        capacity: body.capacity ?? null,
        status: "bestaetigt",
        order: c.ev.nodes.length,
      },
    });
    let order = c.ev.slots.length;
    for (const s of specs) {
      await prisma.slot.create({ data: { eventId: c.ev.id, nodeId: node.id, kind: s.kind, label: s.label, required: s.required, order: order++ } });
    }
    await audit(c, "Element angelegt", body.name);
    return sendView(reply, c);
  });

  app.patch("/api/events/:id/nodes/:nodeId", async (req, reply) => {
    const c = await organizer(req, reply);
    if (!c) return reply;
    const p = parse(z.object({ nodeId: Id }).passthrough(), req.params, reply);
    if (!p) return reply;
    const body = parse(
      z.object({
        name: z.string().trim().min(1).max(80).optional(),
        parentId: Id.nullable().optional(),
        needId: Id.nullable().optional(),
        capacity: z.number().int().min(1).max(60).nullable().optional(),
      }),
      req.body,
      reply,
    );
    if (!body) return reply;
    const node = c.ev.nodes.find((n) => n.id === p.nodeId);
    if (!node) return fail(reply, 404, "not_found", "Element nicht gefunden.");

    const data: Prisma.NodeUncheckedUpdateInput = {};
    if (body.name !== undefined) data.name = body.name;
    if (body.capacity !== undefined) data.capacity = body.capacity;
    if (body.needId !== undefined) {
      if (body.needId && !c.ev.needs.some((n) => n.id === body.needId)) return fail(reply, 404, "not_found", "Bedarf nicht gefunden.");
      data.needId = body.needId;
    }
    if (body.parentId !== undefined) {
      const parent = body.parentId ? c.ev.nodes.find((n) => n.id === body.parentId) : undefined;
      if (body.parentId && !parent) return fail(reply, 404, "not_found", "Übergeordnetes Element nicht gefunden.");
      if (parent) {
        if (!c.pack.pub.nodeTypes[parent.type]?.contains.includes(node.type)) {
          return fail(reply, 400, "bad_request", `${c.pack.pub.nodeTypes[parent.type]?.label ?? "Dieses Element"} kann das nicht aufnehmen.`);
        }
        // No loops: the new parent must not sit below the node itself.
        for (let cur: typeof parent | undefined = parent; cur; cur = cur.parentId ? c.ev.nodes.find((n) => n.id === cur!.parentId) : undefined) {
          if (cur.id === node.id) return fail(reply, 400, "bad_request", "Ein Element kann nicht in sich selbst liegen.");
        }
      }
      data.parentId = parent?.id ?? null;
      // Entering a Staffel means counting for its need; leaving it ends that.
      const oldParent = node.parentId ? c.ev.nodes.find((n) => n.id === node.parentId) : undefined;
      if (body.needId === undefined) {
        if (parent && parent.capacity != null && parent.needId) data.needId = parent.needId;
        else if (oldParent && oldParent.capacity != null && oldParent.needId && node.needId === oldParent.needId) data.needId = null;
      }
    }
    await prisma.node.update({ where: { id: node.id }, data });
    await audit(c, "Element geändert", body.name ?? node.name);
    return sendView(reply, c);
  });

  app.delete("/api/events/:id/nodes/:nodeId", async (req, reply) => {
    const c = await organizer(req, reply);
    if (!c) return reply;
    const p = parse(z.object({ nodeId: Id }).passthrough(), req.params, reply);
    if (!p) return reply;
    const node = c.ev.nodes.find((n) => n.id === p.nodeId);
    if (!node) return fail(reply, 404, "not_found", "Element nicht gefunden.");
    await prisma.node.delete({ where: { id: node.id } });
    await audit(c, "Element entfernt", node.name);
    return sendView(reply, c);
  });

  // ── lineup: slots ────────────────────────────────────────────────
  app.post("/api/events/:id/slots", async (req, reply) => {
    const c = await organizer(req, reply);
    if (!c) return reply;
    const body = parse(z.object({ nodeId: Id, kind: Id, label: z.string().trim().max(60).optional() }), req.body, reply);
    if (!body) return reply;
    const node = c.ev.nodes.find((n) => n.id === body.nodeId);
    const kind = c.pack.pub.slotKinds[body.kind];
    if (!node || !kind) return fail(reply, 404, "not_found", "Element oder Platzart nicht gefunden.");
    if (c.ev.slots.length >= 1500) return fail(reply, 400, "limit", "Die Aufstellung ist zu groß.");
    await prisma.slot.create({
      data: { eventId: c.ev.id, nodeId: node.id, kind: body.kind, label: body.label || kind.label, order: c.ev.slots.length },
    });
    await audit(c, "Platz hinzugefügt", `${node.name}: ${body.label || kind.label}`);
    return sendView(reply, c);
  });

  app.patch("/api/events/:id/slots/:slotId", async (req, reply) => {
    const c = await organizer(req, reply);
    if (!c) return reply;
    const p = parse(z.object({ slotId: Id }).passthrough(), req.params, reply);
    if (!p) return reply;
    const body = parse(z.object({ label: z.string().trim().min(1).max(60).optional(), active: z.boolean().optional() }), req.body, reply);
    if (!body) return reply;
    const slot = c.ev.slots.find((s) => s.id === p.slotId);
    if (!slot) return fail(reply, 404, "not_found", "Platz nicht gefunden.");
    if (body.active === false) await prisma.assignment.deleteMany({ where: { slotId: slot.id } });
    await prisma.slot.update({
      where: { id: slot.id },
      data: { ...(body.label !== undefined ? { label: body.label } : {}), ...(body.active !== undefined ? { active: body.active } : {}) },
    });
    return sendView(reply, c);
  });

  app.delete("/api/events/:id/slots/:slotId", async (req, reply) => {
    const c = await organizer(req, reply);
    if (!c) return reply;
    const p = parse(z.object({ slotId: Id }).passthrough(), req.params, reply);
    if (!p) return reply;
    const slot = c.ev.slots.find((s) => s.id === p.slotId);
    if (!slot) return fail(reply, 404, "not_found", "Platz nicht gefunden.");
    await prisma.slot.delete({ where: { id: slot.id } });
    await audit(c, "Platz entfernt", slot.label);
    return sendView(reply, c);
  });

  // ── placing people ───────────────────────────────────────────────
  app.put("/api/events/:id/slots/:slotId/assignment", async (req, reply) => {
    const c = await organizer(req, reply);
    if (!c) return reply;
    const p = parse(z.object({ slotId: Id }).passthrough(), req.params, reply);
    if (!p) return reply;
    const body = parse(z.object({ signupId: Id }), req.body, reply);
    if (!body) return reply;
    const slot = c.ev.slots.find((s) => s.id === p.slotId);
    const signup = c.ev.signups.find((s) => s.id === body.signupId);
    if (!slot || !signup) return fail(reply, 404, "not_found", "Platz oder Anmeldung nicht gefunden.");
    if (!slot.active) return fail(reply, 409, "inactive", "Dieser Platz ist abgeschaltet.");
    if (signup.status === "abgelehnt" || signup.status === "abgemeldet") {
      return fail(reply, 409, "not_available", "Diese Person ist abgelehnt oder hat sich abgemeldet.");
    }
    if (slot.assignment) {
      if (slot.assignment.signupId !== signup.id) return fail(reply, 409, "taken", "Dieser Platz ist schon vergeben.");
      await prisma.assignment.update({ where: { id: slot.assignment.id }, data: { confirmed: true } });
    } else {
      try {
        await prisma.assignment.create({ data: { eventId: c.ev.id, slotId: slot.id, signupId: signup.id, confirmed: true } });
      } catch (e) {
        if (isUniqueViolation(e)) return fail(reply, 409, "taken", "Dieser Platz wurde gerade vergeben.");
        throw e;
      }
    }
    if (signup.status !== "bestaetigt") await confirmSignup(c.ev, c.pack, signup.id, c.auth.user.id);
    await audit(c, "Zugeteilt", `${signup.user.username} → ${slot.label}`);
    return sendView(reply, c);
  });

  app.delete("/api/events/:id/slots/:slotId/assignment", async (req, reply) => {
    const c = await organizer(req, reply);
    if (!c) return reply;
    const p = parse(z.object({ slotId: Id }).passthrough(), req.params, reply);
    if (!p) return reply;
    const slot = c.ev.slots.find((s) => s.id === p.slotId);
    if (!slot) return fail(reply, 404, "not_found", "Platz nicht gefunden.");
    if (slot.assignment) {
      await prisma.assignment.delete({ where: { id: slot.assignment.id } });
      await audit(c, "Vom Platz genommen", `${slot.assignment.signup.user.username} ← ${slot.label}`);
    }
    return sendView(reply, c);
  });

  // Proposal first, apply second: the organizer sees the result before it is saved.
  app.post("/api/events/:id/autofill", async (req, reply) => {
    const c = await organizer(req, reply);
    if (!c) return reply;
    const body = parse(z.object({ apply: z.boolean() }), req.body, reply);
    if (!body) return reply;
    const nodeById = new Map(c.ev.nodes.map((n) => [n.id, n]));
    const free = c.ev.slots.filter((s) => s.active && !s.assignment && nodeById.get(s.nodeId)?.status !== "angeboten");
    const waiting = c.ev.signups.filter((s) => s.status === "bestaetigt" && s.assignments.length === 0);
    const proposals: Array<{ signupId: string; username: string; slotId: string; slotLabel: string; nodeName: string }> = [];
    for (const signup of waiting) {
      // Someone who brings a ship and named no role did not ask to be seated elsewhere.
      if (signup.offeredNodes.length > 0 && !signup.wishRole) continue;
      const roles = signup.profileEntry ? c.pack.profileRoles(signup.profileEntry.data) : null;
      const usable = free.filter((s) => (roles ? roles.includes(s.kind) : true));
      // The wished role first. Without a wish, never a required seat (someone else's pilot seat).
      const pick = usable.find((s) => signup.wishRole && s.kind === signup.wishRole) ?? (signup.wishRole ? undefined : usable.find((s) => !s.required));
      if (!pick) continue;
      free.splice(free.indexOf(pick), 1);
      proposals.push({ signupId: signup.id, username: signup.user.username, slotId: pick.id, slotLabel: pick.label, nodeName: nodeById.get(pick.nodeId)?.name ?? "" });
    }
    if (!body.apply) return reply.send({ proposals });
    let placed = 0;
    for (const pr of proposals) {
      try {
        await prisma.assignment.create({ data: { eventId: c.ev.id, slotId: pr.slotId, signupId: pr.signupId, confirmed: true } });
        placed++;
      } catch (e) {
        if (!isUniqueViolation(e)) throw e;
      }
    }
    await audit(c, "Freie Plätze verteilt", `${placed} Personen`);
    return sendView(reply, c);
  });

  // ── signing up ───────────────────────────────────────────────────
  app.put("/api/events/:id/signup", async (req, reply) => {
    const c = await context(req, reply);
    if (!c) return reply;
    if (!c.auth) return fail(reply, 401, "unauthorized", "Bitte zuerst anmelden.");
    if (!isMember(c.role)) return fail(reply, 403, "forbidden", "Anmelden können sich nur Mitglieder dieses Discord-Servers.");
    const body = parse(
      z.object({
        status: z.enum(["angemeldet", "vorlaeufig"]),
        note: z.string().max(500).default(""),
        lateMinutes: z.number().int().min(0).max(600).nullable().default(null),
        profileEntryId: Id.nullable().default(null),
        wishRole: Id.nullable().default(null),
        wishSlotId: Id.nullable().default(null),
        offer: z
          .object({ catalogKey: Id.optional(), customName: z.string().trim().max(60).optional(), customKlass: Id.optional(), selfPilot: z.boolean() })
          .nullable()
          .default(null),
      }),
      req.body,
      reply,
    );
    if (!body) return reply;
    const userId = c.auth.user.id;
    const existing = c.ev.signups.find((s) => s.userId === userId);

    // Once decided, only the note and the delay can change. Everything else goes through the organizers.
    if (existing && (existing.status === "bestaetigt" || existing.status === "ersatz")) {
      await prisma.signup.update({ where: { id: existing.id }, data: { note: body.note, lateMinutes: body.lateMinutes } });
      return sendView(reply, c);
    }
    if (!OPEN_FOR_SIGNUP.includes(c.ev.status)) return fail(reply, 409, "closed", "Für dieses Event ist die Anmeldung nicht offen.");

    const rules = c.pack.pub.signup;
    let profileEntryId: string | null = null;
    if (body.profileEntryId) {
      const entry = await prisma.profileEntry.findFirst({ where: { id: body.profileEntryId, userId, gameId: c.ev.gameId } });
      if (!entry) return fail(reply, 400, "bad_request", `${c.pack.pub.profile.label} nicht gefunden.`);
      profileEntryId = entry.id;
    }
    if (rules.profileRequired && !profileEntryId) return fail(reply, 400, "bad_request", `Bitte einen ${c.pack.pub.profile.label} wählen.`);
    if (body.wishRole && !rules.roleChoice.includes(body.wishRole)) return fail(reply, 400, "bad_request", "Diese Rolle gibt es hier nicht.");

    const offered = body.offer && rules.offerNode ? c.pack.offerNode(body.offer) : null;
    if (body.offer && rules.offerNode && !offered) return fail(reply, 400, "bad_request", "Bitte ein Schiff aus der Liste wählen oder Name und Klasse angeben.");

    const signup = await prisma.signup.upsert({
      where: { eventId_userId: { eventId: c.ev.id, userId } },
      create: { eventId: c.ev.id, userId, status: body.status, note: body.note, lateMinutes: body.lateMinutes, profileEntryId, wishRole: body.wishRole, wishSlotId: null },
      update: { status: body.status, note: body.note, lateMinutes: body.lateMinutes, profileEntryId, wishRole: body.wishRole, wishSlotId: null, reason: null, decidedById: null, decidedAt: null, addedByName: null },
    });
    await clearRequests(signup.id);

    if (offered) {
      const node = await prisma.node.create({
        data: {
          eventId: c.ev.id,
          type: offered.type,
          name: offered.name,
          catalogKey: offered.catalogKey,
          klass: offered.klass,
          status: "angeboten",
          offeredBySignupId: signup.id,
          order: c.ev.nodes.length,
        },
      });
      let order = c.ev.slots.length;
      for (const s of offered.slots) {
        const slot = await prisma.slot.create({ data: { eventId: c.ev.id, nodeId: node.id, kind: s.kind, label: s.label, required: s.required, order: order++ } });
        if (s.required && body.offer?.selfPilot) {
          await prisma.assignment.create({ data: { eventId: c.ev.id, slotId: slot.id, signupId: signup.id, confirmed: false } });
        }
      }
      // Bind the offer to the need it would serve, so it shows up there as
      // "waiting" before anyone decided. Its place in the tree is set on confirm.
      const fresh = await loadEvent(c.ev.id);
      const where = fresh ? suggestFor(c.pack, fresh, node.id) : null;
      if (where?.needId) await prisma.node.update({ where: { id: node.id }, data: { needId: where.needId } });
    } else if (body.wishSlotId && rules.wishSlot) {
      const slot = await prisma.slot.findFirst({ where: { id: body.wishSlotId, eventId: c.ev.id, active: true }, include: { assignment: true } });
      if (!slot || slot.assignment) return fail(reply, 409, "taken", "Dieser Platz ist nicht mehr frei. Deine Anmeldung ist gespeichert, bitte wähle einen anderen Platz.");
      try {
        await prisma.assignment.create({ data: { eventId: c.ev.id, slotId: slot.id, signupId: signup.id, confirmed: false } });
        await prisma.signup.update({ where: { id: signup.id }, data: { wishSlotId: slot.id } });
      } catch (e) {
        if (isUniqueViolation(e)) return fail(reply, 409, "taken", "Dieser Platz wurde gerade vergeben. Deine Anmeldung ist gespeichert, bitte wähle einen anderen Platz.");
        throw e;
      }
    }
    return sendView(reply, c);
  });

  app.delete("/api/events/:id/signup", async (req, reply) => {
    const c = await context(req, reply);
    if (!c) return reply;
    if (!c.auth) return fail(reply, 401, "unauthorized", "Bitte zuerst anmelden.");
    const mine = c.ev.signups.find((s) => s.userId === c.auth!.user.id);
    if (!mine) return sendView(reply, c);
    await releaseAll(mine.id);
    await prisma.signup.update({ where: { id: mine.id }, data: { status: "abgemeldet", wishSlotId: null } });
    await prisma.auditLog.create({
      data: { eventId: c.ev.id, actorId: c.auth.user.id, actorName: c.auth.user.username, actorRole: c.role, action: "Abgemeldet" },
    });
    return sendView(reply, c);
  });

  // ── deciding ─────────────────────────────────────────────────────
  // One step for the common case: everyone who waits is in.
  app.post("/api/events/:id/signups/confirm-all", async (req, reply) => {
    const c = await organizer(req, reply);
    if (!c) return reply;
    const waiting = c.ev.signups.filter((s) => s.status === "angemeldet" || s.status === "vorlaeufig");
    for (const signup of waiting) {
      // Reload per person: confirming places offered ships, which changes what is free.
      const fresh = await loadEvent(c.ev.id);
      if (fresh) await confirmSignup(fresh, c.pack, signup.id, c.auth.user.id);
    }
    await audit(c, "Alle bestätigt", `${waiting.length} Personen`);
    return sendView(reply, c);
  });

  app.post("/api/events/:id/signups/:signupId/decision", async (req, reply) => {
    const c = await organizer(req, reply);
    if (!c) return reply;
    const p = parse(z.object({ signupId: Id }).passthrough(), req.params, reply);
    if (!p) return reply;
    const body = parse(z.object({ decision: z.enum(["bestaetigt", "ersatz", "abgelehnt"]), reason: z.string().trim().max(300).optional() }), req.body, reply);
    if (!body) return reply;
    const signup = c.ev.signups.find((s) => s.id === p.signupId);
    if (!signup) return fail(reply, 404, "not_found", "Anmeldung nicht gefunden.");
    if (signup.status === "abgemeldet") return fail(reply, 409, "withdrawn", "Diese Person hat sich abgemeldet.");

    if (body.decision === "bestaetigt") {
      await confirmSignup(c.ev, c.pack, signup.id, c.auth.user.id);
    } else {
      if (body.decision === "ersatz") await prisma.assignment.deleteMany({ where: { signupId: signup.id } });
      else await releaseAll(signup.id);
      await prisma.signup.update({
        where: { id: signup.id },
        data: { status: body.decision, reason: body.reason || null, decidedById: c.auth.user.id, decidedAt: new Date() },
      });
    }
    const word = body.decision === "bestaetigt" ? "Bestätigt" : body.decision === "ersatz" ? "Auf die Ersatzbank" : "Abgelehnt";
    await audit(c, word, signup.user.username + (body.reason ? `: ${body.reason}` : ""));
    return sendView(reply, c);
  });

  // ── organizer enters a member ────────────────────────────────────
  // Members who can still be entered: no signup yet, or withdrawn.
  app.get("/api/events/:id/members", async (req, reply) => {
    const c = await organizer(req, reply);
    if (!c) return reply;
    const taken = new Set(c.ev.signups.filter((s) => s.status !== "abgemeldet").map((s) => s.userId));
    const members = await prisma.membership.findMany({ where: { guildId: c.ev.guildId }, include: { user: true }, take: 2000 });
    const open = members.filter((m) => !taken.has(m.userId));
    const entries = await prisma.profileEntry.findMany({ where: { gameId: c.ev.gameId, userId: { in: open.map((m) => m.userId) } }, orderBy: { createdAt: "asc" } });
    const dto: MemberOptionDto[] = open
      .map((m) => ({
        userId: m.userId,
        username: m.user.username,
        entries: entries.filter((e) => e.userId === m.userId).map((e) => ({ id: e.id, name: e.name, detail: c.pack.profileDetail(e.data) })),
      }))
      .sort((a, b) => a.username.localeCompare(b.username, "de"));
    return reply.send(dto);
  });

  app.post("/api/events/:id/signups", async (req, reply) => {
    const c = await organizer(req, reply);
    if (!c) return reply;
    const body = parse(
      z.object({ userId: Id, profileEntryId: Id.nullable().default(null), wishRole: Id.nullable().default(null), note: z.string().max(500).default("") }),
      req.body,
      reply,
    );
    if (!body) return reply;
    const member = await prisma.membership.findUnique({ where: { guildId_userId: { guildId: c.ev.guildId, userId: body.userId } }, include: { user: true } });
    if (!member) return fail(reply, 404, "not_found", "Diese Person ist kein Mitglied dieses Servers.");
    const existing = c.ev.signups.find((s) => s.userId === body.userId);
    if (existing && existing.status !== "abgemeldet") return fail(reply, 409, "exists", `${member.user.username} hat bereits eine Anmeldung.`);
    if (body.wishRole && !c.pack.pub.signup.roleChoice.includes(body.wishRole)) return fail(reply, 400, "bad_request", "Diese Rolle gibt es hier nicht.");
    let profileEntryId: string | null = null;
    if (body.profileEntryId) {
      const entry = await prisma.profileEntry.findFirst({ where: { id: body.profileEntryId, userId: body.userId, gameId: c.ev.gameId } });
      if (!entry) return fail(reply, 400, "bad_request", `${c.pack.pub.profile.label} nicht gefunden.`);
      profileEntryId = entry.id;
    }
    // Entered by an organizer = confirmed right away. A character is optional
    // here: the organizer may not know which one the person brings.
    const data = {
      status: "bestaetigt",
      note: body.note,
      lateMinutes: null,
      profileEntryId,
      wishRole: body.wishRole,
      wishSlotId: null,
      reason: null,
      decidedById: c.auth.user.id,
      decidedAt: new Date(),
      addedByName: c.auth.user.username,
    };
    try {
      await prisma.signup.upsert({
        where: { eventId_userId: { eventId: c.ev.id, userId: body.userId } },
        create: { eventId: c.ev.id, userId: body.userId, ...data },
        update: data,
      });
    } catch (e) {
      if (isUniqueViolation(e)) return fail(reply, 409, "exists", `${member.user.username} hat bereits eine Anmeldung.`);
      throw e;
    }
    await audit(c, "Eingetragen", member.user.username);
    return sendView(reply, c);
  });

  // ── saved templates (needs of an event, per server and game) ─────
  const templateDto = (t: { id: string; gameId: string; name: string; needs: unknown; createdByName: string }): TemplateDto => {
    const needs = z.array(NeedSchema).safeParse(t.needs);
    return {
      id: t.id,
      gameId: t.gameId,
      name: t.name,
      needs: needs.success ? needs.data.map((n) => ({ kind: n.kind, typeKey: n.typeKey ?? null, count: n.count, perNode: n.perNode ?? null })) : [],
      createdBy: t.createdByName,
    };
  };

  app.get("/api/guilds/:id/templates", async (req, reply) => {
    const auth = await requireUser(req, reply);
    if (!auth) return reply;
    const p = parse(z.object({ id: Id }).passthrough(), req.params, reply);
    if (!p) return reply;
    if (!canAdmin(await roleFor(auth.user, p.id))) return fail(reply, 403, "forbidden", "Vorlagen sehen nur Eventadmins dieses Servers.");
    const rows = await prisma.template.findMany({ where: { guildId: p.id }, orderBy: { name: "asc" } });
    return reply.send(rows.map(templateDto));
  });

  app.post("/api/events/:id/template", async (req, reply) => {
    const c = await organizer(req, reply, true);
    if (!c) return reply;
    const body = parse(z.object({ name: z.string().trim().min(1).max(60) }), req.body, reply);
    if (!body) return reply;
    if (c.ev.needs.length === 0) return fail(reply, 400, "bad_request", "Dieses Event hat keinen Bedarf, den man speichern könnte.");
    const needs = c.ev.needs.map((n) => ({ kind: n.kind, typeKey: n.typeKey, count: n.count, perNode: n.perNode }));
    const key = { guildId: c.ev.guildId, gameId: c.ev.gameId, name: body.name };
    const known = await prisma.template.findUnique({ where: { guildId_gameId_name: key } });
    if (!known && (await prisma.template.count({ where: { guildId: c.ev.guildId } })) >= 40) {
      return fail(reply, 400, "limit", "Mehr als 40 Vorlagen pro Server sind nicht möglich. Lösche zuerst eine alte.");
    }
    const row = await prisma.template.upsert({
      where: { guildId_gameId_name: key },
      create: { ...key, needs, createdByName: c.auth.user.username },
      update: { needs, createdByName: c.auth.user.username },
    });
    await audit(c, known ? "Vorlage überschrieben" : "Vorlage gespeichert", body.name);
    return reply.send(templateDto(row));
  });

  app.delete("/api/guilds/:id/templates/:templateId", async (req, reply) => {
    const auth = await requireUser(req, reply);
    if (!auth) return reply;
    const p = parse(z.object({ id: Id, templateId: Id }).passthrough(), req.params, reply);
    if (!p) return reply;
    if (!canAdmin(await roleFor(auth.user, p.id))) return fail(reply, 403, "forbidden", "Vorlagen löschen nur Eventadmins dieses Servers.");
    await prisma.template.deleteMany({ where: { id: p.templateId, guildId: p.id } });
    return reply.send({ ok: true });
  });
}
