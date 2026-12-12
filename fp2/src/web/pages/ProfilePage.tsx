import { useEffect, useState } from "react";
import { api, message } from "../api";
import { usePack, useSession } from "../state";
import type { PackPublic, ProfileEntryDto, ProfileField } from "../../shared/types";

function Field({ field, values, onChange }: { field: ProfileField; values: Record<string, string>; onChange: (v: string) => void }) {
  const value = values[field.key] ?? "";
  if (field.type === "select" || field.type === "dependent") {
    const options = field.type === "select" ? field.options : (field.options[values[field.dependsOn] ?? ""] ?? []);
    return (
      <label>
        {field.label}{field.required ? "" : " (optional)"}
        <select value={value} onChange={(e) => onChange(e.target.value)} required={field.required} disabled={options.length === 0}>
          <option value="">{options.length === 0 ? "Zuerst oben wählen" : field.required ? "Bitte wählen" : "keine"}</option>
          {options.map((o) => (
            <option key={o.key} value={o.key}>{o.label}</option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <label>
      {field.label}{field.required ? "" : " (optional)"}
      <input type={field.type === "number" ? "number" : "text"} value={value} onChange={(e) => onChange(e.target.value)} required={field.required} />
    </label>
  );
}

function GameSection({ pack, entries, reload }: { pack: PackPublic; entries: ProfileEntryDto[]; reload: () => void }) {
  const [name, setName] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [catalogKey, setCatalogKey] = useState("");
  const [error, setError] = useState("");
  const p = pack.profile;

  const add = () => {
    setError("");
    const data: Record<string, unknown> = p.fromCatalog ? { catalogKey } : { ...values };
    api("POST", "/api/profile", { gameId: pack.id, name, data })
      .then(() => { setName(""); setValues({}); setCatalogKey(""); reload(); })
      .catch((e) => setError(message(e)));
  };

  return (
    <section className="tafel" data-game={pack.id}>
      <h2>{pack.name}: {p.labelPlural}</h2>
      {entries.length === 0 ? (
        <p className="leise">Noch kein Eintrag. {pack.signup.profileRequired ? `Zum Anmelden brauchst du einen ${p.label}.` : `Eigene ${p.labelPlural} kannst du beim Anmelden schneller auswählen.`}</p>
      ) : (
        <table className="tabelle">
          <tbody>
            {entries.map((e) => (
              <tr key={e.id}>
                <td><strong>{e.name}</strong></td>
                <td>{e.detail}</td>
                <td>
                  <button type="button" className="knopf schmal gefahr" onClick={() => { if (window.confirm(`${e.name} entfernen?`)) void api("DELETE", `/api/profile/${e.id}`).then(reload).catch((err) => setError(message(err))); }}>
                    Entfernen
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <form className="formular" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <h3>{p.label} hinzufügen</h3>
        {p.fromCatalog && (
          <label>
            {p.label}
            <select value={catalogKey} onChange={(e) => setCatalogKey(e.target.value)} required>
              <option value="">Bitte wählen</option>
              {pack.catalog.map((c) => (
                <option key={c.key} value={c.key}>{c.name} ({c.klassLabel})</option>
              ))}
            </select>
          </label>
        )}
        <label>
          {p.nameLabel}
          <input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} required={!p.fromCatalog} />
        </label>
        {p.fields.map((f) => (
          <Field
            key={f.key}
            field={f}
            values={values}
            onChange={(v) =>
              setValues((old) => {
                const next = { ...old, [f.key]: v };
                // A new class invalidates the picks that depend on it.
                for (const other of p.fields) if (other.type === "dependent" && other.dependsOn === f.key) delete next[other.key];
                return next;
              })
            }
          />
        ))}
        <button type="submit" className="knopf haupt">{p.label} speichern</button>
        {error && <p className="fehler" role="alert">{error}</p>}
      </form>
      <p className="klein leise">{pack.dataNote}</p>
    </section>
  );
}

function PackLoader({ id, entries, reload }: { id: string; entries: ProfileEntryDto[]; reload: () => void }) {
  const pack = usePack(id);
  if (!pack) return null;
  return <GameSection pack={pack} entries={entries.filter((e) => e.gameId === id)} reload={reload} />;
}

export function ProfilePage() {
  const { session } = useSession();
  const [entries, setEntries] = useState<ProfileEntryDto[]>([]);
  const [error, setError] = useState("");
  const reload = () => void api<ProfileEntryDto[]>("GET", "/api/profile").then(setEntries).catch((e) => setError(message(e)));
  useEffect(() => {
    if (session?.user) reload();
  }, [session?.user?.id]);

  if (!session?.user) return <p>Bitte melde dich an, um dein Profil zu sehen.</p>;
  return (
    <>
      <h1>Profil</h1>
      <p className="leise">Was du pro Spiel mitbringst. Die Einträge gelten auf allen deinen Servern.</p>
      {error && <p className="fehler" role="alert">{error}</p>}
      {session.packs.map((p) => (
        <PackLoader key={p.id} id={p.id} entries={entries} reload={reload} />
      ))}
    </>
  );
}
