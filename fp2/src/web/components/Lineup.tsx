import { useState } from "react";
import type { EventView, NodeDto, PackPublic, SlotDto } from "../../shared/types";

export type Run = (method: "POST" | "PUT" | "PATCH" | "DELETE", path: string, body?: unknown) => Promise<boolean>;
export type Placing = { signupId: string; username: string } | null;
export const DRAG_TYPE = "text/fp2-signup";

type Shared = { view: EventView; pack: PackPublic; organize: boolean; placing: Placing; run: Run; onPlaced: () => void };

function SlotRow({ slot, s }: { slot: SlotDto; s: Shared }) {
  const [over, setOver] = useState(false);
  const base = `/api/events/${s.view.event.id}/slots/${slot.id}`;
  const free = !slot.occupant;
  const state = !slot.active ? "aus" : free ? "frei" : slot.occupant!.confirmed ? "ok" : "wartet";
  const assign = (signupId: string) => void s.run("PUT", `${base}/assignment`, { signupId }).then((ok) => ok && s.onPlaced());
  const target = s.organize && slot.active && free;

  const body = (
    <>
      <span className="rolle">{slot.label}</span>
      <span className="wer">
        {free ? (s.placing && target ? `Hier einteilen: ${s.placing.username}` : slot.active ? "frei" : "abgeschaltet") : slot.occupant!.username}
        {!free && slot.occupant!.detail ? <small>{slot.occupant!.detail}</small> : null}
      </span>
      {!free && <span className={`marke ${slot.occupant!.confirmed ? "ok" : "wartet"}`}>{slot.occupant!.confirmed ? "bestätigt" : "wartet"}</span>}
      {free && slot.active && !s.placing && <span className="marke frei">frei</span>}
    </>
  );

  if (target && s.placing) {
    return (
      <button type="button" className="platz frei ziel" onClick={() => assign(s.placing!.signupId)}>
        {body}
      </button>
    );
  }
  return (
    <div
      className={`platz ${state}${over ? " ziel" : ""}`}
      onDragOver={target ? (e) => { if (e.dataTransfer.types.includes(DRAG_TYPE)) { e.preventDefault(); setOver(true); } } : undefined}
      onDragLeave={target ? () => setOver(false) : undefined}
      onDrop={target ? (e) => { e.preventDefault(); setOver(false); const id = e.dataTransfer.getData(DRAG_TYPE); if (id) assign(id); } : undefined}
    >
      {body}
      {s.organize && !free && (
        <button type="button" className="knopf schmal" title={`${slot.occupant!.username} von diesem Platz nehmen`} onClick={() => void s.run("DELETE", `${base}/assignment`)}>
          Freigeben
        </button>
      )}
    </div>
  );
}

function nodeStand(node: NodeDto, slots: SlotDto[], children: NodeDto[], pack: PackPublic) {
  const required = pack.nodeTypes[node.type]?.requiredSlotKind;
  if (node.status === "angeboten") return <span className="stand marke wartet">angeboten{node.offeredBy ? ` von ${node.offeredBy}` : ""}</span>;
  if (node.erfuellt === true) return <span className="stand marke ok">einsatzbereit</span>;
  if (node.erfuellt === false) return <span className="stand warnung">{required ? pack.slotKinds[required]?.label ?? "Pflichtplatz" : "Pflichtplatz"} fehlt</span>;
  const active = slots.filter((x) => x.active);
  if (active.length > 0) return <span className="stand">{active.filter((x) => x.occupant?.confirmed).length} von {active.length} besetzt</span>;
  if (node.capacity != null) return <span className="stand">{children.filter((c) => c.erfuellt === true).length} von {node.capacity} besetzt</span>;
  return null;
}

function NodeCard({ node, s }: { node: NodeDto; s: Shared }) {
  const slots = s.view.slots.filter((x) => x.nodeId === node.id);
  const children = s.view.nodes.filter((n) => n.parentId === node.id);
  const type = s.pack.nodeTypes[node.type];
  const carrier = !!type?.requiredSlotKind;
  const missing = node.capacity != null && slots.length === 0 ? Math.max(0, node.capacity - children.length) : 0;
  const childLabel = type?.contains[0] ? s.pack.nodeTypes[type.contains[0]]?.label ?? "Element" : "Element";

  const inner = (
    <>
      {children.map((c) => (
        <NodeCard key={c.id} node={c} s={s} />
      ))}
      {Array.from({ length: missing }, (_, i) => (
        <div key={i} className="platz frei">
          <span className="rolle">Platz {children.length + i + 1}</span>
          <span className="wer">noch kein {childLabel}</span>
        </div>
      ))}
    </>
  );

  return (
    <article className={`knoten${node.status === "angeboten" ? " angeboten" : ""}${node.erfuellt === true ? " bereit" : ""}`}>
      <header>
        <h4>{node.name}</h4>
        <span className="art">{node.typeLabel}</span>
        {nodeStand(node, slots, children, s.pack)}
      </header>
      {slots.filter((x) => x.active || s.organize).map((x) => (
        <SlotRow key={x.id} slot={x} s={s} />
      ))}
      {carrier && (children.length > 0 || missing > 0) ? (
        <div className="anbord">
          <p>An Bord: {node.name}</p>
          {inner}
        </div>
      ) : children.length > 0 || missing > 0 ? (
        <div className="kinder">{inner}</div>
      ) : null}
      {s.organize && <NodeTools node={node} slots={slots} s={s} />}
    </article>
  );
}

function descendants(view: EventView, id: string): Set<string> {
  const out = new Set<string>([id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const n of view.nodes) if (n.parentId && out.has(n.parentId) && !out.has(n.id)) { out.add(n.id); grew = true; }
  }
  return out;
}

function NodeTools({ node, slots, s }: { node: NodeDto; slots: SlotDto[]; s: Shared }) {
  const base = `/api/events/${s.view.event.id}`;
  const [name, setName] = useState(node.name);
  const [kind, setKind] = useState(Object.keys(s.pack.slotKinds)[0] ?? "");
  const below = descendants(s.view, node.id);
  const parents = s.view.nodes.filter((n) => !below.has(n.id) && s.pack.nodeTypes[n.type]?.contains.includes(node.type));
  const nodeNeeds = s.view.needs.filter((n) => n.unit === "node");
  const required = !!s.pack.nodeTypes[node.type]?.requiredSlotKind;
  const childTypes = (s.pack.nodeTypes[node.type]?.contains ?? []).filter((t) => s.pack.manualNodeTypes.includes(t));

  return (
    <details className="werkzeug">
      <summary>Bearbeiten</summary>
      <div className="formular breit">
        <div className="reihe">
          <input aria-label="Name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
          <button type="button" className="knopf schmal" disabled={!name.trim() || name === node.name} onClick={() => void s.run("PATCH", `${base}/nodes/${node.id}`, { name })}>
            Namen speichern
          </button>
        </div>
        {parents.length > 0 || node.parentId ? (
          <label>
            Gehört zu
            <select value={node.parentId ?? ""} onChange={(e) => void s.run("PATCH", `${base}/nodes/${node.id}`, { parentId: e.target.value || null })}>
              <option value="">keinem Element (oberste Ebene)</option>
              {parents.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.typeLabel})</option>
              ))}
            </select>
          </label>
        ) : null}
        {required && nodeNeeds.length > 0 && (
          <label>
            Zählt für Bedarf
            <select value={node.needId ?? ""} onChange={(e) => void s.run("PATCH", `${base}/nodes/${node.id}`, { needId: e.target.value || null })}>
              <option value="">keinen Bedarf</option>
              {nodeNeeds.map((n) => (
                <option key={n.id} value={n.id}>{n.label}</option>
              ))}
            </select>
          </label>
        )}
        {slots.length > 0 && (
          <fieldset>
            <legend>Plätze</legend>
            {slots.map((x) => (
              <div key={x.id} className="reihe">
                <span>{x.label}{x.required ? " (Pflichtplatz)" : ""}</span>
                <button type="button" className="knopf schmal" onClick={() => void s.run("PATCH", `${base}/slots/${x.id}`, { active: !x.active })}>
                  {x.active ? "Abschalten" : "Einschalten"}
                </button>
                {!x.required && (
                  <button type="button" className="knopf schmal gefahr" onClick={() => void s.run("DELETE", `${base}/slots/${x.id}`)}>Entfernen</button>
                )}
              </div>
            ))}
          </fieldset>
        )}
        <div className="reihe">
          <select aria-label="Art des Platzes" value={kind} onChange={(e) => setKind(e.target.value)}>
            {Object.entries(s.pack.slotKinds).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
          <button type="button" className="knopf schmal" onClick={() => void s.run("POST", `${base}/slots`, { nodeId: node.id, kind })}>Platz hinzufügen</button>
        </div>
        {childTypes.length > 0 && <AddNode s={s} types={childTypes} parentId={node.id} />}
        <button
          type="button"
          className="knopf schmal gefahr"
          onClick={() => { if (window.confirm(`${node.name} entfernen? Wer darin eingeteilt ist, verliert den Platz.`)) void s.run("DELETE", `${base}/nodes/${node.id}`); }}
        >
          {node.name} entfernen
        </button>
      </div>
    </details>
  );
}

export function AddNode({ s, types, parentId }: { s: Pick<Shared, "view" | "pack" | "run">; types: string[]; parentId: string | null }) {
  const [type, setType] = useState(types[0] ?? "");
  const [name, setName] = useState("");
  const [catalogKey, setCatalogKey] = useState("");
  const fromCatalog = !!s.pack.nodeTypes[type]?.requiredSlotKind && s.pack.catalog.length > 0;
  const entries = s.pack.catalog.filter((e) => (type === "fahrzeug" ? e.klass === "fahrzeug" : e.klass !== "fahrzeug"));
  const picked = entries.find((e) => e.key === catalogKey);
  const finalName = name.trim() || picked?.name || "";
  return (
    <fieldset>
      <legend>Element hinzufügen</legend>
      <div className="reihe">
        <select aria-label="Art" value={type} onChange={(e) => { setType(e.target.value); setCatalogKey(""); }}>
          {types.map((t) => (
            <option key={t} value={t}>{s.pack.nodeTypes[t]?.label ?? t}</option>
          ))}
        </select>
        {fromCatalog && (
          <select aria-label="Typ aus der Liste" value={catalogKey} onChange={(e) => setCatalogKey(e.target.value)}>
            <option value="">ohne Vorlage</option>
            {entries.map((e) => (
              <option key={e.key} value={e.key}>{e.name}</option>
            ))}
          </select>
        )}
        <input aria-label="Name" placeholder={picked?.name ?? "Name"} value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
        <button
          type="button"
          className="knopf schmal"
          disabled={!finalName}
          onClick={() => void s.run("POST", `/api/events/${s.view.event.id}/nodes`, { type, name: finalName, parentId, catalogKey: catalogKey || null }).then((ok) => ok && setName(""))}
        >
          Hinzufügen
        </button>
      </div>
    </fieldset>
  );
}

export function Lineup(s: Shared) {
  const roots = s.view.nodes.filter((n) => !n.parentId || !s.view.nodes.some((p) => p.id === n.parentId));
  if (roots.length === 0) {
    return <p className="leise">{s.organize ? "Noch keine Aufstellung. Lege einen Bedarf an oder füge unten ein Element hinzu." : "Die Aufstellung ist noch leer."}</p>;
  }
  return (
    <div className="aufstellung">
      {roots.map((n) => (
        <NodeCard key={n.id} node={n} s={s} />
      ))}
    </div>
  );
}
