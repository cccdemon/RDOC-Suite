// Sessions, login state and the role lookup (concept 4.2).
//
// The cookie holds a random bearer token; the database stores only its SHA-256.
// Cookie name and path differ from the existing Fleetplanner (fp_sid on "/"),
// so the two instances never read each other's session.

import type { FastifyReply, FastifyRequest } from "fastify";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { User } from "@prisma/client";
import { prisma } from "./db.js";
import { getEnv, isProd, platformAdminDiscordId } from "./env.js";
import { fetchMemberRoleIds, type DiscordProfile } from "./discord.js";
import type { EffectiveRole, ServerRole } from "../shared/types.js";

const COOKIE = "fp2_sid";
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function cookiePath(): string {
  return getEnv().FP2_BASE_PATH || "/";
}

export async function startSession(reply: FastifyReply, userId: string): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + TTL_MS);
  await prisma.session.create({ data: { userId, tokenHash: hashToken(token), csrfToken: randomUUID(), expiresAt } });
  reply.setCookie(COOKIE, token, { httpOnly: true, secure: isProd(), sameSite: "lax", path: cookiePath(), expires: expiresAt });
}

export type AuthContext = { user: User; sessionId: string; csrfToken: string };

export async function loadSession(request: FastifyRequest): Promise<AuthContext | null> {
  const token = (request.cookies as Record<string, string | undefined>)[COOKIE];
  if (!token) return null;
  const session = await prisma.session.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } });
  if (!session || session.expiresAt < new Date()) return null;
  return { user: session.user, sessionId: session.id, csrfToken: session.csrfToken };
}

export async function endSession(reply: FastifyReply, sessionId: string): Promise<void> {
  await prisma.session.delete({ where: { id: sessionId } }).catch(() => null);
  reply.clearCookie(COOKIE, { path: cookiePath() });
}

// ── OAuth state (server side, short lived) ─────────────────────────

const states = new Map<string, { expires: number; returnTo?: string }>();

/** Only a same-site relative path is accepted; anything else would be an open redirect. */
export function safeReturnTo(raw: unknown): string | undefined {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 512) return undefined;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return undefined;
  for (let i = 0; i < raw.length; i++) {
    const c = raw.charCodeAt(i);
    if (c < 0x20 || c === 0x7f) return undefined;
  }
  if (raw === "/auth" || raw.startsWith("/auth/")) return undefined;
  return raw;
}

export function issueState(returnTo?: string): string {
  const state = randomUUID();
  states.set(state, { expires: Date.now() + 5 * 60 * 1000, returnTo });
  if (states.size > 500) {
    const now = Date.now();
    for (const [k, v] of states) if (v.expires < now) states.delete(k);
  }
  return state;
}

export function consumeState(state: string): { returnTo?: string } | null {
  const v = states.get(state);
  if (!v || v.expires < Date.now()) return null;
  states.delete(state);
  return { returnTo: v.returnTo };
}

// ── users and memberships ──────────────────────────────────────────

/** Role a member gets from the server's Discord-role mapping. */
export function mapDiscordRoles(
  guild: { eventAdminRoleId: string | null; eventHelperRoleId: string | null },
  roleIds: string[],
): ServerRole {
  if (guild.eventAdminRoleId && roleIds.includes(guild.eventAdminRoleId)) return "eventadmin";
  if (guild.eventHelperRoleId && roleIds.includes(guild.eventHelperRoleId)) return "eventhelper";
  return "teilnehmer";
}

export async function upsertDiscordUser(profile: DiscordProfile): Promise<User> {
  const platformAdmin = platformAdminDiscordId() === profile.id;
  const activeIds = new Set((await prisma.guild.findMany({ where: { active: true }, select: { id: true } })).map((g) => g.id));
  const manageable = profile.guilds.filter((g) => g.canManage && !activeIds.has(g.id)).map((g) => ({ id: g.id, name: g.name }));
  const user = await prisma.user.upsert({
    where: { discordId: profile.id },
    create: { discordId: profile.id, username: profile.username, avatarUrl: profile.avatarUrl, platformAdmin, manageableJson: JSON.stringify(manageable) },
    update: { username: profile.username, avatarUrl: profile.avatarUrl, platformAdmin, manageableJson: JSON.stringify(manageable), lastSeenAt: new Date() },
  });
  await syncMemberships(user, profile.guilds.map((g) => g.id));
  return user;
}

/**
 * For every activated server the user is a Discord member of, make sure a
 * membership exists. The role follows the server's Discord-role mapping when
 * one is configured; without a mapping, a manually set role is kept.
 */
export async function syncMemberships(user: User, discordGuildIds: string[]): Promise<void> {
  if (discordGuildIds.length === 0) return;
  const guilds = await prisma.guild.findMany({ where: { id: { in: discordGuildIds }, active: true } });
  for (const guild of guilds) {
    const existing = await prisma.membership.findUnique({ where: { guildId_userId: { guildId: guild.id, userId: user.id } } });
    const isOwner = guild.ownerUserId === user.id;
    const hasMapping = !!(guild.eventAdminRoleId || guild.eventHelperRoleId);
    let role: ServerRole | null = isOwner ? "eventadmin" : null;
    if (!isOwner && hasMapping) {
      const roleIds = await fetchMemberRoleIds(guild.id, user.discordId);
      if (roleIds) role = mapDiscordRoles(guild, roleIds);
    }
    if (!existing) {
      await prisma.membership.create({ data: { guildId: guild.id, userId: user.id, role: role ?? "teilnehmer" } });
    } else if (role && role !== existing.role) {
      await prisma.membership.update({ where: { id: existing.id }, data: { role } });
    }
  }
}

/**
 * The effective role of a user for ONE server. Roles never carry over between
 * servers: every permission check needs the pair (user, server of the event).
 */
export async function roleFor(user: User | null, guildId: string): Promise<EffectiveRole> {
  if (!user) return "gast";
  if (user.platformAdmin) return "plattformadmin";
  const m = await prisma.membership.findUnique({ where: { guildId_userId: { guildId, userId: user.id } } });
  if (!m) return "gast";
  return m.role === "eventadmin" || m.role === "eventhelper" ? m.role : "teilnehmer";
}

/** Confirm, reject, bench, place, edit the lineup. */
export function canOrganize(role: EffectiveRole): boolean {
  return role === "plattformadmin" || role === "eventadmin" || role === "eventhelper";
}

/** Create and edit events, needs, server settings. */
export function canAdmin(role: EffectiveRole): boolean {
  return role === "plattformadmin" || role === "eventadmin";
}

export function isMember(role: EffectiveRole): boolean {
  return role !== "gast";
}
