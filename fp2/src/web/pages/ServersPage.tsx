import { useEffect, useState } from "react";
import { api, message } from "../api";
import { ROLE_LABEL, useSession } from "../state";
import type { GuildSettingsDto, ServerRole } from "../../shared/types";

function Settings({ guildId }: { guildId: string }) {
  const { session, reload: reloadSession } = useSession();
  const [g, setG] = useState<GuildSettingsDto | null>(null);
  const [error, setError] = useState("");
  const load = () => void api<GuildSettingsDto>("GET", `/api/guilds/${guildId}`).then(setG).catch((e) => setError(message(e)));
  useEffect(load, [guildId]);
  const patch = (body: unknown) => {
    setError("");
    void api("PATCH", `/api/guilds/${guildId}`, body).then(() => { load(); void reloadSession(); }).catch((e) => setError(message(e)));
  };
  if (error && !g) return <p className="fehler">{error}</p>;
  if (!g) return <p className="leise">Lade …</p>;

  const roleSelect = (label: string, key: "eventAdminRoleId" | "eventHelperRoleId", help: string) => (
    <label>
      {label}
      <select value={g[key] ?? ""} onChange={(e) => patch({ [key]: e.target.value || null })} disabled={!g.discordRolesAvailable}>
        <option value="">keine Discord-Rolle</option>
        {g.discordRoles.map((r) => (
          <option key={r.id} value={r.id}>{r.name}</option>
        ))}
      </select>
      <span className="klein leise">{help}</span>
    </label>
  );

  return (
    <div className="stapel">
      {error && <p className="fehler" role="alert">{error}</p>}
      {(session?.packs.length ?? 0) > 1 && (
      <fieldset>
        <legend>Spiele auf diesem Server</legend>
        {(session?.packs ?? []).map((p) => (
          <label key={p.id} className="wahl">
            <input
              type="checkbox"
              checked={g.games.includes(p.id)}
              onChange={(e) => {
                const games = e.target.checked ? [...g.games, p.id] : g.games.filter((x) => x !== p.id);
                if (games.length === 0) setError("Mindestens ein Spiel muss freigeschaltet bleiben.");
                else patch({ games });
              }}
            />
            {p.name}
          </label>
        ))}
      </fieldset>
      )}

      <fieldset>
        <legend>Rollen aus Discord</legend>
        {!g.discordRolesAvailable && <p className="hinweis">Die Discord-Rollen lassen sich gerade nicht lesen. Rollen kannst du unten von Hand vergeben.</p>}
        <div className="formular">
          {roleSelect("Eventadmin", "eventAdminRoleId", "Legt Events an, ändert Bedarf und Einstellungen.")}
          {roleSelect("Eventhelferadmin", "eventHelperRoleId", "Bestätigt, lehnt ab und teilt ein.")}
        </div>
        <p className="klein leise">Wer keine der beiden Discord-Rollen hat, ist Teilnehmer. Die Zuordnung greift bei der nächsten Anmeldung der Person. Rollen gelten nur für diesen Server.</p>
      </fieldset>

      <fieldset>
        <legend>Mitglieder ({g.members.length})</legend>
        <table className="tabelle">
          <thead><tr><th>Name</th><th>Rolle</th></tr></thead>
          <tbody>
            {g.members.map((m) => (
              <tr key={m.userId}>
                <td>{m.username}</td>
                <td>
                  <select
                    aria-label={`Rolle von ${m.username}`}
                    value={m.role}
                    onChange={(e) => {
                      setError("");
                      void api("PATCH", `/api/guilds/${guildId}/members/${m.userId}`, { role: e.target.value as ServerRole }).then(load).catch((err) => { setError(message(err)); load(); });
                    }}
                  >
                    <option value="eventadmin">Eventadmin</option>
                    <option value="eventhelper">Eventhelferadmin</option>
                    <option value="teilnehmer">Teilnehmer</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="klein leise">Hier erscheint, wer sich mindestens einmal angemeldet hat.</p>
      </fieldset>
    </div>
  );
}

type AdminGuild = { id: string; name: string; active: boolean; members: number; events: number };

function PlatformAdmin() {
  const [guilds, setGuilds] = useState<AdminGuild[] | null>(null);
  const [error, setError] = useState("");
  const load = () => void api<AdminGuild[]>("GET", "/api/admin/guilds").then(setGuilds).catch((e) => setError(message(e)));
  useEffect(load, []);
  return (
    <section className="tafel">
      <h2>Plattform: alle Server</h2>
      {error && <p className="fehler">{error}</p>}
      {guilds === null ? <p className="leise">Lade …</p> : guilds.length === 0 ? <p className="leise">Noch kein Server aktiviert.</p> : (
        <table className="tabelle">
          <thead><tr><th>Server</th><th>Mitglieder</th><th>Events</th><th>Stand</th><th></th></tr></thead>
          <tbody>
            {guilds.map((g) => (
              <tr key={g.id}>
                <td>{g.name}</td>
                <td>{g.members}</td>
                <td>{g.events}</td>
                <td>{g.active ? "aktiv" : "gesperrt"}</td>
                <td>
                  <button type="button" className={`knopf schmal${g.active ? " gefahr" : ""}`} onClick={() => void api("PATCH", `/api/admin/guilds/${g.id}`, { active: !g.active }).then(load).catch((e) => setError(message(e)))}>
                    {g.active ? "Sperren" : "Entsperren"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export function ServersPage() {
  const { session, reload } = useSession();
  const [error, setError] = useState("");
  if (!session?.user) return <p>Bitte melde dich an, um deine Server zu sehen.</p>;
  return (
    <>
      <h1>Server</h1>
      <p className="leise">Ein Discord-Server ist ein eigener Bereich. Deine Rolle gilt immer nur für den jeweiligen Server.</p>
      {error && <p className="fehler" role="alert">{error}</p>}

      {session.memberships.length === 0 && (
        <div className="tafel">
          <h3>Du bist auf keinem aktivierten Server</h3>
          <p className="leise">Aktiviere unten einen Discord-Server, den du verwaltest, oder bitte einen Eventadmin deines Servers darum. Danach neu anmelden.</p>
        </div>
      )}
      {session.memberships.map((m) => (
        <section key={m.guildId} className="tafel">
          <div className="kopfzeile-seite">
            <h2>{m.guildName}</h2>
            <span>Deine Rolle: <strong>{ROLE_LABEL[m.role]}</strong></span>
          </div>
          {m.role === "eventadmin" || session.user?.platformAdmin ? (
            <details className="werkzeug">
              <summary>Einstellungen</summary>
              <Settings guildId={m.guildId} />
            </details>
          ) : (
            <p className="klein leise">Einstellungen ändern Eventadmins dieses Servers.</p>
          )}
        </section>
      ))}

      {session.manageable.length > 0 && (
        <section className="tafel">
          <h2>Server aktivieren</h2>
          <p className="leise">Discord-Server, die du verwaltest und die diese Instanz noch nicht nutzen. Der Bot muss dort installiert sein. Wer aktiviert, wird Eventadmin.</p>
          {session.manageable.map((g) => (
            <div key={g.id} className="reihe">
              <strong>{g.name}</strong>
              <button type="button" className="knopf schmal" onClick={() => { setError(""); void api("POST", "/api/guilds/activate", { guildId: g.id }).then(reload).catch((e) => setError(message(e))); }}>
                Aktivieren
              </button>
            </div>
          ))}
        </section>
      )}
      {session.user.platformAdmin && <PlatformAdmin />}
    </>
  );
}
