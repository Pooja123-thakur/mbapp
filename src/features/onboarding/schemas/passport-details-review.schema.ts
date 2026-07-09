import { z } from 'zod';

const nationalitySchema = z.object({
  name: z.string().min(1),
  alpha2: z.string().min(2).max(2),
});

export const passportDetailsReviewSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required'),
  middleName: z.string().trim().optional(),
  lastName: z.string().trim().min(1, 'Last name is required'),
  nationality: nationalitySchema.nullable().refine((value) => value != null, {
    message: 'Nationality is required',
  }),
  passportNumber: z.string().trim().min(1, 'Passport number is required'),
});

export type PassportDetailsReviewValues = z.infer<
  typeof passportDetailsReviewSchema
>;
