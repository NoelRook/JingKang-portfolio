"use client";

import { RoundedBox } from "@react-three/drei";
import type { ComponentProps } from "react";
import { Color } from "three";
import { COLOURS } from "./dimensions";
import { useHighlight } from "./Interactive";

type Vector = [number, number, number];

/** A block with soft edges, the building piece for the parts made in code. */
export function Box({
  size,
  colour,
  glow = "#000000",
  opacity = 1,
  radius = Math.min(0.02, Math.min(...size) * 0.3),
  ...props
}: {
  size: Vector;
  colour: string;
  glow?: string;
  opacity?: number;
} & Omit<ComponentProps<typeof RoundedBox>, "args" | "children">) {
  const highlighted = useHighlight();
  const emissive = highlighted ? new Color(glow).add(new Color(COLOURS.highlight)) : glow;

  return (
    <RoundedBox args={size} radius={radius} smoothness={2} castShadow={opacity === 1} receiveShadow {...props}>
      <meshStandardMaterial
        color={colour}
        roughness={0.85}
        emissive={emissive}
        transparent={opacity < 1}
        opacity={opacity}
        depthWrite={opacity === 1}
      />
    </RoundedBox>
  );
}
