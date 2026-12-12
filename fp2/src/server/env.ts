import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.string().default("development"),
  HOST: z.string().default("0.0.0.0"),
  FP2_PORT: z.coerce.number().int().min(1).max(65535).default(3220),
  DATABASE_URL: z.string().min(1),
  /** Origin the browser uses, without path: https://suite.raumdock.org */
  FP2_PUBLIC_URL: z.string().url().default("http://localhost:3220"),
  /** Path prefix the reverse proxy strips ("/fp2-test"). Empty locally. */
  FP2_BASE_PATH: z
    .string()
    .regex(/^(\/[A-Za-z0-9_-]+)*$/, "FP2_BASE_PATH must look like /fp2-test or be empty")
    .default(""),
  // Same Discord application as the existing Fleetplanner. Only read here.
  DISCORD_FLEETPLANNER_CLIENT_ID: z.string().optional(),
  DISCORD_FLEETPLANNER_CLIENT_SECRET: z.string().optional(),
  DISCORD_FLEETPLANNER_BOT_TOKEN: z.string().optional(),
  DISCORD_API_BASE: z.string().url().default("https://discord.com/api/v10"),
  SUPERADMIN_DISCORD_ID: z.string().optional(),
  FP2_PLATFORM_ADMIN_DISCORD_ID: z.string().optional(),
  /** Passwordless test login. Refused in production (see below). */
  FP2_DEV_LOGIN: z.enum(["0", "1"]).default("0"),
});

export type Env = z.infer<typeof schema>;

let cached: Env | null = null;

export function getEnv(): Env {
  if (cached) return cached;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const lines = parsed.error.issues.map((i) => `  ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Invalid environment:\n${lines}`);
  }
  const env = parsed.data;
  // The dev login hands out any role without a password. It must never run
  // where real users are.
  if (env.NODE_ENV === "production" && env.FP2_DEV_LOGIN === "1") {
    throw new Error("FP2_DEV_LOGIN=1 is not allowed with NODE_ENV=production.");
  }
  cached = env;
  return env;
}

export function isProd(): boolean {
  return getEnv().NODE_ENV === "production";
}

export function basePath(path = ""): string {
  return `${getEnv().FP2_BASE_PATH}${path}`;
}

export function platformAdminDiscordId(): string | undefined {
  const env = getEnv();
  return env.FP2_PLATFORM_ADMIN_DISCORD_ID ?? env.SUPERADMIN_DISCORD_ID;
}

export function discordConfigured(): boolean {
  const env = getEnv();
  return !!(env.DISCORD_FLEETPLANNER_CLIENT_ID && env.DISCORD_FLEETPLANNER_CLIENT_SECRET);
}
