"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useTimedFlag(durationMs = 3000) {
  const [active, setActive] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const trigger = useCallback(() => {
    clear();
    setActive(true);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setActive(false);
    }, durationMs);
  }, [clear, durationMs]);

  useEffect(() => clear, [clear]);

  return [active, trigger] as const;
}
