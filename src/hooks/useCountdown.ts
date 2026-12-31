import { useEffect, useRef, useState } from 'react';
import {
  TARGET_TIMESTAMP_MS,
  getCountdownSnapshot,
  resolveInitialModeFromUrl,
  type CountdownSnapshot,
} from '../utils/date';

interface UseCountdownOptions {
  onComplete?: () => void;
}

export function useCountdown(options: UseCountdownOptions = {}): CountdownSnapshot {
  const { onComplete } = options;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const targetMsRef = useRef<number>((() => {
    const mode = resolveInitialModeFromUrl();
    if (mode === 'after') return Date.now() - 1000;
    if (mode === 'soon') return Date.now() + 10_000;
    return TARGET_TIMESTAMP_MS;
  })());

  const [snapshot, setSnapshot] = useState<CountdownSnapshot>(() =>
    getCountdownSnapshot(Date.now(), targetMsRef.current)
  );

  // Remember whether we already started in the post-midnight state so we don't fire midnight transition twice unnecessarily.
  const firedZeroRef = useRef<boolean>(snapshot.isComplete);

  useEffect(() => {
    let timeoutId: number | undefined;
    let cancelled = false;

    const tick = () => {
      if (cancelled) return;
      const now = Date.now();
      const next = getCountdownSnapshot(now, targetMsRef.current);
      setSnapshot(next);

      if (next.isComplete && !firedZeroRef.current) {
        firedZeroRef.current = true;
        onCompleteRef.current?.();
      }

      // Align next tick neatly right after the next full wall-clock second boundary.
      const msUntilNextSecond = 1000 - (now % 1000);
      timeoutId = window.setTimeout(tick, Math.max(120, msUntilNextSecond + 12));
    };

    const msUntilNextSecond = 1000 - (Date.now() % 1000);
    timeoutId = window.setTimeout(tick, Math.max(120, msUntilNextSecond + 12));

    return () => {
      cancelled = true;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, []);

  return snapshot;
}
