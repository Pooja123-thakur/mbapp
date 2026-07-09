import { z } from 'zod';

import { parseMaskedPassportDate } from '@/features/onboarding/utils/passportDateInput';
import { PASSPORT_NUMBER_PATTERN } from '@/features/onboarding/utils/passportNumberInput';

const nationalitySchema = z.object({
  name: z.string().min(1),
  alpha2: z.string().min(2).max(2),
});

function requiredDateField(label: string) {
  return z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .refine((value) => parseMaskedPassportDate(value) != null, {
      message: 'Enter a valid date (DD/MM/YYYY)',
    });
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export const passportDetailsEntrySchema = z
  .object({
    firstName: z.string().trim().min(1, 'First name is required'),
    lastName: z.string().trim().min(1, 'Last name is required'),
    nationality: nationalitySchema.nullable().refine((value) => value != null, {
      message: 'Nationality is required',
    }),
    passportNumber: z
      .string()
      .trim()
      .min(1, 'Passport number is required')
      .regex(
        PASSPORT_NUMBER_PATTERN,
        'Passport number can only contain letters and numbers',
      ),
    dateOfBirth: requiredDateField('Date of birth'),
    validFrom: requiredDateField('Valid from date'),
    validTo: requiredDateField('Valid to date'),
  })
  .superRefine((values, ctx) => {
    const today = startOfDay(new Date());
    const dob = parseMaskedPassportDate(values.dateOfBirth);
    const validFrom = parseMaskedPassportDate(values.validFrom);
    const validTo = parseMaskedPassportDate(values.validTo);

    if (dob && dob.getTime() > today.getTime()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Date of birth cannot be in the future',
        path: ['dateOfBirth'],
      });
    }

    if (validFrom && validTo && validTo.getTime() < validFrom.getTime()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Expiry date must be on or after valid from date',
        path: ['validTo'],
      });
    }
  });

export type PassportDetailsEntrySchemaValues = z.infer<
  typeof passportDetailsEntrySchema
>;
