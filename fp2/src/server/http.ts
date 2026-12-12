import type { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { loadSession, type AuthContext } from "./auth.js";

export function fail(reply: FastifyReply, status: number, code: string, message: string): FastifyReply {
  return reply.code(status).send({ error: { code, message } });
}

/** Session or a 401 that has already been sent (returns null). */
export async function requireUser(req: FastifyRequest, reply: FastifyReply): Promise<AuthContext | null> {
  const auth = await loadSession(req);
  if (!auth) {
    fail(reply, 401, "unauthorized", "Bitte zuerst anmelden.");
    return null;
  }
  return auth;
}

export const Id = z.string().min(1).max(64);

/** Parse with zod; on failure the 400 is sent and null returned. */
export function parse<T>(schema: z.ZodType<T, z.ZodTypeDef, unknown>, value: unknown, reply: FastifyReply): T | null {
  const r = schema.safeParse(value);
  if (!r.success) {
    const first = r.error.issues[0];
    fail(reply, 400, "bad_request", first ? `Ungültige Eingabe (${first.path.join(".") || "Anfrage"}): ${first.message}` : "Ungültige Eingabe.");
    return null;
  }
  return r.data;
}
