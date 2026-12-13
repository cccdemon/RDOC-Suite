import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, message } from "../api";
import { EVENT_STATUS_LABEL, ROLE_LABEL } from "../state";
import { defaultNeed, NeedFields, placesText } from "./NeedsEditor";
import type { Run } from "./Lineup";
import type { AuditDto, EventView, NeedInput, PackPublic, TemplateDto } from "../../shared/types";

function toLocalInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Status switch: one obvious next step, the rest in a list. */
export function StatusControl({ view, run, primary = true }: { view: EventView; run: Run; primary?: boolean }) {
  const base = `/api/events/${view.event.id}`;
  const next: Record<string, { status: string; label: string } | undefined> = {
    entwurf: { status: "offen", label: "Anmeldung öffnen" },
    offen: { status: "geschlossen", label: "Anmeldung schließen" },
    geschlossen: { status: "laeuft", label: "Event starten" },
    laeuft: { status: "beendet", label: "Event beenden" },
  };
  const step = next[view.event.status];
  return (
    <div className="reihe">
      <span>Stand: <strong>{EVENT_STATUS_LABEL[view.event.status] ?? view.event.status}</strong></span>
      {step && (
        <button type="button" className={`knopf${primary ? " haupt" : ""}`} onClick={() => void run("PATCH", base, { status: step.status })}>{step.label}</button>
      )}
      <select aria-label="Stand ändern" value="" onChange={(e) => { if (e.target.value) void run("PATCH", base, { status: e.target.value }); }}>
        <option value="">Anderen Stand setzen</option>
        {Object.entries(EVENT_STATUS_LABEL).filter(([k]) => k !== view.event.status).map(([k, label]) => (
          <option key={k} value={k}>{label}</option>
        ))}
      </select>
    </div>
  );
}

export function EventAdmin({ view, pack, run }: { view: EventView; pack: PackPublic; run: Run }) {
  const nav = useNavigate();
  const base = `/api/events/${view.event.id}`;
  const [title, setTitle] = useState(view.event.title);
  const [startsAt, setStartsAt] = useState(toLocalInput(view.event.startsAt));
  const [location, setLocation] = useState(view.event.location);
  const [description, setDescription] = useState(view.event.description);
  const [visibility, setVisibility] = useState(view.event.visibility);
  const [need, setNeed] = useState<NeedInput>(() => defaultNeed(pack));
  const [audit, setAudit] = useState<AuditDto[] | null>(null);
  const [error, setError] = useState("");
  const [templates, setTemplates] = useState<TemplateDto[] | null>(null);
  const [tplName, setTplName] = useState(view.event.title);
  const [tplNote, setTplNote] = useState("");
  const tplBase = `/api/guilds/${view.event.guildId}/templates`;
  const loadTemplates = () =>
    api<TemplateDto[]>("GET", tplBase)
      .then((rows) => setTemplates(rows.filter((t) => t.gameId === view.event.gameId)))
      .catch((err) => setTplNote(message(err)));
  const saveTemplate = () => {
    const name = tplName.trim();
    if (!name) return;
    if (templates?.some((t) => t.name === name) && !window.confirm(`Die Vorlage „${name}“ gibt es schon. Überschreiben?`)) return;
    api<TemplateDto>("POST", `${base}/template`, { name })
      .then(() => { setTplNote(`Vorlage „${name}“ gespeichert.`); return loadTemplates(); })
      .catch((err) => setTplNote(message(err)));
  };

  return (
    <section className="tafel">
      <h3>Verwalten</h3>
      <details className="werkzeug">
        <summary>Eckdaten bearbeiten</summary>
        <form
          className="formular"
          onSubmit={(e) => {
            e.preventDefault();
            void run("PATCH", base, { title, startsAt: new Date(startsAt).toISOString(), location, description, visibility });
          }}
        >
          <label>Titel<input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={120} /></label>
          <label>Beginn<input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} required /></label>
          <label>Treffpunkt<input value={location} onChange={(e) => setLocation(e.target.value)} maxLength={200} /></label>
          <label>Beschreibung<textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={8000} /></label>
          <label>
            Sichtbar für
            <select value={visibility} onChange={(e) => setVisibility(e.target.value === "public" ? "public" : "server")}>
              <option value="server">nur Mitglieder dieses Discord-Servers</option>
              <option value="public">jeden mit dem Link</option>
            </select>
          </label>
          <button type="submit" className="knopf">Eckdaten speichern</button>
        </form>
      </details>

      <details className="werkzeug">
        <summary>Bedarf hinzufügen</summary>
        <div className="formular breit">
          <NeedFields pack={pack} need={need} onChange={setNeed} />
          <div className="reihe">
            <strong>{placesText(pack, need)}</strong>
            <button type="button" className="knopf" onClick={() => void run("POST", `${base}/needs`, need)}>Bedarf anlegen</button>
          </div>
          <p className="klein leise">{pack.needKinds.find((k) => k.key === need.kind)?.help}</p>
        </div>
      </details>

      <details className="werkzeug" onToggle={(e) => { if ((e.currentTarget as HTMLDetailsElement).open) void loadTemplates(); }}>
        <summary>Bedarf als Vorlage speichern</summary>
        <form className="formular" onSubmit={(e) => { e.preventDefault(); saveTemplate(); }}>
          <p>Speichert den Bedarf dieses Events ({view.needs.length} {view.needs.length === 1 ? "Zeile" : "Zeilen"}) für diesen Server. Beim Planen steht die Vorlage dann zur Auswahl. Anmeldungen und Aufstellung werden nicht gespeichert.</p>
          <label>Name der Vorlage<input value={tplName} onChange={(e) => setTplName(e.target.value)} required maxLength={60} /></label>
          <button type="submit" className="knopf" disabled={view.needs.length === 0 || !tplName.trim()}>Vorlage speichern</button>
          {tplNote && <p role="status">{tplNote}</p>}
        </form>
        {templates && templates.length > 0 && (
          <table className="tabelle klein">
            <thead><tr><th>Gespeicherte Vorlagen</th><th>Von</th><th></th></tr></thead>
            <tbody>
              {templates.map((t) => (
                <tr key={t.id}>
                  <td>{t.name}</td>
                  <td>{t.createdBy}</td>
                  <td>
                    <button
                      type="button"
                      className="knopf schmal gefahr"
                      onClick={() => {
                        if (!window.confirm(`Vorlage „${t.name}“ löschen?`)) return;
                        api("DELETE", `${tplBase}/${t.id}`).then(() => { setTplNote(`Vorlage „${t.name}“ gelöscht.`); return loadTemplates(); }).catch((err) => setTplNote(message(err)));
                      }}
                    >
                      Löschen
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </details>

      <details
        className="werkzeug"
        onToggle={(e) => {
          if (!(e.currentTarget as HTMLDetailsElement).open) return;
          api<AuditDto[]>("GET", `${base}/audit`).then(setAudit).catch((err) => setError(message(err)));
        }}
      >
        <summary>Verlauf</summary>
        {error && <p className="fehler">{error}</p>}
        {audit === null ? (
          <p className="leise">Lade …</p>
        ) : audit.length === 0 ? (
          <p className="leise">Noch keine Einträge.</p>
        ) : (
          <table className="tabelle klein">
            <thead><tr><th>Wann</th><th>Wer</th><th>Was</th></tr></thead>
            <tbody>
              {audit.map((a, i) => (
                <tr key={i}>
                  <td>{new Date(a.createdAt).toLocaleString("de-DE")}</td>
                  <td>{a.actorName} ({ROLE_LABEL[a.actorRole] ?? a.actorRole})</td>
                  <td>{a.action}{a.detail ? `: ${a.detail}` : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </details>

      <details className="werkzeug">
        <summary>Event löschen</summary>
        <div className="formular">
          <p>Löscht das Event mit Aufstellung und allen Anmeldungen. Das lässt sich nicht rückgängig machen. Zum Absagen reicht der Stand „Abgesagt“.</p>
          <button
            type="button"
            className="knopf gefahr"
            onClick={() => {
              if (!window.confirm(`„${view.event.title}“ endgültig löschen?`)) return;
              api("DELETE", base).then(() => nav("/")).catch((err) => setError(message(err)));
            }}
          >
            Event endgültig löschen
          </button>
        </div>
      </details>
    </section>
  );
}
