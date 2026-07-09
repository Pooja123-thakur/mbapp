import { z } from 'zod';

export const signUpSchema = z
  .object({
    name: z.string().min(2, 'Name is required'),
    email: z.string().min(1, 'Email is required').email('Enter a valid email'),
    password: z.string().min(8, 'Must be atleast 8 characters'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Both Password should match',
        path: ['confirmPassword'],
      });
    }
  });

export type SignUpValues = z.infer<typeof signUpSchema>;
