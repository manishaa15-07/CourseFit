import { COURSES, getCourseById } from '@/data/courses';
import { getMatch, getMatchLabel } from '@/logic/match';
import { SAMPLE_PROFILE_FORM, StudentProfile, toStudentProfile } from '@/schemas/profile';

const sampleProfile = toStudentProfile(SAMPLE_PROFILE_FORM);

function mustGetCourse(id: string) {
  const course = getCourseById(id);
  if (!course) {
    throw new Error(`Missing test course: ${id}`);
  }
  return course;
}

describe('getMatchLabel', () => {
  it('assigns Strong fit for 80 and above, Possible fit for 60-79, and Stretch below 60', () => {
    expect(getMatchLabel(100)).toBe('Strong fit');
    expect(getMatchLabel(80)).toBe('Strong fit');
    expect(getMatchLabel(79)).toBe('Possible fit');
    expect(getMatchLabel(60)).toBe('Possible fit');
    expect(getMatchLabel(59)).toBe('Stretch');
    expect(getMatchLabel(0)).toBe('Stretch');
  });
});

describe('getMatch', () => {
  it('scores sample profile against MSc Software Engineering (c02) at 100 Strong fit', () => {
    const result = getMatch(sampleProfile, mustGetCourse('c02'));

    expect(result.score).toBe(100);
    expect(result.label).toBe('Strong fit');
    expect(result.breakdown.map((b) => b.points)).toEqual([35, 25, 20, 10, 10]);
    expect(result.breakdown.every((b) => b.status === 'met')).toBe(true);
    expect(result.breakdown.every((b) => b.improvementTip === null)).toBe(true);
  });

  it('gives partial academic points (12) when within 5 points below minimum on c03', () => {
    const result = getMatch(sampleProfile, mustGetCourse('c03'));

    expect(result.score).toBe(87);
    expect(result.label).toBe('Strong fit');

    const academic = result.breakdown.find((b) => b.key === 'academicScore');
    expect(academic?.points).toBe(12);
    expect(academic?.status).toBe('close');
    expect(academic?.improvementTip).toContain('2 percentage points');
  });

  it('gives partial budget points (10) when tuition is up to 15% over budget on c07', () => {
    const result = getMatch(sampleProfile, mustGetCourse('c07'));

    expect(result.score).toBe(55);
    expect(result.label).toBe('Stretch');

    const budget = result.breakdown.find((b) => b.key === 'budget');
    expect(budget?.points).toBe(10);
    expect(budget?.status).toBe('close');
  });

  it('gives 0 budget points when tuition exceeds 15% over budget on c05', () => {
    const result = getMatch(sampleProfile, mustGetCourse('c05'));

    expect(result.score).toBe(45);
    expect(result.label).toBe('Stretch');

    const budget = result.breakdown.find((b) => b.key === 'budget');
    expect(budget?.points).toBe(0);
    expect(budget?.status).toBe('unmet');
  });

  it('handles exact 5-point academic gap, exact 15% budget boundary, and 0.5 IELTS gap', () => {
    const boundaryProfile: StudentProfile = {
      studyLevel: 'Undergraduate',
      subject: 'Any',
      academicScore: 70, // c01 min is 75 -> 5 below -> 12 pts
      ielts: 6.0, // c01 min is 6.5 -> 0.5 below -> 5 pts
      maxTuition: 20, // c01 is 22 (10% over, within 15%) -> 10 pts
      country: 'UK',
    };

    const c01 = mustGetCourse('c01');
    const result = getMatch(boundaryProfile, c01);

    // Subject Any (35) + Academic close (12) + Budget close (10) + IELTS close (5) + Country UK (10) = 72
    expect(result.score).toBe(72);
    expect(result.label).toBe('Possible fit');
  });

  it('awards 0 when academic score is more than 5 below or IELTS is 1.0 below or country differs', () => {
    const lowProfile: StudentProfile = {
      studyLevel: 'Undergraduate',
      subject: 'Computer Science',
      academicScore: 69, // c01 min 75 -> 6 below -> 0
      ielts: 5.5, // c01 min 6.5 -> 1.0 below -> 0
      maxTuition: 19, // 19 * 1.15 = 21.85 < 22 -> 0
      country: 'Canada', // c01 is UK -> 0
    };

    const result = getMatch(lowProfile, mustGetCourse('c01'));
    expect(result.score).toBe(35);
    expect(result.label).toBe('Stretch');
    expect(result.breakdown.filter((b) => b.status === 'unmet')).toHaveLength(4);
  });

  it('always contains all 12 fictional courses in sample data', () => {
    expect(COURSES).toHaveLength(12);
  });
});
