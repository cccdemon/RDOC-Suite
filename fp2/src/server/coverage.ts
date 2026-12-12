// THE coverage calculation (concept 4.4). Pure, no database. Every count the
// interface shows comes from here; the web client never computes its own.
//
// Rules:
//  - unit "slot": the need owns slots. soll = its active slots.
//  - unit "node": the need counts nodes (ships). A node counts as filled only
//    when it is confirmed AND its required slot (pilot) holds a confirmed
//    person (user decision 2026-12-12). A confirmed hull without a pilot is
//    "unvollstaendig" and stays open.

import type { Coverage } from "../shared/types.js";
import type { LNeed, LNode, LSlot } from "./packs/types.js";

export type NeedUnit = "slot" | "node";

export const EMPTY_COVERAGE: Coverage = { soll: 0, besetzt: 0, angefragt: 0, offen: 0, ueber: 0, unvollstaendig: 0 };

function finish(soll: number, besetzt: number, angefragt: number, unvollstaendig: number): Coverage {
  return {
    soll,
    besetzt,
    angefragt,
    offen: Math.max(0, soll - besetzt - angefragt),
    ueber: Math.max(0, besetzt - soll),
    unvollstaendig,
  };
}

/** Is this node filled? null = the node has no required slot (a container). */
export function nodeFilled(node: LNode, slots: LSlot[]): boolean | null {
  const required = slots.filter((s) => s.nodeId === node.id && s.required && s.active);
  if (required.length === 0) return null;
  return node.status === "bestaetigt" && required.every((s) => s.occupant?.confirmed === true);
}

export function coverageForNeed(
  need: LNeed,
  unit: NeedUnit,
  nodes: LNode[],
  slots: LSlot[],
): Coverage {
  if (unit === "slot") {
    const own = slots.filter((s) => s.needId === need.id && s.active);
    const soll = own.length > 0 ? own.length : need.count * (need.perNode ?? 1);
    const besetzt = own.filter((s) => s.occupant?.confirmed === true).length;
    const angefragt = own.filter((s) => s.occupant && !s.occupant.confirmed).length;
    return finish(soll, besetzt, angefragt, 0);
  }

  const bound = nodes.filter((n) => n.needId === need.id);
  // Containers created by the need (Staffeln) define the planned places.
  const containers = bound.filter((n) => nodeFilled(n, slots) === null && n.capacity != null);
  const soll =
    containers.length > 0
      ? containers.reduce((a, n) => a + (n.capacity ?? 0), 0)
      : need.count * (need.perNode ?? 1);

  let besetzt = 0;
  let angefragt = 0;
  let unvollstaendig = 0;
  for (const n of bound) {
    const filled = nodeFilled(n, slots);
    if (filled === null) continue;
    if (filled) {
      besetzt++;
      continue;
    }
    const required = slots.filter((s) => s.nodeId === n.id && s.required && s.active);
    const someoneAsked = required.some((s) => s.occupant != null);
    if (n.status === "angeboten" || (someoneAsked && required.some((s) => s.occupant && !s.occupant.confirmed))) {
      angefragt++;
    } else {
      unvollstaendig++;
    }
  }
  return finish(soll, besetzt, angefragt, unvollstaendig);
}

export function sumCoverage(parts: Coverage[]): Coverage {
  const t = { ...EMPTY_COVERAGE };
  for (const c of parts) {
    t.soll += c.soll;
    t.besetzt += c.besetzt;
    t.angefragt += c.angefragt;
    t.offen += c.offen;
    t.ueber += c.ueber;
    t.unvollstaendig += c.unvollstaendig;
  }
  return t;
}

/** Crew = every active slot of the lineup, separate from need coverage. */
export function crewCount(slots: LSlot[]): { soll: number; besetzt: number } {
  const active = slots.filter((s) => s.active);
  return { soll: active.length, besetzt: active.filter((s) => s.occupant?.confirmed === true).length };
}
