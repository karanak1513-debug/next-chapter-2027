import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { AmbientParticles } from './components/AmbientParticles';
import { Countdown } from './components/Countdown';
import { FireworksCanvas } from './components/FireworksCanvas';
import { Goodbye2026 } from './components/Goodbye2026';
import { IntroSection } from './components/IntroSection';
import { MusicControl } from './components/MusicControl';
import { CinematicTransitionOverlay, NewYearTransition } from './components/NewYearTransition';
import { ShareSection } from './components/ShareSection';
import { SoundtrackCinema } from './components/SoundtrackCinema';
import { WishGenerator } from './components/WishGenerator';
import { WishesSection } from './components/WishesSection';
import {
  clearSavedCues,
  getActiveScene,
  getDefaultCues,
  loadSavedCues,
  saveCues,
  type CueMap,
  type SoundtrackSceneId,
} from './config/soundtrackTimeline';
import { useAmbientSoundtrack } from './hooks/useAmbientSoundtrack';
import { useCountdown } from './hooks/useCountdown';

function ScrollProgressHairline() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="pointer-events-none fixed left-0 right-0 top-0 z-40 h-[2px] bg-gradient-to-r from-[#8f1d2c] via-[#f5e6be] to-[#d4af37]"
    />
  );
}

export default function App() {
  const [transitionOpen, setTransitionOpen] = useState(false);
  const [cinemaOpen, setCinemaOpen] = useState(false);
  const [hasCelebrated, setHasCelebrated] = useState(false);
  const [isMusicPanelOpen, setIsMusicPanelOpen] = useState(false);

  const [cues, setCues] = useState<CueMap>(() => loadSavedCues());
  const [manualTimeSec, setManualTimeSec] = useState(0);
  const [isPreviewClockActive, setIsPreviewClockActive] = useState(false);

  // Track scene for the synthesized 2027 soundtrack engine
  const [syncedSceneId, setSyncedSceneId] = useState<SoundtrackSceneId>(1);
  const player = useAmbientSoundtrack(syncedSceneId);

  useEffect(() => {
    if (player.isPlaying) {
      setIsPreviewClockActive(false);
    }
  }, [player.isPlaying]);

  useEffect(() => {
    if (!cinemaOpen || !isPreviewClockActive || player.isPlaying) return;
    const id = window.setInterval(() => {
      setManualTimeSec((prev) => {
        const cap = Math.max(10, player.duration);
        return prev >= cap ? cap : prev + 0.25;
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [cinemaOpen, isPreviewClockActive, player.duration, player.isPlaying]);

  const effectiveTime =
    player.isPlaying || (player.currentTime > 0 && !isPreviewClockActive)
      ? player.currentTime
      : manualTimeSec;
  const activeScene = getActiveScene(effectiveTime, cues);

  useEffect(() => {
    if (activeScene.id !== syncedSceneId) {
      setSyncedSceneId(activeScene.id);
    }
  }, [activeScene.id, syncedSceneId]);

  const handleMidnightReached = useCallback(() => {
    setHasCelebrated(true);
    setTransitionOpen(true);
    if (player.isPlaying) {
      player.playMidnightFanfare();
    }
  }, [player]);

  const countdown = useCountdown({ onComplete: handleMidnightReached });
  const isCelebrationMode = countdown.isComplete || hasCelebrated;

  const openTransition = useCallback(() => {
    setCinemaOpen(false);
    setTransitionOpen(true);
    if (player.isPlaying) {
      player.playMidnightFanfare();
    }
  }, [player]);

  const closeTransition = useCallback(() => {
    setTransitionOpen(false);
    setHasCelebrated(true);
    const transitionSection = document.getElementById('transition');
    if (transitionSection) {
      transitionSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleLaunchCinema = useCallback(() => {
    setTransitionOpen(false);
    setCinemaOpen(true);
    setIsMusicPanelOpen(false);
  }, []);

  const handleJumpToScene = useCallback(
    (sceneId: SoundtrackSceneId) => {
      const targetSec = cues[sceneId];
      setManualTimeSec(targetSec);
      player.seekTo(targetSec);
      if (!cinemaOpen) {
        const map: Record<SoundtrackSceneId, string> = {
          1: 'intro',
          2: 'goodbye',
          3: 'countdown',
          4: 'transition',
          5: 'transition',
          6: 'wishes',
        };
        const el = document.getElementById(map[sceneId]);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [cinemaOpen, cues, player]
  );

  const handleUpdateCue = useCallback((sceneId: SoundtrackSceneId, nextSec: number) => {
    setCues((prev) => {
      const updated: CueMap = { ...prev, [sceneId]: Math.max(0, Math.round(nextSec)) };
      updated[1] = 0;
      saveCues(updated);
      return updated;
    });
  }, []);

  const handleResetCues = useCallback(() => {
    clearSavedCues();
    setCues(getDefaultCues());
  }, []);

  const handleScrollToGoodbye = useCallback(() => {
    const goodbye = document.getElementById('goodbye');
    if (goodbye) {
      goodbye.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleReplayExperience = useCallback(() => {
    setTransitionOpen(false);
    setCinemaOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      setTransitionOpen(true);
      if (player.isPlaying) {
        player.playMidnightFanfare();
      }
    }, 650);
  }, [player]);

  const crimsonTensionOpacity =
    player.isPlaying && activeScene.id === 3
      ? 0.24
      : player.isPlaying && activeScene.id === 4
        ? 0.16
        : 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full overflow-x-clip bg-[#050505] text-white">
        <ScrollProgressHairline />
        <div className="film-grain" aria-hidden="true" />

        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[2] transition-opacity duration-1000"
          style={{
            opacity: crimsonTensionOpacity,
            background:
              'radial-gradient(ellipse at 50% 42%, rgba(168, 32, 52, 0.45) 0%, rgba(212, 175, 55, 0.14) 36%, rgba(5, 5, 5, 0) 76%)',
          }}
        />

        <AmbientParticles />

        <a
          href="#intro"
          aria-label="Return to top — 2026 to 2027"
          className="fixed left-4 top-5 z-40 font-display text-[11px] font-medium tracking-[0.34em] text-[#f5e6be]/75 uppercase transition-colors hover:text-[#f5e6be] sm:left-8 sm:top-7 sm:text-xs"
        >
          2026 <span className="text-[#d4af37]">→</span> 2027
        </a>

        <MusicControl
          player={player}
          cues={cues}
          activeScene={activeScene}
          isPanelOpen={isMusicPanelOpen}
          onTogglePanel={() => setIsMusicPanelOpen((prev) => !prev)}
          onUpdateCue={handleUpdateCue}
          onResetCues={handleResetCues}
          onLaunchCinema={handleLaunchCinema}
          onJumpToScene={handleJumpToScene}
          cinemaOpen={cinemaOpen}
        />

        <CinematicTransitionOverlay open={transitionOpen} onClose={closeTransition} />

        <SoundtrackCinema
          open={cinemaOpen}
          onClose={() => {
            setCinemaOpen(false);
            setIsPreviewClockActive(false);
          }}
          player={player}
          cues={cues}
          onJumpToScene={handleJumpToScene}
          manualTimeSec={manualTimeSec}
          isPreviewClockActive={isPreviewClockActive}
          onTogglePreviewClock={() => setIsPreviewClockActive((prev) => !prev)}
          onResetPreviewClock={() => {
            setManualTimeSec(0);
            setIsPreviewClockActive(true);
          }}
        />

        <main className="relative z-10 w-full">
          <IntroSection onScrollNext={handleScrollToGoodbye} />

          <div className="gold-hairline mx-auto w-2/3 max-w-3xl opacity-50" aria-hidden="true" />

          <Goodbye2026 />

          <div className="gold-hairline mx-auto w-2/3 max-w-3xl opacity-50" aria-hidden="true" />

          <Countdown
            countdown={countdown}
            isCelebrationMode={isCelebrationMode}
            onTriggerTransition={openTransition}
          />

          <div className="gold-hairline mx-auto w-2/3 max-w-3xl opacity-50" aria-hidden="true" />

          <NewYearTransition
            onPlayCinema={openTransition}
            onPlaySoundtrackShow={handleLaunchCinema}
          />

          <div className="gold-hairline mx-auto w-2/3 max-w-3xl opacity-50" aria-hidden="true" />

          <WishesSection />

          <div className="gold-hairline mx-auto w-2/3 max-w-3xl opacity-50" aria-hidden="true" />

          <WishGenerator onWishReveal={player.playWishChime} />

          <div className="gold-hairline mx-auto w-2/3 max-w-3xl opacity-50" aria-hidden="true" />

          <FireworksCanvas variant="section" autoLaunch={true} launchIntervalMs={2400} />

          <div className="gold-hairline mx-auto w-2/3 max-w-3xl opacity-50" aria-hidden="true" />

          <ShareSection onReplayExperience={handleReplayExperience} />
        </main>
      </div>
    </MotionConfig>
  );
}
