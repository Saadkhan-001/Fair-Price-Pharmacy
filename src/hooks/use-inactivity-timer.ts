
'use client';

import { useEffect, useCallback, useRef } from 'react';

export function useInactivityTimer(onInactive: () => void, timeout: number) {
  const timeoutId = useRef<NodeJS.Timeout>();

  const resetTimer = useCallback(() => {
    if (timeoutId.current) {
      clearTimeout(timeoutId.current);
    }
    timeoutId.current = setTimeout(onInactive, timeout);
  }, [onInactive, timeout]);

  const handleActivity = useCallback(() => {
    resetTimer();
  }, [resetTimer]);

  useEffect(() => {
    // List of events that indicate user activity
    const activityEvents: (keyof WindowEventMap)[] = [
      'mousemove',
      'mousedown',
      'click',
      'scroll',
      'keypress',
      'touchstart'
    ];

    // Set up event listeners for user activity
    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, handleActivity);
    });

    // Initial timer start
    resetTimer();

    // Cleanup function to remove event listeners
    return () => {
      if (timeoutId.current) {
        clearTimeout(timeoutId.current);
      }
      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, handleActivity);
      });
    };
  }, [handleActivity, resetTimer]);

  return { resetTimer };
}
