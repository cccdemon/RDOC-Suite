// World of Warcraft pack. The ORGANIZER defines every node (raid, groups);
// players only bring themselves and a character.
//
// Classes, specialisations and raid sizes are written from memory for the
// retail game and are NOT checked against the current patch (concept E2 is
// still open). Treat them as a starting point.

import type { Hint } from "../../shared/types.js";
import type { GamePack, LNode, LSlot, MaterializePlan } from "./types.js";

type Role = "tank" | "heiler" | "schaden";
type Spec = { key: string; label: string; role: Role; range?: "nah" | "fern" };
type Klass = { key: string; label: string; specs: Spec[] };

const s = (key: string, label: string, role: Role, range?: "nah" | "fern"): Spec => ({ key, label, role, range });

const KLASSES: Klass[] = [
  { key: "krieger", label: "Krieger", specs: [s("waffen", "Waffen", "schaden", "nah"), s("furor", "Furor", "schaden", "nah"), s("schutz", "Schutz", "tank")] },
  { key: "paladin", label: "Paladin", specs: [s("heilig", "Heilig", "heiler"), s("schutz", "Schutz", "tank"), s("vergeltung", "Vergeltung", "schaden", "nah")] },
  { key: "jaeger", label: "Jäger", specs: [s("tierherrschaft", "Tierherrschaft", "schaden", "fern"), s("treffsicherheit", "Treffsicherheit", "schaden", "fern"), s("ueberleben", "Überleben", "schaden", "nah")] },
  { key: "schurke", label: "Schurke", specs: [s("meucheln", "Meucheln", "schaden", "nah"), s("gesetzlosigkeit", "Gesetzlosigkeit", "schaden", "nah"), s("taeuschung", "Täuschung", "schaden", "nah")] },
  { key: "priester", label: "Priester", specs: [s("disziplin", "Disziplin", "heiler"), s("heilig", "Heilig", "heiler"), s("schatten", "Schatten", "schaden", "fern")] },
  { key: "todesritter", label: "Todesritter", specs: [s("blut", "Blut", "tank"), s("frost", "Frost", "schaden", "nah"), s("unheilig", "Unheilig", "schaden", "nah")] },
  { key: "schamane", label: "Schamane", specs: [s("elementar", "Elementar", "schaden", "fern"), s("verstaerkung", "Verstärkung", "schaden", "nah"), s("wiederherstellung", "Wiederherstellung", "heiler")] },
  { key: "magier", label: "Magier", specs: [s("arkan", "Arkan", "schaden", "fern"), s("feuer", "Feuer", "schaden", "fern"), s("frost", "Frost", "schaden", "fern")] },
  { key: "hexenmeister", label: "Hexenmeister", specs: [s("gebrechen", "Gebrechen", "schaden", "fern"), s("daemonologie", "Dämonologie", "schaden", "fern"), s("zerstoerung", "Zerstörung", "schaden", "fern")] },
  { key: "moench", label: "Mönch", specs: [s("braumeister", "Braumeister", "tank"), s("nebelwirker", "Nebelwirker", "heiler"), s("windlaeufer", "Windläufer", "schaden", "nah")] },
  { key: "druide", label: "Druide", specs: [s("gleichgewicht", "Gleichgewicht", "schaden", "fern"), s("wildheit", "Wildheit", "schaden", "nah"), s("waechter", "Wächter", "tank"), s("wiederherstellung", "Wiederherstellung", "heiler")] },
  { key: "daemonenjaeger", label: "Dämonenjäger", specs: [s("verwuestung", "Verwüstung", "schaden", "nah"), s("rachsucht", "Rachsucht", "tank")] },
  { key: "rufer", label: "Rufer", specs: [s("verheerung", "Verheerung", "schaden", "fern"), s("bewahrung", "Bewahrung", "heiler"), s("verstaerkung", "Verstärkung", "schaden", "fern")] },
];

const klassByKey = new Map(KLASSES.map((k) => [k.key, k]));
const ROLE_LABEL: Record<Role, string> = { tank: "Tank", heiler: "Heiler", schaden: "Schaden" };
const GROUP_SIZE = 5;

// Raid-wide abilities an organizer usually wants at least once.
const KAMPFRAUSCH = new Set(["schamane", "magier", "jaeger", "rufer"]);
const WIEDERBELEBUNG_IM_KAMPF = new Set(["druide", "todesritter", "hexenmeister", "paladin"]);

type Character = { realm?: string; klass: string; spec: string; spec2?: string; ilvl?: number };

function readCharacter(data: unknown): Character | null {
  const d = data as Partial<Character> | null;
  if (!d || typeof d.klass !== "string" || typeof d.spec !== "string") return null;
  return d as Character;
}

function specOf(klass: string, spec: string | undefined): Spec | undefined {
  return klassByKey.get(klass)?.specs.find((x) => x.key === spec);
}

const roleNeed = (key: Role, label: string, placeLabel: string, help: string) => ({
  key,
  label,
  unit: "slot" as const,
  placeLabel,
  perNode: null,
  typeOptions: null,
  help,
});

const raid = (key: string, label: string, tank: number, heiler: number, schaden: number) => ({
  key,
  label,
  needs: [
    { kind: "tank", count: tank },
    { kind: "heiler", count: heiler },
    { kind: "schaden", count: schaden },
  ],
});

export const wowPack: GamePack = {
  pub: {
    id: "wow",
    version: "0.1.0",
    name: "World of Warcraft",
    nodeTypes: {
      raid: { label: "Raid", contains: ["gruppe"], requiredSlotKind: null },
      gruppe: { label: "Gruppe", contains: [], requiredSlotKind: null },
    },
    slotKinds: { tank: { label: "Tank" }, heiler: { label: "Heiler" }, schaden: { label: "Schaden" } },
    needKinds: [
      roleNeed("tank", "Tanks", "Tanks", "Plätze für Tanks."),
      roleNeed("heiler", "Heiler", "Heiler", "Plätze für Heiler."),
      roleNeed("schaden", "Schaden", "Schaden", "Plätze für Nah- und Fernkampf."),
    ],
    presets: [
      { key: "leer", label: "Leer anfangen", needs: [] },
      raid("dungeon", "Dungeon, 5 Plätze", 1, 1, 3),
      raid("raid10", "Raid, 10 Plätze", 2, 2, 6),
      raid("raid20", "Raid, 20 Plätze", 2, 4, 14),
      raid("raid25", "Raid, 25 Plätze", 2, 5, 18),
      raid("raid30", "Raid, 30 Plätze", 2, 6, 22),
    ],
    catalog: [],
    klasses: [],
    profile: {
      label: "Charakter",
      labelPlural: "Charaktere",
      nameLabel: "Name des Charakters",
      fromCatalog: false,
      fields: [
        { key: "realm", label: "Realm", type: "text", required: false },
        { key: "klass", label: "Klasse", type: "select", required: true, options: KLASSES.map((k) => ({ key: k.key, label: k.label })) },
        {
          key: "spec",
          label: "Spezialisierung",
          type: "dependent",
          required: true,
          dependsOn: "klass",
          options: Object.fromEntries(KLASSES.map((k) => [k.key, k.specs.map((x) => ({ key: x.key, label: `${x.label} (${ROLE_LABEL[x.role]})` }))])),
        },
        {
          key: "spec2",
          label: "Zweite Spezialisierung",
          type: "dependent",
          required: false,
          dependsOn: "klass",
          options: Object.fromEntries(KLASSES.map((k) => [k.key, k.specs.map((x) => ({ key: x.key, label: `${x.label} (${ROLE_LABEL[x.role]})` }))])),
        },
        { key: "ilvl", label: "Gegenstandsstufe", type: "number", required: false },
      ],
    },
    signup: { offerNode: false, offerLabel: "", roleChoice: ["tank", "heiler", "schaden"], profileRequired: true, wishSlot: false },
    manualNodeTypes: ["gruppe"],
    dataNote: "Klassen, Spezialisierungen und Raidgrößen stammen aus dem Gedächtnis und sind nicht mit dem aktuellen Patch abgeglichen.",
  },

  materialize(need, existing): MaterializePlan {
    const plan: MaterializePlan = { nodes: [], slots: [] };
    const role = need.kind as Role;
    if (!(role in ROLE_LABEL)) return plan;

    let raidRef: { ref: string } | { id: string };
    const raidNode = existing.nodes.find((n) => n.type === "raid");
    if (raidNode) raidRef = { id: raidNode.id };
    else {
      plan.nodes.push({ ref: "raid", type: "raid", name: "Raid", bindNeed: false, slots: [] });
      raidRef = { ref: "raid" };
    }

    // Fill existing groups up to five places, then open new ones.
    const groups = existing.nodes.filter((n) => n.type === "gruppe");
    const room = groups.map((g) => ({ id: g.id, free: GROUP_SIZE - existing.slots.filter((x) => x.nodeId === g.id).length }));
    let left = need.count;
    let n = 0;
    for (const g of room) {
      while (g.free > 0 && left > 0) {
        plan.slots.push({ nodeId: g.id, spec: { kind: role, label: ROLE_LABEL[role], required: false }, bindNeed: true });
        g.free--;
        left--;
      }
    }
    let groupNo = groups.length;
    while (left > 0) {
      groupNo++;
      const take = Math.min(GROUP_SIZE, left);
      plan.nodes.push({
        ref: `g${n++}`,
        type: "gruppe",
        name: `Gruppe ${groupNo}`,
        parent: raidRef,
        capacity: GROUP_SIZE,
        bindNeed: false,
        slots: Array.from({ length: take }, () => ({ kind: role, label: ROLE_LABEL[role], required: false, bindNeed: true })),
      });
      left -= take;
    }
    return plan;
  },

  needLabel(need) {
    const label = ROLE_LABEL[need.kind as Role] ?? need.kind;
    return `${need.count} × ${label}`;
  },

  offerNode() {
    return null;
  },

  manualNode() {
    return [];
  },

  validateProfile(data) {
    const d = (data ?? {}) as Record<string, unknown>;
    const klass = typeof d.klass === "string" ? d.klass : "";
    const k = klassByKey.get(klass);
    if (!k) return { ok: false, message: "Bitte eine Klasse wählen." };
    const spec = typeof d.spec === "string" ? d.spec : "";
    if (!k.specs.some((x) => x.key === spec)) return { ok: false, message: "Bitte eine Spezialisierung wählen, die zur Klasse gehört." };
    const spec2 = typeof d.spec2 === "string" && d.spec2 !== "" ? d.spec2 : undefined;
    if (spec2 && !k.specs.some((x) => x.key === spec2)) return { ok: false, message: "Die zweite Spezialisierung gehört nicht zur Klasse." };
    const ilvlRaw = d.ilvl === "" || d.ilvl == null ? undefined : Number(d.ilvl);
    if (ilvlRaw !== undefined && (!Number.isFinite(ilvlRaw) || ilvlRaw < 0 || ilvlRaw > 10000)) {
      return { ok: false, message: "Die Gegenstandsstufe ist keine gültige Zahl." };
    }
    const realm = typeof d.realm === "string" ? d.realm.trim().slice(0, 60) : "";
    return { ok: true, data: { realm, klass, spec, ...(spec2 ? { spec2 } : {}), ...(ilvlRaw !== undefined ? { ilvl: Math.round(ilvlRaw) } : {}) } };
  },

  profileDetail(data) {
    const c = readCharacter(data);
    if (!c) return "";
    const k = klassByKey.get(c.klass);
    const sp = specOf(c.klass, c.spec);
    return [k?.label, sp?.label].filter(Boolean).join(", ");
  },

  profileRoles(data) {
    const c = readCharacter(data);
    if (!c) return null;
    const roles = new Set<string>();
    const a = specOf(c.klass, c.spec);
    const b = specOf(c.klass, c.spec2);
    if (a) roles.add(a.role);
    if (b) roles.add(b.role);
    return [...roles];
  },

  suggestPlacement() {
    return {};
  },

  checks({ nodes, slots }) {
    const hints: Hint[] = [];
    for (const g of nodes.filter((n: LNode) => n.type === "gruppe")) {
      const active = slots.filter((x: LSlot) => x.nodeId === g.id && x.active).length;
      if (active > GROUP_SIZE) hints.push({ text: `${g.name} hat ${active} Plätze, vorgesehen sind ${GROUP_SIZE}.`, nodeId: g.id });
    }
    const placed = slots.filter((x) => x.occupant?.confirmed);
    for (const x of placed) {
      const c = readCharacter(x.occupant?.profile);
      if (!c) continue;
      const can = [specOf(c.klass, c.spec)?.role, specOf(c.klass, c.spec2)?.role];
      if (!can.includes(x.kind as Role)) {
        hints.push({ text: `${x.occupant?.username} steht auf einem Platz für ${ROLE_LABEL[x.kind as Role] ?? x.kind}, der Charakter hat dafür keine Spezialisierung.`, nodeId: x.nodeId });
      }
    }
    const seen = new Map<string, string[]>();
    for (const x of slots) {
      if (!x.occupant) continue;
      const list = seen.get(x.occupant.userId) ?? [];
      list.push(x.occupant.username);
      seen.set(x.occupant.userId, list);
    }
    for (const list of seen.values()) {
      if (list.length > 1) hints.push({ text: `${list[0]} ist auf ${list.length} Plätzen eingeteilt.` });
    }
    // Raid-wide abilities: only worth mentioning once a real raid is forming.
    if (placed.length >= 10) {
      const klasses = new Set(placed.map((x) => readCharacter(x.occupant?.profile)?.klass).filter(Boolean) as string[]);
      if (![...klasses].some((k) => KAMPFRAUSCH.has(k))) hints.push({ text: "Im Raid ist keine Klasse mit Kampfrausch oder Heldentum." });
      if (![...klasses].some((k) => WIEDERBELEBUNG_IM_KAMPF.has(k))) hints.push({ text: "Im Raid ist keine Klasse, die im Kampf wiederbeleben kann." });
    }
    return hints;
  },
};
