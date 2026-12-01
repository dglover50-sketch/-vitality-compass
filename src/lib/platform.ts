import { useEffect, useLayoutEffect, useState } from "react";

/**
 * True when the page is running inside the Capacitor native app shell.
 *
 * Monetization is web-only: the site sells through Stripe checkout, the app
 * does not sell at all. Anything that can start or link to a purchase must be
 * hidden when this returns true.
 */
export function isNativeShell(): boolean {
  if (typeof window === "undefined") return false;
  const capacitor = (
    window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }
  ).Capacitor;
  return Boolean(capacitor?.isNativePlatform?.());
}

// Layout effect on the client so the native check lands before the first paint
// (no flash of a buy button), plain effect during SSR.
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Hydration-safe hook: false during SSR, the real platform check after mount. */
export function useIsNativeShell(): boolean {
  const [native, setNative] = useState(false);
  useIsomorphicLayoutEffect(() => {
    setNative(isNativeShell());
  }, []);
  return native;
}
