import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, message } from "../api";
import { EVENT_STATUS_LABEL, formatWhen, useSession } from "../state";
import { Belegung } from "../components/Belegung";
import { statusMark } from "../components/SignupList";
import type { EventListItem } from "../../shared/types";

export function EventsPage() {
  const { session } = useSession();
  const [events, setEvents] = useState<EventListItem[] | null>(null);
  const [error, setError] = useState("");
  const [game, setGame] = useState("");

  useEffect(() => {
    let alive = true;
    api<EventListItem[]>("GET", "/api/events")
      .then((e) => alive && setEvents(e))
      .catch((e) => alive && setError(message(e)));
    return () => {
      alive = false;
    };
  }, [session?.user?.id]);

  const canPlan = !!session?.user && (session.user.platformAdmin || session.memberships.some((m) => m.role === "eventadmin"));
  const packName = (id: string) => session?.packs.find((p) => p.id === id)?.name ?? id;
  const shown = (events ?? []).filter((e) => !game || e.gameId === game);

  return (
    <>
      <div className="kopfzeile-seite">
        <h1>Events</h1>
        <div className="reihe">
          {(session?.packs.length ?? 0) > 1 && (
            <select aria-label="Spiel" value={game} onChange={(e) => setGame(e.target.value)}>
              <option value="">Alle Spiele</option>
              {(session?.packs ?? []).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          )}
          {canPlan && <Link className="knopf haupt" to="/events/neu">Event planen</Link>}
        </div>
      </div>
      {error && <p className="fehler" role="alert">{error}</p>}
      {events === null && !error && <p className="leise">Lade Events …</p>}
      {events !== null && shown.length === 0 && (
        <div className="tafel">
          <h3>Keine anstehenden Events</h3>
          <p className="leise">
            {canPlan
              ? "Plane das erste Event: Spiel wählen, Termin setzen, Bedarf festlegen."
              : session?.user
                ? session.memberships.length === 0
                  ? "Du bist auf keinem Server, der diese Instanz nutzt. Unter „Server“ kannst du einen Discord-Server aktivieren, den du verwaltest."
                  : "Sobald ein Eventadmin deines Servers ein Event öffnet, steht es hier."
                : "Melde dich an, um die Events deiner Server zu sehen."}
          </p>
        </div>
      )}
      <div className="eventliste">
        {shown.map((e) => (
          <Link key={e.id} to={`/events/${e.id}`} className="eventzeile" data-game={e.gameId}>
            <div className="datum" aria-hidden="true">
              <span className="tag">{new Date(e.startsAt).getDate()}</span>
              <span className="monat">{new Intl.DateTimeFormat("de-DE", { month: "short" }).format(new Date(e.startsAt))}</span>
            </div>
            <div className="inhalt">
              <h3>{e.title}</h3>
              <p>{formatWhen(e.startsAt)}{e.location ? `, ${e.location}` : ""}</p>
              <p className="klein leise">{packName(e.gameId)}, {e.guildName}. {EVENT_STATUS_LABEL[e.status] ?? e.status}.</p>
            </div>
            <div className="rechts">
              {e.total.soll > 0 ? <strong>{e.total.besetzt} von {e.total.soll} Plätzen besetzt</strong> : <span className="leise">noch kein Bedarf</span>}
              <Belegung c={e.total} />
              {e.myStatus && <div>Du: {statusMark(e.myStatus)}</div>}
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
