import { Capacitor } from '@capacitor/core';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { useCallback, useEffect, useRef, useState } from 'react';

interface WakeLockSentinelLike {
  released: boolean;
  release: () => Promise<void>;
  addEventListener?: (type: string, listener: () => void) => void;
}

export interface UseKeepAwakeResult {
  isAwake: boolean;
  isSupported: boolean;
  statusMessage: string | null;
  toggleKeepAwake: () => Promise<void>;
}

/**
 * Keeps the device screen awake while viewing a song.
 * Uses @capacitor-community/keep-awake on native Android/iOS and the
 * Screen Wake Lock API on supported web browsers.
 * Automatically releases the lock on unmount or when toggled off.
 */
export function useKeepAwake(): UseKeepAwakeResult {
  const isNative = Capacitor.isNativePlatform();
  const hasWebWakeLock =
    typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  const isSupported = isNative || hasWebWakeLock;

  const [isAwake, setIsAwake] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);
  const wantAwakeRef = useRef(false);

  const releaseLock = useCallback(async () => {
    wantAwakeRef.current = false;
    try {
      if (isNative) {
        await KeepAwake.allowSleep();
      } else if (sentinelRef.current && !sentinelRef.current.released) {
        await sentinelRef.current.release();
      }
    } catch {
      // Ignore release errors on unmount/cleanup
    } finally {
      sentinelRef.current = null;
      setIsAwake(false);
    }
  }, [isNative]);

  const acquireLock = useCallback(async () => {
    if (!isSupported) {
      setStatusMessage('Keep Screen Awake is not supported on this browser.');
      setIsAwake(false);
      return;
    }

    wantAwakeRef.current = true;
    try {
      if (isNative) {
        await KeepAwake.keepAwake();
        setIsAwake(true);
        setStatusMessage(null);
      } else {
        const nav = navigator as Navigator & {
          wakeLock: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
        };
        const sentinel = await nav.wakeLock.request('screen');
        sentinelRef.current = sentinel;
        setIsAwake(true);
        setStatusMessage(null);

        sentinel.addEventListener?.('release', () => {
          if (!wantAwakeRef.current) {
            setIsAwake(false);
          }
        });
      }
    } catch {
      wantAwakeRef.current = false;
      setIsAwake(false);
      setStatusMessage('Unable to keep screen awake on this device.');
    }
  }, [isNative, isSupported]);

  const toggleKeepAwake = useCallback(async () => {
    if (isAwake) {
      await releaseLock();
      setStatusMessage(null);
    } else {
      await acquireLock();
    }
  }, [acquireLock, isAwake, releaseLock]);

  // Re-acquire web wake lock when returning to the tab if still enabled
  useEffect(() => {
    if (isNative || !hasWebWakeLock) return;

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible' && wantAwakeRef.current) {
        void acquireLock();
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [acquireLock, hasWebWakeLock, isNative]);

  // Always release wake lock when leaving the song page
  useEffect(() => {
    return () => {
      void releaseLock();
    };
  }, [releaseLock]);

  return {
    isAwake,
    isSupported,
    statusMessage,
    toggleKeepAwake,
  };
}
