"use client";

import { useTexture } from "@react-three/drei";
import { Suspense, useMemo } from "react";
import { SRGBColorSpace } from "three";
import { Box } from "./Box";
import type { RoomProject } from "./content";
import { COLOURS, ROOM } from "./dimensions";
import { DropIn } from "./DropIn";
import { Interactive, useHighlight } from "./Interactive";
import { arrangeShelf, BOARDS, projectPoint, SHELF } from "./layout";
import { Model } from "./Model";
import { ShelfSign } from "./ShelfSign";

const THICKNESS = 0.05;

/** Decoration for places without a project: model, size, and height of its middle. */
const DECORATION = [
  { name: "book_set", size: 0.5, lift: 0.125 },
  { name: "cactus_small_A", size: 0.5, lift: 0 },
  null,
  { name: "book_single", size: 0.5, lift: 0.125 },
  { name: "cactus_small_B", size: 0.55, lift: 0 },
  { name: "book_set", size: 0.55, lift: 0.1375 },
  null,
] as const;

/** The cover, cropped to fill the front whatever its shape. Fetched at a small size. */
function Cover({ src, width, height }: { src: string; width: number; height: number }) {
  const original = useTexture(`/_next/image?url=${encodeURIComponent(src)}&w=640&q=75`);
  const highlighted = useHighlight();
  const texture = useMemo(() => {
    const copy = original.clone();
    const image = original.image as HTMLImageElement;
    const ratio = image.width / image.height / (width / height);
    copy.colorSpace = SRGBColorSpace;
    copy.repeat.set(Math.min(1, 1 / ratio), Math.min(1, ratio));
    copy.offset.set((1 - copy.repeat.x) / 2, (1 - copy.repeat.y) / 2);
    return copy;
  }, [original, width, height]);

  return (
    <mesh position={[0, 0, THICKNESS / 2 + 0.001]}>
      <planeGeometry args={[width * 0.95, height * 0.92]} />
      {/* Lit a little from within, so that covers stay readable at night. */}
      <meshStandardMaterial
        map={texture}
        roughness={0.6}
        emissive="#ffffff"
        emissiveMap={texture}
        emissiveIntensity={highlighted ? 0.9 : 0.45}
      />
    </mesh>
  );
}

/**
 * An open shelf with no back panel, standing where the fold-away bed is in the
 * real room. Adding a project file adds an item. From the room, everything on
 * it leads to the view of the whole shelf; from there, each project opens.
 */
export function ProjectShelf({
  projects,
  browsing,
  onBrowse,
  onOpen,
}: {
  projects: RoomProject[];
  browsing: boolean;
  onBrowse: () => void;
  onOpen: (index: number) => void;
}) {
  const { size, free } = useMemo(() => arrangeShelf(projects.length), [projects.length]);
  const x = ROOM.width / 2 - SHELF.depth / 2;

  return (
    <>
      <Interactive
        id="shelf"
        name="My projects"
        // Above the sign that stands on top.
        label={[x - 0.2, SHELF.height + 0.45, SHELF.centreZ]}
        disabled={browsing}
        onOpen={onBrowse}
      >
        <DropIn name="shelf" delay={0.45}>
          <group position={[x, 0, SHELF.centreZ]}>
            {[-SHELF.length / 2, 0, SHELF.length / 2].map((z) => (
              <Box key={z} position={[0, SHELF.height / 2, z]} size={[SHELF.depth, SHELF.height, 0.04]} colour={COLOURS.wood} />
            ))}
            {[...BOARDS, SHELF.height].map((top) => (
              <Box key={top} position={[0, top - 0.02, 0]} size={[SHELF.depth, 0.04, SHELF.length]} colour={COLOURS.wood} />
            ))}
          </group>
        </DropIn>
        <Suspense fallback={null}>
          <DropIn name="shelf-sign" delay={0.7}>
            <ShelfSign count={projects.length} />
          </DropIn>
        </Suspense>
        <Suspense fallback={null}>
          <DropIn name="shelf-decoration" delay={0.6}>
            {free.map((place, i) => {
              const item = DECORATION[i % DECORATION.length];
              return (
                item && (
                  <Model
                    key={`${place.y} ${place.z}`}
                    name={item.name}
                    position={[x, place.y + item.lift, SHELF.centreZ + place.z]}
                    rotation={[0, -Math.PI / 2, 0]}
                    scale={item.size}
                  />
                )
              );
            })}
          </DropIn>
        </Suspense>
      </Interactive>

      {projects.map((project, i) => (
        <Suspense key={project.slug} fallback={null}>
          <DropIn name={`project-${project.slug}`} delay={0.2 + Math.min(i, 8) * 0.08}>
            <group position={projectPoint(i, projects.length)} rotation={[0, -Math.PI / 2, 0]}>
              <Interactive
                id={`project-${project.slug}`}
                name={project.title}
                label={[0, size.height / 2 + 0.07, 0.05]}
                onOpen={browsing ? () => onOpen(i) : onBrowse}
              >
                <Box size={[size.width, size.height, THICKNESS]} colour={COLOURS.frame} />
                <Cover src={project.cover} width={size.width} height={size.height} />
              </Interactive>
            </group>
          </DropIn>
        </Suspense>
      ))}
    </>
  );
}