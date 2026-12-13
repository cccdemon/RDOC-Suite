import { scPack } from "./sc.js";
import type { GamePack } from "./types.js";

// One pack for now. World of Warcraft was taken out on 2026-12-13 and will be built separately;
// a new pack only has to be listed here.
const PACKS: GamePack[] = [scPack];
const byId = new Map(PACKS.map((p) => [p.pub.id, p]));

export function getPack(id: string): GamePack | undefined {
  return byId.get(id);
}

export function listPacks(): GamePack[] {
  return PACKS;
}

/** Unit of a need kind. Unknown kinds count slots, the conservative choice. */
export function needUnit(pack: GamePack, kind: string): "slot" | "node" {
  return pack.pub.needKinds.find((k) => k.key === kind)?.unit ?? "slot";
}
