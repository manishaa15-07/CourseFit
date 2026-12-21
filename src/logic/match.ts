import { Course } from '@/data/courses';
import { StudentProfile } from '@/schemas/profile';

export type CriterionKey =
  | 'subject'
  | 'academicScore'
  | 'budget'
  | 'ielts'
  | 'country';

export type CriterionStatus = 'met' | 'close' | 'unmet';

export type MatchLabel = 'Strong fit' | 'Possible fit' | 'Stretch';

export interface CriterionBreakdown {
  key: CriterionKey;
  label: string;
  points: number;
  maxPoints: number;
  status: CriterionStatus;
  yourValue: string;
  requirement: string;
  improvementTip: string | null;
}

export interface MatchResult {
  score: number;
  label: MatchLabel;
  breakdown: readonly CriterionBreakdown[];
}

export function getMatchLabel(score: number): MatchLabel {
  if (score >= 80) {
    return 'Strong fit';
  }
  if (score >= 60) {
    return 'Possible fit';
  }
  return 'Stretch';
}

function evaluateSubject(
  profile: StudentProfile,
  course: Course
): CriterionBreakdown {
  const met = profile.subject === 'Any' || profile.subject === course.subject;
  return {
    key: 'subject',
    label: 'Subject',
    points: met ? 35 : 0,
    maxPoints: 35,
    status: met ? 'met' : 'unmet',
    yourValue: profile.subject,
    requirement: course.subject,
    improvementTip: met
      ? null
      : `This course is in ${course.subject}, while your profile is set to ${profile.subject}. Switch your preferred subject to ${course.subject} or Any if you are open to this field.`,
  };
}

function evaluateAcademicScore(
  profile: StudentProfile,
  course: Course
): CriterionBreakdown {
  const diff = course.minScore - profile.academicScore;
  let points = 0;
  let status: CriterionStatus = 'unmet';
  let improvementTip: string | null = null;

  if (diff <= 0) {
    points = 25;
    status = 'met';
  } else if (diff <= 5) {
    points = 12;
    status = 'close';
    const gap = Number(diff.toFixed(1));
    improvementTip = `Your academic score (${profile.academicScore}%) is ${gap} percentage ${
      gap === 1 ? 'point' : 'points'
    } below the ${course.minScore}% minimum. Improving your score to ${
      course.minScore
    }% earns the full 25 points.`;
  } else {
    points = 0;
    status = 'unmet';
    const gap = Number(diff.toFixed(1));
    improvementTip = `Your academic score (${profile.academicScore}%) is ${gap} percentage points below the ${course.minScore}% entry requirement.`;
  }

  return {
    key: 'academicScore',
    label: 'Academic score',
    points,
    maxPoints: 25,
    status,
    yourValue: `${profile.academicScore}%`,
    requirement: `${course.minScore}% min`,
    improvementTip,
  };
}

function evaluateBudget(
  profile: StudentProfile,
  course: Course
): CriterionBreakdown {
  // Use scaled integers to avoid floating-point boundary issues at 15%.
  const withinBudget = course.tuition <= profile.maxTuition;
  const withinFifteenPercent =
    Math.round(course.tuition * 100) <= Math.round(profile.maxTuition * 115);

  let points = 0;
  let status: CriterionStatus = 'unmet';
  let improvementTip: string | null = null;

  if (withinBudget) {
    points = 20;
    status = 'met';
  } else if (withinFifteenPercent) {
    points = 10;
    status = 'close';
    const overBy = Number((course.tuition - profile.maxTuition).toFixed(1));
    improvementTip = `Tuition (₹${course.tuition}L/yr) is ₹${overBy}L/yr over your ₹${profile.maxTuition}L/yr budget, within the 15% range. Raising your budget to ₹${course.tuition}L/yr or adding a scholarship covers the gap.`;
  } else {
    points = 0;
    status = 'unmet';
    const overBy = Number((course.tuition - profile.maxTuition).toFixed(1));
    improvementTip = `Tuition (₹${course.tuition}L/yr) exceeds your ₹${profile.maxTuition}L/yr budget by ₹${overBy}L/yr (more than 15% over).`;
  }

  return {
    key: 'budget',
    label: 'Budget',
    points,
    maxPoints: 20,
    status,
    yourValue: `₹${profile.maxTuition}L/yr`,
    requirement: `₹${course.tuition}L/yr`,
    improvementTip,
  };
}

function evaluateIelts(
  profile: StudentProfile,
  course: Course
): CriterionBreakdown {
  // Scale by 10 to avoid IEEE-754 drift on 0.5 increments.
  const diffTenths = Math.round((course.minIelts - profile.ielts) * 10);

  let points = 0;
  let status: CriterionStatus = 'unmet';
  let improvementTip: string | null = null;

  if (diffTenths <= 0) {
    points = 10;
    status = 'met';
  } else if (diffTenths <= 5) {
    points = 5;
    status = 'close';
    improvementTip = `Your IELTS (${profile.ielts.toFixed(1)}) is 0.5 band below the ${course.minIelts.toFixed(
      1
    )} requirement. Retaking IELTS to reach ${course.minIelts.toFixed(1)} earns full points.`;
  } else {
    points = 0;
    status = 'unmet';
    const gap = (diffTenths / 10).toFixed(1);
    improvementTip = `Your IELTS (${profile.ielts.toFixed(1)}) is ${gap} bands below the ${course.minIelts.toFixed(
      1
    )} requirement.`;
  }

  return {
    key: 'ielts',
    label: 'IELTS',
    points,
    maxPoints: 10,
    status,
    yourValue: profile.ielts.toFixed(1),
    requirement: `${course.minIelts.toFixed(1)} min`,
    improvementTip,
  };
}

function evaluateCountry(
  profile: StudentProfile,
  course: Course
): CriterionBreakdown {
  const met = profile.country === 'Any' || profile.country === course.country;
  return {
    key: 'country',
    label: 'Country',
    points: met ? 10 : 0,
    maxPoints: 10,
    status: met ? 'met' : 'unmet',
    yourValue: profile.country,
    requirement: course.country,
    improvementTip: met
      ? null
      : `This course is in ${course.country}, while your preferred country is ${profile.country}. Select ${course.country} or Any if you are flexible on destination.`,
  };
}

export function getMatch(profile: StudentProfile, course: Course): MatchResult {
  const breakdown: readonly CriterionBreakdown[] = [
    evaluateSubject(profile, course),
    evaluateAcademicScore(profile, course),
    evaluateBudget(profile, course),
    evaluateIelts(profile, course),
    evaluateCountry(profile, course),
  ];

  const score = breakdown.reduce((sum, item) => sum + item.points, 0);

  return {
    score,
    label: getMatchLabel(score),
    breakdown,
  };
}
