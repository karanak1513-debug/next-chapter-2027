import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  ChevronDown,
  ChevronUp,
  Film,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SkipForward,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useState } from 'react';
import {
  SOUNDTRACK_SCENES,
  SOUNDTRACK_TRACKS,
  formatTime,
  type CueMap,
  type SoundtrackSceneConfig,
  type SoundtrackSceneId,
} from '../config/soundtrackTimeline';
import type { AmbientSoundtrackController } from '../hooks/useAmbientSoundtrack';

interface MusicControlProps {
  player: AmbientSoundtrackController;
  cues: CueMap;
  activeScene: SoundtrackSceneConfig;
  isPanelOpen: boolean;
  onTogglePanel: () => void;
  onUpdateCue: (sceneId: SoundtrackSceneId, nextSec: number) => void;
  onResetCues: () => void;
  onLaunchCinema: () => void;
  onJumpToScene: (sceneId: SoundtrackSceneId) => void;
  cinemaOpen?: boolean;
}

const STATUS_LABELS: Record<AmbientSoundtrackController['status'], string> = {
  ready: 'Ready',
  playing: 'Playing',
  paused: 'Paused',
  unavailable: 'Unavailable',
};

export function MusicControl({
  player,
  cues,
  activeScene,
  isPanelOpen,
  onTogglePanel,
  onUpdateCue,
  onResetCues,
  onLaunchCinema,
  onJumpToScene,
  cinemaOpen = false,
}: MusicControlProps) {
  const [showCueEditor, setShowCueEditor] = useState(false);

  const effectiveDuration = Math.max(1, player.duration);
  const progressPct = Math.max(0, Math.min(100, (player.currentTime / effectiveDuration) * 100));

  return (
    <>
      {/* Top-right persistent quick controls: Mute/Unmute + Music Panel Toggle */}
      <div className="fixed right-4 top-4 z-[65] flex items-center gap-2 sm:right-7 sm:top-6">
        <button
          id="persistent-mute-btn"
          type="button"
          onClick={player.toggleMute}
          disabled={player.status === 'unavailable'}
          aria-pressed={player.isMuted}
          aria-label={player.isMuted ? 'Unmute celebration music' : 'Mute celebration music'}
          title={player.isMuted ? 'Unmute' : 'Mute'}
          className="glass-obsidian inline-flex h-9 w-9 items-center justify-center rounded-full text-[#f5e6be]/90 transition-all duration-300 hover:border-[#f5e6be]/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-45 sm:h-10 sm:w-10"
        >
          {player.isMuted ? (
            <VolumeX className="h-3.5 w-3.5 text-[#a7a7a7]" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-[#d4af37]" />
          )}
        </button>

        <button
          id="music-toggle-btn"
          type="button"
          onClick={onTogglePanel}
          aria-expanded={isPanelOpen}
          aria-controls="soundtrack-panel"
          aria-label={isPanelOpen ? 'Collapse music player' : 'Open music player'}
          className="glass-obsidian inline-flex h-9 items-center gap-2 rounded-full px-3.5 font-sans text-[10px] font-medium tracking-[0.22em] text-[#f5e6be]/92 uppercase transition-all duration-300 hover:border-[#f5e6be]/60 hover:text-white sm:h-10 sm:px-4"
        >
          <Music2 className={`h-3.5 w-3.5 ${player.isPlaying ? 'text-[#d4af37]' : 'text-[#a7a7a7]'}`} />
          <span className="hidden sm:inline">
            {player.isPlaying ? `Playing · S${activeScene.id}` : '2027 Music'}
          </span>
          {player.isPlaying && (
            <span className="flex h-2.5 items-end gap-[2px]" aria-hidden="true">
              <span className="h-2 w-[2px] animate-pulse rounded-full bg-[#f5e6be]" />
              <span className="h-3 w-[2px] animate-pulse rounded-full bg-[#d4af37]" style={{ animationDelay: '150ms' }} />
              <span className="h-1.5 w-[2px] animate-pulse rounded-full bg-[#f5e6be]" style={{ animationDelay: '300ms' }} />
            </span>
          )}
          {isPanelOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-[#d4af37]/80" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5 text-[#d4af37]/80" />
          )}
        </button>
      </div>

      {/* Compact collapsed mini-dock so the opening 2026 hero stays 100% unobstructed */}
      {!isPanelOpen && !cinemaOpen && (
        <motion.button
          id="soundtrack-mini-dock"
          type="button"
          onClick={player.togglePlay}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          aria-label={player.isPlaying ? 'Pause 2027 celebration music' : 'Play 2027 celebration music'}
          className="fixed bottom-4 right-4 z-[63] flex max-w-[268px] items-center gap-3 rounded-full border border-[#d4af37]/35 bg-[#07080e]/92 px-3.5 py-2 text-left shadow-[0_16px_44px_-12px_rgba(0,0,0,0.92)] backdrop-blur-xl transition-all hover:border-[#f5e6be]/65 sm:bottom-6 sm:right-6"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#e7c96d] to-[#b58d22] text-[#050505]">
            {player.isPlaying ? (
              <Pause className="h-3 w-3 fill-current" />
            ) : (
              <Play className="ml-0.5 h-3 w-3 fill-current" />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-sans text-[10px] font-medium text-[#f5e6be]">
              {player.track.title}
            </span>
            <span className="block font-sans text-[9px] tracking-[0.16em] text-[#a7a7a7] uppercase">
              {player.isPlaying ? `Playing · S${activeScene.id}` : 'Tap to Play 2027 Wish Sound'}
            </span>
          </span>
        </motion.button>
      )}

      {/* Sleek floating 2027 Soundtrack Panel (zero external dependencies) */}
      <motion.aside
        id="soundtrack-panel"
        aria-label="2027 Celebration Soundtrack Player"
        initial={false}
        animate={
          isPanelOpen
            ? { opacity: 1, y: 0, scale: 1 }
            : { opacity: 0, y: 24, scale: 0.96 }
        }
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed right-4 z-[64] w-[calc(100vw-2rem)] max-w-[308px] overflow-hidden rounded-2xl border border-[#d4af37]/32 bg-[#06070d]/95 shadow-[0_26px_74px_-14px_rgba(0,0,0,0.96)] backdrop-blur-2xl transition-[bottom] duration-300 sm:right-6 ${
          cinemaOpen ? 'bottom-[180px] sm:bottom-[152px]' : 'bottom-4 sm:bottom-6'
        } ${isPanelOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
        aria-hidden={!isPanelOpen}
      >
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-[#8f1d2c]/70 via-[#d4af37] to-[#f5e6be]/80"
        />

        {/* Header metadata */}
        <div className="flex items-start justify-between gap-2 px-4 pb-2 pt-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  player.isPlaying
                    ? 'bg-[#d4af37] shadow-[0_0_8px_#d4af37]'
                    : player.status === 'unavailable'
                      ? 'bg-[#c94a5a]'
                      : 'bg-[#a7a7a7]/70'
                }`}
              />
              <span
                data-testid="soundtrack-status"
                className="font-sans text-[10px] font-medium tracking-[0.22em] text-[#f5e6be]/80 uppercase"
              >
                {STATUS_LABELS[player.status]} · {activeScene.shortLabel}
              </span>
            </div>
            <p className="mt-1 truncate font-display text-sm font-medium tracking-[0.04em] text-white">
              {player.track.title}
            </p>
            <p className="truncate font-sans text-[10px] font-light text-[#a7a7a7]">
              {player.track.mood}
            </p>
          </div>

          <button
            id="play-chime-btn"
            type="button"
            onClick={player.playMidnightFanfare}
            disabled={player.status === 'unavailable'}
            aria-label="Play 2027 midnight wish chime"
            title="Play 2027 Wish Chime"
            className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 text-[#f5e6be] transition-colors hover:border-[#f5e6be]/70 hover:bg-[#d4af37]/20"
          >
            <Bell className="h-3.5 w-3.5 text-[#d4af37]" />
          </button>
        </div>

        {/* Minimal luxury visualizer bar */}
        <div
          aria-hidden="true"
          className="mx-4 my-2 flex h-10 items-end justify-center gap-1 rounded-xl border border-[#d4af37]/16 bg-[#0b1020]/55 px-3 py-2"
        >
          {Array.from({ length: 18 }).map((_, idx) => {
            const baseHeight = 26 + ((idx * 17) % 58);
            return (
              <span
                key={idx}
                className={`w-1 rounded-full bg-gradient-to-t from-[#8f6e1c] via-[#d4af37] to-[#f5e6be] transition-all duration-300 ${
                  player.isPlaying && !player.isMuted ? 'animate-pulse' : 'opacity-30'
                }`}
                style={{
                  height: player.isPlaying && !player.isMuted ? `${baseHeight}%` : '22%',
                  animationDelay: `${idx * 90}ms`,
                  animationDuration: `${900 + (idx % 5) * 180}ms`,
                }}
              />
            );
          })}
        </div>

        {/* Track selector pills */}
        <div className="mx-4 mb-2.5 flex items-center gap-1.5">
          {SOUNDTRACK_TRACKS.map((t, idx) => (
            <button
              key={t.id}
              type="button"
              onClick={() => player.selectTrack(idx)}
              className={`flex-1 truncate rounded-lg border px-2 py-1 font-sans text-[9px] font-medium tracking-[0.06em] transition-colors ${
                player.trackIndex === idx
                  ? 'border-[#d4af37]/75 bg-[#d4af37]/18 text-[#f5e6be]'
                  : 'border-white/10 bg-white/5 text-[#a7a7a7] hover:border-[#d4af37]/35 hover:text-white'
              }`}
            >
              {idx + 1}. {t.title.split(' ')[0]}
            </button>
          ))}
        </div>

        {/* Playback Controls + Volume + Scrubber */}
        <div className="px-4 pb-3.5 pt-1">
          <div className="mb-2.5">
            <div className="mb-1 flex items-center justify-between font-sans text-[10px] text-[#a7a7a7] tabular-nums">
              <span>{formatTime(player.currentTime)}</span>
              <span className="tracking-[0.16em] text-[#d4af37]/85 uppercase">
                Scene {activeScene.id} / 6
              </span>
              <span>{formatTime(effectiveDuration)}</span>
            </div>
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#a12838] via-[#d4af37] to-[#f5e6be]"
                style={{ width: `${progressPct}%` }}
              />
              {SOUNDTRACK_SCENES.slice(1).map((scene) => {
                const pos = Math.min(98, (cues[scene.id] / effectiveDuration) * 100);
                return (
                  <span
                    key={scene.id}
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 w-[1.5px] bg-white/60"
                    style={{ left: `${pos}%` }}
                  />
                );
              })}
              <input
                type="range"
                aria-label="Seek soundtrack position"
                min={0}
                max={effectiveDuration}
                step={1}
                value={Math.min(effectiveDuration, player.currentTime)}
                onChange={(e) => player.seekTo(Number(e.target.value))}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                id="soundtrack-play-btn"
                type="button"
                onClick={player.togglePlay}
                disabled={player.status === 'unavailable'}
                aria-label={player.isPlaying ? 'Pause music' : 'Play music'}
                className="btn-gold-primary inline-flex h-8 w-8 items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-45"
              >
                {player.isPlaying ? (
                  <Pause className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                )}
              </button>

              <button
                id="soundtrack-random-btn"
                type="button"
                onClick={player.randomTrack}
                aria-label="Play random celebration track"
                title="Random Song"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#d4af37]/25 bg-white/5 text-[#f5e6be] transition-colors hover:border-[#f5e6be]/60"
              >
                <Shuffle className="h-3.5 w-3.5 text-[#d4af37]" />
              </button>

              <button
                id="soundtrack-next-btn"
                type="button"
                onClick={player.nextTrack}
                aria-label="Next track"
                title="Next Track"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#d4af37]/25 bg-white/5 text-[#f5e6be] transition-colors hover:border-[#f5e6be]/60"
              >
                <SkipForward className="h-3.5 w-3.5 text-[#d4af37]" />
              </button>
            </div>

            {/* Volume slider */}
            <div className="flex flex-1 items-center gap-1.5 pl-1">
              <input
                id="soundtrack-volume-slider"
                type="range"
                aria-label="Music volume"
                min={0}
                max={100}
                value={player.isMuted ? 0 : player.volume}
                onChange={(e) => player.setVolume(Number(e.target.value))}
                className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#d4af37]"
              />
              <span className="w-7 text-right font-sans text-[10px] text-[#a7a7a7] tabular-nums">
                {player.isMuted ? '0%' : `${player.volume}%`}
              </span>
            </div>

            <button
              id="soundtrack-cues-toggle-btn"
              type="button"
              onClick={() => setShowCueEditor((prev) => !prev)}
              aria-expanded={showCueEditor}
              aria-label="Configure scene cue timestamps"
              title="Adjust scene cues"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                showCueEditor
                  ? 'border-[#f5e6be]/65 bg-[#d4af37]/20 text-[#f5e6be]'
                  : 'border-[#d4af37]/25 bg-white/5 text-[#a7a7a7] hover:text-[#f5e6be]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            id="launch-soundtrack-cinema-btn"
            type="button"
            onClick={onLaunchCinema}
            className="btn-gold-ghost mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2 font-sans text-[10px] font-medium tracking-[0.22em] uppercase"
          >
            <Film className="h-3.5 w-3.5 text-[#d4af37]" />
            <span>Open 6-Scene Soundtrack Show</span>
          </button>

          <AnimatePresence>
            {showCueEditor && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="mt-3 rounded-xl border border-[#d4af37]/20 bg-[#050505]/70 p-2.5">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-sans text-[10px] font-medium tracking-[0.2em] text-[#f5e6be] uppercase">
                      Scene Cue Timestamps
                    </span>
                    <button
                      type="button"
                      onClick={onResetCues}
                      className="inline-flex items-center gap-1 font-sans text-[9px] tracking-[0.14em] text-[#d4af37] uppercase hover:text-[#f5e6be]"
                    >
                      <RotateCcw className="h-2.5 w-2.5" />
                      Reset
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {SOUNDTRACK_SCENES.map((scene) => (
                      <div key={scene.id} className="flex items-center justify-between gap-2 text-[10px]">
                        <button
                          type="button"
                          onClick={() => onJumpToScene(scene.id)}
                          className="truncate text-left font-sans text-[#e5e2db]/85 transition-colors hover:text-[#f5e6be]"
                        >
                          S{scene.id} · {scene.shortLabel}
                        </button>
                        <div className="flex items-center gap-1 tabular-nums">
                          {scene.id === 1 ? (
                            <span className="px-2 text-[#a7a7a7]">0:00</span>
                          ) : (
                            <>
                              <button
                                type="button"
                                aria-label={`Move Scene ${scene.id} 2 seconds earlier`}
                                onClick={() => onUpdateCue(scene.id, Math.max(1, cues[scene.id] - 2))}
                                className="h-5 w-5 rounded border border-white/10 text-[#a7a7a7] hover:border-[#d4af37]/50 hover:text-white"
                              >
                                -
                              </button>
                              <span className="w-9 text-center text-[#f5e6be]">
                                {formatTime(cues[scene.id])}
                              </span>
                              <button
                                type="button"
                                aria-label={`Move Scene ${scene.id} 2 seconds later`}
                                onClick={() =>
                                  onUpdateCue(
                                    scene.id,
                                    Math.min(Math.max(10, effectiveDuration - 1), cues[scene.id] + 2)
                                  )
                                }
                                className="h-5 w-5 rounded border border-white/10 text-[#a7a7a7] hover:border-[#d4af37]/50 hover:text-white"
                              >
                                +
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.aside>
    </>
  );
}
