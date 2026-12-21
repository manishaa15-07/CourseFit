import { COURSES } from '@/data/courses';
import {
  DEFAULT_EXPLORE_FILTERS,
  getRankedMatches,
  hasActiveFilters,
} from '@/logic/filter';
import {
  SAMPLE_PROFILE_FORM,
  StudentProfile,
  toStudentProfile,
} from '@/schemas/profile';

const sampleProfile = toStudentProfile(SAMPLE_PROFILE_FORM);

describe('getRankedMatches', () => {
  it('applies study level as a hard filter and ranks sample profile PG matches with tuition tie-breaker', () => {
    const results = getRankedMatches(
      sampleProfile,
      COURSES,
      DEFAULT_EXPLORE_FILTERS
    );

    expect(results.every((r) => r.course.level === 'Postgraduate')).toBe(true);
    expect(results.map((r) => r.course.id)).toEqual([
      'c02', // 100
      'c03', // 87
      'c12', // 65
      'c07', // 55, tuition 26
      'c09', // 55, tuition 27
      'c05', // 45
    ]);
  });

  it('filters Undergraduate courses when profile is Undergraduate', () => {
    const ugProfile: StudentProfile = {
      studyLevel: 'Undergraduate',
      subject: 'Any',
      academicScore: 80,
      ielts: 7.0,
      maxTuition: 30,
      country: 'Any',
    };

    const results = getRankedMatches(
      ugProfile,
      COURSES,
      DEFAULT_EXPLORE_FILTERS
    );

    expect(results).toHaveLength(6);
    expect(results.every((r) => r.course.level === 'Undergraduate')).toBe(true);
    // All 6 UG courses score 100, so they should be ordered by ascending tuition
    expect(results.map((r) => r.course.id)).toEqual([
      'c10', // 5
      'c06', // 18
      'c01', // 22
      'c08', // 23
      'c04', // 28
      'c11', // 30
    ]);
  });

  it('searches by course name or university case-insensitively', () => {
    const byCourse = getRankedMatches(sampleProfile, COURSES, {
      ...DEFAULT_EXPLORE_FILTERS,
      searchQuery: '  software ',
    });
    expect(byCourse.map((r) => r.course.id)).toEqual(['c02']);

    const byUniversity = getRankedMatches(sampleProfile, COURSES, {
      ...DEFAULT_EXPLORE_FILTERS,
      searchQuery: 'RHEINFELD',
    });
    expect(byUniversity.map((r) => r.course.id)).toEqual(['c03']);
  });

  it('returns an empty list when searching for "astrology"', () => {
    const results = getRankedMatches(sampleProfile, COURSES, {
      ...DEFAULT_EXPLORE_FILTERS,
      searchQuery: 'astrology',
    });

    expect(results).toEqual([]);
  });

  it('narrows results by country, subject, and withinBudgetOnly without mutating score', () => {
    const canadaResults = getRankedMatches(sampleProfile, COURSES, {
      ...DEFAULT_EXPLORE_FILTERS,
      country: 'Canada',
    });
    expect(canadaResults.map((r) => r.course.id)).toEqual(['c02', 'c12']);

    const withinBudget = getRankedMatches(sampleProfile, COURSES, {
      ...DEFAULT_EXPLORE_FILTERS,
      withinBudgetOnly: true,
    });
    expect(withinBudget.map((r) => r.course.id)).toEqual(['c02', 'c03', 'c12']);

    const businessOnly = getRankedMatches(sampleProfile, COURSES, {
      ...DEFAULT_EXPLORE_FILTERS,
      subject: 'Business',
    });
    expect(businessOnly.map((r) => r.course.id)).toEqual(['c07']);
    expect(businessOnly[0]?.match.score).toBe(55);
  });

  it('reports whether any explore filter is active', () => {
    expect(hasActiveFilters(DEFAULT_EXPLORE_FILTERS)).toBe(false);
    expect(
      hasActiveFilters({ ...DEFAULT_EXPLORE_FILTERS, searchQuery: 'data' })
    ).toBe(true);
    expect(
      hasActiveFilters({ ...DEFAULT_EXPLORE_FILTERS, country: 'UK' })
    ).toBe(true);
    expect(
      hasActiveFilters({ ...DEFAULT_EXPLORE_FILTERS, subject: 'Design' })
    ).toBe(true);
    expect(
      hasActiveFilters({ ...DEFAULT_EXPLORE_FILTERS, withinBudgetOnly: true })
    ).toBe(true);
  });
});
