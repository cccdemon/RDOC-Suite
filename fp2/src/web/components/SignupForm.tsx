import { useEffect, useState } from "react";
import { api } from "../api";
import type { EventView, PackPublic, ProfileEntryDto, SignupInput } from "../../shared/types";

type Mode = "einteilen" | "platz" | "angebot";

/**
 * Signing up with a choice. The quick way ("Ich bin dabei") needs no form at
 * all; this one is for people who bring a ship or want a certain place.
 * Three cards, one question each, everything else is optional and folded away.
 */
export function SignupForm({ view, pack, onSubmit, onCancel }: { view: EventView; pack: PackPublic; onSubmit: (input: SignupInput) => Promise<boolean>; onCancel: () => void }) {
  const mine = view.mySignup;
  const active = !!mine && mine.status !== "abgemeldet" && mine.status !== "abgelehnt";
  const decided = mine?.status === "bestaetigt" || mine?.status === "ersatz";
  const rules = pack.signup;
  const [entries, setEntries] = useState<ProfileEntryDto[]>([]);
  const [maybe, setMaybe] = useState(mine?.status === "vorlaeufig");
  const [mode, setMode] = useState<Mode>(rules.offerNode && mine?.offers.length ? "angebot" : mine?.wishSlotId ? "platz" : rules.offerNode ? "angebot" : "einteilen");
  const [wishRole, setWishRole] = useState(mine?.wishRole ?? "");
  const [wishSlotId, setWishSlotId] = useState(mine?.wishSlotId ?? "");
  const [shipSource, setShipSource] = useState("");
  const [customName, setCustomName] = useState("");
  const [customKlass, setCustomKlass] = useState(pack.klasses[0]?.key ?? "");
  const [selfPilot, setSelfPilot] = useState(true);
  const [note, setNote] = useState(mine?.note ?? "");
  const [late, setLate] = useState(mine?.lateMinutes != null ? String(mine.lateMinutes) : "");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    api<ProfileEntryDto[]>("GET", "/api/profile")
      .then((all) => {
        if (!alive) return;
        const own = all.filter((e) => e.gameId === view.event.gameId);
        setEntries(own);
        // Someone with exactly one saved ship most likely brings that one.
        if (own.length === 1 && own[0]) setShipSource((cur) => cur || `eigen:${own[0]!.id}`);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [view.event.gameId]);

  const nodeById = new Map(view.nodes.map((n) => [n.id, n]));
  const freeSlots = view.slots.filter((s) => s.active && (!s.occupant || s.id === mine?.wishSlotId) && nodeById.get(s.nodeId)?.status !== "angeboten");
  const lateMinutes = late.trim() === "" ? null : Math.max(0, Math.min(600, Math.round(Number(late)) || 0));

  function build(): SignupInput {
    const input: SignupInput = { status: maybe ? "vorlaeufig" : "angemeldet", note, lateMinutes, profileEntryId: null, wishRole: null, wishSlotId: null, offer: null };
    if (mode === "angebot" && rules.offerNode) {
      if (shipSource.startsWith("eigen:")) {
        const entry = entries.find((e) => e.id === shipSource.slice(6));
        input.offer = { catalogKey: String(entry?.data.catalogKey ?? ""), selfPilot };
        input.profileEntryId = entry?.id ?? null;
      } else if (shipSource === "frei") {
        input.offer = { customName, customKlass, selfPilot };
      } else {
        input.offer = { catalogKey: shipSource, selfPilot };
      }
    } else if (mode === "platz" && rules.wishSlot) {
      input.wishSlotId = wishSlotId || null;
    } else {
      input.wishRole = wishRole || null;
    }
    return input;
  }

  const offerIncomplete = mode === "angebot" && (shipSource === "" || (shipSource === "frei" && !customName.trim()));
  const blocked = busy || (!decided && (offerIncomplete || (mode === "platz" && !wishSlotId)));
  const card = (value: Mode, title: string, text: string) => (
    <label className={`karte${mode === value ? " gewaehlt" : ""}`}>
      <input type="radio" name="mode" checked={mode === value} onChange={() => setMode(value)} />
      <span>
        <strong>{title}</strong>
        <small>{text}</small>
      </span>
    </label>
  );

  return (
    <form
      className="tafel formular breit"
      onSubmit={(e) => {
        e.preventDefault();
        setBusy(true);
        void onSubmit(build()).finally(() => setBusy(false));
      }}
    >
      <h3>{active ? "Anmeldung ändern" : "Anmelden"}</h3>
      {decided && <p className="hinweis">Deine Anmeldung ist schon entschieden. Du kannst noch Notiz und Verspätung ändern; alles Weitere klärt die Leitung.</p>}

      {!decided && (
        <>
          <fieldset className="wahlkarten">
            <legend>Wie machst du mit?</legend>
            {rules.offerNode && card("angebot", "Ich bringe ein Schiff mit", "Du stellst das Schiff, andere können bei dir einsteigen.")}
            {rules.wishSlot && card("platz", "Ich nehme einen freien Platz", "Du suchst dir einen Platz in der Aufstellung aus.")}
            {card("einteilen", "Teilt mich ein", "Die Leitung setzt dich dorthin, wo jemand fehlt.")}
          </fieldset>

          {mode === "angebot" && rules.offerNode && (
            <>
              <label>
                Welches Schiff?
                <select value={shipSource} onChange={(e) => setShipSource(e.target.value)}>
                  <option value="">Bitte wählen</option>
                  {entries.length > 0 && (
                    <optgroup label="Meine Schiffe">
                      {entries.map((e) => (
                        <option key={e.id} value={`eigen:${e.id}`}>{e.name}</option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label="Alle Schiffe">
                    {pack.catalog.map((c) => (
                      <option key={c.key} value={c.key}>{c.name} ({c.klassLabel}, {c.seats} {c.seats === 1 ? "Platz" : "Plätze"})</option>
                    ))}
                  </optgroup>
                  <option value="frei">Steht nicht in der Liste</option>
                </select>
              </label>
              {shipSource === "frei" && (
                <div className="reihe">
                  <label>Name des Schiffs<input value={customName} maxLength={60} onChange={(e) => setCustomName(e.target.value)} /></label>
                  <label>
                    Klasse
                    <select value={customKlass} onChange={(e) => setCustomKlass(e.target.value)}>
                      {pack.klasses.map((k) => (
                        <option key={k.key} value={k.key}>{k.label}</option>
                      ))}
                    </select>
                  </label>
                </div>
              )}
              <label className="wahl"><input type="checkbox" checked={selfPilot} onChange={(e) => setSelfPilot(e.target.checked)} />Ich fliege selbst. Ein Schiff ohne Pilot zählt nicht.</label>
            </>
          )}

          {mode === "platz" && rules.wishSlot && (
            <label>
              Welcher Platz?
              {freeSlots.length === 0 ? (
                <span className="hinweis">Im Moment ist kein Platz frei. Bring ein Schiff mit oder lass dich einteilen.</span>
              ) : (
                <select value={wishSlotId} onChange={(e) => setWishSlotId(e.target.value)}>
                  <option value="">Bitte wählen</option>
                  {freeSlots.map((s) => (
                    <option key={s.id} value={s.id}>{nodeById.get(s.nodeId)?.name}: {s.label}</option>
                  ))}
                </select>
              )}
            </label>
          )}

          {mode === "einteilen" && rules.roleChoice.length > 0 && (
            <label>
              Was machst du am liebsten?
              <select value={wishRole} onChange={(e) => setWishRole(e.target.value)}>
                <option value="">Egal</option>
                {rules.roleChoice.map((r) => (
                  <option key={r} value={r}>{pack.slotKinds[r]?.label ?? r}</option>
                ))}
              </select>
            </label>
          )}

          <label className="wahl"><input type="checkbox" checked={maybe} onChange={(e) => setMaybe(e.target.checked)} />Ich bin noch nicht sicher, ob ich kann.</label>
        </>
      )}

      <details className="werkzeug" open={decided || !!note || !!late}>
        <summary>Verspätung oder Notiz angeben</summary>
        <div className="formular breit">
          <label>
            Ich komme später, in Minuten
            <input type="number" min={0} max={600} value={late} onChange={(e) => setLate(e.target.value)} />
          </label>
          <label>
            Notiz an die Leitung
            <textarea value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} />
          </label>
        </div>
      </details>

      <div className="reihe">
        <button type="submit" className="knopf haupt" disabled={blocked}>{active ? "Änderung speichern" : "Anmelden"}</button>
        <button type="button" className="knopf" onClick={onCancel}>Abbrechen</button>
      </div>
    </form>
  );
}
