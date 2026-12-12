import { scPack } from "./sc.js";
import { wowPack } from "./wow.js";
import type { GamePack } from "./types.js";

const PACKS: GamePack[] = [scPack, wowPack];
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
