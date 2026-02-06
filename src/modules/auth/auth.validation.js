import { z } from 'zod';
export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  roles: z.array(z.enum(['user', 'provider', 'admin'])).optional(),
});
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});
