// Login, session, game packs, profile entries, server (guild) settings.

import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../db.js";
import { basePath, discordConfigured, getEnv } from "../env.js";
import {
  canAdmin,
  consumeState,
  endSession,
  issueState,
  loadSession,
  roleFor,
  safeReturnTo,
  startSession,
  upsertDiscordUser,
} from "../auth.js";
import { authorizeUrl, exchangeCode, fetchGuildName, fetchGuildRoles } from "../discord.js";
import { getPack, listPacks } from "../packs/index.js";
import { fail, Id, parse, requireUser } from "../http.js";
import type { GuildSettingsDto, ProfileEntryDto, ServerRole, SessionDto } from "../../shared/types.js";

const SERVER_ROLES = ["eventadmin", "eventhelper", "teilnehmer"] as const;

function redirectUri(): string {
  const env = getEnv();
  return `${env.FP2_PUBLIC_URL.replace(/\/+$/, "")}${env.FP2_BASE_PATH}/auth/discord/callback`;
}

function parseGames(csv: string): string[] {
  return csv.split(",").map((s) => s.trim()).filter((s) => !!getPack(s));
}

export function registerAccountRoutes(app: FastifyInstance): void {
  // ── login ────────────────────────────────────────────────────────
  app.get("/auth/discord/start", async (req, reply) => {
    if (!discordConfigured()) return fail(reply, 503, "not_configured", "Discord-Anmeldung ist nicht eingerichtet.");
    const q = (req.query ?? {}) as Record<string, unknown>;
    return reply.redirect(authorizeUrl(issueState(safeReturnTo(q.returnTo)), redirectUri()), 302);
  });

  app.get("/auth/discord/callback", async (req, reply) => {
    const q = (req.query ?? {}) as Record<string, unknown>;
    const state = typeof q.state === "string" ? consumeState(q.state) : null;
    if (!state || typeof q.code !== "string") return reply.redirect(basePath("/?login=fehler"), 302);
    try {
      const profile = await exchangeCode(q.code, redirectUri());
      const user = await upsertDiscordUser(profile);
      await startSession(reply, user.id);
    } catch (e) {
      req.log.warn({ err: e }, "discord login failed");
      return reply.redirect(basePath("/?login=fehler"), 302);
    }
    return reply.redirect(basePath(state.returnTo ?? "/"), 302);
  });

  app.post("/auth/logout", async (req, reply) => {
    const auth = await loadSession(req);
    if (auth) await endSession(reply, auth.sessionId);
    return reply.send({ ok: true });
  });

  // Test login without Discord. getEnv() refuses to boot with this in production.
  app.post("/auth/dev", async (req, reply) => {
    if (getEnv().FP2_DEV_LOGIN !== "1") return fail(reply, 404, "not_found", "Nicht gefunden.");
    const body = parse(z.object({ name: z.string().trim().min(1).max(40), role: z.enum(SERVER_ROLES) }), req.body, reply);
    if (!body) return reply;
    const guild = await prisma.guild.upsert({
      where: { id: "dev-server" },
      create: { id: "dev-server", name: "Testserver" },
      update: {},
    });
    const discordId = `dev-${body.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    const user = await prisma.user.upsert({
      where: { discordId },
      create: { discordId, username: body.name },
      update: { username: body.name, lastSeenAt: new Date() },
    });
    await prisma.membership.upsert({
      where: { guildId_userId: { guildId: guild.id, userId: user.id } },
      create: { guildId: guild.id, userId: user.id, role: body.role },
      update: { role: body.role },
    });
    await startSession(reply, user.id);
    return reply.send({ ok: true });
  });

  // ── session ──────────────────────────────────────────────────────
  app.get("/api/session", async (req, reply) => {
    const auth = await loadSession(req);
    const packs = listPacks().map((p) => ({ id: p.pub.id, name: p.pub.name }));
    const base = { packs, devLogin: getEnv().FP2_DEV_LOGIN === "1", discordLogin: discordConfigured() };
    if (!auth) {
      const dto: SessionDto = { user: null, csrf: null, memberships: [], manageable: [], ...base };
      return reply.send(dto);
    }
    const memberships = await prisma.membership.findMany({
      where: { userId: auth.user.id, guild: { active: true } },
      include: { guild: true },
      orderBy: { guild: { name: "asc" } },
    });
    let manageable: Array<{ id: string; name: string }> = [];
    try {
      const raw = JSON.parse(auth.user.manageableJson) as unknown;
      if (Array.isArray(raw)) {
        manageable = raw.filter((g): g is { id: string; name: string } => !!g && typeof g.id === "string" && typeof g.name === "string");
      }
    } catch {
      manageable = [];
    }
    const activeIds = new Set(memberships.map((m) => m.guildId));
    const dto: SessionDto = {
      user: { id: auth.user.id, username: auth.user.username, avatarUrl: auth.user.avatarUrl, platformAdmin: auth.user.platformAdmin },
      csrf: auth.csrfToken,
      memberships: memberships.map((m) => ({
        guildId: m.guildId,
        guildName: m.guild.name,
        role: (SERVER_ROLES as readonly string[]).includes(m.role) ? (m.role as ServerRole) : "teilnehmer",
        games: parseGames(m.guild.games),
      })),
      manageable: manageable.filter((g) => !activeIds.has(g.id)),
      ...base,
    };
    return reply.send(dto);
  });

  app.get("/api/packs/:id", async (req, reply) => {
    const p = parse(z.object({ id: Id }), req.params, reply);
    if (!p) return reply;
    const pack = getPack(p.id);
    if (!pack) return fail(reply, 404, "not_found", "Dieses Spiel gibt es hier nicht.");
    return reply.send(pack.pub);
  });

  // ── profile entries (characters, ships) ──────────────────────────
  const entryDto = (e: { id: string; gameId: string; name: string; data: unknown }): ProfileEntryDto => ({
    id: e.id,
    gameId: e.gameId,
    name: e.name,
    data: (e.data ?? {}) as Record<string, unknown>,
    detail: getPack(e.gameId)?.profileDetail(e.data) ?? "",
  });

  app.get("/api/profile", async (req, reply) => {
    const auth = await requireUser(req, reply);
    if (!auth) return reply;
    const entries = await prisma.profileEntry.findMany({ where: { userId: auth.user.id }, orderBy: { createdAt: "asc" } });
    return reply.send(entries.map(entryDto));
  });

  app.post("/api/profile", async (req, reply) => {
    const auth = await requireUser(req, reply);
    if (!auth) return reply;
    const body = parse(z.object({ gameId: Id, name: z.string().trim().max(60).default(""), data: z.record(z.unknown()) }), req.body, reply);
    if (!body) return reply;
    const pack = getPack(body.gameId);
    if (!pack) return fail(reply, 400, "bad_request", "Dieses Spiel gibt es hier nicht.");
    const checked = pack.validateProfile(body.data);
    if (!checked.ok) return fail(reply, 400, "bad_request", checked.message);
    const count = await prisma.profileEntry.count({ where: { userId: auth.user.id } });
    if (count >= 200) return fail(reply, 400, "limit", "Mehr als 200 Einträge sind nicht möglich.");
    const name = body.name || pack.profileDetail(checked.data) || pack.pub.profile.label;
    if (!pack.pub.profile.fromCatalog && !body.name) return fail(reply, 400, "bad_request", `${pack.pub.profile.nameLabel} fehlt.`);
    const created = await prisma.profileEntry.create({
      data: { userId: auth.user.id, gameId: body.gameId, name, data: checked.data as object },
    });
    return reply.send(entryDto(created));
  });

  app.delete("/api/profile/:id", async (req, reply) => {
    const auth = await requireUser(req, reply);
    if (!auth) return reply;
    const p = parse(z.object({ id: Id }), req.params, reply);
    if (!p) return reply;
    await prisma.profileEntry.deleteMany({ where: { id: p.id, userId: auth.user.id } });
    return reply.send({ ok: true });
  });

  // ── servers ──────────────────────────────────────────────────────
  // Activate a Discord server for this instance. Allowed for someone who can
  // manage that server in Discord (checked at login) and only when the bot can
  // see it. The activating user becomes its first Eventadmin.
  app.post("/api/guilds/activate", async (req, reply) => {
    const auth = await requireUser(req, reply);
    if (!auth) return reply;
    const body = parse(z.object({ guildId: Id }), req.body, reply);
    if (!body) return reply;
    let allowed: Array<{ id: string }> = [];
    try {
      allowed = JSON.parse(auth.user.manageableJson) as Array<{ id: string }>;
    } catch {
      allowed = [];
    }
    if (!auth.user.platformAdmin && !allowed.some((g) => g.id === body.guildId)) {
      return fail(reply, 403, "forbidden", "Du verwaltest diesen Discord-Server nicht. Melde dich neu an, falls sich das geändert hat.");
    }
    const existing = await prisma.guild.findUnique({ where: { id: body.guildId } });
    if (existing && !existing.active && !auth.user.platformAdmin) {
      return fail(reply, 403, "forbidden", "Dieser Server wurde gesperrt.");
    }
    const name = await fetchGuildName(body.guildId);
    if (!name) return fail(reply, 409, "bot_missing", "Der Bot ist auf diesem Server nicht installiert oder kann ihn nicht lesen.");
    const guild = await prisma.guild.upsert({
      where: { id: body.guildId },
      create: { id: body.guildId, name, ownerUserId: auth.user.id },
      update: { name, active: true },
    });
    await prisma.membership.upsert({
      where: { guildId_userId: { guildId: guild.id, userId: auth.user.id } },
      create: { guildId: guild.id, userId: auth.user.id, role: "eventadmin" },
      update: { role: "eventadmin" },
    });
    return reply.send({ ok: true, guildId: guild.id });
  });

  app.get("/api/guilds/:id", async (req, reply) => {
    const auth = await requireUser(req, reply);
    if (!auth) return reply;
    const p = parse(z.object({ id: Id }), req.params, reply);
    if (!p) return reply;
    if (!canAdmin(await roleFor(auth.user, p.id))) return fail(reply, 403, "forbidden", "Nur Eventadmins dieses Servers sehen die Einstellungen.");
    const guild = await prisma.guild.findUnique({
      where: { id: p.id },
      include: { memberships: { include: { user: true }, orderBy: { user: { username: "asc" } } } },
    });
    if (!guild) return fail(reply, 404, "not_found", "Server nicht gefunden.");
    const roles = await fetchGuildRoles(guild.id);
    const dto: GuildSettingsDto = {
      id: guild.id,
      name: guild.name,
      games: parseGames(guild.games),
      eventAdminRoleId: guild.eventAdminRoleId,
      eventHelperRoleId: guild.eventHelperRoleId,
      discordRoles: roles ?? [],
      discordRolesAvailable: roles !== null,
      members: guild.memberships.map((m) => ({
        userId: m.userId,
        username: m.user.username,
        role: (SERVER_ROLES as readonly string[]).includes(m.role) ? (m.role as ServerRole) : "teilnehmer",
      })),
    };
    return reply.send(dto);
  });

  app.patch("/api/guilds/:id", async (req, reply) => {
    const auth = await requireUser(req, reply);
    if (!auth) return reply;
    const p = parse(z.object({ id: Id }), req.params, reply);
    if (!p) return reply;
    if (!canAdmin(await roleFor(auth.user, p.id))) return fail(reply, 403, "forbidden", "Nur Eventadmins dieses Servers ändern die Einstellungen.");
    const body = parse(
      z.object({
        games: z.array(Id).min(1).optional(),
        eventAdminRoleId: Id.nullable().optional(),
        eventHelperRoleId: Id.nullable().optional(),
      }),
      req.body,
      reply,
    );
    if (!body) return reply;
    if (body.games && body.games.some((g) => !getPack(g))) return fail(reply, 400, "bad_request", "Unbekanntes Spiel.");
    await prisma.guild.update({
      where: { id: p.id },
      data: {
        ...(body.games ? { games: body.games.join(",") } : {}),
        ...(body.eventAdminRoleId !== undefined ? { eventAdminRoleId: body.eventAdminRoleId } : {}),
        ...(body.eventHelperRoleId !== undefined ? { eventHelperRoleId: body.eventHelperRoleId } : {}),
      },
    });
    return reply.send({ ok: true });
  });

  // Set a member's role by hand. With a Discord-role mapping configured, the
  // mapping wins again at that member's next login.
  app.patch("/api/guilds/:id/members/:userId", async (req, reply) => {
    const auth = await requireUser(req, reply);
    if (!auth) return reply;
    const p = parse(z.object({ id: Id, userId: Id }), req.params, reply);
    if (!p) return reply;
    if (!canAdmin(await roleFor(auth.user, p.id))) return fail(reply, 403, "forbidden", "Nur Eventadmins dieses Servers vergeben Rollen.");
    const body = parse(z.object({ role: z.enum(SERVER_ROLES) }), req.body, reply);
    if (!body) return reply;
    const guild = await prisma.guild.findUnique({ where: { id: p.id } });
    if (guild?.ownerUserId === p.userId && body.role !== "eventadmin") {
      return fail(reply, 409, "owner", "Wer den Server aktiviert hat, bleibt Eventadmin.");
    }
    const changed = await prisma.membership.updateMany({ where: { guildId: p.id, userId: p.userId }, data: { role: body.role } });
    if (changed.count === 0) return fail(reply, 404, "not_found", "Diese Person ist kein Mitglied des Servers.");
    return reply.send({ ok: true });
  });

  // ── platform admin ───────────────────────────────────────────────
  app.get("/api/admin/guilds", async (req, reply) => {
    const auth = await requireUser(req, reply);
    if (!auth) return reply;
    if (!auth.user.platformAdmin) return fail(reply, 403, "forbidden", "Nur für Plattformadmins.");
    const guilds = await prisma.guild.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { memberships: true, events: true } } } });
    return reply.send(guilds.map((g) => ({ id: g.id, name: g.name, active: g.active, members: g._count.memberships, events: g._count.events })));
  });

  app.patch("/api/admin/guilds/:id", async (req, reply) => {
    const auth = await requireUser(req, reply);
    if (!auth) return reply;
    if (!auth.user.platformAdmin) return fail(reply, 403, "forbidden", "Nur für Plattformadmins.");
    const p = parse(z.object({ id: Id }), req.params, reply);
    if (!p) return reply;
    const body = parse(z.object({ active: z.boolean() }), req.body, reply);
    if (!body) return reply;
    await prisma.guild.update({ where: { id: p.id }, data: { active: body.active } });
    return reply.send({ ok: true });
  });
}
