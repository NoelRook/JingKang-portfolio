import { MathUtils, type Object3D } from "three";
import type { ComponentType } from "react";
import type { EggId } from "@/lib/content";
import { DESK_TOP, ROOM } from "./dimensions";
import { Cat, ClimbingShoes, VisorHelmet, Watch } from "./eggModels";
import { DESK_Z, type Point } from "./layout";
import type { Side } from "./Wall";

interface Egg {
  Model: ComponentType;
  /** The wall it hides with, if it is mounted on one or in something that is. */
  wall?: Side;
  position: Point;
  /** Which way it faces, in radians around the vertical. */
  turn?: number;
  size?: number;
  /** An unseen box, as size and centre, that is easier to hit than the model. */
  hit: { size: Point; centre: Point };
  seconds: number;
  /** Moves the model. At both 0 and 1 it must be exactly at rest. */
  animate: (model: Object3D, progress: number) => void;
}

const { PI, sin, abs } = Math;
const part = (model: Object3D, name: string) => model.getObjectByName(name)!;

/**
 * The hidden items. To add one, put its wording in content/easter-eggs.md and its
 * name in EGG_IDS in lib/content.ts, then give it a model and an entry here.
 */
export const EGGS: Record<EggId, Egg> = {
  watch: {
    Model: Watch,
    position: [-0.52, DESK_TOP + 0.001, DESK_Z + 0.15],
    turn: 0.2,
    size: 1.5,
    hit: { size: [0.12, 0.16, 0.13], centre: [0, 0.08, 0] },
    seconds: 1.6,
    // Buzzes like an alarm while the ring spins round.
    animate(model, t) {
      part(model, "watch").rotation.z = sin(t * PI * 14) * 0.18 * (1 - t);
      part(model, "dial").rotation.z = -MathUtils.smoothstep(t, 0, 1) * PI * 4;
    },
  },
  shoes: {
    Model: ClimbingShoes,
    wall: "door",
    // From the free end of the coat rack.
    position: [0.2, 1.585, ROOM.depth / 2 - 0.16],
    turn: PI,
    hit: { size: [0.28, 0.36, 0.16], centre: [0, -0.17, 0] },
    seconds: 2.2,
    animate(model, t) {
      model.rotation.z = sin(t * PI * 6) * 0.45 * (1 - t) ** 1.5;
    },
  },
  helmet: {
    Model: VisorHelmet,
    wall: "tv",
    // An empty place in the glass cabinet, on top of its middle shelf.
    position: [-ROOM.width / 2 + 0.16, 2.0825, 0.05],
    turn: PI / 2,
    hit: { size: [0.3, 0.28, 0.28], centre: [0, 0.13, 0] },
    seconds: 1.6,
    // Looks up and around as light crosses the visor.
    animate(model, t) {
      model.rotation.y = sin(t * PI * 2) * 0.25;
      model.rotation.x = -sin(t * PI) * 0.12;
      const glint = part(model, "glint");
      glint.visible = t > 0.15 && t < 0.75;
      glint.position.x = MathUtils.mapLinear(t, 0.15, 0.75, -0.07, 0.07);
    },
  },
  cat: {
    Model: Cat,
    // On top of the air purifier.
    position: [-ROOM.width / 2 + 0.2, 0.495, -0.95],
    turn: 0.75,
    size: 1.15,
    hit: { size: [0.26, 0.32, 0.24], centre: [0, 0.14, 0] },
    seconds: 1.8,
    // Two hops with a full spin, leaving its base behind.
    animate(model, t) {
      const cat = part(model, "cat");
      // In the file's own units, where z is up and the cat is 4.3 tall.
      cat.position.z = abs(sin(t * PI * 2)) * 1.4 * (1 - t * 0.5);
      cat.rotation.z = MathUtils.smoothstep(t, 0, 1) * PI * 2;
    },
  },
};
