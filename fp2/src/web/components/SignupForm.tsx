import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import type { EventView, PackPublic, ProfileEntryDto, SignupInput } from "../../shared/types";

type Mode = "einteilen" | "platz" | "angebot";

/** One form for every way in. The game pack decides which fields appear. */
export function SignupForm({ view, pack, onSubmit, onCancel }: { view: EventView; pack: PackPublic; onSubmit: (input: SignupInput) => Promise<boolean>; onCancel: () => void }) {
  const mine = view.mySignup;
  const decided = mine?.status === "bestaetigt" || mine?.status === "ersatz";
  const rules = pack.signup;
  const [entries, setEntries] = useState<ProfileEntryDto[] | null>(null);
  const [status, setStatus] = useState<"angemeldet" | "vorlaeufig">(mine?.status === "vorlaeufig" ? "vorlaeufig" : "angemeldet");
  const [mode, setMode] = useState<Mode>(rules.offerNode && mine?.offers.length ? "angebot" : mine?.wishSlotId ? "platz" : "einteilen");
  const [profileEntryId, setProfileEntryId] = useState(mine?.profileEntryId ?? "");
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
        if (rules.profileRequired && !profileEntryId && own[0]) setProfileEntryId(own[0].id);
      })
      .catch(() => alive && setEntries([]));
    return () => {
      alive = false;
    };
    // Loaded once per form; later picks must not be overwritten.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view.event.gameId]);

  const nodeById = new Map(view.nodes.map((n) => [n.id, n]));
  const freeSlots = view.slots.filter((s) => s.active && (!s.occupant || s.id === mine?.wishSlotId) && nodeById.get(s.nodeId)?.status !== "angeboten");
  const lateMinutes = late.trim() === "" ? null : Math.max(0, Math.min(600, Math.round(Number(late)) || 0));

  function build(): SignupInput {
    const input: SignupInput = { status, note, lateMinutes, profileEntryId: profileEntryId || null, wishRole: wishRole || null, wishSlotId: null, offer: null };
    if (rules.offerNode && mode === "angebot") {
      if (shipSource.startsWith("eigen:")) {
        const entry = entries?.find((e) => e.id === shipSource.slice(6));
        input.offer = { catalogKey: String(entry?.data.catalogKey ?? ""), selfPilot };
        input.profileEntryId = entry?.id ?? null;
      } else if (shipSource === "frei") {
        input.offer = { customName, customKlass, selfPilot };
      } else {
        input.offer = { catalogKey: shipSource, customName: customName || undefined, selfPilot };
      }
    } else if (rules.wishSlot && mode === "platz") {
      input.wishSlotId = wishSlotId || null;
    }
    return input;
  }

  const needsProfile = rules.profileRequired && entries !== null && entries.length === 0;
  const offerIncomplete = mode === "angebot" && rules.offerNode && (shipSource === "" || (shipSource === "frei" && !customName.trim()));
  const blocked = busy || needsProfile || (rules.profileRequired && !profileEntryId) || offerIncomplete || (mode === "platz" && rules.wishSlot && !wishSlotId);

  return (
    <form
      className="tafel formular breit"
      onSubmit={(e) => {
        e.preventDefault();
        setBusy(true);
        void onSubmit(build()).finally(() => setBusy(false));
      }}
    >
      <h3>{mine && mine.status !== "abgemeldet" && mine.status !== "abgelehnt" ? "Anmeldung ändern" : "Anmelden"}</h3>
      {decided && <p className="hinweis">Deine Anmeldung ist schon entschieden. Du kannst noch Notiz und Verspätung ändern; alles Weitere klärt die Leitung.</p>}

      {!decided && (
        <>
          <fieldset>
            <legend>Bist du sicher dabei?</legend>
            <label className="wahl"><input type="radio" name="status" checked={status === "angemeldet"} onChange={() => setStatus("angemeldet")} />Ja, ich bin dabei</label>
            <label className="wahl"><input type="radio" name="status" checked={status === "vorlaeufig"} onChange={() => setStatus("vorlaeufig")} />Vielleicht</label>
          </fieldset>

          {(rules.profileRequired || (!rules.offerNode && (entries?.length ?? 0) > 0)) && (
            <label>
              {pack.profile.label}
              {needsProfile ? (
                <span className="hinweis">Du hast noch keinen {pack.profile.label} angelegt. <Link to="/profil">Im Profil anlegen</Link>, dann hier anmelden.</span>
              ) : (
                <select value={profileEntryId} onChange={(e) => setProfileEntryId(e.target.value)} required={rules.profileRequired}>
                  {!rules.profileRequired && <option value="">keiner</option>}
                  {(entries ?? []).map((e) => (
                    <option key={e.id} value={e.id}>{e.name}{e.detail ? `, ${e.detail}` : ""}</option>
                  ))}
                </select>
              )}
            </label>
          )}

          {(rules.offerNode || rules.wishSlot) && (
            <fieldset>
              <legend>Wie möchtest du mitmachen?</legend>
              <label className="wahl"><input type="radio" name="mode" checked={mode === "einteilen"} onChange={() => setMode("einteilen")} />Die Leitung teilt mich ein</label>
              {rules.wishSlot && (
                <label className="wahl"><input type="radio" name="mode" checked={mode === "platz"} onChange={() => setMode("platz")} />Ich wünsche mir einen bestimmten Platz</label>
              )}
              {rules.offerNode && (
                <label className="wahl"><input type="radio" name="mode" checked={mode === "angebot"} onChange={() => setMode("angebot")} />{rules.offerLabel}</label>
              )}
            </fieldset>
          )}

          {mode === "platz" && rules.wishSlot && (
            <label>
              Platz
              {freeSlots.length === 0 ? (
                <span className="hinweis">Im Moment ist kein Platz frei. Lass dich einteilen oder bring ein Schiff mit.</span>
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

          {mode === "angebot" && rules.offerNode && (
            <>
              <label>
                Welches Schiff?
                <select value={shipSource} onChange={(e) => setShipSource(e.target.value)}>
                  <option value="">Bitte wählen</option>
                  {(entries ?? []).length > 0 && (
                    <optgroup label="Aus deinem Profil">
                      {(entries ?? []).map((e) => (
                        <option key={e.id} value={`eigen:${e.id}`}>{e.name}</option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label="Aus der Liste">
                    {pack.catalog.map((c) => (
                      <option key={c.key} value={c.key}>{c.name} ({c.klassLabel}, {c.seats} {c.seats === 1 ? "Platz" : "Plätze"})</option>
                    ))}
                  </optgroup>
                  <option value="frei">Steht nicht in der Liste</option>
                </select>
              </label>
              {shipSource === "frei" && (
                <div className="reihe">
                  <label>Name<input value={customName} maxLength={60} onChange={(e) => setCustomName(e.target.value)} /></label>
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
              <label className="wahl"><input type="checkbox" checked={selfPilot} onChange={(e) => setSelfPilot(e.target.checked)} />Ich steuere selbst. Ohne Pilot zählt das Schiff nicht.</label>
            </>
          )}

          {rules.roleChoice.length > 0 && mode !== "platz" && !(mode === "angebot" && rules.offerNode) && (
            <label>
              {rules.profileRequired ? "Rolle an diesem Abend" : "Bevorzugte Rolle (optional)"}
              <select value={wishRole} onChange={(e) => setWishRole(e.target.value)} required={rules.profileRequired}>
                <option value="">{rules.profileRequired ? "Bitte wählen" : "egal"}</option>
                {rules.roleChoice.map((r) => (
                  <option key={r} value={r}>{pack.slotKinds[r]?.label ?? r}</option>
                ))}
              </select>
            </label>
          )}
        </>
      )}

      <label>
        Ich komme später, in Minuten (optional)
        <input type="number" min={0} max={600} value={late} onChange={(e) => setLate(e.target.value)} />
      </label>
      <label>
        Notiz an die Leitung (optional)
        <textarea value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} />
      </label>
      <div className="reihe">
        <button type="submit" className="knopf haupt" disabled={blocked}>{mine && mine.status !== "abgemeldet" && mine.status !== "abgelehnt" ? "Änderung speichern" : "Anmelden"}</button>
        <button type="button" className="knopf" onClick={onCancel}>Abbrechen</button>
      </div>
    </form>
  );
}
