/**
 * Built-in original 2027 celebration soundtrack metadata & 6-scene timeline.
 *
 * Uses synthesized Web Audio API soundscapes (100% original, zero external files,
 * zero YouTube dependencies, instant playback with graceful browser fallback).
 */

export interface SoundtrackTrack {
  id: string;
  title: string;
  mood: string;
  durationSeconds: number;
  /** Chord progression frequencies (Hz) for warm layered pad synthesis. */
  chords: number[][];
  /** Melodic bell / celesta notes (Hz). */
  melodyNotes: number[];
  /** Base tension chord played during Scene 3 build-up. */
  tensionBassHz: number;
  /** Tempo factor for subtle chime & arpeggio cadence. */
  arpIntervalMs: number;
}

export const SOUNDTRACK_TRACKS: SoundtrackTrack[] = [
  {
    id: 'golden-horizon',
    title: 'Golden Horizon 2027',
    mood: 'Cinematic Warm Pad & Celesta',
    durationSeconds: 96,
    // Dmaj9 -> Bm9 -> Gmaj9 -> A11
    chords: [
      [146.83, 220.0, 277.18, 329.63, 369.99],
      [123.47, 185.0, 220.0, 293.66, 369.99],
      [98.0, 146.83, 196.0, 246.94, 293.66],
      [110.0, 164.81, 220.0, 293.66, 329.63],
    ],
    melodyNotes: [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66, 1318.51, 1479.98],
    tensionBassHz: 73.42,
    arpIntervalMs: 1200,
  },
  {
    id: 'midnight-celebration',
    title: 'Midnight Wishes',
    mood: 'Soft Piano & Champagne Chimes',
    durationSeconds: 96,
    // Cmaj7 -> Am9 -> Fmaj9 -> G6
    chords: [
      [130.81, 196.0, 246.94, 329.63, 392.0],
      [110.0, 164.81, 246.94, 261.63, 329.63],
      [87.31, 130.81, 174.61, 220.0, 261.63],
      [98.0, 146.83, 196.0, 246.94, 329.63],
    ],
    melodyNotes: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51],
    tensionBassHz: 65.41,
    arpIntervalMs: 980,
  },
  {
    id: 'starlight-wish',
    title: 'Starlight Chapter',
    mood: 'Dreamy Harp & Serene Bells',
    durationSeconds: 96,
    // Fmaj7 -> Dm9 -> Bbmaj7 -> C6
    chords: [
      [174.61, 220.0, 261.63, 329.63],
      [146.83, 174.61, 220.0, 329.63],
      [116.54, 174.61, 220.0, 293.66],
      [130.81, 196.0, 220.0, 261.63],
    ],
    melodyNotes: [523.25, 587.33, 698.46, 880.0, 1046.5, 1174.66, 1396.91],
    tensionBassHz: 87.31,
    arpIntervalMs: 1450,
  },
];

export type SoundtrackSceneId = 1 | 2 | 3 | 4 | 5 | 6;

export interface SoundtrackSceneConfig {
  id: SoundtrackSceneId;
  shortLabel: string;
  title: string;
  subtitle: string;
  /** Default trigger time in seconds for the 96-second built-in score. */
  defaultStartSec: number;
  atmosphere: 'obsidian' | 'goodbye' | 'tension' | 'transform' | 'reveal' | 'ending';
}

export const SOUNDTRACK_SCENES: SoundtrackSceneConfig[] = [
  {
    id: 1,
    shortLabel: 'Beginning',
    title: 'THE BEGINNING',
    subtitle: 'Quiet darkness before the final curtain.',
    defaultStartSec: 0,
    atmosphere: 'obsidian',
  },
  {
    id: 2,
    shortLabel: '2026',
    title: 'GOODBYE 2026',
    subtitle: 'For every lesson, memory and moment that shaped us.',
    defaultStartSec: 14,
    atmosphere: 'goodbye',
  },
  {
    id: 3,
    shortLabel: 'Tension',
    title: 'BUILDING TENSION',
    subtitle: 'One last breath between yesterday and tomorrow.',
    defaultStartSec: 32,
    atmosphere: 'tension',
  },
  {
    id: 4,
    shortLabel: 'Transform',
    title: 'THE TRANSFORMATION',
    subtitle: 'Every ending dissolves into golden possibility.',
    defaultStartSec: 50,
    atmosphere: 'transform',
  },
  {
    id: 5,
    shortLabel: 'Reveal',
    title: 'GRAND REVEAL',
    subtitle: 'A New Year. A New Beginning. Endless Possibilities.',
    defaultStartSec: 64,
    atmosphere: 'reveal',
  },
  {
    id: 6,
    shortLabel: 'Ending',
    title: 'EMOTIONAL ENDING',
    subtitle: 'Wishing you happiness, peace, health and success ahead.',
    defaultStartSec: 80,
    atmosphere: 'ending',
  },
];

export type CueMap = Record<SoundtrackSceneId, number>;

const STORAGE_KEY = 'next-chapter-2027-audio-cues-v2';

export function getDefaultCues(): CueMap {
  return SOUNDTRACK_SCENES.reduce((acc, scene) => {
    acc[scene.id] = scene.defaultStartSec;
    return acc;
  }, {} as CueMap);
}

export function loadSavedCues(): CueMap {
  const defaults = getDefaultCues();
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<Record<string, number>>;
    const merged: CueMap = { ...defaults };
    for (const scene of SOUNDTRACK_SCENES) {
      const candidate = parsed[String(scene.id)];
      if (typeof candidate === 'number' && Number.isFinite(candidate) && candidate >= 0) {
        merged[scene.id] = Math.round(candidate);
      }
    }
    merged[1] = 0;
    return merged;
  } catch {
    return defaults;
  }
}

export function saveCues(cues: CueMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cues));
  } catch {
    // Ignore storage quota errors gracefully.
  }
}

export function clearSavedCues(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore.
  }
}

export function getActiveScene(currentTimeSec: number, cues: CueMap): SoundtrackSceneConfig {
  let active = SOUNDTRACK_SCENES[0];
  for (const scene of SOUNDTRACK_SCENES) {
    if (currentTimeSec >= cues[scene.id]) {
      active = scene;
    }
  }
  return active;
}

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
