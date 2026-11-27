import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Ephemeral toast notification hook with automatic timer cleanup on unmount
 * and safe replacement when triggered repeatedly.
 */
export function useToast(defaultDurationMs = 3500) {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearToast = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToastMessage(null);
  }, []);

  const showToast = useCallback(
    (message: string, durationMs = defaultDurationMs) => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      setToastMessage(message);
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        setToastMessage(null);
      }, durationMs);
    },
    [defaultDurationMs],
  );

  useEffect(() => clearToast, [clearToast]);

  return { toastMessage, showToast, clearToast };
}
