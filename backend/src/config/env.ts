import dotenv from "dotenv";

dotenv.config();

const getEnv = (...keys: string[]) => {
  for (const key of keys) {
    const value = process.env[key];

    if (value !== undefined && value !== "") {
      return value;
    }
  }

  return undefined;
};

export const env = {
  port: Number(getEnv("PORT", "BACKEND_PORT") || 5000),
  clientUrl: getEnv("CLIENT_URL", "BACKEND_CLIENT_URL") || "http://localhost:5173",
  databaseUrl: getEnv("DATABASE_URL", "BACKEND_DATABASE_URL") || "",
  jwtSecret: getEnv("JWT_SECRET", "BACKEND_JWT_SECRET") || "career-nest-secret",
  jwtExpiresIn: getEnv("JWT_EXPIRES_IN", "BACKEND_JWT_EXPIRES_IN") || "7d",
  emailFrom: getEnv("EMAIL_FROM", "BACKEND_EMAIL_FROM") || "hello@careernest.dev",
  smtpHost: getEnv("SMTP_HOST", "BACKEND_SMTP_HOST") || "",
  smtpPort: Number(getEnv("SMTP_PORT", "BACKEND_SMTP_PORT") || 587),
  smtpUser: getEnv("SMTP_USER", "BACKEND_SMTP_USER") || "",
  smtpPass: getEnv("SMTP_PASS", "BACKEND_SMTP_PASS") || ""
};
