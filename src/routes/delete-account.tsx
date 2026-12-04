import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/delete-account")({
  component: DeleteAccount,
});

const SUPPORT_EMAIL = "vitality-compass-7c76c916@ctomail.io";

const MAILTO_HREF =
  `mailto:${SUPPORT_EMAIL}` +
  "?subject=Account%20deletion%20request" +
  "&body=Please%20delete%20my%20Vitality%20Compass%20account%20and%20all%20data%20linked%20to%20it.%0A%0AAccount%20email%3A%20%0ACommunity%20display%20name%20(if%20you%20used%20the%20chat)%3A%20%0A";

function DeleteAccount() {
  const lastUpdated = "2026-12-02";

  return (
    <div className="min-h-screen bg-warm-50">
      {/* ── Header ── */}
      <header className="border-b border-warm-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="/logo-primary.svg"
              alt="Vitality Compass"
              className="h-8 w-8"
            />
            <span className="font-heading text-lg font-semibold text-teal-700">
              Vitality Compass
            </span>
          </Link>
        </div>
      </header>

      {/* ── Content ── */}
      <main className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-heading text-4xl font-bold text-warm-900">
          Delete Your Account
        </h1>
        <p className="mt-2 text-sm text-warm-500">
          Last updated: {lastUpdated}
        </p>

        <div className="mt-10 space-y-10 font-body leading-relaxed text-warm-700">
          <section>
            <p>
              This page explains how to have your Vitality Compass account and the
              data attached to it deleted, and exactly what gets removed. It
              applies to both the website and the Android app — they are the same
              account.
            </p>
            <p className="mt-3">
              You can delete your account yourself, in the app or on the website —
              no email needed, and it happens immediately.
            </p>
          </section>

          {/* Delete it yourself */}
          <section className="rounded-2xl border border-teal-200 bg-teal-50 p-6">
            <h2 className="font-heading text-xl font-semibold text-teal-900">
              Delete your account yourself
            </h2>
            <p className="mt-3 text-warm-700">
              Sign in to your account, open your dashboard, and use{" "}
              <strong>Delete my account</strong> in the{" "}
              <strong>Account &amp; data</strong> section at the bottom. You will
              be shown exactly what gets removed before you confirm, and you are
              signed out as soon as the account is gone.
            </p>
            <Link
              to="/dashboard"
              hash="delete-account"
              className="mt-5 inline-block rounded-lg bg-teal-700 px-6 py-3 font-body text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-600"
            >
              Go to your dashboard
            </Link>
            <p className="mt-4 text-sm text-warm-600">
              Not signed in? Sign in on the{" "}
              <Link
                to="/community"
                className="text-teal-700 underline hover:text-teal-800"
              >
                Community
              </Link>{" "}
              page first — it is the same account.
            </p>
          </section>

          {/* How to request */}
          <section className="rounded-2xl border border-warm-200 bg-white p-6">
            <h2 className="font-heading text-xl font-semibold text-warm-900">
              Can&rsquo;t sign in? Request deletion by email
            </h2>
            <p className="mt-3">
              If you cannot sign in, email us from the address you signed up with,
              and put <strong>&ldquo;Account deletion request&rdquo;</strong> in the
              subject line so it isn&rsquo;t missed. The button below opens that
              email with the subject already filled in:
            </p>
            <a
              href={MAILTO_HREF}
              className="mt-5 inline-block rounded-lg bg-teal-700 px-6 py-3 font-body text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-600"
            >
              Email a deletion request
            </a>
            <p className="mt-4 text-sm text-warm-600">
              Or write to{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=Account%20deletion%20request`}
                className="break-all text-teal-700 underline hover:text-teal-800"
              >
                {SUPPORT_EMAIL}
              </a>{" "}
              with the subject &ldquo;Account deletion request&rdquo;.
            </p>
            <p className="mt-3 text-sm text-warm-600">
              Useful to include: the email address on the account, and your
              community display name if you ever posted in the chat. That helps us
              find every record. We may reply to confirm it is really you before
              deleting anything.
            </p>
            <p className="mt-3 text-sm text-warm-600">
              <strong>We respond within 30 days</strong>, as promised in our{" "}
              <Link
                to="/privacy"
                className="text-teal-700 underline hover:text-teal-800"
              >
                privacy policy
              </Link>
              . Deletion is completed within that same 30-day window.
            </p>
          </section>

          {/* What gets deleted */}
          <section>
            <h2 className="font-heading text-xl font-semibold text-warm-900 mb-3">
              What deletion removes
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Your account itself.</strong> The Supabase auth user
                behind your sign-in — your email address and password credentials —
                is deleted permanently. You will not be able to sign in with it
                again.
              </li>
              <li>
                <strong>Your community profile.</strong> Your profile row is
                deleted automatically along with the auth user (the database is set
                to cascade), which removes your display name, avatar and join date.
              </li>
              <li>
                <strong>Your community messages.</strong> Every chat message you
                posted is deleted automatically by that same cascade, along with the
                times you posted them. Once your account is gone, your messages are
                gone from the chat for everyone.
              </li>
              <li>
                <strong>Your feedback submissions.</strong> Feedback sent through
                our feedback form is kept in a file on our own server rather than in
                the database, so it is not covered by the automatic cascade. We
                remove your entries from that file by hand as part of the same
                request. Tell us the email address you used on the form so we can
                find them.
              </li>
            </ul>
          </section>

          {/* What is not affected */}
          <section>
            <h2 className="font-heading text-xl font-semibold text-warm-900 mb-3">
              What deletion does not affect
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Your assessment answers.</strong> Your wellness assessment
                answers were never sent to us — they are stored only in your own
                browser or app storage. We cannot delete them for you, but you can:
                clear your browser data, or clear the app&rsquo;s storage on your
                phone, and they are gone.
              </li>
              <li>
                <strong>A paid subscription.</strong> If you have a subscription
                bought on our website, deleting your account does not cancel it on
                its own. Say so in the same email and we will cancel it for you.
                Payment records held by Stripe (our payment processor) are kept by
                Stripe under its own privacy policy; we never see or store your card
                details.
              </li>
            </ul>
          </section>

          {/* Copy of data */}
          <section>
            <h2 className="font-heading text-xl font-semibold text-warm-900 mb-3">
              Want a copy first?
            </h2>
            <p>
              You can ask us for a copy of the personal data we hold about you in
              the same email, before anything is deleted. We will send it within the
              same 30-day window.
            </p>
          </section>

          {/* Contact */}
          <section>
            <h2 className="font-heading text-xl font-semibold text-warm-900 mb-3">
              Questions
            </h2>
            <p>
              Anything unclear about deletion? Email{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=Account%20deletion%20request`}
                className="break-all text-teal-700 underline hover:text-teal-800"
              >
                {SUPPORT_EMAIL}
              </a>{" "}
              with the subject &ldquo;Account deletion request&rdquo; and we will
              answer within 30 days.
            </p>
          </section>
        </div>

        {/* ── Back link ── */}
        <div className="mt-14 flex flex-wrap gap-6 border-t border-warm-200 pt-8">
          <Link
            to="/privacy"
            className="font-body text-sm text-teal-700 underline hover:text-teal-800"
          >
            Privacy policy
          </Link>
          <Link
            to="/"
            className="font-body text-sm text-teal-700 underline hover:text-teal-800"
          >
            &larr; Back to Vitality Compass
          </Link>
        </div>
      </main>
    </div>
  );
}
