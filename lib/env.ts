import "server-only";

const ENV = {
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  GROQ_API_KEY: process.env.GROQ_API_KEY,
  ACCORD_EMBEDDING_KEY: process.env.ACCORD_EMBEDDING_KEY,
} as const;

type EnvKey = keyof typeof ENV;

export function requiredEnv(name: EnvKey): string {
  const value = ENV[name];
  if (!value) {
    throw new Error(
      `Missing required env var: ${name}. Add it to .env.local and restart the dev server.`,
    );
  }
  return value;
}
