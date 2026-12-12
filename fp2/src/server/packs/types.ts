// Game pack contract (concept section 5). A pack is data plus PURE functions:
// no database, no network. The core never contains a game word.

import type { Hint, PackPublic } from "../../shared/types.js";

/** Lineup snapshots handed to pure functions. */
export type LNode = {
  id: string;
  parentId: string | null;
  needId: string | null;
  type: string;
  name: string;
  klass: string | null;
  catalogKey: string | null;
  capacity: number | null;
  status: string;
};

export type LSlot = {
  id: string;
  nodeId: string;
  needId: string | null;
  kind: string;
  label: string;
  required: boolean;
  active: boolean;
  occupant: null | { signupId: string; userId: string; username: string; confirmed: boolean; profile: unknown };
};

export type LNeed = {
  id: string;
  kind: string;
  typeKey: string | null;
  count: number;
  perNode: number | null;
};

export type SlotSpec = { kind: string; label: string; required: boolean };

/** A node a need wants created. `parent` points at another new node (ref) or an existing one (id). */
export type NewNode = {
  ref: string;
  type: string;
  name: string;
  parent?: { ref: string } | { id: string };
  capacity?: number;
  /** Bind the node itself to the need (containers such as a Staffel). */
  bindNeed: boolean;
  slots: Array<SlotSpec & { bindNeed: boolean }>;
};

export type MaterializePlan = {
  nodes: NewNode[];
  /** Extra slots for nodes that already exist. */
  slots: Array<{ nodeId: string; spec: SlotSpec; bindNeed: boolean }>;
};

export type OfferedNode = { type: string; name: string; catalogKey: string | null; klass: string; slots: SlotSpec[] };

export type GamePack = {
  pub: PackPublic;
  /** Turn a need into the empty nodes and slots it stands for. */
  materialize(
    need: { kind: string; typeKey: string | null; count: number; perNode: number | null },
    existing: { nodes: LNode[]; slots: LSlot[] },
  ): MaterializePlan;
  /** Label for a need row, e.g. "3 Staffeln zu je 2 Jägern". */
  needLabel(need: { kind: string; typeKey: string | null; count: number; perNode: number | null }): string;
  /** A node a player brings (SC ship). null = this pack has none or the input is invalid. */
  offerNode(offer: { catalogKey?: string; customName?: string; customKlass?: string }): OfferedNode | null;
  /** Slots for a node an organizer adds by hand. */
  manualNode(type: string, catalogKey: string | null): SlotSpec[];
  validateProfile(data: unknown): { ok: true; data: Record<string, unknown> } | { ok: false; message: string };
  /** One line describing a profile entry ("Priesterin, Heilig"). */
  profileDetail(data: unknown): string;
  /** Slot kinds this profile entry can fill. null = no restriction. */
  profileRoles(data: unknown): string[] | null;
  /** Where a freshly confirmed offered node should go. Empty object = leave it loose. */
  suggestPlacement(
    node: LNode,
    lineup: { nodes: LNode[]; needs: LNeed[]; openByNeed: Record<string, number> },
  ): { parentId?: string; needId?: string };
  /** Warnings only. Never blocks anything. */
  checks(lineup: { nodes: LNode[]; slots: LSlot[]; needs: LNeed[] }): Hint[];
};
