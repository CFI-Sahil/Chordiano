import { Capacitor } from '@capacitor/core';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { useCallback, useEffect, useRef } from 'react';

interface WakeLockSentinelLike {
  released: boolean;
  release: () => Promise<void>;
}

/**
 * Automatically keeps the device screen awake while the app is open.
 * Uses @capacitor-community/keep-awake on native Android/iOS and the
 * Screen Wake Lock API on supported web browsers.
 */
export function useKeepAwake(): void {
  const isNative = Capacitor.isNativePlatform();
  const hasWebWakeLock =
    typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);

  const releaseLock = useCallback(async () => {
    try {
      if (isNative) {
        await KeepAwake.allowSleep();
      } else if (sentinelRef.current && !sentinelRef.current.released) {
        await sentinelRef.current.release();
      }
    } catch {
      // Ignore release errors on cleanup
    } finally {
      sentinelRef.current = null;
    }
  }, [isNative]);

  const acquireLock = useCallback(async () => {
    try {
      if (isNative) {
        await KeepAwake.keepAwake();
      } else if (hasWebWakeLock) {
        const nav = navigator as Navigator & {
          wakeLock: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
        };
        sentinelRef.current = await nav.wakeLock.request('screen');
      }
    } catch {
      // Gracefully ignore unsupported/restricted wake lock environments
    }
  }, [hasWebWakeLock, isNative]);

  useEffect(() => {
    void acquireLock();

    if (isNative || !hasWebWakeLock) {
      return () => {
        void releaseLock();
      };
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        void acquireLock();
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      void releaseLock();
    };
  }, [acquireLock, hasWebWakeLock, isNative, releaseLock]);
}
