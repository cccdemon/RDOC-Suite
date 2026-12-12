import { describe, expect, it } from "vitest";
import { coverageForNeed, crewCount, nodeFilled, sumCoverage } from "../coverage.js";
import { scPack } from "../packs/sc.js";
import { wowPack } from "../packs/wow.js";
import type { LNeed, LNode, LSlot } from "../packs/types.js";

const node = (id: string, over: Partial<LNode> = {}): LNode => ({
  id,
  parentId: null,
  needId: null,
  type: "schiff",
  name: id,
  klass: null,
  catalogKey: null,
  capacity: null,
  status: "bestaetigt",
  ...over,
});

const slot = (id: string, nodeId: string, over: Partial<LSlot> = {}): LSlot => ({
  id,
  nodeId,
  needId: null,
  kind: "pilot",
  label: "Pilot",
  required: true,
  active: true,
  occupant: null,
  ...over,
});

const person = (name: string, confirmed = true) => ({ signupId: `s-${name}`, userId: `u-${name}`, username: name, confirmed, profile: null });

describe("coverage: the fighter squad example that started this rewrite", () => {
  // Need: 3 squads of 2 fighters = 6 places. The old display said "2 Jäger, 100 %".
  const need: LNeed = { id: "n1", kind: "staffel", typeKey: null, count: 3, perNode: 2 };
  const squads = ["a", "b", "c"].map((x) => node(`st-${x}`, { type: "staffel", needId: "n1", capacity: 2 }));

  it("counts 2 of 6 when two fighters have a pilot", () => {
    const nodes = [...squads, node("f1", { parentId: "st-a", needId: "n1" }), node("f2", { parentId: "st-a", needId: "n1" })];
    const slots = [slot("p1", "f1", { occupant: person("Sverre") }), slot("p2", "f2", { occupant: person("Juno") })];
    expect(coverageForNeed(need, "node", nodes, slots)).toEqual({ soll: 6, besetzt: 2, angefragt: 0, offen: 4, ueber: 0, unvollstaendig: 0 });
  });

  it("does not count a confirmed fighter without a pilot", () => {
    const nodes = [...squads, node("f1", { parentId: "st-a", needId: "n1" }), node("f2", { parentId: "st-a", needId: "n1" })];
    const slots = [slot("p1", "f1", { occupant: person("Sverre") }), slot("p2", "f2")];
    const c = coverageForNeed(need, "node", nodes, slots);
    expect(c.besetzt).toBe(1);
    expect(c.unvollstaendig).toBe(1);
    expect(c.offen).toBe(5);
  });

  it("shows an offered fighter as requested, not as filled", () => {
    const nodes = [...squads, node("f1", { needId: "n1", status: "angeboten" })];
    const slots = [slot("p1", "f1", { occupant: person("Juno", false) })];
    const c = coverageForNeed(need, "node", nodes, slots);
    expect(c).toMatchObject({ soll: 6, besetzt: 0, angefragt: 1, offen: 5 });
  });

  it("does not count a pilot who is only requested on a confirmed hull", () => {
    const nodes = [...squads, node("f1", { needId: "n1" })];
    const slots = [slot("p1", "f1", { occupant: person("Juno", false) })];
    expect(coverageForNeed(need, "node", nodes, slots)).toMatchObject({ besetzt: 0, angefragt: 1 });
  });

  it("falls back to count × perNode when no squad nodes exist", () => {
    expect(coverageForNeed(need, "node", [], []).soll).toBe(6);
  });

  it("reports over-fulfilment instead of hiding it", () => {
    const one: LNeed = { id: "n2", kind: "schiff", typeKey: "gross", count: 1, perNode: null };
    const nodes = [node("a", { needId: "n2" }), node("b", { needId: "n2" })];
    const slots = [slot("pa", "a", { occupant: person("A") }), slot("pb", "b", { occupant: person("B") })];
    expect(coverageForNeed(one, "node", nodes, slots)).toMatchObject({ soll: 1, besetzt: 2, offen: 0, ueber: 1 });
  });
});

describe("coverage: slot needs", () => {
  const need: LNeed = { id: "h", kind: "heiler", typeKey: null, count: 4, perNode: null };
  const g = node("g1", { type: "gruppe" });
  const heal = (id: string, occupant: LSlot["occupant"] = null, active = true) =>
    slot(id, "g1", { needId: "h", kind: "heiler", label: "Heiler", required: false, occupant, active });

  it("counts confirmed, requested and open places separately", () => {
    const slots = [heal("1", person("A")), heal("2", person("B")), heal("3", person("C", false)), heal("4")];
    expect(coverageForNeed(need, "slot", [g], slots)).toEqual({ soll: 4, besetzt: 2, angefragt: 1, offen: 1, ueber: 0, unvollstaendig: 0 });
  });

  it("ignores switched-off slots", () => {
    const slots = [heal("1", person("A")), heal("2", null, false)];
    expect(coverageForNeed(need, "slot", [g], slots).soll).toBe(1);
  });
});

describe("helpers", () => {
  it("nodeFilled is null for containers", () => {
    expect(nodeFilled(node("st", { type: "staffel" }), [])).toBeNull();
  });

  it("crew counts every active slot, independent of needs", () => {
    const slots = [slot("1", "x", { occupant: person("A") }), slot("2", "x", { required: false }), slot("3", "x", { active: false })];
    expect(crewCount(slots)).toEqual({ soll: 2, besetzt: 1 });
  });

  it("sums coverage", () => {
    const a = { soll: 6, besetzt: 2, angefragt: 1, offen: 3, ueber: 0, unvollstaendig: 1 };
    expect(sumCoverage([a, a])).toEqual({ soll: 12, besetzt: 4, angefragt: 2, offen: 6, ueber: 0, unvollstaendig: 2 });
  });
});

describe("Star Citizen pack", () => {
  it("turns 3 squads of 2 into three empty squad nodes", () => {
    const plan = scPack.materialize({ kind: "staffel", typeKey: null, count: 3, perNode: 2 }, { nodes: [], slots: [] });
    expect(plan.nodes.map((n) => [n.type, n.capacity, n.bindNeed])).toEqual([["staffel", 2, true], ["staffel", 2, true], ["staffel", 2, true]]);
    expect(scPack.needLabel({ kind: "staffel", typeKey: null, count: 3, perNode: 2 })).toBe("3 Staffeln zu je 2 Jägern");
  });

  it("gives an offered ship a required pilot seat", () => {
    const offered = scPack.offerNode({ catalogKey: "idris" });
    expect(offered?.type).toBe("schiff");
    expect(offered?.slots.filter((s) => s.required).map((s) => s.kind)).toEqual(["pilot"]);
    expect(scPack.offerNode({ catalogKey: "ursa" })?.slots[0]).toMatchObject({ kind: "fahrer", required: true });
    expect(scPack.offerNode({ catalogKey: "gibt-es-nicht" })).toBeNull();
  });

  it("allows a ship inside a ship", () => {
    expect(scPack.pub.nodeTypes.schiff?.contains).toContain("schiff");
    expect(scPack.pub.nodeTypes.schiff?.contains).toContain("fahrzeug");
  });

  it("places a confirmed fighter into the first squad with room", () => {
    const squads = [node("st1", { type: "staffel", needId: "n", capacity: 1 }), node("st2", { type: "staffel", needId: "n", capacity: 2 })];
    const taken = node("f0", { parentId: "st1", klass: "jaeger" });
    const fresh = node("f1", { klass: "jaeger" });
    expect(scPack.suggestPlacement(fresh, { nodes: [...squads, taken, fresh], needs: [], openByNeed: {} })).toEqual({ parentId: "st2", needId: "n" });
  });

  it("warns about a carried fighter without a pilot", () => {
    const carrier = node("idris", { name: "Idris", catalogKey: "idris" });
    const aboard = node("gl", { name: "Gladius", parentId: "idris" });
    const hints = scPack.checks({ nodes: [carrier, aboard], slots: [slot("p0", "idris", { occupant: person("Maro") }), slot("p1", "gl")], needs: [] });
    expect(hints.map((h) => h.text)).toContain("Gladius an Bord der Idris hat keinen Piloten und zählt deshalb nicht zum Bedarf.");
  });
});

describe("World of Warcraft pack", () => {
  it("fills groups of five", () => {
    const plan = wowPack.materialize({ kind: "schaden", typeKey: null, count: 7, perNode: null }, { nodes: [], slots: [] });
    expect(plan.nodes.map((n) => [n.type, n.slots.length])).toEqual([["raid", 0], ["gruppe", 5], ["gruppe", 2]]);
  });

  it("tops up an existing group before opening a new one", () => {
    const raid = node("r", { type: "raid" });
    const g1 = node("g1", { type: "gruppe", parentId: "r" });
    const existing = [slot("a", "g1", { kind: "tank", required: false }), slot("b", "g1", { kind: "tank", required: false })];
    const plan = wowPack.materialize({ kind: "heiler", typeKey: null, count: 4, perNode: null }, { nodes: [raid, g1], slots: existing });
    expect(plan.slots.length).toBe(3);
    expect(plan.nodes.map((n) => n.slots.length)).toEqual([1]);
  });

  it("validates a character and derives its roles", () => {
    expect(wowPack.validateProfile({ klass: "magier", spec: "schutz" }).ok).toBe(false);
    const ok = wowPack.validateProfile({ klass: "druide", spec: "wiederherstellung", spec2: "waechter" });
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(wowPack.profileRoles(ok.data)?.sort()).toEqual(["heiler", "tank"]);
  });
});
