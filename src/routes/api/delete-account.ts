import { createFileRoute } from "@tanstack/react-router";

// Server-side proxy to the Supabase Edge Function `delete-account`.
//
// The browser cannot call the Edge Function directly from every origin we serve
// (the function's CORS allow-list only names the public domain), so the request
// goes through our own server. The member's own access token is forwarded
// untouched: the function verifies it and deletes only that member's account.
const DELETE_ACCOUNT_URL =
  "https://tizubxhimjmwwqwwayyh.supabase.co/functions/v1/delete-account";

export const Route = createFileRoute("/api/delete-account")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const auth = request.headers.get("authorization") ?? "";
        const token = auth.replace(/^Bearer\s+/i, "").trim();
        if (!token) {
          return Response.json({ error: "Not signed in" }, { status: 401 });
        }

        let upstream: Response;
        try {
          upstream = await fetch(DELETE_ACCOUNT_URL, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });
        } catch {
          return Response.json(
            { error: "Could not reach the account service. Please try again." },
            { status: 502 },
          );
        }

        let payload: any = null;
        try {
          payload = await upstream.json();
        } catch {
          payload = null;
        }

        if (!upstream.ok || payload?.deleted !== true) {
          return Response.json(
            {
              error:
                payload?.error ??
                "We could not delete the account. Please try again.",
            },
            { status: upstream.ok ? 500 : upstream.status },
          );
        }

        return Response.json({ deleted: true });
      },
    },
  },
});
