import { z } from 'zod';

import {
  COUNTRY_FILTERS,
  CountryFilter,
  STUDY_LEVELS,
  SUBJECT_FILTERS,
  StudyLevel,
  SubjectFilter,
} from '@/data/courses';

export interface StudentProfile {
  studyLevel: StudyLevel;
  subject: SubjectFilter;
  academicScore: number;
  ielts: number;
  maxTuition: number;
  country: CountryFilter;
}

export interface ProfileFormValues {
  studyLevel: StudyLevel | undefined;
  subject: SubjectFilter;
  academicScore: string;
  ielts: string;
  maxTuition: string;
  country: CountryFilter;
}

export const EMPTY_PROFILE_FORM: ProfileFormValues = {
  studyLevel: undefined,
  subject: 'Any',
  academicScore: '',
  ielts: '',
  maxTuition: '',
  country: 'Any',
};

export const SAMPLE_PROFILE_FORM: ProfileFormValues = {
  studyLevel: 'Postgraduate',
  subject: 'Computer Science',
  academicScore: '78',
  ielts: '7.0',
  maxTuition: '25',
  country: 'Any',
};

function parseFiniteNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+(\.\d+)?$/.test(trimmed)) {
    return null;
  }
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

export const profileFormSchema = z.object({
  studyLevel: z
    .enum(STUDY_LEVELS)
    .optional()
    .refine((val): val is StudyLevel => val !== undefined, {
      message: 'Select Undergraduate or Postgraduate.',
    }),
  subject: z.enum(SUBJECT_FILTERS),
  academicScore: z
    .string()
    .refine((val) => parseFiniteNumber(val) !== null, {
      message: 'Enter your academic score (0 to 100%).',
    })
    .refine(
      (val) => {
        const num = parseFiniteNumber(val);
        return num !== null && num >= 0 && num <= 100;
      },
      {
        message: 'Academic score must be between 0 and 100.',
      }
    ),
  ielts: z
    .string()
    .refine((val) => parseFiniteNumber(val) !== null, {
      message: 'Enter your IELTS score (0 to 9).',
    })
    .refine(
      (val) => {
        const num = parseFiniteNumber(val);
        if (num === null || num < 0 || num > 9) {
          return false;
        }
        const scaled = Math.round(num * 10);
        return Math.abs(num * 10 - scaled) < 1e-6 && scaled % 5 === 0;
      },
      {
        message: 'IELTS must be 0 to 9 in 0.5 steps (e.g. 6.5).',
      }
    ),
  maxTuition: z
    .string()
    .refine((val) => parseFiniteNumber(val) !== null, {
      message: 'Enter your max yearly budget (1 to 100 INR lakh).',
    })
    .refine(
      (val) => {
        const num = parseFiniteNumber(val);
        return num !== null && num >= 1 && num <= 100;
      },
      {
        message: 'Maximum tuition must be between 1 and 100 INR lakh.',
      }
    ),
  country: z.enum(COUNTRY_FILTERS),
});

export type ProfileFormInput = z.input<typeof profileFormSchema>;
export type ProfileFormOutput = z.output<typeof profileFormSchema>;

export function toStudentProfile(values: ProfileFormOutput): StudentProfile {
  if (!values.studyLevel) {
    throw new Error('Study level is required.');
  }
  return {
    studyLevel: values.studyLevel,
    subject: values.subject,
    academicScore: Number(values.academicScore.trim()),
    ielts: Number(values.ielts.trim()),
    maxTuition: Number(values.maxTuition.trim()),
    country: values.country,
  };
}

export function toProfileFormValues(profile: StudentProfile): ProfileFormValues {
  return {
    studyLevel: profile.studyLevel,
    subject: profile.subject,
    academicScore: String(profile.academicScore),
    ielts: profile.ielts.toFixed(1),
    maxTuition: String(profile.maxTuition),
    country: profile.country,
  };
}
