"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";

const EVERY = 30_000;
/** Going back and forth between tabs does not reload more often than this. */
const AT_MOST = 5_000;

/** Reloads the page's numbers every 30 seconds, and whenever someone comes back to the tab. */
export function AutoRefresh() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const busy = useRef(false);

  useEffect(() => {
    busy.current = pending;
  }, [pending]);

  useEffect(() => {
    let last = Date.now();
    const refresh = () => {
      // A slow reload is left to finish, so they never pile up.
      if (document.visibilityState !== "visible" || busy.current || Date.now() - last < AT_MOST) return;
      last = Date.now();
      startTransition(() => router.refresh());
    };
    const timer = setInterval(refresh, EVERY);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);
  return null;
}
