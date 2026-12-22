import "dotenv/config";

export const config = {
  port: Number(process.env.PORT ?? 8000),
  scenaBaseUrl: (process.env.SCENA_API_BASE_URL ?? "https://app.scena.eu.cc").replace(/\/+$/, ""),
  scenaApiKey: process.env.SCENA_API_KEY || undefined,
  databaseUrl: process.env.DATABASE_URL,
  apiKeyPepper: process.env.API_KEY_PEPPER ?? "dev-pepper-change-me",
};
