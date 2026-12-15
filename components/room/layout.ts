import { MathUtils, Vector3 } from "three";
import { DESK_TOP, ROOM } from "./dimensions";

export type Point = [number, number, number];
export interface View {
  position: Point;
  target: Point;
}

/* Camera */

export const FOV = 40;
export const TARGET: Point = [0, 0.9, 0];
/** Closest zoom. Any nearer and the camera could end up inside the furniture. */
export const MIN_DISTANCE = 3;
/** Radius of an imaginary ball around the room that must stay on screen. */
const RADIUS = 2.5;
/** The camera starts this far right of centre, where the shelf, window and TV walls all show. */
const START_X = -0.6;
const START_POLAR = 0.95;

/** How far away the camera stands. Further on narrow screens, so the whole room still fits. */
export function cameraDistance(width: number, height: number) {
  const vertical = MathUtils.degToRad(FOV);
  const horizontal = 2 * Math.atan(Math.tan(vertical / 2) * (width / height));
  return RADIUS / Math.sin(Math.min(vertical, horizontal) / 2);
}

/** The camera position at the start, or after turning by `turn` radians. */
export function cameraPosition(width: number, height: number, turn = 0) {
  const distance = cameraDistance(width, height);
  const azimuth = Math.asin(MathUtils.clamp(START_X / (distance * Math.sin(START_POLAR)), -1, 1));
  return new Vector3().setFromSphericalCoords(distance, START_POLAR, azimuth + turn).add(new Vector3(...TARGET));
}

/* Objects that open something */

export const DESK_Z = -1.42;

export const PC = { x: 0.25, y: DESK_TOP + 0.37, z: DESK_Z - 0.08 } as const;
export const TV = { x: -ROOM.width / 2 + 0.04, y: 1.15, z: -0.1 } as const;
export const PAPER = { x: -0.2, y: DESK_TOP, z: DESK_Z + 0.12 } as const;
/** The middle of the lamp's base, and how its file is turned and scaled. */
export const LAMP = { x: -1.25, y: DESK_TOP, z: DESK_Z + 0.02, turn: -1.9, size: 0.115 } as const;
/** The lamp's bulb, where its light comes from: ahead of the base and above it, in the lamp's own units. */
export const BULB: Point = [
  LAMP.x - Math.sin(LAMP.turn) * 1.55 * LAMP.size,
  LAMP.y + 2.75 * LAMP.size,
  LAMP.z - Math.cos(LAMP.turn) * 1.55 * LAMP.size,
];

/** Leaning back on a stand, bottom edge in the stand's hooks. `turn` and `tilt` are in radians, and y is its middle. */
export const PHONE = { x: 0.75, y: DESK_TOP + 0.115, z: DESK_Z + 0.14, turn: -0.25, tilt: 1.065, thickness: 0.014 } as const;
const PHONE_FACING: Point = [
  Math.sin(PHONE.turn) * Math.sin(PHONE.tilt),
  Math.cos(PHONE.tilt),
  Math.cos(PHONE.turn) * Math.sin(PHONE.tilt),
];
/** Just proud of the body. */
const PHONE_GLASS = PHONE.thickness / 2 + 0.001;

/** A lit rectangle in the room that page content is laid over. */
export interface Display {
  centre: Point;
  /** The direction it faces. */
  facing: Point;
  width: number;
  height: number;
  /**
   * Height, in CSS pixels, of the box the live content is laid out in. The
   * picture on the 3D screen uses the same box, so the two line up.
   */
  reference: number;
  /** The smallest scale that stays readable. Below it the content stops shrinking, and alignment is not promised. */
  floor: number;
}

export const DISPLAYS = {
  pc: { centre: [PC.x, PC.y, PC.z], facing: [0, 0, 1], width: 0.76, height: 0.43, reference: 576, floor: 0.8 },
  tv: { centre: [TV.x + 0.03, TV.y, TV.z], facing: [1, 0, 0], width: 0.9, height: 0.5, reference: 576, floor: 0.8 },
  phone: {
    centre: [
      PHONE.x + PHONE_FACING[0] * PHONE_GLASS,
      PHONE.y + PHONE_FACING[1] * PHONE_GLASS,
      PHONE.z + PHONE_FACING[2] * PHONE_GLASS,
    ],
    facing: PHONE_FACING,
    width: 0.075,
    height: 0.155,
    // The phone's content never shrinks, as before this field existed.
    reference: 620,
    floor: 1,
  },
} satisfies Record<string, Display>;

/** Places the camera moves to. "desk" is the view from the chair, "shelf" shows every project. */
export type Screen = keyof typeof DISPLAYS | "desk" | "shelf" | `project-${number}`;

/** Which project a screen is about, if any. */
export function projectIndex(screen: Screen | null) {
  return screen?.startsWith("project-") ? Number(screen.slice("project-".length)) : null;
}

/**
 * Sitting at the desk: everything from the resume to the phone in view, with the
 * monitor above. Narrow windows need to sit further back to fit the width.
 */
function deskView(width: number, height: number): View {
  const slope = 2 * Math.tan(MathUtils.degToRad(FOV) / 2);
  const distance = Math.max(1.25, 1.4 / (slope * (width / height)) + 0.12);
  const lookDown = MathUtils.degToRad(35);
  const target: Point = [PC.x, 0.98, DESK_Z + 0.04];
  return {
    position: [target[0], target[1] + distance * Math.sin(lookDown), target[2] + distance * Math.cos(lookDown)],
    target,
  };
}

/**
 * How far in front of a display to stop. All of it fits on a wide window. On a
 * narrow one that would leave it tiny, so its sides run off the edges instead.
 */
function displayDistance(display: Display, width: number, height: number) {
  const slope = 2 * Math.tan(MathUtils.degToRad(FOV) / 2);
  const whole = Math.max(display.height, display.width / (width / height)) / slope / 0.8;
  const tall = display.height / slope / 0.7;
  return Math.min(whole, tall);
}

export function viewOf(screen: Screen, width: number, height: number, projectCount = 0): View {
  if (screen === "desk") return deskView(width, height);
  if (screen === "shelf") return shelfView(projectCount, width, height);
  const project = projectIndex(screen);
  if (project !== null) return projectView(project, projectCount, width, height);
  const display: Display = DISPLAYS[screen as keyof typeof DISPLAYS];
  const distance = displayDistance(display, width, height);
  const position = display.centre.map((value, i) => value + display.facing[i] * distance) as Point;
  return { position, target: display.centre };
}

/** The middle of a project's place on the shelf. */
/**
 * The middle of the "PROJECTS" sign: hanging just in front of the shelf, centred along it,
 * halfway between the top of the highest covers and the underside of the top board.
 */
export function shelfSignCentre(count: number): Point {
  const { size } = arrangeShelf(count);
  const coversTop = BOARDS[BOARDS.length - 1] + size.height;
  const boardUnderside = SHELF.height - 0.04;
  // Its back just clear of the front edge of the shelf's middle divider.
  return [ROOM.width / 2 - SHELF.depth - 0.016, (coversTop + boardUnderside) / 2, SHELF.centreZ];
}

export function projectPoint(index: number, count: number): Point {
  const { items, size } = arrangeShelf(count);
  return [ROOM.width / 2 - SHELF.depth / 2 - 0.06, items[index].y + size.height / 2, SHELF.centreZ + items[index].z];
}

/** Squarely in front of the part of the shelf that holds projects. */
function shelfView(count: number, width: number, height: number): View {
  const slope = 2 * Math.tan(MathUtils.degToRad(FOV) / 2);
  const { items } = arrangeShelf(count);
  const bottom = Math.min(1.08, ...items.map((item) => item.y)) - 0.1;
  const y = (bottom + SHELF.height) / 2;
  const distance = Math.max((SHELF.length + 0.15) / (width / height), SHELF.height - bottom + 0.1) / slope;
  const front = ROOM.width / 2 - SHELF.depth;
  return { position: [front - distance, y, SHELF.centreZ], target: [front, y, SHELF.centreZ] };
}

/** From this width to height ratio the popup goes beside the cover. Matches "wide" in globals.css. */
const WIDE = 6 / 5;

/** Squarely in front of a project, off to one side so that the popup leaves its cover in view. */
function projectView(index: number, count: number, width: number, height: number): View {
  const slope = 2 * Math.tan(MathUtils.degToRad(FOV) / 2);
  const ratio = width / height;
  const { size } = arrangeShelf(count);
  const [x, y, z] = projectPoint(index, count);

  if (ratio >= WIDE) {
    const distance = size.width / 0.38 / ratio / slope;
    const aside = z + 0.265 * distance * slope * ratio;
    return { position: [x - distance, y, aside], target: [x, y, aside] };
  }
  const distance = Math.max(size.width / 0.7 / ratio, size.height / 0.26) / slope;
  // Never below the floor, for projects on the lowest board.
  const below = Math.max(0.3, y - 0.3 * distance * slope);
  return { position: [x - distance, below, z], target: [x, below, z] };
}

/** The part of the window, in pixels, that a display covers once the camera has arrived. */
export function displayArea(display: Display, width: number, height: number) {
  const slope = 2 * Math.tan(MathUtils.degToRad(FOV) / 2);
  const scale = height / (slope * displayDistance(display, width, height));
  const shownWidth = Math.min(width, display.width * scale);
  const shownHeight = display.height * scale;
  return {
    left: (width - shownWidth) / 2,
    top: (height - shownHeight) / 2,
    width: shownWidth,
    height: shownHeight,
  };
}
/**
 * How much the live content on a display's glass is scaled. The content is
 * laid out at the display's reference size and scales as one piece, so it
 * lands exactly where the screen's picture drew it.
 */
export function contentScale(display: Display, width: number, height: number) {
  const area = displayArea(display, width, height);
  // A window too narrow for the whole screen shows part of it and the content reflows, so it never shrinks.
  const clipped = area.width < (display.width / display.height) * area.height - 1;
  return Math.max(clipped ? 1 : display.floor, area.height / display.reference);
}

/* Project shelf */

export const SHELF = { depth: 0.34, length: 2, height: 2.1, centreZ: -0.05 } as const;
/** Height of the top of each board. */
export const BOARDS = [0.12, 0.6, 1.08, 1.56] as const;
/** Boards in the order they fill up: from the top, the way people read. */
const FILL_ORDER = [1.56, 1.08, 0.6, 0.12] as const;

const BAY_WIDTH = SHELF.length / 2 - 0.04;
const BAYS = FILL_ORDER.flatMap((y) => [-SHELF.length / 4, SHELF.length / 4].map((z) => ({ y, z })));
const COVER_RATIO = 630 / 1200;

/**
 * Where each project stands, as height and position along the shelf, and which
 * places are left for decoration. Items shrink once there are more than 16.
 */
export function arrangeShelf(count: number) {
  const perBay = Math.max(2, Math.ceil(count / BAYS.length));
  const step = BAY_WIDTH / perBay;
  const width = Math.min(0.42, step * 0.9);

  const places = BAYS.flatMap(({ y, z }) =>
    Array.from({ length: perBay }, (_, i) => ({ y, z: z - BAY_WIDTH / 2 + step * (i + 0.5) })),
  );

  return {
    size: { width, height: width * COVER_RATIO },
    items: places.slice(0, count),
    // Beyond 16 projects the places are too narrow for decoration.
    free: perBay === 2 ? places.slice(count) : [],
  };
}
