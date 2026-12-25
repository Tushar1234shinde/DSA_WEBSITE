import { useEffect, useRef } from "react";

const LEASE_KEY = "dsa-learning-active-tab";
const INACTIVITY_MS = 120_000;

export function useActivityTracker(onActiveTime: (minutes: number, interaction: boolean) => void, enabled: boolean) {
  const callback = useRef(onActiveTime);
  callback.current = onActiveTime;

  useEffect(() => {
    if (!enabled) return;
    const tabId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    let lastInteraction = 0;
    let pendingSeconds = 0;
    let lastTick = Date.now();

    const interact = () => {
      lastInteraction = Date.now();
      callback.current(0, true);
    };
    const claimLease = () => {
      try {
        const lease = localStorage.getItem(LEASE_KEY);
        const current = lease ? JSON.parse(lease) as { id: string; expires: number } : null;
        if (!current || current.id === tabId || current.expires < Date.now()) {
          localStorage.setItem(LEASE_KEY, JSON.stringify({ id: tabId, expires: Date.now() + 40_000 }));
          return true;
        }
      } catch {
        return false;
      }
      return false;
    };
    const flush = () => {
      if (pendingSeconds > 0) {
        callback.current(pendingSeconds / 60, false);
        pendingSeconds = 0;
      }
    };
    const tick = () => {
      const now = Date.now();
      const elapsed = Math.min(30, (now - lastTick) / 1000);
      lastTick = now;
      if (document.visibilityState === "visible" && now - lastInteraction <= INACTIVITY_MS && claimLease()) {
        pendingSeconds += elapsed;
      }
      if (pendingSeconds >= 30) flush();
    };

    const events: Array<keyof WindowEventMap> = ["pointerdown", "keydown", "touchstart", "scroll"];
    events.forEach((event) => window.addEventListener(event, interact, { passive: true }));
    const interval = window.setInterval(tick, 15_000);
    const onVisibilityChange = () => {
      lastTick = Date.now();
      if (document.visibilityState === "hidden") {
        lastInteraction = 0;
        flush();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", flush);
    return () => {
      events.forEach((event) => window.removeEventListener(event, interact));
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", flush);
      flush();
      try {
        const lease = JSON.parse(localStorage.getItem(LEASE_KEY) ?? "null") as { id?: string } | null;
        if (lease?.id === tabId) localStorage.removeItem(LEASE_KEY);
      } catch {
        // A malformed lock is allowed to expire naturally.
      }
    };
  }, [enabled]);
}
