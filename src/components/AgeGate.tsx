import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useIsNativeShell } from "~/lib/platform";

/**
 * 18+ confirmation.
 *
 * The app shell (Capacitor webview) is adult-only, so on first launch nothing
 * else is reachable until the visitor confirms they are 18 or older. On the web
 * the same confirmation guards the two surfaces that actually give health
 * guidance or put you in a shared space: /assessment and /community.
 *
 * The answer is kept in localStorage, so it is asked once per device.
 */
const STORAGE_KEY = "vc_age_confirmed";

const GATED_PREFIXES = ["/assessment", "/community"];

type Status = "checking" | "confirmed" | "unconfirmed";

function readStoredConfirmation(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export default function AgeGate() {
  const native = useIsNativeShell();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [status, setStatus] = useState<Status>("checking");
  const [declined, setDeclined] = useState(false);

  useEffect(() => {
    setStatus(readStoredConfirmation() ? "confirmed" : "unconfirmed");
  }, []);

  const onGatedRoute = GATED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const gateApplies = native || onGatedRoute;
  const blocking = gateApplies && status !== "confirmed";

  // Hold the page still while the gate is up.
  useEffect(() => {
    if (!blocking) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [blocking]);

  if (!gateApplies || status === "confirmed") return null;

  const confirm = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // Storage unavailable — the question will simply be asked again next launch.
    }
    setStatus("confirmed");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-warm-50 px-6 py-10"
    >
      {status === "checking" ? null : declined ? (
        <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-sm ring-1 ring-warm-200">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-warm-100">
            <svg
              className="size-7 text-warm-500"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m0 3.75h.008v.008H12v-.008zM10.34 3.94l-8.4 14.55A1.5 1.5 0 003.24 21h17.52a1.5 1.5 0 001.3-2.25L13.66 3.94a1.5 1.5 0 00-2.6 0z"
              />
            </svg>
          </div>
          <h1
            id="age-gate-title"
            className="mt-4 font-heading text-2xl font-bold text-warm-900"
          >
            Vitality Compass is for adults 18 and over
          </h1>
          <p className="mt-2 font-body text-sm text-warm-700">
            We're sorry, but we can't provide wellness guidance or community access to
            anyone under 18. Thanks for understanding.
          </p>
          <button
            onClick={() => setDeclined(false)}
            className="mt-6 w-full rounded-lg border border-warm-200 px-6 py-3 font-body text-sm font-semibold text-warm-700 hover:bg-warm-50"
          >
            I answered by mistake — go back
          </button>
          <Link
            to="/"
            className="mt-4 inline-block font-body text-sm text-warm-500 hover:text-teal-700"
          >
            ← Back to home
          </Link>
        </div>
      ) : (
        <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-sm ring-1 ring-warm-200">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-teal-50">
            <svg
              className="size-7 text-teal-700"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h1
            id="age-gate-title"
            className="mt-4 text-center font-heading text-2xl font-bold text-warm-900"
          >
            Are you 18 or older?
          </h1>
          <p className="mt-2 text-center font-body text-sm text-warm-700">
            Vitality Compass gives health and wellness guidance for adults. Please
            confirm your age before you carry on.
          </p>

          <button
            onClick={confirm}
            className="mt-8 w-full rounded-lg bg-teal-700 px-6 py-3 font-body text-sm font-semibold text-white shadow-sm hover:bg-teal-600"
          >
            Yes, I'm 18 or older
          </button>
          <button
            onClick={() => setDeclined(true)}
            className="mt-3 w-full rounded-lg border border-warm-200 px-6 py-3 font-body text-sm font-semibold text-warm-700 hover:bg-warm-50"
          >
            No, I'm under 18
          </button>

          <p className="mt-6 text-center font-body text-xs text-warm-500">
            We ask once per device and don't store your date of birth. See our{" "}
            <Link to="/privacy" className="text-teal-700 hover:underline">
              privacy policy
            </Link>
            .
          </p>
        </div>
      )}
    </div>
  );
}
