import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPolicy,
});

function PrivacyPolicy() {
  const lastUpdated = "2026-12-01";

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
            <span className="font-heading text-lg font-semibold text-brand-700">
              Vitality Compass
            </span>
          </Link>
        </div>
      </header>

      {/* ── Content ── */}
      <main className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-heading text-4xl font-bold text-warm-900">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-warm-500">
          Last updated: {lastUpdated}
        </p>

        <div className="mt-10 space-y-10 font-body leading-relaxed text-warm-700">
          {/* Intro */}
          <section>
            <p>
              At <strong>Vitality Compass</strong>, your privacy matters. This
              page explains, in plain language, what we actually collect, who can
              see it, and what you can ask us to do about it. It covers both our
              website and our Android app.
            </p>
            <p className="mt-3">
              The short version: we collect very little. Your assessment answers
              stay on your own device. We have no advertising and no usage
              tracking. The only things we store on our servers are the details
              you type in yourself.
            </p>
          </section>

          {/* What we collect */}
          <section>
            <h2 className="font-heading text-xl font-semibold text-warm-900 mb-3">
              1. What We Collect
            </h2>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>
                <strong>Your email address.</strong> When you join the community,
                create an account, or leave your email on our signup form.
              </li>
              <li>
                <strong>Your display name.</strong> When you join the community,
                this is set to the first part of your email address unless you
                change it.
              </li>
              <li>
                <strong>A user ID.</strong> An account identifier our community
                platform creates for you, so your messages stay attached to you.
              </li>
              <li>
                <strong>Community messages.</strong> The text of anything you post
                in the community chat, and when you posted it.
              </li>
              <li>
                <strong>Feedback you send us.</strong> If you use our feedback
                form, we store the name, email address, category and message you
                submit, so we can read it and reply.
              </li>
            </ul>
            <p className="mt-3">
              That is the whole list. If it isn't above, we don't collect it.
            </p>
          </section>

          {/* What we don't collect */}
          <section>
            <h2 className="font-heading text-xl font-semibold text-warm-900 mb-3">
              2. What We Do Not Collect
            </h2>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>
                <strong>Your assessment answers.</strong> Your answers to the
                wellness assessment are scored and saved in your own browser or
                app storage, on your device. They are never sent to us or stored
                on our servers. Clearing your browser data (or the app's data)
                deletes them.
              </li>
              <li>
                <strong>Payment information.</strong> We never see or store your
                card details. Subscriptions are bought on our website through
                Stripe, and Stripe handles the payment itself.
              </li>
              <li>
                <strong>Usage analytics.</strong> We have no analytics service, no
                page-view tracking, and no advertising or tracking cookies. We
                don't record which pages you visit or which features you tap.
              </li>
              <li>
                <strong>Device data.</strong> No location, no contacts, no camera
                or microphone, no photo library, no device identifiers.
              </li>
            </ul>
          </section>

          {/* Who can see it */}
          <section>
            <h2 className="font-heading text-xl font-semibold text-warm-900 mb-3">
              3. Who Can See Your Information
            </h2>
            <p>
              The community chat is shared space. Anything you post there —
              including the message text and your display name — is{" "}
              <strong>visible to other signed-in members</strong>. Please treat it
              as public and don't post anything you'd rather keep private.
            </p>
            <p className="mt-3">
              Your email address is not shown in the chat. Your feedback
              submissions go only to us. We do not sell your personal data, and we
              do not share it with anyone for advertising.
            </p>
          </section>

          {/* Third-party services */}
          <section>
            <h2 className="font-heading text-xl font-semibold text-warm-900 mb-3">
              4. Services We Use
            </h2>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>
                <strong>Supabase</strong> — stores community accounts and chat
                messages on our behalf.{" "}
                <a
                  href="https://supabase.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-600 underline hover:text-brand-700"
                >
                  Supabase Privacy Policy
                </a>
                .
              </li>
              <li>
                <strong>Stripe</strong> — processes payments made on our website.
                Stripe is PCI-DSS Level 1 compliant, and your card details go to
                Stripe, not to us.{" "}
                <a
                  href="https://stripe.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-600 underline hover:text-brand-700"
                >
                  Stripe Privacy Policy
                </a>
                .
              </li>
            </ul>
            <p className="mt-3">
              We don't use any analytics, advertising or crash-reporting services.
            </p>
          </section>

          {/* Data retention */}
          <section>
            <h2 className="font-heading text-xl font-semibold text-warm-900 mb-3">
              5. How Long We Keep It
            </h2>
            <p>
              We keep your account details, community messages and feedback until
              you ask us to delete them. There is no automatic expiry, and nothing
              is removed on its own when you cancel a subscription — so if you want
              something gone, email us and we'll delete it.
            </p>
            <p className="mt-3">
              Assessment answers are different: they live on your device only, so
              they disappear when you clear your browser or app data. We can't
              delete them for you, because we never had them.
            </p>
          </section>

          {/* Your rights */}
          <section>
            <h2 className="font-heading text-xl font-semibold text-warm-900 mb-3">
              6. Your Choices and Rights
            </h2>
            <p className="mb-2">You can ask us to:</p>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>
                <strong>Show you</strong> the personal data we hold about you.
              </li>
              <li>
                <strong>Correct</strong> anything inaccurate.
              </li>
              <li>
                <strong>Delete</strong> your account, messages and feedback —{" "}
                <Link
                  to="/delete-account"
                  className="text-teal-700 underline hover:text-teal-800"
                >
                  see how account deletion works
                </Link>
                .
              </li>
            </ul>
            <p className="mt-3">
              To do any of these, email{" "}
              <a
                href="mailto:vitality-compass-7c76c916@ctomail.io"
                className="text-brand-600 underline hover:text-brand-700"
              >
                vitality-compass-7c76c916@ctomail.io
              </a>
              . There is no delete button inside the app or site yet, so email is
              the way to reach us — our{" "}
              <Link
                to="/delete-account"
                className="text-teal-700 underline hover:text-teal-800"
              >
                Delete Your Account
              </Link>{" "}
              page explains exactly what gets removed. We'll respond within 30
              days.
            </p>
          </section>

          {/* Security */}
          <section>
            <h2 className="font-heading text-xl font-semibold text-warm-900 mb-3">
              7. Security
            </h2>
            <p>
              Everything you send us travels over an encrypted HTTPS connection,
              and the Android app is configured to refuse unencrypted connections.
              Access to community messages requires signing in. No method of
              sending data online is completely secure, so please don't post
              sensitive personal details in the community chat.
            </p>
          </section>

          {/* Cookies */}
          <section>
            <h2 className="font-heading text-xl font-semibold text-warm-900 mb-3">
              8. Cookies and Local Storage
            </h2>
            <p>
              We use only what's needed to make the site work: a sign-in session
              so you stay logged in to the community, and local storage on your own
              device to hold your assessment answers. We don't set advertising or
              analytics cookies. You can clear these in your browser settings,
              though you'll be signed out and your saved assessment answers will be
              removed.
            </p>
          </section>

          {/* Android app */}
          <section>
            <h2 className="font-heading text-xl font-semibold text-warm-900 mb-3">
              9. The Android App
            </h2>
            <p>
              Our Android app is a wrapper around this same website, so the
              sections above apply to it in full. The app collects nothing extra:
              no location, no contacts, no camera, no device identifiers, no
              analytics or crash reporting.
            </p>
            <p className="mt-3">
              The app has no checkout and no in-app purchases, and it doesn't link
              out to one. Subscriptions are bought on the website, in your own
              browser. Feedback you send from inside the app is stored the same way
              as feedback sent from the website.
            </p>
          </section>

          {/* Children */}
          <section>
            <h2 className="font-heading text-xl font-semibold text-warm-900 mb-3">
              10. Children's Privacy
            </h2>
            <p>
              Vitality Compass is intended for adults aged 18 and over. We don't
              knowingly collect information from anyone under 18. If you believe a
              child has given us their data, email us and we'll delete it.
            </p>
          </section>

          {/* Changes */}
          <section>
            <h2 className="font-heading text-xl font-semibold text-warm-900 mb-3">
              11. Changes to This Policy
            </h2>
            <p>
              If what we collect changes, we'll update this page and the "Last
              updated" date at the top. If a change is significant, we'll tell you
              by email or with a notice on the site.
            </p>
          </section>

          {/* Contact */}
          <section>
            <h2 className="font-heading text-xl font-semibold text-warm-900 mb-3">
              12. Contact Us
            </h2>
            <p>
              Questions about this policy or how we handle your data? Email{" "}
              <a
                href="mailto:vitality-compass-7c76c916@ctomail.io"
                className="text-brand-600 underline hover:text-brand-700"
              >
                vitality-compass-7c76c916@ctomail.io
              </a>
              .
            </p>
          </section>
        </div>

        {/* ── Back link ── */}
        <div className="mt-14 border-t border-warm-200 pt-8">
          <Link
            to="/"
            className="font-body text-sm text-brand-600 underline hover:text-brand-700"
          >
            &larr; Back to Vitality Compass
          </Link>
        </div>
      </main>
    </div>
  );
}
