import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, message } from "../api";
import { usePack, useSession } from "../state";
import { NeedsEditor, placesText } from "../components/NeedsEditor";
import type { NeedInput, TemplateDto } from "../../shared/types";

function defaultStart(): string {
  // Next full hour, one week ahead, in the browser's local time (datetime-local format).
  const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`;
}

/** Three steps on one page: game and template, key data, needs. */
export function EventNewPage() {
  const { session } = useSession();
  const nav = useNavigate();
  const guilds = (session?.memberships ?? []).filter((m) => m.role === "eventadmin" || session?.user?.platformAdmin);
  const [guildId, setGuildId] = useState("");
  const [gameId, setGameId] = useState("");
  const [preset, setPreset] = useState("");
  const [title, setTitle] = useState("");
  const [startsAt, setStartsAt] = useState(defaultStart);
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<"server" | "public">("server");
  const [needs, setNeeds] = useState<NeedInput[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const guild = guilds.find((g) => g.guildId === guildId) ?? guilds[0];
  const games = guild?.games ?? [];
  const game = games.includes(gameId) ? gameId : (games[0] ?? "");
  const pack = usePack(game || null);
  const [saved, setSaved] = useState<TemplateDto[]>([]);
  const activeGuildId = guild?.guildId ?? "";

  // Templates the server saved itself. Failing to load them only hides them.
  useEffect(() => {
    setSaved([]);
    if (!activeGuildId) return;
    let alive = true;
    api<TemplateDto[]>("GET", `/api/guilds/${activeGuildId}/templates`).then((rows) => { if (alive) setSaved(rows); }).catch(() => undefined);
    return () => { alive = false; };
  }, [activeGuildId]);
  const savedForGame = saved.filter((t) => t.gameId === game);

  // A new game or template resets the needs to that template.
  useEffect(() => {
    if (!pack) return;
    const own = preset.startsWith("tpl:") ? saved.find((t) => `tpl:${t.id}` === preset && t.gameId === pack.id) : undefined;
    const p = own ?? pack.presets.find((x) => x.key === preset) ?? pack.presets[0];
    setNeeds((p?.needs ?? []).map((n) => ({ kind: n.kind, count: n.count, typeKey: n.typeKey ?? null, perNode: n.perNode ?? null })));
  }, [pack, preset, saved]);

  if (!session?.user) return <p>Bitte melde dich an, um ein Event zu planen.</p>;
  if (guilds.length === 0) {
    return (
      <div className="tafel">
        <h2>Event planen</h2>
        <p>Events legen Eventadmins an. Du bist auf keinem Server Eventadmin. <Link to="/server">Zu den Servern</Link></p>
      </div>
    );
  }

  const submit = (open: boolean) => {
    if (!guild || !pack) return;
    setBusy(true);
    setError("");
    api<{ id: string }>("POST", "/api/events", {
      guildId: guild.guildId,
      gameId: pack.id,
      title,
      description,
      startsAt: new Date(startsAt).toISOString(),
      location,
      visibility,
      needs,
      open,
    })
      .then((r) => nav(`/events/${r.id}`))
      .catch((e) => setError(message(e)))
      .finally(() => setBusy(false));
  };

  return (
    <div data-game={game} className="stapel">
      <h1>Event planen</h1>
      <form className="stapel" onSubmit={(e) => { e.preventDefault(); submit(true); }}>
        <div className="planraster">
        <div className="stapel">
        <section className="tafel">
          <h2>{games.length > 1 ? "Spiel und Vorlage" : "Vorlage"}</h2>
          <div className="formular">
            {guilds.length > 1 && (
              <label>
                Server
                <select value={guild?.guildId ?? ""} onChange={(e) => { setGuildId(e.target.value); setPreset(""); }}>
                  {guilds.map((g) => (
                    <option key={g.guildId} value={g.guildId}>{g.guildName}</option>
                  ))}
                </select>
              </label>
            )}
            {games.length > 1 && (
              <label>
                Spiel
                <select value={game} onChange={(e) => { setGameId(e.target.value); setPreset(""); }}>
                  {games.map((g) => (
                    <option key={g} value={g}>{session.packs.find((p) => p.id === g)?.name ?? g}</option>
                  ))}
                </select>
              </label>
            )}
            {pack && (
              <label>
                Vorlage
                <select value={preset || pack.presets[0]?.key || ""} onChange={(e) => setPreset(e.target.value)}>
                  {savedForGame.length > 0 ? (
                    <>
                      <optgroup label="Mitgeliefert">
                        {pack.presets.map((p) => (
                          <option key={p.key} value={p.key}>{p.label}</option>
                        ))}
                      </optgroup>
                      <optgroup label="Von diesem Server gespeichert">
                        {savedForGame.map((t) => (
                          <option key={t.id} value={`tpl:${t.id}`}>{t.name}</option>
                        ))}
                      </optgroup>
                    </>
                  ) : (
                    pack.presets.map((p) => (
                      <option key={p.key} value={p.key}>{p.label}</option>
                    ))
                  )}
                </select>
              </label>
            )}
          </div>
        </section>

        <section className="tafel">
          <h2>Eckdaten</h2>
          <div className="formular">
            <label>Titel<input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={120} /></label>
            <label>Beginn<input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} required /></label>
            <label>Treffpunkt<input value={location} onChange={(e) => setLocation(e.target.value)} maxLength={200} /></label>
          </div>
          <details className="werkzeug">
            <summary>Beschreibung und Sichtbarkeit</summary>
            <div className="formular breit">
              <label>Beschreibung<textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={8000} /></label>
              <fieldset>
                <legend>Wer darf das Event sehen?</legend>
                <label className="wahl"><input type="radio" name="vis" checked={visibility === "server"} onChange={() => setVisibility("server")} />Nur Mitglieder dieses Discord-Servers</label>
                <label className="wahl"><input type="radio" name="vis" checked={visibility === "public"} onChange={() => setVisibility("public")} />Jeder mit dem Link. Anmelden können sich trotzdem nur Mitglieder.</label>
              </fieldset>
            </div>
          </details>
        </section>
        </div>

        <section className="tafel">
          <h2>Bedarf</h2>
          {pack ? <NeedsEditor pack={pack} needs={needs} onChange={setNeeds} /> : <p className="leise">Lade …</p>}
          {pack && needs.length > 0 && <p><strong>Zusammen:</strong> {needs.map((n) => placesText(pack, n)).join("; ")}.</p>}
          {pack && <p className="klein leise">{pack.dataNote}</p>}
        </section>
        </div>

        {error && <p className="fehler" role="alert">{error}</p>}
        <div className="reihe">
          <button type="submit" className="knopf haupt" disabled={busy || !pack || !title.trim()}>Event anlegen und Anmeldung öffnen</button>
          <button type="button" className="knopf" disabled={busy || !pack || !title.trim()} onClick={() => submit(false)}>Als Entwurf speichern</button>
          <Link className="knopf" to="/">Abbrechen</Link>
        </div>
        <p className="klein leise">Ein Entwurf ist nur für Eventadmins und Eventhelferadmins sichtbar. Bedarf und Eckdaten kannst du auch später noch ändern.</p>
      </form>
    </div>
  );
}
