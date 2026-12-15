"use client";

import { useLoader } from "@react-three/fiber";
import { useMemo } from "react";
import { FontLoader, type Font } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { COLOURS } from "./dimensions";
import { HitArea, useHighlight } from "./Interactive";
import { SHELF, shelfSignCentre } from "./layout";

const WORD = "PROJECTS";
/**
 * The letters of WORD in Fraunces, the site's heading typeface, as three.js reads fonts.
 * Made from the font file by the same steps as three's TTFLoader. See ASSETS.md.
 */
const FONT = "/fonts/fraunces-shelf.json";

/** How much of the shelf's length the word spans, centred on it. */
const SHARE = 1 / 3;
/** The gap between letters, and their thickness, as shares of the letter size. */
const GAP = 0.12;
const DEPTH = 0.3;
/** Capitals reach this high, and round ones dip this far below the line, as shares of the letter size. */
const CAP_HEIGHT = 0.714;
const OVERSHOOT = 0.015;
const WHITE = "#f7f3ec";
const CORD = "#4a3a2c";

/** Each letter's shape and where it starts, the letter size that makes the word fit its share, and the word's width. */
function useLetters(font: Font) {
  return useMemo(() => {
    const { glyphs, resolution } = font.data;
    const chars = [...WORD];
    const advances = chars.map((char) => glyphs[char].ha / resolution);
    // Width in letter sizes: every advance, and a gap between each pair.
    const relative = advances.reduce((sum, advance) => sum + advance, 0) + GAP * (chars.length - 1);
    const width = SHELF.length * SHARE;
    const size = width / relative;
    const bevel = size * 0.02;

    let along = -width / 2;
    const letters = chars.map((char, i) => {
      const geometry = new TextGeometry(char, {
        font,
        size,
        depth: size * DEPTH,
        curveSegments: 8,
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 2,
      });
      const letter = { char, geometry, along };
      along += (advances[i] + GAP) * size;
      return letter;
    });
    return { letters, size, width, bevel };
  }, [font]);
}

/**
 * White capitals hanging by two cords from the shelf's top board, in the gap above the
 * highest covers, so that visitors see at a glance where the projects are. Part of the
 * shelf: hovering them names the shelf and selecting them shows every project.
 */
export function ShelfSign({ count }: { count: number }) {
  const font = useLoader(FontLoader, FONT);
  const { letters, size, width } = useLetters(font);
  const highlighted = useHighlight();
  const depth = size * DEPTH;
  const capHeight = size * CAP_HEIGHT;
  const [x, middle, z] = shelfSignCentre(count);
  // From the top of the letters up to the underside of the top board.
  const cord = SHELF.height - 0.04 - (middle + capHeight / 2);

  return (
    // Facing into the room, with the capitals' line set so they sit centred on the gap.
    <group position={[x, middle - capHeight / 2 + OVERSHOOT * size, z]} rotation={[0, -Math.PI / 2, 0]}>
      {letters.map(({ char, geometry, along }, i) => (
        <mesh key={i} name={`letter-${char}`} geometry={geometry} position={[along, 0, -depth / 2]} castShadow receiveShadow>
          <meshStandardMaterial color={WHITE} roughness={0.45} emissive={highlighted ? COLOURS.highlight : "#000000"} />
        </mesh>
      ))}
      {/* Covers the gaps between letters too, so the small word is easy to point at. */}
      <HitArea size={[width, capHeight, depth]} position={[0, capHeight / 2, 0]} />
      {/* The cords it hangs from, near each end. */}
      {[-width / 2 + size * 0.35, width / 2 - size * 0.35].map((along) => (
        <mesh key={along} position={[along, capHeight + cord / 2, 0]}>
          <cylinderGeometry args={[0.0015, 0.0015, cord, 6]} />
          <meshStandardMaterial color={CORD} />
        </mesh>
      ))}
    </group>
  );
}
