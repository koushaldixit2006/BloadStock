import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform((val) => parseInt(val, 10)).default('3001'),
  MONGODB_URI: z.string().optional(),
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters').optional(),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters').optional(),
  INTERNAL_SECRET: z.string().min(16, 'INTERNAL_SECRET must be at least 16 characters').optional(),
  OPTIMIZER_URL: z.string().url().optional(),
  SHARED_RULES_PATH: z.string().default(path.resolve(__dirname, '../../../../shared/rules.json')),
  CORS_ORIGIN: z.string().optional(),
}).superRefine((env, ctx) => {
  if (env.NODE_ENV !== 'production') return;

  const requiredKeys = [
    'MONGODB_URI',
    'JWT_ACCESS_SECRET',
    'JWT_REFRESH_SECRET',
    'INTERNAL_SECRET',
    'OPTIMIZER_URL',
    'CORS_ORIGIN',
  ] as const;

  for (const key of requiredKeys) {
    if (!env[key]) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [key],
        message: `${key} must be configured in production`,
      });
    }
  }
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('❌ FATAL: Invalid or missing environment configuration:');
  console.error(JSON.stringify(parsedEnv.error.format(), null, 2));
  throw new Error('Invalid environment configuration');
}

export const config = {
  nodeEnv: parsedEnv.data.NODE_ENV,
  port: parsedEnv.data.PORT,
  mongodbUri: parsedEnv.data.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/bloodstock?replicaSet=rs0',
  jwtAccessSecret: parsedEnv.data.JWT_ACCESS_SECRET ?? 'super-secret-jwt-access-token-key-32chars-min!',
  jwtRefreshSecret: parsedEnv.data.JWT_REFRESH_SECRET ?? 'super-secret-jwt-refresh-token-key-32chars-min!',
  internalSecret: parsedEnv.data.INTERNAL_SECRET ?? 'bloodstock-dev-secret-key-32chars-min',
  optimizerUrl: parsedEnv.data.OPTIMIZER_URL ?? 'http://127.0.0.1:8000',
  sharedRulesPath: parsedEnv.data.SHARED_RULES_PATH,
  corsOrigin: parsedEnv.data.CORS_ORIGIN ?? 'http://localhost:5173',
};

export type AppConfig = typeof config;
