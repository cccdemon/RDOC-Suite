// Fleetplanner 2.0 test instance. One process: JSON API + the built SPA.
// The reverse proxy strips FP2_BASE_PATH, so routes are registered unprefixed.

import Fastify from "fastify";
import cookie from "@fastify/cookie";
import fastifyStatic from "@fastify/static";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getEnv } from "./env.js";
import { loadSession } from "./auth.js";
import { fail } from "./http.js";
import { registerAccountRoutes } from "./routes/account.js";
import { registerEventRoutes } from "./routes/events.js";

const env = getEnv();
const app = Fastify({ logger: true, trustProxy: true, bodyLimit: 256 * 1024 });

await app.register(cookie);

// The one security-header layer of this instance (no nginx in front of it).
const CSP = [
  "default-src 'self'",
  "img-src 'self' data: https://cdn.discordapp.com",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

app.addHook("onSend", async (_req, reply) => {
  reply.header("Content-Security-Policy", CSP);
  reply.header("X-Content-Type-Options", "nosniff");
  reply.header("X-Frame-Options", "DENY");
  reply.header("Referrer-Policy", "same-origin");
  reply.header("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  // A test instance has no business in a search index.
  reply.header("X-Robots-Tag", "noindex, nofollow");
});

// CSRF: every state-changing request needs the session's token in a header.
// The dev login is exempt (no session exists yet) and is refused in production.
app.addHook("preHandler", async (req, reply) => {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") return;
  const path = req.url.split("?")[0] ?? "";
  if (path === "/auth/dev") return;
  if (!path.startsWith("/api/") && path !== "/auth/logout") return;
  const auth = await loadSession(req);
  if (!auth) return fail(reply, 401, "unauthorized", "Bitte zuerst anmelden.");
  if (req.headers["x-csrf-token"] !== auth.csrfToken) {
    return fail(reply, 403, "csrf", "Die Seite ist veraltet. Bitte neu laden und noch einmal versuchen.");
  }
});

app.get("/healthz", async () => ({ ok: true }));

registerAccountRoutes(app);
registerEventRoutes(app);

const here = dirname(fileURLToPath(import.meta.url));
const webRoot = join(here, "..", "..", "web-dist");
if (existsSync(webRoot)) {
  await app.register(fastifyStatic, { root: webRoot, index: false });
  // "/" is a directory for the static handler (which refuses it), so serve the shell here.
  app.get("/", (_req, reply) => reply.header("Cache-Control", "no-store").type("text/html").sendFile("index.html"));
  app.setNotFoundHandler((req, reply) => {
    const path = req.url.split("?")[0] ?? "";
    if (req.method !== "GET" || path.startsWith("/api/") || path.startsWith("/auth/") || path.startsWith("/assets/")) {
      return fail(reply, 404, "not_found", "Nicht gefunden.");
    }
    // Client-side routes: always the SPA shell, never cached.
    return reply.header("Cache-Control", "no-store").type("text/html").sendFile("index.html");
  });
} else {
  app.log.warn(`web bundle not found at ${webRoot}; serving the API only`);
}

app.setErrorHandler((err: { statusCode?: number }, req, reply) => {
  // Client errors raised by the framework (malformed JSON, body too large) keep their status.
  if (typeof err.statusCode === "number" && err.statusCode >= 400 && err.statusCode < 500) {
    return fail(reply, err.statusCode, "bad_request", "Die Anfrage war nicht gültig.");
  }
  req.log.error({ err }, "request failed");
  // Never leak internals: the client gets a fixed sentence.
  return fail(reply, 500, "internal", "Das hat nicht geklappt. Bitte noch einmal versuchen.");
});

await app.listen({ host: env.HOST, port: env.FP2_PORT });
