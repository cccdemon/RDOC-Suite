import type { NeedInput, PackPublic } from "../../shared/types";

/** How many places a need row creates. The same sentence the concept asks for: "3 × 2 = 6 Plätze". */
export function placesText(pack: PackPublic, need: NeedInput): string {
  const def = pack.needKinds.find((k) => k.key === need.kind);
  if (!def) return "";
  if (def.perNode) {
    const per = need.perNode ?? def.perNode.default;
    return `${need.count} × ${per} = ${need.count * per} ${def.placeLabel}`;
  }
  return `${need.count} ${def.placeLabel}`;
}

export function NeedFields({ pack, need, onChange }: { pack: PackPublic; need: NeedInput; onChange: (n: NeedInput) => void }) {
  const def = pack.needKinds.find((k) => k.key === need.kind) ?? pack.needKinds[0];
  if (!def) return null;
  return (
    <div className="reihe">
      <select
        aria-label="Art des Bedarfs"
        value={need.kind}
        onChange={(e) => {
          const next = pack.needKinds.find((k) => k.key === e.target.value);
          onChange({ kind: e.target.value, count: need.count, typeKey: next?.typeOptions?.[0]?.key ?? null, perNode: next?.perNode?.default ?? null });
        }}
      >
        {pack.needKinds.map((k) => (
          <option key={k.key} value={k.key}>{k.label}</option>
        ))}
      </select>
      {def.typeOptions && (
        <select aria-label="Klasse" value={need.typeKey ?? def.typeOptions[0]?.key ?? ""} onChange={(e) => onChange({ ...need, typeKey: e.target.value })}>
          {def.typeOptions.map((o) => (
            <option key={o.key} value={o.key}>{o.label}</option>
          ))}
        </select>
      )}
      <label>
        Anzahl
        <input type="number" min={1} max={60} value={need.count} onChange={(e) => onChange({ ...need, count: Math.max(1, Math.min(60, Number(e.target.value) || 1)) })} />
      </label>
      {def.perNode && (
        <label>
          {def.perNode.label}
          <input
            type="number"
            min={def.perNode.min}
            max={def.perNode.max}
            value={need.perNode ?? def.perNode.default}
            onChange={(e) => onChange({ ...need, perNode: Math.max(def.perNode!.min, Math.min(def.perNode!.max, Number(e.target.value) || def.perNode!.default)) })}
          />
        </label>
      )}
    </div>
  );
}

export function defaultNeed(pack: PackPublic): NeedInput {
  const def = pack.needKinds[0];
  return { kind: def?.key ?? "", count: 1, typeKey: def?.typeOptions?.[0]?.key ?? null, perNode: def?.perNode?.default ?? null };
}

export function NeedsEditor({ pack, needs, onChange }: { pack: PackPublic; needs: NeedInput[]; onChange: (n: NeedInput[]) => void }) {
  return (
    <div className="stapel">
      {needs.length === 0 && <p className="leise">Noch kein Bedarf. Ohne Bedarf weiß niemand, was gebraucht wird.</p>}
      {needs.map((need, i) => (
        <fieldset key={i}>
          <NeedFields pack={pack} need={need} onChange={(n) => onChange(needs.map((x, k) => (k === i ? n : x)))} />
          <div className="reihe">
            <strong>{placesText(pack, need)}</strong>
            <button type="button" className="knopf schmal gefahr" onClick={() => onChange(needs.filter((_, k) => k !== i))}>Zeile entfernen</button>
          </div>
          <p className="klein leise">{pack.needKinds.find((k) => k.key === need.kind)?.help}</p>
        </fieldset>
      ))}
      <button type="button" className="knopf" onClick={() => onChange([...needs, defaultNeed(pack)])}>Bedarf hinzufügen</button>
    </div>
  );
}
