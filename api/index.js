// Vercel serverless function — wraps the TanStack Start fetch handler
import handler from "../dist/server/server.js";

export default async function (req, res) {
  // Build a web Request from the incoming Node request
  const url = `https://${req.headers.host || "localhost"}${req.url}`;
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value) headers.set(key, Array.isArray(value) ? value.join(", ") : value);
  }

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  const webReq = new Request(url, {
    method: req.method,
    headers,
    body: hasBody ? req : undefined,
    // Node's undici refuses a streamed body without duplex: "half", which made
    // every POST to the deployed site fail with FUNCTION_INVOCATION_FAILED.
    ...(hasBody ? { duplex: "half" } : {}),
  });

  const response = await handler.fetch(webReq);

  // Send back the response
  res.statusCode = response.status;
  for (const [key, value] of response.headers.entries()) {
    res.setHeader(key, value);
  }

  if (response.body) {
    const reader = response.body.getReader();
    const pump = async () => {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(value);
      }
      res.end();
    };
    await pump();
  } else {
    res.end();
  }
}
