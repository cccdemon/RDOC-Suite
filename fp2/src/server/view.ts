// Read model: database rows -> pure lineup -> DTO. The only place that calls
// the coverage calculation for the interface.

import type { Prisma } from "@prisma/client";
import { prisma } from "./db.js";
import { canAdmin, canOrganize } from "./auth.js";
import { coverageForNeed, crewCount, nodeFilled, sumCoverage } from "./coverage.js";
import { needUnit } from "./packs/index.js";
import type { GamePack, LNeed, LNode, LSlot } from "./packs/types.js";
import type {
  Coverage,
  EffectiveRole,
  EventStatus,
  EventView,
  NodeStatus,
  SignupDto,
  SignupStatus,
} from "../shared/types.js";

export const eventInclude = {
  guild: true,
  needs: { orderBy: { order: "asc" } },
  nodes: { orderBy: { order: "asc" } },
  slots: {
    orderBy: { order: "asc" },
    include: { assignment: { include: { signup: { include: { user: true, profileEntry: true } } } } },
  },
  signups: {
    orderBy: { createdAt: "asc" },
    include: { user: true, profileEntry: true, offeredNodes: true, assignments: true },
  },
} satisfies Prisma.EventInclude;

export type FullEvent = Prisma.EventGetPayload<{ include: typeof eventInclude }>;

export function loadEvent(id: string): Promise<FullEvent | null> {
  return prisma.event.findUnique({ where: { id }, include: eventInclude });
}

export type Lineup = { nodes: LNode[]; slots: LSlot[]; needs: LNeed[] };

export function toLineup(ev: FullEvent): Lineup {
  return {
    nodes: ev.nodes.map((n) => ({
      id: n.id,
      parentId: n.parentId,
      needId: n.needId,
      type: n.type,
      name: n.name,
      klass: n.klass,
      catalogKey: n.catalogKey,
      capacity: n.capacity,
      status: n.status,
    })),
    slots: ev.slots.map((s) => ({
      id: s.id,
      nodeId: s.nodeId,
      needId: s.needId,
      kind: s.kind,
      label: s.label,
      required: s.required,
      active: s.active,
      occupant: s.assignment
        ? {
            signupId: s.assignment.signupId,
            userId: s.assignment.signup.userId,
            username: s.assignment.signup.user.username,
            confirmed: s.assignment.confirmed,
            profile: s.assignment.signup.profileEntry?.data ?? null,
          }
        : null,
    })),
    needs: ev.needs.map((n) => ({ id: n.id, kind: n.kind, typeKey: n.typeKey, count: n.count, perNode: n.perNode })),
  };
}

export function coverageByNeed(pack: GamePack, lineup: Lineup): Map<string, Coverage> {
  const out = new Map<string, Coverage>();
  for (const need of lineup.needs) {
    out.set(need.id, coverageForNeed(need, needUnit(pack, need.kind), lineup.nodes, lineup.slots));
  }
  return out;
}

export function totalCoverage(pack: GamePack, lineup: Lineup): Coverage {
  return sumCoverage([...coverageByNeed(pack, lineup).values()]);
}

function signupDto(pack: GamePack, s: FullEvent["signups"][number], full: boolean): SignupDto {
  return {
    id: s.id,
    userId: s.userId,
    username: s.user.username,
    avatarUrl: s.user.avatarUrl,
    status: s.status as SignupStatus,
    note: full ? s.note : "",
    lateMinutes: s.lateMinutes,
    wishRole: s.wishRole,
    wishSlotId: full ? s.wishSlotId : null,
    profileEntryId: full ? s.profileEntryId : null,
    profileName: s.profileEntry?.name ?? null,
    profileDetail: s.profileEntry ? pack.profileDetail(s.profileEntry.data) : null,
    offers: s.offeredNodes.map((n) => ({ nodeId: n.id, name: n.name, status: n.status as NodeStatus })),
    placed: s.assignments.length > 0,
    reason: full ? s.reason : null,
    addedBy: full ? s.addedByName : null,
  };
}

export async function buildView(
  ev: FullEvent,
  pack: GamePack,
  role: EffectiveRole,
  userId: string | null,
): Promise<EventView> {
  const lineup = toLineup(ev);
  const byNeed = coverageByNeed(pack, lineup);
  const organizer = canOrganize(role);
  const guest = role === "gast";
  const creator = await prisma.user.findUnique({ where: { id: ev.createdById }, select: { username: true } });

  const mine = userId ? ev.signups.find((s) => s.userId === userId) : undefined;
  // Organizers see every signup. Members see who takes part, without notes.
  // Guests see no names at all.
  const visible = organizer
    ? ev.signups
    : guest
      ? []
      : ev.signups.filter((s) => s.status !== "abgelehnt" && s.status !== "abgemeldet");

  return {
    event: {
      id: ev.id,
      guildId: ev.guildId,
      guildName: ev.guild.name,
      gameId: ev.gameId,
      title: ev.title,
      description: ev.description,
      startsAt: ev.startsAt.toISOString(),
      location: ev.location,
      visibility: ev.visibility === "public" ? "public" : "server",
      status: ev.status as EventStatus,
      createdBy: creator?.username ?? "",
    },
    role,
    canOrganize: organizer,
    canAdmin: canAdmin(role),
    needs: ev.needs.map((n) => {
      const def = pack.pub.needKinds.find((k) => k.key === n.kind);
      return {
        id: n.id,
        kind: n.kind,
        typeKey: n.typeKey,
        label: n.label,
        placeLabel: def?.placeLabel ?? "Plätze",
        count: n.count,
        perNode: n.perNode,
        unit: def?.unit ?? "slot",
        coverage: byNeed.get(n.id) ?? { soll: 0, besetzt: 0, angefragt: 0, offen: 0, ueber: 0, unvollstaendig: 0 },
      };
    }),
    total: sumCoverage([...byNeed.values()]),
    crew: crewCount(lineup.slots),
    nodes: ev.nodes.map((n) => {
      const l = lineup.nodes.find((x) => x.id === n.id)!;
      const offeredBy = n.offeredBySignupId ? ev.signups.find((s) => s.id === n.offeredBySignupId) : undefined;
      return {
        id: n.id,
        parentId: n.parentId,
        needId: n.needId,
        type: n.type,
        typeLabel: pack.pub.nodeTypes[n.type]?.label ?? n.type,
        name: n.name,
        klass: n.klass,
        status: n.status as NodeStatus,
        capacity: n.capacity,
        offeredBy: guest ? null : (offeredBy?.user.username ?? null),
        order: n.order,
        erfuellt: nodeFilled(l, lineup.slots),
      };
    }),
    slots: ev.slots.map((s) => ({
      id: s.id,
      nodeId: s.nodeId,
      needId: s.needId,
      kind: s.kind,
      kindLabel: pack.pub.slotKinds[s.kind]?.label ?? s.kind,
      label: s.label,
      required: s.required,
      active: s.active,
      order: s.order,
      occupant: s.assignment
        ? {
            signupId: s.assignment.signupId,
            userId: guest ? "" : s.assignment.signup.userId,
            username: guest ? "besetzt" : s.assignment.signup.user.username,
            confirmed: s.assignment.confirmed,
            detail: guest || !s.assignment.signup.profileEntry ? null : pack.profileDetail(s.assignment.signup.profileEntry.data),
          }
        : null,
    })),
    signups: visible.map((s) => signupDto(pack, s, organizer || s.userId === userId)),
    mySignup: mine ? signupDto(pack, mine, true) : null,
    hints: organizer ? pack.checks(lineup) : [],
  };
}
