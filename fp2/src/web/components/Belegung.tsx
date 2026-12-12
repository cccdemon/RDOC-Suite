import type { ReactNode } from "react";
import type { Coverage } from "../../shared/types";

const MAX_FIELDS = 60;

/** "2 von 6", never a bare percentage. */
export function coverageText(c: Coverage): string {
  return `${c.besetzt} von ${c.soll}${c.ueber > 0 ? `, ${c.ueber} über` : ""}`;
}

export function coverageLabel(c: Coverage): string {
  const parts = [`${c.besetzt} besetzt`];
  if (c.angefragt) parts.push(`${c.angefragt} warten auf Bestätigung`);
  if (c.unvollstaendig) parts.push(`${c.unvollstaendig} da, aber unvollständig`);
  parts.push(`${c.offen} frei`);
  return parts.join(", ");
}

/** One field per place: filled, waiting (hatched), incomplete (dashed), free. */
export function Belegung({ c }: { c: Coverage }) {
  const total = Math.max(c.soll, c.besetzt + c.angefragt);
  if (total === 0 || total > MAX_FIELDS) return null;
  const fields: string[] = [];
  for (let i = 0; i < c.besetzt; i++) fields.push("ok");
  for (let i = 0; i < c.angefragt; i++) fields.push("wartet");
  for (let i = 0; i < Math.min(c.unvollstaendig, total - fields.length); i++) fields.push("fehlt");
  while (fields.length < total) fields.push("");
  return (
    <ul className="belegung" aria-label={coverageLabel(c)}>
      {fields.map((f, i) => (
        <li key={i} className={f} />
      ))}
    </ul>
  );
}

export function BedarfZeile({ label, placeLabel, c, children }: { label: string; placeLabel: string; c: Coverage; children?: ReactNode }) {
  return (
    <div className="bedarf">
      <div className="kopfzeile">
        <span>{label}</span>
        <span className="zahl">{coverageText(c)}</span>
      </div>
      <Belegung c={c} />
      <p className="klein leise">
        {placeLabel}: {coverageLabel(c)}.
      </p>
      {children}
    </div>
  );
}
