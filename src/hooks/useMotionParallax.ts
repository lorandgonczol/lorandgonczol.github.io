import { useEffect, useRef, useState } from 'react';

type DeviceOrientationEventWithPermission = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

interface MotionParallaxState {
  isFlat: boolean;
  isParallaxEnabled: boolean;
}

function isHardwareCapable(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;

  const cores = navigator.hardwareConcurrency ?? 4;
  if (cores < 4) return false;

  const navWithExtras = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (typeof navWithExtras.deviceMemory === 'number' && navWithExtras.deviceMemory < 3) {
    return false;
  }
  if (navWithExtras.connection?.saveData) {
    return false;
  }
  return true;
}

export function useMotionParallax(paused = false): MotionParallaxState {
  const [isFlat, setIsFlat] = useState(false);
  const [isParallaxEnabled, setIsParallaxEnabled] = useState<boolean>(() => isHardwareCapable());

  const isFlatRef = useRef(false);
  const flatTimerRef = useRef<number | null>(null);
  const pausedRef = useRef(paused);
  const parallaxEnabledRef = useRef(isParallaxEnabled);

  pausedRef.current = paused;
  parallaxEnabledRef.current = isParallaxEnabled;

  useEffect(() => {
    const root = document.documentElement;
    if (paused || !isParallaxEnabled) {
      root.style.setProperty('--plx-x', '0');
      root.style.setProperty('--plx-y', '0');
    }
  }, [paused, isParallaxEnabled]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fineHoverMq = window.matchMedia('(hover: hover) and (pointer: fine)');

    const syncCapability = () => {
      const ok = isHardwareCapable();
      setIsParallaxEnabled(ok);
      if (!ok) {
        document.documentElement.style.setProperty('--plx-x', '0');
        document.documentElement.style.setProperty('--plx-y', '0');
      }
    };
    motionMq.addEventListener('change', syncCapability);

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;
    let lastTick = 0;
    let slowFrames = 0;

    let hasBaseline = false;
    let baseBeta = 0;
    let baseGamma = 0;

    const scheduleRaf = () => {
      if (!parallaxEnabledRef.current || rafId) return;
      lastTick = performance.now();
      rafId = requestAnimationFrame(step);
    };

    const step = (now: number) => {
      rafId = 0;
      if (!parallaxEnabledRef.current) return;

      const dt = now - lastTick;
      lastTick = now;

      // Auto-disable parallax if the device sustains < ~30fps during active motion
      if (dt > 34 && dt < 160) {
        slowFrames++;
        if (slowFrames >= 6) {
          setIsParallaxEnabled(false);
          document.documentElement.style.setProperty('--plx-x', '0');
          document.documentElement.style.setProperty('--plx-y', '0');
          return;
        }
      } else if (dt <= 24) {
        slowFrames = 0;
      }

      const goalX = pausedRef.current ? 0 : targetX;
      const goalY = pausedRef.current ? 0 : targetY;

      curX += (goalX - curX) * 0.1;
      curY += (goalY - curY) * 0.1;

      const settled = Math.abs(goalX - curX) < 0.0015 && Math.abs(goalY - curY) < 0.0015;
      if (settled) {
        curX = goalX;
        curY = goalY;
      }

      document.documentElement.style.setProperty('--plx-x', curX.toFixed(4));
      document.documentElement.style.setProperty('--plx-y', curY.toFixed(4));

      if (!settled) {
        rafId = requestAnimationFrame(step);
      }
    };

    const updateFlatWithHysteresis = (beta: number, gamma: number) => {
      const absB = Math.abs(beta);
      const absG = Math.abs(gamma);
      const currentlyFlat = isFlatRef.current;
      const nextFlat = currentlyFlat
        ? absB <= 24 && absG <= 24
        : absB <= 16 && absG <= 16;

      if (nextFlat === currentlyFlat) {
        if (flatTimerRef.current !== null) {
          window.clearTimeout(flatTimerRef.current);
          flatTimerRef.current = null;
        }
        return;
      }

      if (flatTimerRef.current === null) {
        flatTimerRef.current = window.setTimeout(() => {
          flatTimerRef.current = null;
          isFlatRef.current = nextFlat;
          setIsFlat(nextFlat);
        }, 100);
      }
    };

    const onDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.beta === null || e.gamma === null) return;
      const beta = e.beta;
      const gamma = e.gamma;

      // Flat tilt check works cleanly whenever device doesn't rely purely on mouse hover
      if (!fineHoverMq.matches || navigator.maxTouchPoints > 0) {
        updateFlatWithHysteresis(beta, gamma);
      }

      if (!parallaxEnabledRef.current || pausedRef.current) return;

      if (!hasBaseline) {
        hasBaseline = true;
        baseBeta = beta;
        baseGamma = gamma;
      } else {
        // Slowly adapt baseline so holding the device at any angle gives centered subtle parallax
        baseBeta += (beta - baseBeta) * 0.012;
        baseGamma += (gamma - baseGamma) * 0.012;
      }

      const dx = Math.max(-1, Math.min(1, (gamma - baseGamma) / 14));
      const dy = Math.max(-1, Math.min(1, (beta - baseBeta) / 14));
      targetX = dx;
      targetY = dy;
      scheduleRaf();
    };

    let orientationListening = false;
    const startOrientation = () => {
      if (orientationListening) return;
      orientationListening = true;
      window.addEventListener('deviceorientation', onDeviceOrientation, { passive: true });
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !parallaxEnabledRef.current || pausedRef.current) return;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      targetX = (e.clientX / w - 0.5) * 2;
      targetY = (e.clientY / h - 0.5) * 2;
      scheduleRaf();
    };

    const onPointerLeaveWindow = () => {
      targetX = 0;
      targetY = 0;
      scheduleRaf();
    };

    if (fineHoverMq.matches) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('mouseleave', onPointerLeaveWindow, { passive: true });
    }

    // Touch / orientation setup: Android starts immediately, iOS/iPadOS prompts cleanly on first tap
    const hasTouch = navigator.maxTouchPoints > 0 || !fineHoverMq.matches;
    const DOE =
      typeof DeviceOrientationEvent !== 'undefined'
        ? (DeviceOrientationEvent as DeviceOrientationEventWithPermission)
        : null;
    let permissionRequested = false;

    const onFirstTapForIosPermission = () => {
      if (permissionRequested || !DOE?.requestPermission) return;
      permissionRequested = true;
      window.removeEventListener('click', onFirstTapForIosPermission, true);
      DOE.requestPermission()
        .then((res) => {
          if (res === 'granted') {
            startOrientation();
          }
        })
        .catch(() => {
          // Denied or blocked silently
        });
    };

    if (hasTouch && DOE) {
      if (typeof DOE.requestPermission === 'function') {
        window.addEventListener('click', onFirstTapForIosPermission, { capture: true, passive: true });
      } else {
        startOrientation();
      }
    }

    return () => {
      motionMq.removeEventListener('change', syncCapability);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeaveWindow);
      window.removeEventListener('click', onFirstTapForIosPermission, true);
      if (orientationListening) {
        window.removeEventListener('deviceorientation', onDeviceOrientation);
      }
      if (flatTimerRef.current !== null) {
        window.clearTimeout(flatTimerRef.current);
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      document.documentElement.style.setProperty('--plx-x', '0');
      document.documentElement.style.setProperty('--plx-y', '0');
    };
  }, []);

  return { isFlat, isParallaxEnabled };
}
