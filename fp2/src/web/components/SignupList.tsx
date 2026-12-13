import { useState } from "react";
import { api, message } from "../api";
import type { AddSignupInput, EventView, MemberOptionDto, PackPublic, SignupDto } from "../../shared/types";
import { DRAG_TYPE, type Placing, type Run } from "./Lineup";

const STATUS: Record<string, { cls: string; word: string }> = {
  angemeldet: { cls: "wartet", word: "wartet" },
  vorlaeufig: { cls: "wartet", word: "vielleicht" },
  bestaetigt: { cls: "ok", word: "bestätigt" },
  ersatz: { cls: "ok", word: "Ersatzbank" },
  abgelehnt: { cls: "nein", word: "abgelehnt" },
  abgemeldet: { cls: "frei", word: "abgemeldet" },
};

export function statusMark(status: string) {
  const s = STATUS[status] ?? { cls: "frei", word: status };
  return <span className={`marke ${s.cls}`}>{s.word}</span>;
}

function describe(s: SignupDto, view: EventView, pack: PackPublic): string {
  const parts: string[] = [];
  if (s.profileName) parts.push(s.profileDetail ? `${s.profileName} (${s.profileDetail})` : s.profileName);
  if (s.offers.length) parts.push(`bringt mit: ${s.offers.map((o) => o.name).join(", ")}`);
  if (s.wishSlotId) {
    const slot = view.slots.find((x) => x.id === s.wishSlotId);
    const node = slot ? view.nodes.find((n) => n.id === slot.nodeId) : undefined;
    if (slot) parts.push(`wünscht sich: ${node?.name ?? ""} ${slot.label}`.trim());
  } else if (s.wishRole) parts.push(`als ${pack.slotKinds[s.wishRole]?.label ?? s.wishRole}`);
  else if (!s.offers.length) parts.push("lässt sich einteilen");
  if (s.lateMinutes) parts.push(`kommt ${s.lateMinutes} Minuten später`);
  if (s.addedBy) parts.push(`Eingetragen von ${s.addedBy}`);
  return parts.join(". ") + ".";
}

type Props = { view: EventView; pack: PackPublic; run: Run; placing: Placing; setPlacing: (p: Placing) => void };

function Row({ s, p, canPlace }: { s: SignupDto; p: Props; canPlace: boolean }) {
  const base = `/api/events/${p.view.event.id}/signups/${s.id}/decision`;
  const decide = (decision: string) => {
    let reason: string | undefined;
    if (decision === "abgelehnt") {
      const text = window.prompt(`Grund für die Ablehnung von ${s.username} (optional, die Person sieht ihn):`, "");
      if (text === null) return;
      reason = text.trim() || undefined;
    }
    void p.run("POST", base, { decision, reason });
  };
  const active = p.placing?.signupId === s.id;
  return (
    <div
      className="anmeldung"
      draggable={canPlace}
      onDragStart={canPlace ? (e) => { e.dataTransfer.setData(DRAG_TYPE, s.id); e.dataTransfer.effectAllowed = "move"; } : undefined}
    >
      <div className="oben">
        <strong className="name"><span className="kopf" aria-hidden="true">{s.username.slice(0, 1).toUpperCase()}</span>{s.username}</strong>
        {statusMark(s.status)}
      </div>
      <p className="angebot">{describe(s, p.view, p.pack)}</p>
      {s.note && <p className="angebot">Notiz: {s.note}</p>}
      {s.reason && <p className="angebot">Grund: {s.reason}</p>}
      <div className="reihe">
        {s.status !== "bestaetigt" && s.status !== "abgemeldet" && (
          <button type="button" className="knopf schmal ja" onClick={() => decide("bestaetigt")}>Bestätigen</button>
        )}
        {canPlace && (
          <button type="button" className={`knopf schmal${active ? " aktiv" : ""}`} aria-pressed={active} onClick={() => p.setPlacing(active ? null : { signupId: s.id, username: s.username })}>
            {active ? "Einteilen abbrechen" : "Einteilen"}
          </button>
        )}
        {s.status !== "ersatz" && s.status !== "abgemeldet" && s.status !== "abgelehnt" && (
          <button type="button" className="knopf schmal" onClick={() => decide("ersatz")}>Ersatzbank</button>
        )}
        {s.status !== "abgelehnt" && s.status !== "abgemeldet" && (
          <button type="button" className="knopf schmal gefahr" onClick={() => decide("abgelehnt")}>Ablehnen</button>
        )}
      </div>
    </div>
  );
}

/** Organizer view: every signup, grouped by what has to happen next. */
export function SignupList(p: Props) {
  const all = p.view.signups;
  const groups: Array<{ title: string; rows: SignupDto[]; canPlace: boolean; hint?: string }> = [
    { title: "Warten auf deine Entscheidung", rows: all.filter((s) => s.status === "angemeldet" || s.status === "vorlaeufig"), canPlace: true },
    { title: "Bestätigt, noch ohne Platz", rows: all.filter((s) => s.status === "bestaetigt" && !s.placed), canPlace: true, hint: "Zieh einen Namen auf einen freien Platz oder drücke „Einteilen“." },
    { title: "Bestätigt und eingeteilt", rows: all.filter((s) => s.status === "bestaetigt" && s.placed), canPlace: true },
    { title: "Ersatzbank", rows: all.filter((s) => s.status === "ersatz"), canPlace: true },
    { title: "Abgelehnt oder abgemeldet", rows: all.filter((s) => s.status === "abgelehnt" || s.status === "abgemeldet"), canPlace: false },
  ];
  if (all.length === 0) return <p className="leise">Noch hat sich niemand angemeldet. Öffne die Anmeldung und teile den Link zum Event.</p>;
  const waiting = groups[0]!.rows.length;
  return (
    <div>
      {waiting > 1 && (
        <button type="button" className="knopf ja voll" onClick={() => void p.run("POST", `/api/events/${p.view.event.id}/signups/confirm-all`)}>
          Alle {waiting} bestätigen
        </button>
      )}
      {groups.filter((g) => g.rows.length > 0).map((g) => (
        <section key={g.title}>
          <p className="gruppe-titel">{g.title} ({g.rows.length})</p>
          {g.hint && <p className="klein leise">{g.hint}</p>}
          {g.rows.map((s) => (
            <Row key={s.id} s={s} p={p} canPlace={g.canPlace} />
          ))}
        </section>
      ))}
    </div>
  );
}

/** Member view: who is taking part, without notes or decisions. */
export function Participants({ view }: { view: EventView }) {
  if (view.signups.length === 0) return <p className="leise">Noch hat sich niemand angemeldet.</p>;
  return (
    <table className="tabelle">
      <thead>
        <tr><th>Wer</th><th>Womit</th><th>Stand</th></tr>
      </thead>
      <tbody>
        {view.signups.map((s) => (
          <tr key={s.id}>
            <td>{s.username}</td>
            <td>{[s.profileName, ...s.offers.map((o) => o.name)].filter(Boolean).join(", ")}</td>
            <td>{statusMark(s.status)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Organizer enters a server member who did not sign up themselves. */
export function AddMember({ view, pack, run }: { view: EventView; pack: PackPublic; run: Run }) {
  const base = `/api/events/${view.event.id}`;
  const [members, setMembers] = useState<MemberOptionDto[] | null>(null);
  const [userId, setUserId] = useState("");
  const [entryId, setEntryId] = useState("");
  const [role, setRole] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const load = () => api<MemberOptionDto[]>("GET", `${base}/members`).then(setMembers).catch((e) => setError(message(e)));
  const member = members?.find((m) => m.userId === userId);
  const roles = pack.signup.roleChoice;

  const submit = async () => {
    if (!member) return;
    const input: AddSignupInput = { userId: member.userId, profileEntryId: member.entries.some((e) => e.id === entryId) ? entryId : null, wishRole: role || null, note };
    if (await run("POST", `${base}/signups`, input)) {
      setUserId("");
      setEntryId("");
      setRole("");
      setNote("");
      void load();
    }
  };

  return (
    <details className="werkzeug" onToggle={(e) => { if ((e.currentTarget as HTMLDetailsElement).open) void load(); }}>
      <summary>Person eintragen</summary>
      {error && <p className="fehler">{error}</p>}
      {members === null ? (
        <p className="leise">Lade …</p>
      ) : members.length === 0 ? (
        <p className="leise">Alle bekannten Mitglieder sind schon angemeldet. Bekannt ist, wer sich hier mindestens einmal mit Discord angemeldet hat.</p>
      ) : (
        <form className="formular" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
          <label>
            Mitglied
            <select value={userId} onChange={(e) => { setUserId(e.target.value); setEntryId(""); }} required>
              <option value="">Bitte wählen</option>
              {members.map((m) => (
                <option key={m.userId} value={m.userId}>{m.username}</option>
              ))}
            </select>
          </label>
          {pack.signup.profileRequired && member && (
            <label>
              {pack.profile.label}
              <select value={entryId} onChange={(e) => setEntryId(e.target.value)}>
                <option value="">noch offen</option>
                {member.entries.map((en) => (
                  <option key={en.id} value={en.id}>{en.name}{en.detail ? ` (${en.detail})` : ""}</option>
                ))}
              </select>
            </label>
          )}
          {roles.length > 0 && (
            <label>
              Rolle
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="">lässt sich einteilen</option>
                {roles.map((r) => (
                  <option key={r} value={r}>{pack.slotKinds[r]?.label ?? r}</option>
                ))}
              </select>
            </label>
          )}
          <label>Notiz<input value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} /></label>
          <button type="submit" className="knopf" disabled={!member}>Eintragen und bestätigen</button>
          <p className="klein leise">Die Person ist damit bestätigt und kann eingeteilt werden. Zur Auswahl steht, wer sich hier mindestens einmal mit Discord angemeldet hat.</p>
        </form>
      )}
    </details>
  );
}
