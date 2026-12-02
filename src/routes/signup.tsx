import { createFileRoute, Link } from "@tanstack/react-router";
import { useIsNativeShell } from "~/lib/platform";

// Stripe-hosted payment links (platform-managed Stripe — no API keys needed).
// Used on the web only: inside the Capacitor app shell this page shows the
// plans as information and never links out to checkout.
const PAYMENT_LINKS = [
  {
    name: "Health Audit",
    price: "$49",
    period: "one-time",
    description: "A comprehensive one-time wellness assessment and personalized report.",
    url: "https://buy.stripe.com/6oUbJ1aKceYtan07YX57W06",
    featured: false,
  },
  {
    name: "Monthly Guidance",
    price: "$19",
    period: "/month",
    description: "Ongoing personalized wellness guidance built around your assessment.",
    url: "https://buy.stripe.com/8x2bJ16tW6rXan05QP57W04",
    featured: true,
  },
  {
    name: "Annual Commitment",
    price: "$169",
    period: "/year",
    description: "A full year of personalized wellness guidance — best value.",
    url: "https://buy.stripe.com/00weVdaKcbMh66K1Az57W05",
    featured: false,
  },
];

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});

function SignupPage() {
  // Monetization is web-only: no purchase path is rendered inside the app shell.
  const isNativeApp = useIsNativeShell();

  return (
    <div className="min-h-dvh bg-warm-50 pb-safe">
      {/* Navigation */}
      <header className="pt-safe px-safe sticky top-0 z-50 border-b border-warm-200 bg-warm-50/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-teal-700 text-xs font-bold text-white shadow-sm">VC</span>
            <span className="font-heading text-base font-semibold text-warm-900">Vitality Compass</span>
          </Link>
          <Link to="/" className="font-body text-sm font-medium text-warm-700 hover:text-teal-700">Home</Link>
        </div>
      </header>

      <div className="mx-auto max-w-lg px-6 py-12">
        {/* Header */}
        <div className="text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-xl bg-teal-50 text-2xl">🧭</span>
          <h1 className="mt-4 font-heading text-2xl font-bold text-warm-900 sm:text-3xl">
            {isNativeApp ? "Your Plans" : "Choose Your Plan"}
          </h1>
          <p className="mt-3 font-body text-base text-warm-700">
            Simple, science-backed wellness guidance — no fads, no guilt trips.
          </p>
        </div>

        {/* Plan cards — checkout on the web, information only in the app */}
        <div className="mt-8 space-y-4">
          {PAYMENT_LINKS.map((plan) => {
            const cardClassName = `block rounded-2xl border p-6 ${
              plan.featured
                ? "border-teal-500 bg-white ring-2 ring-teal-500/30 shadow-md"
                : "border-warm-200 bg-white shadow-sm"
            }`;

            const cardBody = (
              <>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-heading text-lg font-semibold text-warm-900">{plan.name}</h2>
                      {plan.featured && (
                        <span className="rounded-full bg-teal-700 px-2.5 py-0.5 text-xs font-medium text-white">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-body text-sm text-warm-600">{plan.description}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-heading text-2xl font-bold text-warm-900">{plan.price}</span>
                    <span className="block font-body text-xs text-warm-500">{plan.period}</span>
                  </div>
                </div>
                {!isNativeApp && (
                  <span
                    className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg px-6 py-3 font-body text-base font-medium transition-colors ${
                      plan.featured
                        ? "bg-teal-700 text-white hover:bg-teal-600"
                        : "bg-warm-100 text-warm-900 hover:bg-warm-200"
                    }`}
                  >
                    Buy {plan.name}
                    <svg className="size-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                )}
              </>
            );

            if (isNativeApp) {
              return (
                <div key={plan.name} className={cardClassName}>
                  {cardBody}
                </div>
              );
            }

            return (
              <a
                key={plan.name}
                href={plan.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`${cardClassName} transition-all hover:-translate-y-0.5 hover:shadow-lg`}
              >
                {cardBody}
              </a>
            );
          })}
        </div>

        {isNativeApp ? (
          <p className="mt-8 text-center font-body text-xs text-warm-500">
            Plan details are shown for information only — no purchase is available in this app.
          </p>
        ) : (
          <p className="mt-8 text-center font-body text-xs text-warm-500">
            Secure checkout is hosted by Stripe and opens in a new browser window. Come back to the
            app afterwards — your dashboard is always here. Cancel anytime.
          </p>
        )}

        <Link
          to="/dashboard"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg border border-warm-200 bg-white px-6 py-3 font-body text-base font-medium text-warm-700 transition-all hover:border-teal-200 hover:text-teal-700"
        >
          Go to your dashboard
          <svg className="size-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
