import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, ApiFailure, message } from "../api";
import { EVENT_STATUS_LABEL, formatWhen, ROLE_LABEL, usePack, useSession } from "../state";
import { BedarfZeile, Belegung } from "../components/Belegung";
import { AddNode, Lineup, type Placing, type Run } from "../components/Lineup";
import { SignupForm } from "../components/SignupForm";
import { AddMember, Participants, SignupList } from "../components/SignupList";
import { EventAdmin, StatusControl } from "../components/EventAdmin";
import type { EventView, PackPublic, SignupInput } from "../../shared/types";

type Proposal = { signupId: string; username: string; slotId: string; slotLabel: string; nodeName: string };

/** The viewer's own state in one sentence, always at the top. */
function MyStatus({ view, onQuick, onSignup, onWithdraw }: { view: EventView; onQuick: () => void; onSignup: () => void; onWithdraw: () => void }) {
  const { session } = useSession();
  const mine = view.mySignup;
  const open = view.event.status === "offen" || view.event.status === "laeuft";
  if (!session?.user) return null;
  if (view.role === "gast") {
    return <div className="meinstand"><p>Du bist kein Mitglied dieses Discord-Servers. Anmelden können sich nur Mitglieder.</p></div>;
  }
  if (!mine || mine.status === "abgemeldet") {
    return (
      <div className="meinstand">
        <p>{mine ? "Du hast dich abgemeldet." : "Du bist nicht angemeldet."}</p>
        {open ? (
          <>
            <div className="reihe">
              {/* Organizers already have their one primary action (the next status step). */}
              <button type="button" className={`knopf${view.canAdmin ? "" : " haupt"}`} onClick={onQuick}>Ich bin dabei</button>
              <button type="button" className="knopf" onClick={onSignup}>Mit Schiff oder Wunschplatz</button>
            </div>
            <p className="klein leise">„Ich bin dabei“ meldet dich sofort an, die Leitung teilt dich ein. Ändern kannst du es jederzeit.</p>
          </>
        ) : (
          <p className="leise">Die Anmeldung ist im Moment nicht offen.</p>
        )}
      </div>
    );
  }
  const places = view.slots.filter((s) => s.occupant?.userId === session.user!.id);
  const where = places.map((s) => `${s.label} (${view.nodes.find((n) => n.id === s.nodeId)?.name ?? ""})`).join(", ");
  let cls = "wartet";
  let sentence = "";
  if (mine.status === "angemeldet") sentence = "Du bist angemeldet. Die Bestätigung steht aus.";
  else if (mine.status === "vorlaeufig") sentence = "Du hast „vielleicht“ gesagt. Die Bestätigung steht aus.";
  else if (mine.status === "bestaetigt") { cls = "ok"; sentence = where ? `Bestätigt: ${where}.` : "Bestätigt. Du bist noch keinem Platz zugeteilt."; }
  else if (mine.status === "ersatz") { cls = "ok"; sentence = "Du stehst auf der Ersatzbank und springst ein, wenn ein Platz frei wird."; }
  else { cls = "nein"; sentence = "Deine Anmeldung wurde abgelehnt."; }
  return (
    <div className={`meinstand ${cls}`}>
      <p>{sentence}</p>
      {mine.status !== "bestaetigt" && where && <p className="klein leise">Gewünscht: {where}.</p>}
      {mine.offers.length > 0 && <p className="klein leise">Du bringst mit: {mine.offers.map((o) => o.name).join(", ")}.</p>}
      {mine.profileName && <p className="klein leise">{mine.profileName}{mine.profileDetail ? `, ${mine.profileDetail}` : ""}</p>}
      {mine.reason && <p className="klein">Grund: {mine.reason}</p>}
      <div className="reihe">
        {(open || mine.status === "bestaetigt" || mine.status === "ersatz") && (
          <button type="button" className="knopf schmal" onClick={onSignup}>{mine.status === "abgelehnt" ? "Neu anmelden" : "Anmeldung ändern"}</button>
        )}
        {mine.status !== "abgelehnt" && (
          <button type="button" className="knopf schmal gefahr" onClick={() => { if (window.confirm("Wirklich abmelden? Dein Platz und ein mitgebrachtes Schiff werden freigegeben.")) onWithdraw(); }}>Abmelden</button>
        )}
      </div>
    </div>
  );
}

function CoveragePanel({ view, pack, run, onError }: { view: EventView; pack: PackPublic; run: Run; onError: (m: string) => void }) {
  const base = `/api/events/${view.event.id}`;
  const [proposals, setProposals] = useState<Proposal[] | null>(null);
  return (
    <>
      {view.needs.length === 0 && <p className="leise">{view.canAdmin ? "Noch kein Bedarf. Lege unter „Verwalten“ einen an." : "Für dieses Event ist kein Bedarf hinterlegt."}</p>}
      {view.needs.map((n) => (
        <BedarfZeile key={n.id} label={n.label} placeLabel={n.placeLabel} c={n.coverage}>
          {view.canAdmin && (
            <button type="button" className="knopf schmal gefahr" onClick={() => { if (window.confirm(`Bedarf „${n.label}“ entfernen? Leere Plätze dieses Bedarfs verschwinden, besetzte bleiben.`)) void run("DELETE", `${base}/needs/${n.id}`); }}>
              Bedarf entfernen
            </button>
          )}
        </BedarfZeile>
      ))}
      {view.crew.soll > 0 && (
        <div className="bedarf">
          <p className="klein leise">Alle Plätze der Aufstellung: {view.crew.besetzt} von {view.crew.soll} besetzt.</p>
        </div>
      )}
      {view.canOrganize && (
        <div className="bedarf stapel">
          {view.hints.map((h, i) => (
            <div key={i} className="hinweis">{h.text}</div>
          ))}
          {proposals === null ? (
            <button
              type="button"
              className="knopf"
              onClick={() => api<{ proposals: Proposal[] }>("POST", `${base}/autofill`, { apply: false }).then((r) => setProposals(r.proposals)).catch((e) => onError(message(e)))}
            >
              Freie Plätze verteilen
            </button>
          ) : proposals.length === 0 ? (
            <div className="stapel">
              <p className="leise">Kein Vorschlag: Entweder ist niemand ohne Platz bestätigt, oder es gibt keinen passenden freien Platz.</p>
              <button type="button" className="knopf schmal" onClick={() => setProposals(null)}>Schließen</button>
            </div>
          ) : (
            <div className="stapel">
              <h4>Vorschlag</h4>
              <ul>
                {proposals.map((p) => (
                  <li key={p.signupId}>{p.username}: {p.nodeName} {p.slotLabel}</li>
                ))}
              </ul>
              <div className="reihe">
                <button type="button" className="knopf" onClick={() => void run("POST", `${base}/autofill`, { apply: true }).then(() => setProposals(null))}>Vorschlag übernehmen</button>
                <button type="button" className="knopf" onClick={() => setProposals(null)}>Verwerfen</button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}

export function EventPage() {
  const { id } = useParams();
  const { session } = useSession();
  const [view, setView] = useState<EventView | null>(null);
  const [error, setError] = useState<{ text: string; status: number } | null>(null);
  const [notice, setNotice] = useState("");
  const [placing, setPlacing] = useState<Placing>(null);
  const [showForm, setShowForm] = useState(false);
  const [tab, setTab] = useState<"anmeldungen" | "aufstellung" | "deckung">("aufstellung");
  const pack = usePack(view?.event.gameId);

  useEffect(() => {
    let alive = true;
    setView(null);
    setError(null);
    api<EventView>("GET", `/api/events/${id}`)
      .then((v) => alive && setView(v))
      .catch((e) => alive && setError({ text: message(e), status: e instanceof ApiFailure ? e.status : 0 }));
    return () => {
      alive = false;
    };
  }, [id, session?.user?.id]);

  const run: Run = useCallback(async (method, path, body) => {
    try {
      const v = await api<EventView>(method, path, body);
      if (v && typeof v === "object" && "event" in v) setView(v);
      setNotice("");
      return true;
    } catch (e) {
      setNotice(message(e));
      return false;
    }
  }, []);

  // Escape leaves place mode.
  useEffect(() => {
    if (!placing) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setPlacing(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [placing]);

  if (error) {
    return (
      <div className="tafel">
        <h2>{error.status === 401 ? "Bitte anmelden" : "Event nicht verfügbar"}</h2>
        <p>{error.status === 401 ? "Dieses Event ist nur für Mitglieder sichtbar. Melde dich oben an." : error.text}</p>
        <Link className="knopf" to="/">Zu den Events</Link>
      </div>
    );
  }
  if (!view || !pack) return <p className="leise">Lade Event …</p>;

  const base = `/api/events/${view.event.id}`;
  const shared = { view, pack, organize: view.canOrganize, placing, run, onPlaced: () => setPlacing(null) };
  const submitSignup = async (input: SignupInput) => {
    const ok = await run("PUT", `${base}/signup`, input);
    if (ok) setShowForm(false);
    return ok;
  };

  const lineup = (
    <section className="tafel sp-aufstellung">
      <h3>Aufstellung</h3>
      <Lineup {...shared} />
      {view.canOrganize && pack.manualNodeTypes.length > 0 && (
        <details className="werkzeug">
          <summary>Element auf oberster Ebene hinzufügen</summary>
          <div className="formular breit"><AddNode s={shared} types={pack.manualNodeTypes} parentId={null} /></div>
        </details>
      )}
    </section>
  );
  const coverage = (
    <section className="tafel sp-deckung">
      <h3>{view.canOrganize ? "Deckung" : "Was gebraucht wird"}</h3>
      <CoveragePanel view={view} pack={pack} run={run} onError={setNotice} />
    </section>
  );

  return (
    <div data-game={view.event.gameId} className="stapel">
      {notice && <p className="meldung" role="alert">{notice}</p>}
      {placing && (
        <div className="platzieren" role="status">
          <span>{placing.username} einteilen: wähle einen markierten freien Platz. Escape bricht ab.</span>
          <button type="button" className="knopf schmal" onClick={() => setPlacing(null)}>Abbrechen</button>
        </div>
      )}

      <header className="band">
        <div className="band-text">
          <div className="spiel">{pack.name}, {view.event.guildName}</div>
          <h1>{view.event.title}</h1>
          <dl className="eckdaten">
            <div><dt>Wann</dt><dd>{formatWhen(view.event.startsAt)}</dd></div>
            {view.event.location && <div><dt>Wo</dt><dd>{view.event.location}</dd></div>}
            {view.event.createdBy && <div><dt>Leitung</dt><dd>{view.event.createdBy}</dd></div>}
            <div><dt>Stand</dt><dd>{EVENT_STATUS_LABEL[view.event.status] ?? view.event.status}</dd></div>
          </dl>
        </div>
        {view.total.soll > 0 && (
          <div className="band-zahl">
            <p><strong>{view.total.besetzt}</strong> von {view.total.soll} Plätzen besetzt</p>
            <Belegung c={view.total} />
          </div>
        )}
      </header>

      <div className="kopf-raster">
        {showForm ? (
          <SignupForm view={view} pack={pack} onSubmit={submitSignup} onCancel={() => setShowForm(false)} />
        ) : (
          <MyStatus view={view} onQuick={() => void run("PUT", `${base}/signup`, { status: "angemeldet" })} onSignup={() => setShowForm(true)} onWithdraw={() => void run("DELETE", `${base}/signup`)} />
        )}
        {view.event.description && <section className="tafel"><h3>Worum es geht</h3><p className="beschreibung">{view.event.description}</p></section>}
      </div>

      {view.canOrganize ? (
        <>
          <section className="tafel">
            <div className="kopfzeile-seite">
              <h2>Planen</h2>
              <span className="klein leise">Du bist hier {ROLE_LABEL[view.role] ?? view.role}.</span>
            </div>
            {view.canAdmin ? <StatusControl view={view} run={run} primary={!showForm} /> : <p>Stand: <strong>{EVENT_STATUS_LABEL[view.event.status]}</strong></p>}
          </section>
          <div className="reiter" role="tablist" aria-label="Bereich">
            {(["anmeldungen", "aufstellung", "deckung"] as const).map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} className={`knopf schmal${tab === t ? " aktiv" : ""}`} onClick={() => setTab(t)}>
                {t === "anmeldungen" ? `Anmeldungen (${view.signups.length})` : t === "aufstellung" ? "Aufstellung" : "Deckung"}
              </button>
            ))}
          </div>
          <div className="spalten" data-reiter={tab}>
            <section className="tafel sp-anmeldungen">
              <h3>Anmeldungen</h3>
              <SignupList view={view} pack={pack} run={run} placing={placing} setPlacing={(p) => { setPlacing(p); if (p) setTab("aufstellung"); }} />
              <AddMember key={view.event.id} view={view} pack={pack} run={run} />
            </section>
            {lineup}
            {coverage}
          </div>
          {view.canAdmin && <EventAdmin key={view.event.id} view={view} pack={pack} run={run} />}
        </>
      ) : (
        <div className="zwei">
          {lineup}
          <div className="stapel">
            {coverage}
            {view.role !== "gast" && (
              <section className="tafel">
                <h3>Wer dabei ist</h3>
                <Participants view={view} />
              </section>
            )}
          </div>
        </div>
      )}
      <p className="klein leise">{pack.dataNote}</p>
    </div>
  );
}
