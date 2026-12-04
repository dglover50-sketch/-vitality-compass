import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "~/lib/supabase";

export const Route = createFileRoute("/admin/reports")({
  component: ReportsQueue,
  head: () => ({
    meta: [
      { title: "Reported messages · Vitality Compass" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

type Report = {
  id: string;
  reason: string;
  created_at: string;
  message_id: string;
};

type MessageInfo = {
  id: string;
  content: string;
  user_id: string;
  created_at: string;
};

type QueueItem = Report & {
  message: MessageInfo | null;
  authorName: string;
};

// The moderation tables are installed by src/db/moderator-queue.sql. Until that
// SQL has been run, Postgres reports the table as missing (42P01) and PostgREST
// as a schema-cache miss (PGRST205). Both mean "nobody can moderate yet".
function isMissingTable(error: { message?: string; code?: string } | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  return /does not exist|schema cache|could not find the table/i.test(error.message || "");
}

function formatDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ReportsQueue() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [checking, setChecking] = useState(true);
  const [isModerator, setIsModerator] = useState(false);
  const [notInstalled, setNotInstalled] = useState(false);

  const [items, setItems] = useState<QueueItem[]>([]);
  const [queueError, setQueueError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data: { session: s } }) => setSession(s))
      .catch(() => setAuthError("We couldn't check your sign-in. Reload the page to try again."))
      .finally(() => setLoading(false));

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const uid = session?.user?.id;
    if (!uid) {
      setChecking(false);
      setIsModerator(false);
      return;
    }

    let cancelled = false;
    setChecking(true);

    // Reading your own row from the roster is allowed by RLS only for moderators,
    // so an empty result is the "not authorised" answer.
    supabase
      .from("moderators")
      .select("user_id")
      .eq("user_id", uid)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          setNotInstalled(isMissingTable(error));
          setIsModerator(false);
        } else {
          setNotInstalled(false);
          setIsModerator(Boolean(data));
        }
        setChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, [session]);

  useEffect(() => {
    if (isModerator) loadQueue();
  }, [isModerator]);

  const loadQueue = async () => {
    setQueueError("");
    const { data: reports, error } = await supabase
      .from("reports")
      .select("id, reason, created_at, message_id")
      .eq("status", "open")
      .order("created_at", { ascending: true });

    if (error) {
      setQueueError(`We couldn't load the reports: ${error.message}`);
      setItems([]);
      return;
    }

    const reportRows = (reports ?? []) as Report[];
    if (reportRows.length === 0) {
      setItems([]);
      return;
    }

    const messageIds = Array.from(new Set(reportRows.map((r) => r.message_id)));
    const { data: messages, error: messagesError } = await supabase
      .from("messages")
      .select("id, content, user_id, created_at")
      .in("id", messageIds);

    if (messagesError) {
      setQueueError(`We couldn't load the reported messages: ${messagesError.message}`);
      setItems([]);
      return;
    }

    const messageRows = (messages ?? []) as MessageInfo[];
    const authorIds = Array.from(new Set(messageRows.map((m) => m.user_id)));

    let authorNames: Record<string, string> = {};
    if (authorIds.length > 0) {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, display_name")
        .in("id", authorIds);
      authorNames = Object.fromEntries(
        ((profiles ?? []) as { id: string; display_name: string | null }[]).map((p) => [
          p.id,
          p.display_name || "Community member",
        ]),
      );
    }

    const byMessageId = new Map(messageRows.map((m) => [m.id, m]));

    setItems(
      reportRows.map((r) => {
        const message = byMessageId.get(r.message_id) ?? null;
        return {
          ...r,
          message,
          authorName: message ? authorNames[message.user_id] || "Community member" : "Unknown member",
        };
      }),
    );
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setSigningIn(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: authEmail,
      password: authPassword,
    });
    setSigningIn(false);
    if (error) setAuthError(error.message);
  };

  const resolveReport = async (item: QueueItem) => {
    if (busyId) return;
    setBusyId(item.id);
    setNotice("");
    const { error } = await supabase
      .from("reports")
      .update({
        status: "resolved",
        resolved_at: new Date().toISOString(),
        resolved_by: session?.user?.id ?? null,
      })
      .eq("id", item.id);
    setBusyId(null);

    if (error) {
      setQueueError(`That report wasn't resolved: ${error.message}`);
      return;
    }
    setItems((prev) => prev.filter((r) => r.id !== item.id));
    setNotice("Report resolved. The message stays up.");
  };

  const removeMessage = async (item: QueueItem) => {
    if (busyId) return;
    setBusyId(item.id);
    setNotice("");
    // Removing the message also removes the report that points at it
    // (reports.message_id is on delete cascade).
    const { error } = await supabase.from("messages").delete().eq("id", item.message_id);
    setBusyId(null);
    setConfirmRemoveId(null);

    if (error) {
      setQueueError(`That message wasn't removed: ${error.message}`);
      return;
    }
    setItems((prev) => prev.filter((r) => r.message_id !== item.message_id));
    setNotice("Message removed from the community chat.");
  };

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-warm-50">
        <div className="font-heading text-lg text-warm-700">Checking your sign-in…</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-warm-50 px-6">
        <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-sm ring-1 ring-warm-200">
          <h1 className="font-heading text-2xl font-bold text-warm-900">Moderation queue</h1>
          <p className="mt-2 font-body text-sm text-warm-700">
            Sign in with your moderator account to review reported messages.
          </p>

          <form onSubmit={handleSignIn} className="mt-8 space-y-4">
            <div>
              <label className="block font-body text-sm font-medium text-warm-900">Email</label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-warm-200 bg-white px-4 py-2.5 font-body text-sm text-warm-900 placeholder-warm-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block font-body text-sm font-medium text-warm-900">Password</label>
              <input
                type="password"
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-warm-200 bg-white px-4 py-2.5 font-body text-sm text-warm-900 placeholder-warm-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
                placeholder="Your password"
              />
            </div>
            {authError && (
              <div className="rounded-lg bg-red-50 p-3 font-body text-sm text-red-700">{authError}</div>
            )}
            <button
              type="submit"
              disabled={signingIn}
              className="w-full rounded-lg bg-teal-700 px-6 py-3 font-body text-sm font-semibold text-white shadow-sm hover:bg-teal-600 disabled:opacity-60"
            >
              {signingIn ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/" className="font-body text-sm text-warm-500 hover:text-teal-700">
              ← Back to home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (checking) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-warm-50">
        <div className="font-heading text-lg text-warm-700">Checking your access…</div>
      </div>
    );
  }

  if (!isModerator) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-warm-50 px-6">
        <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-sm ring-1 ring-warm-200">
          <h1 className="font-heading text-2xl font-bold text-warm-900">Not authorised</h1>
          <p className="mt-2 font-body text-sm text-warm-700">
            This page is for moderators only. Your account isn't on the moderator list.
          </p>
          {notInstalled && (
            <p className="mt-3 font-body text-xs text-warm-500">
              Moderation isn't available yet.
            </p>
          )}
          <div className="mt-6">
            <Link to="/" className="font-body text-sm text-warm-500 hover:text-teal-700">
              ← Back to home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-warm-50">
      <header className="border-b border-warm-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/logo-primary.svg" alt="Vitality Compass" className="h-8 w-8" />
            <span className="font-heading text-lg font-semibold text-teal-700">
              Vitality Compass
            </span>
          </Link>
          <button
            onClick={() => supabase.auth.signOut()}
            className="font-body text-sm text-warm-500 hover:text-teal-700"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="font-heading text-3xl font-bold text-warm-900">Reported messages</h1>
        <p className="mt-2 font-body text-sm text-warm-700">
          Open reports from the community chat. Remove the message if it breaks the rules, or
          resolve the report if it doesn't.
        </p>

        {notice && (
          <div className="mt-6 rounded-lg bg-teal-50 p-3 font-body text-sm text-teal-800 ring-1 ring-teal-200">
            {notice}
          </div>
        )}
        {queueError && (
          <div className="mt-6 rounded-lg bg-red-50 p-3 font-body text-sm text-red-700">
            {queueError}
          </div>
        )}

        {items.length === 0 && !queueError ? (
          <div className="mt-10 rounded-xl border border-warm-200 bg-white p-10 text-center">
            <p className="font-heading text-lg font-semibold text-warm-900">Nothing to review</p>
            <p className="mt-1 font-body text-sm text-warm-700">
              There are no open reports right now.
            </p>
          </div>
        ) : (
          <ul className="mt-8 space-y-4">
            {items.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-warm-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-amber-100 px-2.5 py-1 font-body text-xs font-semibold text-amber-800">
                    {item.reason}
                  </span>
                  <span className="font-body text-xs text-warm-500">
                    reported {formatDate(item.created_at)}
                  </span>
                </div>

                <div className="mt-4 rounded-lg bg-warm-50 p-4 ring-1 ring-warm-200">
                  <p className="font-body text-sm font-semibold text-warm-900">
                    {item.authorName}
                  </p>
                  {item.message ? (
                    <p className="mt-1 whitespace-pre-wrap break-words font-body text-sm text-warm-700">
                      {item.message.content}
                    </p>
                  ) : (
                    <p className="mt-1 font-body text-sm italic text-warm-500">
                      This message has already been removed.
                    </p>
                  )}
                  {item.message && (
                    <p className="mt-2 font-body text-xs text-warm-400">
                      posted {formatDate(item.message.created_at)}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {item.message &&
                    (confirmRemoveId === item.id ? (
                      <>
                        <button
                          onClick={() => removeMessage(item)}
                          disabled={busyId === item.id}
                          className="rounded-lg bg-red-600 px-4 py-2 font-body text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          {busyId === item.id ? "Removing…" : "Yes, remove the message"}
                        </button>
                        <button
                          onClick={() => setConfirmRemoveId(null)}
                          className="font-body text-sm text-warm-500 hover:text-teal-700"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setConfirmRemoveId(item.id)}
                        className="rounded-lg bg-red-600 px-4 py-2 font-body text-sm font-semibold text-white hover:bg-red-700"
                      >
                        Remove message
                      </button>
                    ))}
                  <button
                    onClick={() => resolveReport(item)}
                    disabled={busyId === item.id}
                    className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-2 font-body text-sm font-semibold text-teal-800 hover:bg-teal-100 disabled:opacity-60"
                  >
                    {busyId === item.id ? "Working…" : "Resolve report"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
