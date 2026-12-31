import { useCallback, useEffect, useRef, useState } from 'react';
import {
  SOUNDTRACK_TRACKS,
  type SoundtrackSceneId,
  type SoundtrackTrack,
} from '../config/soundtrackTimeline';

export type AudioStatus = 'ready' | 'playing' | 'paused' | 'unavailable';

export interface AmbientSoundtrackController {
  status: AudioStatus;
  track: SoundtrackTrack;
  trackIndex: number;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  toggleMute: () => void;
  setVolume: (nextVolume: number) => void;
  seekTo: (seconds: number) => void;
  nextTrack: () => void;
  randomTrack: () => void;
  selectTrack: (index: number) => void;
  playWishChime: () => void;
  playMidnightFanfare: () => void;
}

export function useAmbientSoundtrack(activeSceneId: SoundtrackSceneId): AmbientSoundtrackController {
  const [trackIndex, setTrackIndex] = useState(0);
  const [status, setStatus] = useState<AudioStatus>('ready');
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolumeState] = useState(70);
  const [currentTime, setCurrentTime] = useState(0);

  const track = SOUNDTRACK_TRACKS[trackIndex] ?? SOUNDTRACK_TRACKS[0];
  const duration = track.durationSeconds;

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const chordTimerRef = useRef<number | undefined>(undefined);
  const melodyTimerRef = useRef<number | undefined>(undefined);
  const clockTimerRef = useRef<number | undefined>(undefined);
  const activeChordIdxRef = useRef(0);
  const activeSceneRef = useRef<SoundtrackSceneId>(activeSceneId);
  const volumeRef = useRef(volume);
  const mutedRef = useRef(isMuted);
  const trackRef = useRef(track);
  const isPlayingRef = useRef(false);
  const prevSceneRef = useRef<SoundtrackSceneId>(activeSceneId);

  activeSceneRef.current = activeSceneId;
  volumeRef.current = volume;
  mutedRef.current = isMuted;
  trackRef.current = track;

  const applyGain = useCallback((immediate = false) => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;
    const targetGain = mutedRef.current || !isPlayingRef.current ? 0.0001 : (volumeRef.current / 100) * 0.34;
    master.gain.cancelScheduledValues(ctx.currentTime);
    if (immediate) {
      master.gain.setValueAtTime(targetGain, ctx.currentTime);
    } else {
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(targetGain, ctx.currentTime + 0.38);
    }
  }, []);

  const ensureAudioGraph = useCallback((): AudioContext | null => {
    if (ctxRef.current) return ctxRef.current;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      setStatus('unavailable');
      return null;
    }

    try {
      const ctx = new AudioCtx();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1150, ctx.currentTime);
      filter.Q.setValueAtTime(0.65, ctx.currentTime);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);

      filter.connect(master);
      master.connect(ctx.destination);

      ctxRef.current = ctx;
      filterRef.current = filter;
      masterGainRef.current = master;
      return ctx;
    } catch {
      setStatus('unavailable');
      return null;
    }
  }, []);

  const playBellNote = useCallback(
    (freq: number, peak = 0.075, sustain = 3.2, delay = 0) => {
      const ctx = ctxRef.current;
      const dest = filterRef.current;
      if (!ctx || !dest || mutedRef.current) return;

      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, start);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.18, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peak, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + sustain);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(dest);

      osc.start(start);
      overtone.start(start);
      osc.stop(start + sustain + 0.12);
      overtone.stop(start + sustain + 0.12);
    },
    []
  );

  const playPadChord = useCallback((freqs: number[], durationSec = 7.4, intensity = 1) => {
    const ctx = ctxRef.current;
    const dest = filterRef.current;
    if (!ctx || !dest) return;

    const now = ctx.currentTime;
    const perNote = (0.068 * intensity) / Math.max(1, freqs.length * 0.52);

    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((i - 2) * 4.2, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(perNote, now + 1.8);
      gain.gain.setValueAtTime(perNote * 0.9, now + durationSec - 2.0);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + durationSec + 0.15);
    });
  }, []);

  const playMidnightFanfare = useCallback(() => {
    const ctx = ensureAudioGraph();
    if (!ctx || mutedRef.current) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const notes = trackRef.current.melodyNotes;
    // Ascending celebratory midnight bell arpeggio
    [0, 2, 3, 5, 6].forEach((idx, step) => {
      const freq = notes[Math.min(notes.length - 1, idx)];
      playBellNote(freq, 0.1, 4.2, step * 0.18);
    });
  }, [ensureAudioGraph, playBellNote]);

  const playWishChime = useCallback(() => {
    if (!isPlayingRef.current || mutedRef.current) return;
    const notes = trackRef.current.melodyNotes;
    const n1 = notes[Math.floor(Math.random() * notes.length)];
    const n2 = notes[Math.min(notes.length - 1, Math.floor(Math.random() * notes.length) + 1)];
    playBellNote(n1, 0.06, 2.6, 0);
    playBellNote(n2, 0.045, 3.0, 0.14);
  }, [playBellNote]);

  const stopLoops = useCallback(() => {
    if (chordTimerRef.current !== undefined) {
      window.clearInterval(chordTimerRef.current);
      chordTimerRef.current = undefined;
    }
    if (melodyTimerRef.current !== undefined) {
      window.clearInterval(melodyTimerRef.current);
      melodyTimerRef.current = undefined;
    }
    if (clockTimerRef.current !== undefined) {
      window.clearInterval(clockTimerRef.current);
      clockTimerRef.current = undefined;
    }
  }, []);

  const startLoops = useCallback(() => {
    stopLoops();
    const currentTrack = trackRef.current;

    const triggerNextChord = () => {
      if (!isPlayingRef.current) return;
      const t = trackRef.current;
      const scene = activeSceneRef.current;
      const chord = t.chords[activeChordIdxRef.current % t.chords.length];
      activeChordIdxRef.current += 1;

      const intensity =
        scene === 5 ? 1.25 : scene === 4 ? 1.3 : scene === 3 ? 1.15 : scene === 6 ? 0.85 : 1.0;

      // Subtle filter sweep per scene for emotional arc
      const ctx = ctxRef.current;
      const filter = filterRef.current;
      if (ctx && filter) {
        const targetCutoff =
          scene === 5 ? 2400 : scene === 4 ? 2200 : scene === 3 ? 1550 : scene === 6 ? 900 : 1200;
        filter.frequency.cancelScheduledValues(ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(targetCutoff, ctx.currentTime + 1.8);
      }

      playPadChord(chord, 7.6, intensity);

      // Gentle bass heartbeat pulse during Scene 3 tension build-up
      if (scene === 3) {
        playBellNote(t.tensionBassHz, 0.11, 2.2, 0);
        playBellNote(t.tensionBassHz, 0.08, 1.8, 2.6);
      }
    };

    const triggerMelodyNote = () => {
      if (!isPlayingRef.current || mutedRef.current) return;
      const t = trackRef.current;
      const scene = activeSceneRef.current;
      const idx = Math.floor(Math.random() * t.melodyNotes.length);
      const note = t.melodyNotes[idx];
      const peak = scene === 5 ? 0.085 : scene === 4 ? 0.09 : scene === 1 ? 0.042 : 0.062;
      playBellNote(note, peak, scene === 6 ? 4.2 : 3.1, 0);

      // Extra festive double chime sparkle during Scene 5 Grand Reveal
      if (scene === 5 && Math.random() > 0.45) {
        const shimmer = t.melodyNotes[(idx + 2) % t.melodyNotes.length];
        playBellNote(shimmer, 0.055, 2.8, 0.28);
      }
    };

    // Play immediately on user interaction
    triggerNextChord();
    triggerMelodyNote();

    chordTimerRef.current = window.setInterval(triggerNextChord, 6000);
    melodyTimerRef.current = window.setInterval(triggerMelodyNote, currentTrack.arpIntervalMs);
    clockTimerRef.current = window.setInterval(() => {
      setCurrentTime((prev) => {
        const cap = trackRef.current.durationSeconds;
        return prev + 0.25 >= cap ? 0 : prev + 0.25;
      });
    }, 250);
  }, [playBellNote, playPadChord, stopLoops]);

  // Trigger dramatic transition chime automatically when entering Scene 4 or Scene 5 while playing
  useEffect(() => {
    if (!isPlayingRef.current) {
      prevSceneRef.current = activeSceneId;
      return;
    }
    if (activeSceneId !== prevSceneRef.current) {
      prevSceneRef.current = activeSceneId;
      if (activeSceneId === 4 || activeSceneId === 5) {
        playMidnightFanfare();
      }
    }
  }, [activeSceneId, playMidnightFanfare]);

  const play = useCallback(() => {
    const ctx = ensureAudioGraph();
    if (!ctx) return;
    isPlayingRef.current = true;
    setStatus('playing');
    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => applyGain(false));
    } else {
      applyGain(false);
    }
    startLoops();
  }, [applyGain, ensureAudioGraph, startLoops]);

  const pause = useCallback(() => {
    isPlayingRef.current = false;
    setStatus('paused');
    stopLoops();
    applyGain(false);
  }, [applyGain, stopLoops]);

  const togglePlay = useCallback(() => {
    if (isPlayingRef.current) {
      pause();
    } else {
      play();
    }
  }, [pause, play]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      mutedRef.current = next;
      applyGain(false);
      return next;
    });
  }, [applyGain]);

  const setVolume = useCallback(
    (nextVolume: number) => {
      const clamped = Math.max(0, Math.min(100, Math.round(nextVolume)));
      setVolumeState(clamped);
      volumeRef.current = clamped;
      if (clamped === 0) {
        setIsMuted(true);
        mutedRef.current = true;
      } else if (mutedRef.current) {
        setIsMuted(false);
        mutedRef.current = false;
      }
      applyGain(false);
    },
    [applyGain]
  );

  const seekTo = useCallback((seconds: number) => {
    const cap = trackRef.current.durationSeconds;
    setCurrentTime(Math.max(0, Math.min(cap, seconds)));
  }, []);

  const selectTrack = useCallback(
    (index: number) => {
      const normalized = ((index % SOUNDTRACK_TRACKS.length) + SOUNDTRACK_TRACKS.length) % SOUNDTRACK_TRACKS.length;
      setTrackIndex(normalized);
      trackRef.current = SOUNDTRACK_TRACKS[normalized];
      activeChordIdxRef.current = 0;
      setCurrentTime(0);
      if (isPlayingRef.current) {
        startLoops();
      }
    },
    [startLoops]
  );

  const nextTrack = useCallback(() => {
    selectTrack(trackIndex + 1);
  }, [selectTrack, trackIndex]);

  const randomTrack = useCallback(() => {
    if (SOUNDTRACK_TRACKS.length <= 1) return;
    let next = Math.floor(Math.random() * SOUNDTRACK_TRACKS.length);
    if (next === trackIndex) {
      next = (next + 1) % SOUNDTRACK_TRACKS.length;
    }
    selectTrack(next);
  }, [selectTrack, trackIndex]);

  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
      stopLoops();
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, [stopLoops]);

  return {
    status,
    track,
    trackIndex,
    isPlaying: status === 'playing',
    isMuted,
    volume,
    currentTime,
    duration,
    play,
    pause,
    togglePlay,
    toggleMute,
    setVolume,
    seekTo,
    nextTrack,
    randomTrack,
    selectTrack,
    playWishChime,
    playMidnightFanfare,
  };
}
