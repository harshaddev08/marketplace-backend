import dotenv from 'dotenv';
import { z } from 'zod';
dotenv.config();
const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.string().default('3000'),
    MONGO_URI: z.string().min(1),
    JWT_SECRET: z.string().min(1).default('default_jwt_secret'),
    LOG_LEVEL: z.enum(['error', 'warn', 'info', 'http', 'debug']).default('info'),
});
const parsedEnv = envSchema.safeParse(process.env);
if (!parsedEnv.success) {
    // eslint-disable-next-line no-console
    console.error('Invalid environment variables:', parsedEnv.error.format());
    process.exit(1);
}
export const env = parsedEnv.data;
