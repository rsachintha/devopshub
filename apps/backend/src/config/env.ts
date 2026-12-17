import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().default(4000),

  FRONTEND_URL: z.string().url().default("http://localhost:3000"),

  DATABASE_URL: z.string().url(),

  RESEND_API_KEY: z.string().min(1),
  EMAIL_FROM: z.string().email(),

  CSRF_SECRET: z.string().min(64),
});

export const env = envSchema.parse(process.env);
