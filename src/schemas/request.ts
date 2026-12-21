import { z } from 'zod';

export const COUNSELLING_MODES = ['Video call', 'In person'] as const;
export type CounsellingMode = (typeof COUNSELLING_MODES)[number];

export const PREFERRED_TIMES = [
  'Weekday morning',
  'Weekday evening',
  'Weekend',
] as const;
export type PreferredTime = (typeof PREFERRED_TIMES)[number];

export interface RequestFormValues {
  fullName: string;
  email: string;
  mode: CounsellingMode | undefined;
  preferredTime: PreferredTime | undefined;
  message: string;
  acceptedDemo: boolean;
}

export const EMPTY_REQUEST_FORM: RequestFormValues = {
  fullName: '',
  email: '',
  mode: undefined,
  preferredTime: undefined,
  message: '',
  acceptedDemo: false,
};

export const requestFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Enter your full name (at least 2 characters).'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required.')
    .email('Enter a valid email address.'),
  mode: z
    .enum(COUNSELLING_MODES)
    .optional()
    .refine((val): val is CounsellingMode => val !== undefined, {
      message: 'Choose Video call or In person.',
    }),
  preferredTime: z
    .enum(PREFERRED_TIMES)
    .optional()
    .refine((val): val is PreferredTime => val !== undefined, {
      message: 'Choose a preferred time slot.',
    }),
  message: z
    .string()
    .max(200, 'Message cannot exceed 200 characters.'),
  acceptedDemo: z
    .boolean()
    .refine((val) => val === true, {
      message: 'Please confirm that you understand this is a demo.',
    }),
});

export type RequestFormInput = z.input<typeof requestFormSchema>;
export type RequestFormOutput = z.output<typeof requestFormSchema>;
