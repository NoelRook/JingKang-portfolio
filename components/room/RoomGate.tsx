"use client";

import { Component, lazy, Suspense, useSyncExternalStore, type ReactNode } from "react";
import type { RoomContent } from "./content";

const Room = lazy(() => import("./Room"));

let support: boolean | undefined;

function supports3d() {
  if (support === undefined) {
    try {
      support = !!document.createElement("canvas").getContext("webgl2");
    } catch {
      support = false;
    }
  }
  return support;
}

const subscribe = () => () => {};

/** Catches a failed download of the 3D code or a crash while drawing. */
class OnFailure extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function RoomGate({ content, fallback }: { content: RoomContent; fallback: ReactNode }) {
  // null until we are in the browser and can find out.
  const supported = useSyncExternalStore<boolean | null>(subscribe, supports3d, () => null);

  const loading = (
    <div className="room-loading flex min-h-screen flex-col items-center justify-center gap-2 px-5 text-center">
      <h1 className="text-3xl font-bold">{content.title}</h1>
      <p className="text-muted">Setting up the room…</p>
    </div>
  );

  if (supported === false) return fallback;

  return (
    <OnFailure fallback={fallback}>
      <Suspense fallback={loading}>{supported ? <Room content={content} /> : loading}</Suspense>
    </OnFailure>
  );
}
