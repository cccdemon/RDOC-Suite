import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, setCsrf } from "./api";
import type { PackPublic, SessionDto } from "../shared/types";

type SessionState = { session: SessionDto | null; reload: () => Promise<void> };
const Ctx = createContext<SessionState>({ session: null, reload: async () => {} });

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionDto | null>(null);
  const reload = useCallback(async () => {
    const s = await api<SessionDto>("GET", "/api/session");
    setCsrf(s.csrf);
    setSession(s);
  }, []);
  useEffect(() => {
    void reload().catch(() => setSession({ user: null, csrf: null, memberships: [], manageable: [], packs: [], devLogin: false, discordLogin: false }));
  }, [reload]);
  return <Ctx.Provider value={{ session, reload }}>{children}</Ctx.Provider>;
}

export function useSession(): SessionState {
  return useContext(Ctx);
}

const packCache = new Map<string, Promise<PackPublic>>();

/** Game pack (terms, catalog, need kinds). Cached for the page lifetime. */
export function usePack(gameId: string | null | undefined): PackPublic | null {
  const [pack, setPack] = useState<PackPublic | null>(null);
  useEffect(() => {
    if (!gameId) {
      setPack(null);
      return;
    }
    let alive = true;
    let p = packCache.get(gameId);
    if (!p) {
      p = api<PackPublic>("GET", `/api/packs/${encodeURIComponent(gameId)}`);
      packCache.set(gameId, p);
    }
    p.then((v) => alive && setPack(v)).catch(() => packCache.delete(gameId));
    return () => {
      alive = false;
    };
  }, [gameId]);
  return pack;
}

export const ROLE_LABEL: Record<string, string> = {
  plattformadmin: "Plattformadmin",
  eventadmin: "Eventadmin",
  eventhelper: "Eventhelferadmin",
  teilnehmer: "Teilnehmer",
  gast: "Gast",
};

export const EVENT_STATUS_LABEL: Record<string, string> = {
  entwurf: "Entwurf",
  offen: "Anmeldung offen",
  geschlossen: "Anmeldung geschlossen",
  laeuft: "Läuft",
  beendet: "Beendet",
  abgesagt: "Abgesagt",
};

export function formatWhen(iso: string): string {
  return new Intl.DateTimeFormat("de-DE", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso)) + " Uhr";
}
