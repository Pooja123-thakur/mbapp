import { z } from 'zod';

export const resetPasswordRequestSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
});

export type ResetPasswordRequestValues = z.infer<
  typeof resetPasswordRequestSchema
>;
