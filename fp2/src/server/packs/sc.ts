// Star Citizen pack. Players BRING nodes (ships); the organizer confirms the
// hull and it only counts once a pilot sits in it.
//
// Ship data is a hand-written approximation (crew seats, carrying capacity),
// NOT synced from any API and not checked against the current game patch. A
// ship owner or organizer can add, rename or switch off seats on the lineup.

import type { Hint } from "../../shared/types.js";
import type { GamePack, LNode, MaterializePlan, SlotSpec } from "./types.js";

type Ship = {
  key: string;
  name: string;
  klass: "jaeger" | "mittel" | "gross" | "transport" | "support" | "fahrzeug";
  copilot?: number;
  schuetze?: number;
  ingenieur?: number;
  sanitaeter?: number;
  passagier?: number;
  /** How many ships / vehicles fit on board. */
  schiffe?: number;
  fahrzeuge?: number;
};

const KLASS_LABEL: Record<Ship["klass"], string> = {
  jaeger: "Jäger",
  mittel: "Mittleres Schiff",
  gross: "Großes Schiff",
  transport: "Transporter",
  support: "Unterstützung",
  fahrzeug: "Fahrzeug",
};

const SHIPS: Ship[] = [
  { key: "arrow", name: "Arrow", klass: "jaeger" },
  { key: "gladius", name: "Gladius", klass: "jaeger" },
  { key: "hornet", name: "F7C Hornet", klass: "jaeger" },
  { key: "sabre", name: "Sabre", klass: "jaeger" },
  { key: "buccaneer", name: "Buccaneer", klass: "jaeger" },
  { key: "hurricane", name: "Hurricane", klass: "jaeger", schuetze: 1 },
  { key: "scorpius", name: "Scorpius", klass: "jaeger", schuetze: 1 },
  { key: "vanguard", name: "Vanguard Warden", klass: "jaeger", schuetze: 1 },
  { key: "cutlass-black", name: "Cutlass Black", klass: "mittel", copilot: 1, schuetze: 1, fahrzeuge: 1 },
  { key: "corsair", name: "Corsair", klass: "mittel", copilot: 1, schuetze: 2, fahrzeuge: 1 },
  { key: "constellation", name: "Constellation Andromeda", klass: "mittel", copilot: 1, schuetze: 2, schiffe: 1, fahrzeuge: 1 },
  { key: "redeemer", name: "Redeemer", klass: "mittel", copilot: 1, schuetze: 2, ingenieur: 1 },
  { key: "retaliator", name: "Retaliator", klass: "mittel", copilot: 1, schuetze: 5 },
  { key: "carrack", name: "Carrack", klass: "gross", copilot: 1, schuetze: 2, ingenieur: 2, schiffe: 1, fahrzeuge: 1 },
  { key: "hammerhead", name: "Hammerhead", klass: "gross", copilot: 1, schuetze: 6, ingenieur: 1 },
  { key: "perseus", name: "Perseus", klass: "gross", copilot: 1, schuetze: 3, ingenieur: 1 },
  { key: "polaris", name: "Polaris", klass: "gross", copilot: 1, schuetze: 6, ingenieur: 2, schiffe: 1 },
  { key: "idris", name: "Idris", klass: "gross", copilot: 1, schuetze: 6, ingenieur: 3, schiffe: 3, fahrzeuge: 2 },
  { key: "freelancer", name: "Freelancer", klass: "transport", copilot: 1, schuetze: 1, fahrzeuge: 1 },
  { key: "valkyrie", name: "Valkyrie", klass: "transport", copilot: 1, schuetze: 3, passagier: 8, fahrzeuge: 1 },
  { key: "c2", name: "C2 Hercules", klass: "transport", copilot: 1, ingenieur: 1, fahrzeuge: 2 },
  { key: "caterpillar", name: "Caterpillar", klass: "transport", copilot: 1, schuetze: 2, ingenieur: 1, fahrzeuge: 1 },
  { key: "cutlass-red", name: "Cutlass Red", klass: "support", copilot: 1, sanitaeter: 1 },
  { key: "starfarer", name: "Starfarer", klass: "support", copilot: 1, schuetze: 2, ingenieur: 2 },
  { key: "ursa", name: "Ursa", klass: "fahrzeug", schuetze: 1, passagier: 2 },
  { key: "cyclone", name: "Cyclone", klass: "fahrzeug", schuetze: 1 },
  { key: "nova", name: "Nova", klass: "fahrzeug", schuetze: 1, passagier: 1 },
];

const SLOT_LABEL: Record<string, string> = {
  pilot: "Pilot",
  copilot: "Copilot",
  schuetze: "Schütze",
  ingenieur: "Ingenieur",
  sanitaeter: "Sanitäter",
  soldat: "Soldat",
  fahrer: "Fahrer",
  passagier: "Passagier",
};

function numbered(kind: string, n: number): SlotSpec[] {
  const base = SLOT_LABEL[kind] ?? kind;
  return Array.from({ length: n }, (_, i) => ({ kind, label: n === 1 ? base : `${base} ${i + 1}`, required: false }));
}

function seatsFor(ship: Ship): SlotSpec[] {
  const first: SlotSpec =
    ship.klass === "fahrzeug"
      ? { kind: "fahrer", label: "Fahrer", required: true }
      : { kind: "pilot", label: "Pilot", required: true };
  return [
    first,
    ...numbered("copilot", ship.copilot ?? 0),
    ...numbered("schuetze", ship.schuetze ?? 0),
    ...numbered("ingenieur", ship.ingenieur ?? 0),
    ...numbered("sanitaeter", ship.sanitaeter ?? 0),
    ...numbered("passagier", ship.passagier ?? 0),
  ];
}

const byKey = new Map(SHIPS.map((s) => [s.key, s]));

function nextNumber(existing: LNode[], type: string): number {
  return existing.filter((n) => n.type === type).length + 1;
}

export const scPack: GamePack = {
  pub: {
    id: "sc",
    version: "0.1.0",
    name: "Star Citizen",
    nodeTypes: {
      verband: { label: "Verband", contains: ["staffel", "schiff", "fahrzeug", "trupp"], requiredSlotKind: null },
      staffel: { label: "Staffel", contains: ["schiff"], requiredSlotKind: null },
      schiff: { label: "Schiff", contains: ["schiff", "fahrzeug", "trupp"], requiredSlotKind: "pilot" },
      fahrzeug: { label: "Fahrzeug", contains: [], requiredSlotKind: "fahrer" },
      trupp: { label: "Trupp", contains: [], requiredSlotKind: null },
    },
    slotKinds: Object.fromEntries(Object.entries(SLOT_LABEL).map(([k, label]) => [k, { label }])),
    needKinds: [
      {
        key: "schiff",
        label: "Schiffe",
        unit: "node",
        placeLabel: "Schiffe",
        perNode: null,
        typeOptions: [
          { key: "beliebig", label: "beliebige Klasse" },
          { key: "gross", label: "Großes Schiff" },
          { key: "mittel", label: "Mittleres Schiff" },
          { key: "transport", label: "Transporter" },
          { key: "support", label: "Unterstützung" },
          { key: "fahrzeug", label: "Fahrzeug" },
        ],
        help: "Spieler bringen die Schiffe mit. Ein Schiff zählt erst, wenn es bestätigt ist und ein Pilot darin sitzt.",
      },
      {
        key: "staffel",
        label: "Jägerstaffeln",
        unit: "node",
        placeLabel: "Jägerplätze",
        perNode: { label: "Jäger je Staffel", default: 2, min: 1, max: 12 },
        typeOptions: null,
        help: "Legt leere Staffeln an. Gezählt werden Jäger mit Pilot.",
      },
      {
        key: "trupp",
        label: "Bodentrupps",
        unit: "slot",
        placeLabel: "Soldaten",
        perNode: { label: "Soldaten je Trupp", default: 4, min: 1, max: 20 },
        typeOptions: null,
        help: "Legt Trupps mit freien Plätzen an.",
      },
    ],
    presets: [
      { key: "leer", label: "Leer anfangen", needs: [] },
      {
        key: "geleit",
        label: "Geleitschutz",
        needs: [
          { kind: "schiff", typeKey: "transport", count: 1 },
          { kind: "staffel", count: 2, perNode: 2 },
        ],
      },
      {
        key: "verband",
        label: "Flottenverband",
        needs: [
          { kind: "schiff", typeKey: "gross", count: 1 },
          { kind: "schiff", typeKey: "mittel", count: 2 },
          { kind: "staffel", count: 3, perNode: 2 },
          { kind: "trupp", count: 1, perNode: 4 },
        ],
      },
      { key: "boden", label: "Bodeneinsatz", needs: [{ kind: "schiff", typeKey: "transport", count: 1 }, { kind: "trupp", count: 2, perNode: 4 }] },
    ],
    catalog: SHIPS.map((s) => ({ key: s.key, name: s.name, klass: s.klass, klassLabel: KLASS_LABEL[s.klass], seats: seatsFor(s).length })),
    klasses: Object.entries(KLASS_LABEL).map(([key, label]) => ({ key, label })),
    profile: { label: "Schiff", labelPlural: "Schiffe", nameLabel: "Rufname (optional)", fields: [], fromCatalog: true },
    signup: {
      offerNode: true,
      offerLabel: "Ein Schiff mitbringen",
      roleChoice: ["pilot", "schuetze", "ingenieur", "sanitaeter", "soldat"],
      profileRequired: false,
      wishSlot: true,
    },
    manualNodeTypes: ["verband", "staffel", "schiff", "fahrzeug", "trupp"],
    dataNote: "Schiffsdaten sind Näherungswerte von Hand und nicht mit dem Spiel abgeglichen. Plätze lassen sich in der Aufstellung anpassen.",
  },

  materialize(need, existing): MaterializePlan {
    const nodes: MaterializePlan["nodes"] = [];
    if (need.kind === "staffel") {
      const start = nextNumber(existing.nodes, "staffel");
      for (let i = 0; i < need.count; i++) {
        nodes.push({ ref: `st${i}`, type: "staffel", name: `Staffel ${start + i}`, capacity: need.perNode ?? 2, bindNeed: true, slots: [] });
      }
    } else if (need.kind === "trupp") {
      const start = nextNumber(existing.nodes, "trupp");
      const size = need.perNode ?? 4;
      for (let i = 0; i < need.count; i++) {
        nodes.push({
          ref: `tr${i}`,
          type: "trupp",
          name: `Trupp ${start + i}`,
          bindNeed: false,
          slots: Array.from({ length: size }, (_, k) => ({ kind: "soldat", label: k === 0 ? "Truppführer" : `Soldat ${k}`, required: false, bindNeed: true })),
        });
      }
    }
    // "schiff": nothing to create, players bring the hulls.
    return { nodes, slots: [] };
  },

  needLabel(need) {
    if (need.kind === "staffel") {
      const per = need.perNode ?? 2;
      return `${need.count} ${need.count === 1 ? "Staffel" : "Staffeln"} zu je ${per} ${per === 1 ? "Jäger" : "Jägern"}`;
    }
    if (need.kind === "trupp") {
      return `${need.count} ${need.count === 1 ? "Trupp" : "Trupps"} zu je ${need.perNode ?? 4} Soldaten`;
    }
    const t = need.typeKey && need.typeKey !== "beliebig" ? KLASS_LABEL[need.typeKey as Ship["klass"]] : null;
    return t ? `${need.count} × ${t}` : `${need.count} × Schiff, beliebige Klasse`;
  },

  offerNode(offer) {
    if (offer.catalogKey) {
      const ship = byKey.get(offer.catalogKey);
      if (!ship) return null;
      return {
        type: ship.klass === "fahrzeug" ? "fahrzeug" : "schiff",
        name: offer.customName?.trim() ? `${ship.name} „${offer.customName.trim()}“` : ship.name,
        catalogKey: ship.key,
        klass: ship.klass,
        slots: seatsFor(ship),
      };
    }
    const name = offer.customName?.trim();
    const klass = offer.customKlass as Ship["klass"] | undefined;
    if (!name || !klass || !(klass in KLASS_LABEL)) return null;
    return {
      type: klass === "fahrzeug" ? "fahrzeug" : "schiff",
      name,
      catalogKey: null,
      klass,
      slots: seatsFor({ key: "custom", name, klass }),
    };
  },

  manualNode(type, catalogKey) {
    if (type === "schiff" || type === "fahrzeug") {
      const ship = catalogKey ? byKey.get(catalogKey) : undefined;
      if (ship) return seatsFor(ship);
      return type === "fahrzeug"
        ? [{ kind: "fahrer", label: "Fahrer", required: true }]
        : [{ kind: "pilot", label: "Pilot", required: true }];
    }
    return [];
  },

  validateProfile(data) {
    const d = (data ?? {}) as Record<string, unknown>;
    const key = typeof d.catalogKey === "string" ? d.catalogKey : "";
    if (!byKey.has(key)) return { ok: false, message: "Bitte ein Schiff aus der Liste wählen." };
    return { ok: true, data: { catalogKey: key } };
  },

  profileDetail(data) {
    const key = (data as { catalogKey?: string } | null)?.catalogKey;
    const ship = key ? byKey.get(key) : undefined;
    return ship ? `${ship.name}, ${KLASS_LABEL[ship.klass]}` : "";
  },

  profileRoles() {
    return null;
  },

  suggestPlacement(node, lineup) {
    if (node.klass === "jaeger") {
      for (const st of lineup.nodes.filter((n) => n.type === "staffel")) {
        const inside = lineup.nodes.filter((n) => n.parentId === st.id).length;
        if (inside < (st.capacity ?? 0)) return { parentId: st.id, needId: st.needId ?? undefined };
      }
    }
    const fits = (typeKey: string | null) => !typeKey || typeKey === "beliebig" || typeKey === node.klass;
    const exact = lineup.needs.find((n) => n.kind === "schiff" && n.typeKey === node.klass && (lineup.openByNeed[n.id] ?? 0) > 0);
    const any = lineup.needs.find((n) => n.kind === "schiff" && fits(n.typeKey) && (lineup.openByNeed[n.id] ?? 0) > 0);
    const hit = exact ?? any;
    return hit ? { needId: hit.id } : {};
  },

  checks({ nodes, slots, needs }) {
    const hints: Hint[] = [];
    const byId = new Map(nodes.map((n) => [n.id, n]));
    for (const n of nodes) {
      const required = slots.filter((s) => s.nodeId === n.id && s.required && s.active);
      if (required.length === 0) continue;
      if (n.status === "bestaetigt" && required.some((s) => !s.occupant?.confirmed)) {
        const parent = n.parentId ? byId.get(n.parentId) : undefined;
        const where = parent && parent.type === "schiff" ? ` an Bord der ${parent.name}` : "";
        const who = n.type === "fahrzeug" ? "Fahrer" : "Piloten";
        hints.push({ text: `${n.name}${where} hat keinen ${who} und zählt deshalb nicht zum Bedarf.`, nodeId: n.id });
      }
    }
    for (const st of nodes.filter((n) => n.type === "staffel" && n.capacity != null)) {
      const inside = nodes.filter((n) => n.parentId === st.id).length;
      if (inside > (st.capacity ?? 0)) hints.push({ text: `${st.name} hat ${inside} Jäger, vorgesehen sind ${st.capacity}.`, nodeId: st.id });
    }
    for (const carrier of nodes.filter((n) => n.type === "schiff")) {
      const ship = carrier.catalogKey ? byKey.get(carrier.catalogKey) : undefined;
      const aboard = nodes.filter((n) => n.parentId === carrier.id);
      const ships = aboard.filter((n) => n.type === "schiff").length;
      const vehicles = aboard.filter((n) => n.type === "fahrzeug").length;
      if (ships > (ship?.schiffe ?? 0)) hints.push({ text: `${carrier.name} trägt ${ships} Schiffe, Platz ist laut Liste für ${ship?.schiffe ?? 0}.`, nodeId: carrier.id });
      if (vehicles > (ship?.fahrzeuge ?? 0)) hints.push({ text: `${carrier.name} trägt ${vehicles} Fahrzeuge, Platz ist laut Liste für ${ship?.fahrzeuge ?? 0}.`, nodeId: carrier.id });
    }
    for (const need of needs.filter((n) => n.kind === "schiff" && n.typeKey && n.typeKey !== "beliebig")) {
      for (const n of nodes.filter((x) => x.needId === need.id && x.klass && x.klass !== need.typeKey)) {
        hints.push({ text: `${n.name} ist ${KLASS_LABEL[n.klass as Ship["klass"]] ?? n.klass}, der Bedarf fragt nach ${KLASS_LABEL[need.typeKey as Ship["klass"]] ?? need.typeKey}.`, nodeId: n.id });
      }
    }
    const seen = new Map<string, string[]>();
    for (const s of slots) {
      if (!s.occupant) continue;
      const list = seen.get(s.occupant.userId) ?? [];
      list.push(s.occupant.username);
      seen.set(s.occupant.userId, list);
    }
    for (const list of seen.values()) {
      if (list.length > 1) hints.push({ text: `${list[0]} ist auf ${list.length} Plätzen eingeteilt.` });
    }
    return hints;
  },
};
