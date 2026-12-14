"use client";

import { Html } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import type { Object3D } from "three";
import type { Point } from "./layout";

interface Interaction {
  /** The object currently highlighted and named. */
  active: string | null;
  setActive: (id: string | null) => void;
  enabled: boolean;
}

const InteractionContext = createContext<Interaction>({ active: null, setActive: () => {}, enabled: false });
const HighlightContext = createContext(false);

/** Whether the surrounding object is highlighted. */
export const useHighlight = () => useContext(HighlightContext);

/** More movement than this, in pixels, is a drag and not a click. */
const DRAG = 8;

/** Hidden walls still receive pointer events, so check that the object can be seen. */
function isVisible(object: Object3D | null): boolean {
  return object === null || (object.visible && isVisible(object.parent));
}

/** Whether this is a real click on something in view, and not the end of a drag. */
export function isClick(event: ThreeEvent<MouseEvent>) {
  return event.delta <= DRAG && isVisible(event.object);
}

/** Whether objects in the room can be selected at the moment. */
export const useInteractionEnabled = () => useContext(InteractionContext).enabled;

/**
 * Wraps the whole room. Ordinary furniture blocks whatever is behind it and
 * clears the highlight.
 */
export function InteractionArea({
  enabled,
  onActiveChange,
  children,
}: {
  enabled: boolean;
  onActiveChange: (active: boolean) => void;
  children: ReactNode;
}) {
  const [active, setId] = useState<string | null>(null);
  const value = useMemo(() => {
    const setActive = (id: string | null) => {
      setId(id);
      onActiveChange(id !== null);
    };
    return { active: enabled ? active : null, setActive, enabled };
  }, [active, enabled, onActiveChange]);

  function block(event: ThreeEvent<MouseEvent>) {
    if (!isVisible(event.object)) return;
    event.stopPropagation();
    if (event.delta <= DRAG) value.setActive(null);
  }

  return (
    <InteractionContext value={value}>
      <group
        onPointerMove={(event) => {
          if (event.pointerType !== "touch") block(event);
        }}
        onClick={block}
        onPointerMissed={() => value.setActive(null)}
      >
        {children}
      </group>
    </InteractionContext>
  );
}

/**
 * Something that opens. With a pointer, hovering names it and a click opens it.
 * By touch, the first tap names it and the second opens it.
 */
export function Interactive({
  id,
  name,
  label,
  disabled = false,
  onOpen,
  children,
}: {
  id: string;
  name: string;
  /** Where the name appears. */
  label: Point;
  /** Leaves it as ordinary furniture for now. */
  disabled?: boolean;
  onOpen: () => void;
  children: ReactNode;
}) {
  const { active, setActive, enabled: areaEnabled } = useContext(InteractionContext);
  const enabled = areaEnabled && !disabled;
  const touch = useRef(false);
  const highlighted = enabled && active === id;

  return (
    <group
      onPointerDown={(event) => {
        touch.current = event.pointerType === "touch";
      }}
      onPointerMove={(event) => {
        if (!enabled || event.pointerType === "touch" || !isVisible(event.object)) return;
        event.stopPropagation();
        setActive(id);
      }}
      onPointerOut={(event) => {
        // Lifting a finger also counts as leaving, but the name should stay.
        if (event.pointerType !== "touch") setActive(null);
      }}
      onClick={(event) => {
        if (!enabled || !isVisible(event.object)) return;
        event.stopPropagation();
        if (event.delta > DRAG) return;
        if (touch.current && !highlighted) {
          setActive(id);
        } else {
          setActive(null);
          onOpen();
        }
      }}
    >
      <HighlightContext value={highlighted}>{children}</HighlightContext>
      {highlighted && (
        <Html position={label} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
          <span
            data-testid="object-name"
            className="rounded-full border border-line bg-paper px-3 py-1 text-sm whitespace-nowrap text-ink shadow"
          >
            {name}
          </span>
        </Html>
      )}
    </group>
  );
}

/** An unseen area around a small object that makes it easier to hit. */
export function HitArea({ size, position }: { size: Point; position?: Point }) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}
