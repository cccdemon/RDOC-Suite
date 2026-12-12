// Discord REST, read-only. Same bot as the existing Fleetplanner; this instance
// never writes to Discord (no events, no messages) in its current scope.

import { getEnv } from "./env.js";

function api(): string {
  return getEnv().DISCORD_API_BASE.replace(/\/+$/, "");
}

async function botGet<T>(path: string): Promise<T | null> {
  const token = getEnv().DISCORD_FLEETPLANNER_BOT_TOKEN;
  if (!token) return null;
  try {
    const res = await fetch(`${api()}${path}`, { headers: { Authorization: `Bot ${token}` } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** null = the bot cannot see this server (not installed there) or no bot token is set. */
export async function fetchGuildName(guildId: string): Promise<string | null> {
  const g = await botGet<{ name: string }>(`/guilds/${encodeURIComponent(guildId)}`);
  return g?.name ?? null;
}

export async function fetchGuildRoles(guildId: string): Promise<Array<{ id: string; name: string }> | null> {
  const roles = await botGet<Array<{ id: string; name: string; managed?: boolean }>>(`/guilds/${encodeURIComponent(guildId)}/roles`);
  if (!roles) return null;
  return roles.filter((r) => r.id !== guildId && !r.managed).map((r) => ({ id: r.id, name: r.name }));
}

export async function fetchMemberRoleIds(guildId: string, discordUserId: string): Promise<string[] | null> {
  const m = await botGet<{ roles: string[] }>(`/guilds/${encodeURIComponent(guildId)}/members/${encodeURIComponent(discordUserId)}`);
  return m?.roles ?? null;
}

export type DiscordProfile = {
  id: string;
  username: string;
  avatarUrl: string | null;
  guilds: Array<{ id: string; name: string; canManage: boolean }>;
};

const MANAGE_GUILD = 0x20n;
const ADMINISTRATOR = 0x8n;

export function authorizeUrl(state: string, redirectUri: string): string {
  const p = new URLSearchParams({
    client_id: getEnv().DISCORD_FLEETPLANNER_CLIENT_ID ?? "",
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "identify guilds",
    state,
  });
  return `${api()}/oauth2/authorize?${p}`;
}

export async function exchangeCode(code: string, redirectUri: string): Promise<DiscordProfile> {
  const env = getEnv();
  const tokenRes = await fetch(`${api()}/oauth2/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: env.DISCORD_FLEETPLANNER_CLIENT_ID ?? "",
      client_secret: env.DISCORD_FLEETPLANNER_CLIENT_SECRET ?? "",
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
  });
  if (!tokenRes.ok) throw new Error(`Discord token exchange failed: ${tokenRes.status}`);
  const tokens = (await tokenRes.json()) as { access_token: string };
  const auth = { Authorization: `Bearer ${tokens.access_token}` };

  const userRes = await fetch(`${api()}/users/@me`, { headers: auth });
  if (!userRes.ok) throw new Error(`Discord user fetch failed: ${userRes.status}`);
  const u = (await userRes.json()) as { id: string; username: string; global_name?: string | null; avatar: string | null };

  let guilds: DiscordProfile["guilds"] = [];
  try {
    const guildsRes = await fetch(`${api()}/users/@me/guilds`, { headers: auth });
    if (guildsRes.ok) {
      const list = (await guildsRes.json()) as Array<{ id: string; name: string; owner?: boolean; permissions?: string }>;
      guilds = list.map((g) => {
        let perms = 0n;
        try {
          perms = BigInt(g.permissions ?? "0");
        } catch {
          perms = 0n;
        }
        return { id: g.id, name: g.name, canManage: g.owner === true || (perms & (MANAGE_GUILD | ADMINISTRATOR)) !== 0n };
      });
    }
  } catch {
    // Server list is best effort; the user can log in again later.
  }

  return {
    id: u.id,
    username: u.global_name ?? u.username,
    avatarUrl: u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.webp?size=64` : null,
    guilds,
  };
}
