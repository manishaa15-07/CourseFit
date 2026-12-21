import {
  CountryFilter,
  Course,
  SubjectFilter,
} from '@/data/courses';
import { MatchResult, getMatch } from '@/logic/match';
import { StudentProfile } from '@/schemas/profile';

export interface ExploreFilters {
  searchQuery: string;
  country: CountryFilter;
  subject: SubjectFilter;
  withinBudgetOnly: boolean;
}

export const DEFAULT_EXPLORE_FILTERS: ExploreFilters = {
  searchQuery: '',
  country: 'Any',
  subject: 'Any',
  withinBudgetOnly: false,
};

export interface RankedCourseMatch {
  course: Course;
  match: MatchResult;
}

export function hasActiveFilters(filters: ExploreFilters): boolean {
  return (
    filters.searchQuery.trim().length > 0 ||
    filters.country !== 'Any' ||
    filters.subject !== 'Any' ||
    filters.withinBudgetOnly
  );
}

export function getRankedMatches(
  profile: StudentProfile,
  courses: readonly Course[],
  filters: ExploreFilters
): RankedCourseMatch[] {
  const normalizedQuery = filters.searchQuery.trim().toLowerCase();

  return courses
    .filter((course) => course.level === profile.studyLevel)
    .filter(
      (course) => filters.country === 'Any' || course.country === filters.country
    )
    .filter(
      (course) => filters.subject === 'Any' || course.subject === filters.subject
    )
    .filter(
      (course) => !filters.withinBudgetOnly || course.tuition <= profile.maxTuition
    )
    .filter((course) => {
      if (normalizedQuery.length === 0) {
        return true;
      }
      return (
        course.name.toLowerCase().includes(normalizedQuery) ||
        course.university.toLowerCase().includes(normalizedQuery)
      );
    })
    .map((course) => ({
      course,
      match: getMatch(profile, course),
    }))
    .sort((a, b) => {
      if (b.match.score !== a.match.score) {
        return b.match.score - a.match.score;
      }
      if (a.course.tuition !== b.course.tuition) {
        return a.course.tuition - b.course.tuition;
      }
      return a.course.id.localeCompare(b.course.id);
    });
}
