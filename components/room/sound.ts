"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "room-muted";

let audio: AudioContext | undefined;
let muted: boolean | undefined;
const listeners = new Set<() => void>();

function isMuted() {
  if (muted === undefined) {
    try {
      muted = localStorage.getItem(STORAGE_KEY) === "yes";
    } catch {
      // Storage can be switched off. The choice then lasts until the page closes.
      muted = false;
    }
  }
  return muted;
}

export function toggleMuted() {
  muted = !isMuted();
  try {
    localStorage.setItem(STORAGE_KEY, muted ? "yes" : "no");
  } catch {}
  listeners.forEach((listener) => listener());
}

export function useMuted() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    isMuted,
    () => false,
  );
}

interface Tone {
  from: number;
  to?: number;
  at?: number;
  length: number;
  volume: number;
  shape?: OscillatorType;
  attack?: number;
}

function tone(context: AudioContext, { from, to = from, at = 0, length, volume, shape = "sine", attack = 0.005 }: Tone) {
  const start = context.currentTime + 0.01 + at;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = shape;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + length + 0.02);
}

/** A bell is its note plus quieter, shorter overtones. */
function bell(context: AudioContext, note: number, at: number, length: number) {
  tone(context, { from: note, at, length, volume: 0.18 });
  tone(context, { from: note * 2, at, length: length * 0.6, volume: 0.063 });
  tone(context, { from: note * 3.01, at, length: length * 0.3, volume: 0.022 });
}

/** Our own sounds, made in code. Nothing is downloaded. */
const SOUNDS = {
  /** A short key click. */
  open(context: AudioContext) {
    tone(context, { from: 2400, to: 900, length: 0.018, volume: 0.06, shape: "square", attack: 0.001 });
    tone(context, { from: 180, to: 120, at: 0.004, length: 0.05, volume: 0.25, attack: 0.001 });
  },
  /** Four bell notes going up. */
  found(context: AudioContext) {
    [392, 493.88, 587.33, 783.99].forEach((note, i) => bell(context, note, i * 0.11, i === 3 ? 1.3 : 0.6));
  },
};

/** Call from a click or tap: browsers keep pages silent until then, and so do we. */
export function play(sound: keyof typeof SOUNDS) {
  if (isMuted()) return;
  try {
    audio ??= new AudioContext();
    void audio.resume();
    SOUNDS[sound](audio);
  } catch {
    // No audio on this device. The room works without it.
  }
}
