import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "~/lib/supabase";

type Phase = "checking" | "signedOut" | "idle" | "confirm" | "working" | "done";

/**
 * The real account-deletion control.
 *
 * Posts the member's own Supabase access token to our server route, which
 * forwards it to the deployed `delete-account` Edge Function. On success the
 * local session is cleared, so the member is signed out, and the card says the
 * account is gone.
 */
export function DeleteAccountCard() {
  const [phase, setPhase] = useState<Phase>("checking");
  const [email, setEmail] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setEmail(data.session?.user.email ?? null);
      setPhase(data.session ? "idle" : "signedOut");
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user.email ?? null);
      setPhase((current) => {
        if (current === "done" || current === "working") return current;
        return session ? "idle" : "signedOut";
      });
    });

    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const handleDelete = async () => {
    setError("");
    setPhase("working");

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      setError("Your session has expired. Sign in again to delete your account.");
      setPhase("signedOut");
      return;
    }

    try {
      const res = await fetch("/api/delete-account", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      const body = await res.json().catch(() => null);

      if (!res.ok || body?.deleted !== true) {
        setError(
          body?.error ??
            "We could not delete the account just now. Nothing has been removed — please try again.",
        );
        setPhase("confirm");
        return;
      }

      // The account no longer exists; drop the dead session locally.
      try {
        await supabase.auth.signOut({ scope: "local" });
      } catch {
        /* the user is already gone server-side */
      }
      setEmail(null);
      setPhase("done");
    } catch {
      setError(
        "We could not reach the account service. Nothing has been removed — please try again.",
      );
      setPhase("confirm");
    }
  };

  return (
    <section
      id="delete-account"
      className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-warm-200"
    >
      <h2 className="font-heading text-xl font-semibold text-warm-900">
        Account &amp; data
      </h2>

      {phase === "checking" && (
        <p className="mt-2 font-body text-sm text-warm-500">Checking your session…</p>
      )}

      {phase === "signedOut" && (
        <>
          <p className="mt-2 font-body text-sm text-warm-700">
            You are not signed in. Sign in on the{" "}
            <Link to="/community" className="text-teal-700 underline hover:text-teal-800">
              Community
            </Link>{" "}
            page, then come back here to delete your account yourself.
          </p>
          <p className="mt-3 font-body text-sm text-warm-500">
            Can&rsquo;t sign in? You can still request deletion — see{" "}
            <Link to="/delete-account" className="text-teal-700 underline hover:text-teal-800">
              Delete Your Account
            </Link>
            .
          </p>
          {error && (
            <div className="mt-4 rounded-lg bg-red-50 p-3 font-body text-sm text-red-700">
              {error}
            </div>
          )}
        </>
      )}

      {phase === "idle" && (
        <>
          <p className="mt-2 font-body text-sm text-warm-700">
            Signed in{email ? ` as ${email}` : ""}. Deleting your account removes it
            permanently — it cannot be undone.
          </p>
          <button
            type="button"
            onClick={() => {
              setError("");
              setPhase("confirm");
            }}
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-red-300 px-5 py-2.5 font-body text-sm font-semibold text-red-700 transition-colors hover:bg-red-50"
          >
            Delete my account
          </button>
        </>
      )}

      {phase === "confirm" && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50/60 p-6">
          <h3 className="font-heading text-base font-semibold text-red-800">
            Delete your account for good?
          </h3>
          <p className="mt-2 font-body text-sm text-warm-700">
            This happens immediately and cannot be undone. It removes:
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 font-body text-sm text-warm-700">
            <li>
              <strong>Your account</strong> — the sign-in record behind{" "}
              {email ?? "your email address"} (email and password). You will not be
              able to sign in with it again.
            </li>
            <li>
              <strong>Your community profile</strong> — display name, avatar and
              join date.
            </li>
            <li>
              <strong>Your community chat messages</strong> — every message you
              posted disappears from the chat for everyone.
            </li>
            <li>
              <strong>Your reports and blocks</strong> — the records of who you
              reported or blocked.
            </li>
          </ul>
          <p className="mt-3 font-body text-xs text-warm-600">
            Your wellness assessment answers are stored only in this browser or
            app, never on our servers — clear your browser data to remove them.
            Any paid subscription bought on the website is not cancelled by this;
            email us if you need that done. Feedback you sent by email is removed
            by hand on request.
          </p>
          {error && (
            <div className="mt-4 rounded-lg bg-white p-3 font-body text-sm text-red-700 ring-1 ring-red-200">
              {error}
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDelete}
              className="rounded-lg bg-red-600 px-5 py-2.5 font-body text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700"
            >
              Yes, delete my account permanently
            </button>
            <button
              type="button"
              onClick={() => {
                setError("");
                setPhase("idle");
              }}
              className="rounded-lg border border-warm-200 bg-white px-5 py-2.5 font-body text-sm font-medium text-warm-700 transition-colors hover:bg-warm-50"
            >
              Keep my account
            </button>
          </div>
        </div>
      )}

      {phase === "working" && (
        <p className="mt-2 font-body text-sm text-warm-700" role="status">
          Deleting your account…
        </p>
      )}

      {phase === "done" && (
        <div
          className="mt-2 rounded-xl border border-teal-200 bg-teal-50 p-6"
          role="status"
        >
          <h3 className="font-heading text-base font-semibold text-teal-800">
            Your account is gone
          </h3>
          <p className="mt-2 font-body text-sm text-teal-900">
            You have been signed out and your account and community data have been
            deleted. Nothing more is needed from you.
          </p>
          <Link
            to="/"
            className="mt-4 inline-block font-body text-sm font-medium text-teal-800 underline hover:text-teal-900"
          >
            Back to Vitality Compass
          </Link>
        </div>
      )}
    </section>
  );
}
