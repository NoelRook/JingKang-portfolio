import { COLOURS, DESK_TOP, ROOM } from "./dimensions";
import { DESK_Z, TV } from "./layout";

const DAY = { sky: "#fff4e2", ground: "#8a6a50", ambient: 1.7, sun: "#fff0d6", sunlight: 1.9, window: "#e3f2ff", glow: 1.6, lamps: 0.6 };
const NIGHT = { sky: "#c9c3e6", ground: "#5a3f33", ambient: 0.75, sun: "#ffcf9a", sunlight: 0.85, window: "#7f95e0", glow: 0.9, lamps: 1.5 };

/**
 * Bright by day, lamplit by night. The same lights are always present and stay
 * outside the hiding walls, because adding or removing one forces every
 * material to be rebuilt.
 */
export function Lighting({ daytime }: { daytime: boolean }) {
  const light = daytime ? DAY : NIGHT;

  return (
    <>
      <hemisphereLight args={[light.sky, light.ground, light.ambient]} />
      <directionalLight
        position={[2.2, 5, 3]}
        intensity={light.sunlight}
        color={light.sun}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.03}
        shadow-radius={5}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-camera-far={12}
      />
      {/* Through the window */}
      <pointLight position={[0, 1.8, -ROOM.depth / 2 + 0.5]} color={light.window} intensity={light.glow} distance={4} />
      {/* Desk lamp */}
      <pointLight
        position={[-1.2, DESK_TOP + 0.42, DESK_Z + 0.12]}
        color={COLOURS.lamplight}
        intensity={1.6 * light.lamps}
        distance={3}
      />
      {/* Strip behind the TV */}
      <pointLight position={[TV.x + 0.25, TV.y, TV.z]} color={COLOURS.lamplight} intensity={0.7 * light.lamps} distance={2} />
      {/* Over the project shelf */}
      <pointLight
        position={[ROOM.width / 2 - 0.6, 1.75, -0.05]}
        color={COLOURS.lamplight}
        intensity={1.1 * light.lamps}
        distance={2.4}
      />
    </>
  );
}
