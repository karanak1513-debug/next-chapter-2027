import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  SOUNDTRACK_SCENES,
  formatTime,
  getActiveScene,
  type CueMap,
  type SoundtrackSceneId,
} from '../config/soundtrackTimeline';
import type { AmbientSoundtrackController } from '../hooks/useAmbientSoundtrack';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { SHARE_MESSAGE } from '../utils/wishes';
import { FireworksCanvas, type FireworksHandle } from './FireworksCanvas';

interface SceneCanvasProps {
  sceneId: SoundtrackSceneId;
}

function SceneAtmosphereCanvas({ sceneId }: SceneCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let rotation = 0;
    let burstAge = 0;

    const particles = Array.from({ length: 180 }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 40 + Math.random() * 340,
      speed: 0.004 + Math.random() * 0.018,
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.4,
      vy: -(0.15 + Math.random() * 0.45),
      size: 0.8 + Math.random() * 2.2,
      alpha: 0.28 + Math.random() * 0.68,
      crimson: Math.random() < 0.24,
    }));

    const burstSparks = Array.from({ length: 150 }, () => {
      const a = Math.random() * Math.PI * 2;
      const spd = 2.2 + Math.random() * 9.5;
      return {
        x: 0,
        y: 0,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 1.1 + Math.random() * 2.6,
        alpha: 0.7 + Math.random() * 0.3,
        color: Math.random() < 0.16 ? '#c94a5a' : Math.random() < 0.58 ? '#D4AF37' : '#F5E6BE',
      };
    });

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    if (reducedMotion) {
      ctx.clearRect(0, 0, width, height);
      return () => window.removeEventListener('resize', resize);
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;

      if (sceneId === 3) {
        rotation += 0.012;
        const maxR = Math.min(width, height) * 0.42;

        [
          { r: maxR * 0.52, stroke: 'rgba(212,175,55,0.42)', dash: [12, 16], speed: 1 },
          { r: maxR * 0.72, stroke: 'rgba(180,38,58,0.34)', dash: [6, 14], speed: -1.3 },
          { r: maxR * 0.92, stroke: 'rgba(245,230,190,0.22)', dash: [24, 28], speed: 0.65 },
        ].forEach((ring) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(rotation * ring.speed);
          ctx.beginPath();
          ctx.setLineDash(ring.dash);
          ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
          ctx.strokeStyle = ring.stroke;
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.restore();
        });
        ctx.setLineDash([]);

        for (const p of particles) {
          p.angle += p.speed * 1.9;
          const wobble = Math.sin(rotation * 2 + p.angle) * 16;
          const px = cx + Math.cos(p.angle) * (p.radius + wobble);
          const py = cy + Math.sin(p.angle) * (p.radius * 0.66 + wobble * 0.6);
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.crimson
            ? `rgba(201, 74, 90, ${p.alpha * 0.72})`
            : `rgba(212, 175, 55, ${p.alpha})`;
          ctx.fill();
        }
      } else if (sceneId === 4) {
        burstAge += 1;
        for (const s of burstSparks) {
          const t = Math.min(140, burstAge);
          const damping = Math.pow(0.985, t);
          const px = cx + s.vx * t * damping;
          const py = cy + s.vy * t * damping;
          const fade = Math.max(0.08, s.alpha * (1 - t / 160));
          ctx.beginPath();
          ctx.arc(px, py, s.size, 0, Math.PI * 2);
          ctx.globalAlpha = fade;
          ctx.fillStyle = s.color;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else {
        const intensity = sceneId === 5 ? 1.0 : sceneId === 2 ? 0.85 : sceneId === 6 ? 0.65 : 0.45;
        for (const p of particles) {
          p.x += p.vx * 0.0005;
          p.y += p.vy * (sceneId === 5 ? 0.0011 : 0.0007);
          if (p.y < -0.02) p.y = 1.02;
          if (p.x < -0.02) p.x = 1.02;
          if (p.x > 1.02) p.x = -0.02;

          ctx.beginPath();
          ctx.arc(p.x * width, p.y * height, p.size * (sceneId === 6 ? 1.15 : 0.9), 0, Math.PI * 2);
          ctx.fillStyle =
            sceneId === 2 && p.crimson
              ? `rgba(180, 48, 66, ${p.alpha * 0.35 * intensity})`
              : `rgba(245, 230, 190, ${p.alpha * 0.72 * intensity})`;
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [sceneId, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

interface SoundtrackCinemaProps {
  open: boolean;
  onClose: () => void;
  player: AmbientSoundtrackController;
  cues: CueMap;
  onJumpToScene: (sceneId: SoundtrackSceneId) => void;
  manualTimeSec: number;
  isPreviewClockActive: boolean;
  onTogglePreviewClock: () => void;
  onResetPreviewClock: () => void;
}

export function SoundtrackCinema({
  open,
  onClose,
  player,
  cues,
  onJumpToScene,
  manualTimeSec,
  isPreviewClockActive,
  onTogglePreviewClock,
  onResetPreviewClock,
}: SoundtrackCinemaProps) {
  const reducedMotion = useReducedMotion();
  const fireworksRef = useRef<FireworksHandle>(null);
  const [prevSceneId, setPrevSceneId] = useState<SoundtrackSceneId>(1);

  const displayTime = player.isPlaying || (player.currentTime > 0 && !isPreviewClockActive)
    ? player.currentTime
    : manualTimeSec;
  const activeScene = getActiveScene(displayTime, cues);
  const duration = Math.max(1, player.duration);

  useEffect(() => {
    if (!open) return;
    if (activeScene.id !== prevSceneId) {
      setPrevSceneId(activeScene.id);
      if (activeScene.id === 4) {
        fireworksRef.current?.launchVolley(4);
      } else if (activeScene.id === 5) {
        fireworksRef.current?.launchVolley(6);
      }
    }
  }, [activeScene.id, open, prevSceneId]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const atmosphereBg: Record<SoundtrackSceneId, string> = {
    1: 'radial-gradient(ellipse at 50% 50%, rgba(16, 20, 38, 0.34) 0%, rgba(5, 5, 6, 0.99) 70%)',
    2: 'radial-gradient(ellipse at 50% 48%, rgba(212, 175, 55, 0.11) 0%, rgba(11, 16, 32, 0.62) 44%, rgba(5, 5, 5, 0.98) 80%)',
    3: 'radial-gradient(ellipse at 50% 50%, rgba(168, 32, 52, 0.24) 0%, rgba(212, 175, 55, 0.12) 32%, rgba(9, 10, 20, 0.92) 70%, rgba(4, 3, 5, 1) 100%)',
    4: 'radial-gradient(circle at 50% 50%, rgba(245, 230, 190, 0.26) 0%, rgba(212, 175, 55, 0.18) 28%, rgba(140, 28, 44, 0.14) 52%, rgba(5, 5, 6, 0.98) 82%)',
    5: 'radial-gradient(ellipse at 50% 44%, rgba(245, 230, 190, 0.2) 0%, rgba(212, 175, 55, 0.12) 36%, rgba(11, 16, 32, 0.85) 68%, rgba(5, 5, 5, 0.98) 100%)',
    6: 'radial-gradient(ellipse at 50% 52%, rgba(212, 175, 55, 0.09) 0%, rgba(11, 16, 32, 0.62) 48%, rgba(5, 5, 5, 0.98) 85%)',
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="soundtrack-cinema-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="6-Scene Soundtrack-Synced New Year 2027 Experience"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden bg-[#040406] px-5 py-6 sm:px-8 sm:py-8"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-all duration-1000"
            style={{ background: atmosphereBg[activeScene.id] }}
          />

          {activeScene.id === 5 && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <div
                className="animate-ray-breath absolute -top-24 left-1/2 h-[86vh] w-[28vw] max-w-[380px] origin-top bg-gradient-to-b from-[#f5e6be]/20 via-[#d4af37]/8 to-transparent blur-3xl"
                style={{ ['--ray-angle' as string]: '-16deg' }}
              />
              <div
                className="animate-ray-breath absolute -top-24 left-1/2 h-[86vh] w-[24vw] max-w-[320px] origin-top bg-gradient-to-b from-[#fffdf5]/16 via-[#d4af37]/6 to-transparent blur-3xl"
                style={{ ['--ray-angle' as string]: '15deg', animationDelay: '-3s' }}
              />
            </div>
          )}

          <SceneAtmosphereCanvas sceneId={activeScene.id} />

          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
            style={{ opacity: activeScene.id === 4 || activeScene.id === 5 ? 1 : 0 }}
          >
            <FireworksCanvas
              ref={fireworksRef}
              variant="overlay"
              autoLaunch={activeScene.id === 4 || activeScene.id === 5}
              launchIntervalMs={activeScene.id === 5 ? 1500 : 2100}
            />
          </div>

          {activeScene.id === 4 && !reducedMotion && (
            <>
              <div
                aria-hidden="true"
                className="animate-ring-expand pointer-events-none absolute left-1/2 top-1/2 h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#f5e6be]/75 shadow-[0_0_55px_rgba(212,175,55,0.5)] sm:h-[320px] sm:w-[320px]"
              />
              <div
                aria-hidden="true"
                className="animate-ring-expand pointer-events-none absolute left-1/2 top-1/2 h-[180px] w-[180px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#c94a5a]/65 sm:h-[260px] sm:w-[260px]"
                style={{ animationDelay: '0.28s' }}
              />
            </>
          )}

          {/* Top Bar */}
          <div className="relative z-20 flex w-full max-w-6xl items-center justify-between gap-4 pr-28 sm:pr-64">
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-sans text-[10px] font-medium tracking-[0.34em] text-[#d4af37] uppercase">
                Scene 0{activeScene.id} · {activeScene.title}
              </span>
              <span className="mt-1 truncate font-sans text-[10px] font-light tracking-[0.14em] text-[#a7a7a7]">
                {player.track.title} · {player.isPlaying ? 'Soundtrack Playing' : 'Tap Play for 2027 Wish Sound'}
              </span>
            </div>

            <button
              id="close-cinema-btn"
              type="button"
              onClick={onClose}
              aria-label="Exit soundtrack cinema"
              className="btn-gold-ghost inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 font-sans text-[10px] font-medium tracking-[0.22em] uppercase"
            >
              <span>Exit</span>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Center Stage */}
          <div className="relative z-10 flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 text-center">
            <AnimatePresence mode="wait">
              {activeScene.id === 1 && (
                <motion.div
                  key="scene-1"
                  initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -16, filter: 'blur(8px)' }}
                  transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col items-center"
                >
                  <p className="font-sans text-[11px] font-medium tracking-[0.44em] text-[#d4af37]/85 uppercase">
                    Scene I · The Beginning
                  </p>
                  <h2 className="mt-6 font-editorial text-[clamp(2rem,5.2vw,4rem)] leading-tight font-light text-[#f5e6be]/92 italic">
                    Every ending carries the beginning of something extraordinary.
                  </h2>
                  <div className="gold-hairline mt-8 w-44" />
                  <p className="mt-6 font-sans text-xs font-light tracking-[0.24em] text-[#a7a7a7] uppercase">
                    {player.track.title} · {player.track.mood}
                  </p>
                </motion.div>
              )}

              {activeScene.id === 2 && (
                <motion.div
                  key="scene-2"
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.94, filter: 'blur(10px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={reducedMotion ? undefined : { opacity: 0, scale: 1.08, filter: 'blur(12px)' }}
                  transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col items-center"
                >
                  <p className="mb-4 font-sans text-[11px] font-medium tracking-[0.44em] text-[#f5e6be]/80 uppercase">
                    Goodbye
                  </p>
                  <h2 className="text-champagne-sweep font-display text-[clamp(5rem,20vw,13.5rem)] leading-[0.88] font-medium tracking-[0.06em]">
                    2026
                  </h2>
                  <p className="mt-7 max-w-xl font-editorial text-[clamp(1.3rem,2.6vw,1.9rem)] font-light text-[#e5e2db]/88 italic">
                    For the lessons, memories, challenges, victories and moments that made us stronger.
                  </p>
                </motion.div>
              )}

              {activeScene.id === 3 && (
                <motion.div
                  key="scene-3"
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0, scale: 1.25, filter: 'blur(14px)' }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col items-center"
                >
                  <p className="mb-4 font-sans text-[11px] font-medium tracking-[0.44em] text-[#e68a97] uppercase">
                    Building Tension · Final Seconds
                  </p>
                  <h2 className="font-display text-[clamp(3.6rem,14vw,9.5rem)] leading-[0.95] font-medium tracking-[0.12em] text-[#f5e6be] drop-shadow-[0_0_38px_rgba(180,38,58,0.45)]">
                    2026
                  </h2>
                  <p className="mt-6 max-w-lg font-editorial text-[clamp(1.35rem,2.6vw,2rem)] font-light text-white/90 italic">
                    Hold your breath. The next chapter is about to ignite.
                  </p>
                </motion.div>
              )}

              {activeScene.id === 4 && (
                <motion.div
                  key="scene-4"
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.65, filter: 'blur(16px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -14 }}
                  transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col items-center"
                >
                  <p className="mb-3 font-sans text-[11px] font-medium tracking-[0.44em] text-[#f5e6be] uppercase">
                    The Transformation
                  </p>
                  <h2 className="numeral-3d-2027 text-[clamp(5.2rem,22vw,14.5rem)] leading-[0.88] font-semibold tracking-[0.06em]">
                    2027
                  </h2>
                  <p className="mt-6 font-editorial text-[clamp(1.3rem,2.6vw,1.95rem)] font-light text-[#f5e6be]/92 italic">
                    From golden ashes rises a brand-new year.
                  </p>
                </motion.div>
              )}

              {activeScene.id === 5 && (
                <motion.div
                  key="scene-5"
                  initial={reducedMotion ? false : { opacity: 0, y: 20, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -16 }}
                  transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col items-center"
                >
                  <p className="mb-2 font-display text-[clamp(1.5rem,4vw,3rem)] tracking-[0.28em] text-[#f5e6be] uppercase">
                    Happy
                  </p>
                  <p className="font-display text-[clamp(2rem,5.4vw,4.1rem)] tracking-[0.2em] text-white uppercase">
                    New Year
                  </p>
                  <div className="relative mt-2 select-none">
                    <h2 className="numeral-3d-2027 text-[clamp(4.6rem,19vw,13rem)] leading-[0.88] font-semibold tracking-[0.06em]">
                      2027
                    </h2>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none block -scale-y-100 select-none bg-gradient-to-b from-[#d4af37]/30 via-[#f5e6be]/8 to-transparent bg-clip-text font-display text-[clamp(4.6rem,19vw,13rem)] leading-[0.72] font-semibold tracking-[0.06em] text-transparent opacity-45 blur-[1px]"
                    >
                      2027
                    </span>
                  </div>
                  <p className="mt-4 font-editorial text-[clamp(1.25rem,2.6vw,1.95rem)] font-light text-[#f5e6be]/94 italic">
                    A New Year. A New Beginning. Endless Possibilities.
                  </p>
                </motion.div>
              )}

              {activeScene.id === 6 && (
                <motion.div
                  key="scene-6"
                  initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center"
                >
                  <p className="mb-4 font-sans text-[11px] font-medium tracking-[0.4em] text-[#d4af37] uppercase">
                    Welcome 2027 · A Wish For Everyone
                  </p>
                  <h2 className="max-w-2xl font-editorial text-[clamp(1.65rem,3.4vw,2.65rem)] leading-relaxed font-light text-[#f5e6be] italic">
                    “{SHARE_MESSAGE}”
                  </h2>
                  <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        onResetPreviewClock();
                        onJumpToScene(1);
                      }}
                      className="btn-gold-ghost inline-flex items-center gap-2 rounded-full px-6 py-3 font-sans text-[11px] font-medium tracking-[0.22em] uppercase"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-[#d4af37]" />
                      <span>Replay Show</span>
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="btn-gold-primary inline-flex items-center gap-2 rounded-full px-7 py-3 font-sans text-[11px] font-semibold tracking-[0.22em] uppercase"
                    >
                      <span>Explore 2027</span>
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom 6-Scene Interactive Timeline Dock */}
          <div className="relative z-20 w-full max-w-4xl">
            <div className="glass-obsidian mx-auto flex flex-col gap-3 rounded-2xl px-4 py-3 sm:px-5">
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 sm:gap-2">
                {SOUNDTRACK_SCENES.map((scene) => {
                  const isActive = activeScene.id === scene.id;
                  return (
                    <button
                      key={scene.id}
                      id={`cinema-scene-${scene.id}-btn`}
                      type="button"
                      onClick={() => onJumpToScene(scene.id)}
                      className={`rounded-lg border px-2 py-1.5 text-center font-sans text-[10px] transition-all ${
                        isActive
                          ? 'border-[#d4af37]/80 bg-[#d4af37]/18 text-[#f5e6be]'
                          : 'border-white/10 bg-white/5 text-[#a7a7a7] hover:border-[#d4af37]/40 hover:text-white'
                      }`}
                    >
                      <span className="block text-[9px] tracking-[0.16em] opacity-75">
                        0{scene.id} · {formatTime(cues[scene.id])}
                      </span>
                      <span className="block truncate font-medium">{scene.shortLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (player.status !== 'unavailable') {
                        player.togglePlay();
                      } else {
                        onTogglePreviewClock();
                      }
                    }}
                    className="btn-gold-primary inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-sans text-[10px] font-semibold tracking-[0.2em] uppercase"
                  >
                    {player.isPlaying || isPreviewClockActive ? (
                      <>
                        <Pause className="h-3 w-3 fill-current" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 fill-current" />
                        <span>Play 2027 Music</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={player.randomTrack}
                    aria-label="Shuffle to another track"
                    title="Random Song"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#d4af37]/30 bg-white/5 text-[#f5e6be]"
                  >
                    <Shuffle className="h-3.5 w-3.5 text-[#d4af37]" />
                  </button>

                  <button
                    type="button"
                    onClick={player.toggleMute}
                    aria-label={player.isMuted ? 'Unmute' : 'Mute'}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#d4af37]/30 bg-white/5 text-[#f5e6be]"
                  >
                    {player.isMuted ? (
                      <VolumeX className="h-3.5 w-3.5 text-[#a7a7a7]" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 text-[#d4af37]" />
                    )}
                  </button>
                </div>

                <span className="font-sans text-[11px] text-[#f5e6be]/85 tabular-nums">
                  {formatTime(displayTime)} / {formatTime(duration)}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
