export type StudyLevel = 'Undergraduate' | 'Postgraduate';

export const STUDY_LEVELS: readonly StudyLevel[] = [
  'Undergraduate',
  'Postgraduate',
] as const;

export const SUBJECT_FILTERS = [
  'Any',
  'Computer Science',
  'Data Science',
  'Business',
  'Design',
  'Engineering',
  'Health Sciences',
] as const;

export type SubjectFilter = (typeof SUBJECT_FILTERS)[number];
export type CourseSubject = Exclude<SubjectFilter, 'Any'>;

export const COUNTRY_FILTERS = [
  'Any',
  'UK',
  'Canada',
  'Australia',
  'Germany',
  'USA',
] as const;

export type CountryFilter = (typeof COUNTRY_FILTERS)[number];
export type CourseCountry = Exclude<CountryFilter, 'Any'>;

export type IntakeMonth = 'January' | 'September';

export interface Course {
  id: string;
  name: string;
  university: string;
  country: CourseCountry;
  level: StudyLevel;
  subject: CourseSubject;
  tuition: number; // INR lakh per year
  minScore: number; // minimum academic percentage
  minIelts: number;
  years: number;
  intake: IntakeMonth;
  description: string;
  features: readonly [string, string, string];
}

export const COURSES: readonly Course[] = [
  {
    id: 'c01',
    name: 'BSc Computer Science',
    university: 'Northbridge University',
    country: 'UK',
    level: 'Undergraduate',
    subject: 'Computer Science',
    tuition: 22,
    minScore: 75,
    minIelts: 6.5,
    years: 3,
    intake: 'September',
    description:
      'Foundational computing degree covering algorithms, distributed systems, and full-stack software engineering with guided lab projects.',
    features: [
      'Dedicated cloud computing and systems labs',
      'Optional summer industry placement year',
      'Capstone team software build in final year',
    ],
  },
  {
    id: 'c02',
    name: 'MSc Software Engineering',
    university: 'Maple Crest Institute',
    country: 'Canada',
    level: 'Postgraduate',
    subject: 'Computer Science',
    tuition: 24,
    minScore: 70,
    minIelts: 6.5,
    years: 2,
    intake: 'September',
    description:
      'Applied master’s programme focused on scalable software architecture, automated testing, and DevOps delivery practices.',
    features: [
      'Co-op term with partner technology employers',
      'Architecture and reliability engineering studio',
      'Small-cohort agile project mentorship',
    ],
  },
  {
    id: 'c03',
    name: 'MSc Advanced Computing',
    university: 'Rheinfeld Technical University',
    country: 'Germany',
    level: 'Postgraduate',
    subject: 'Computer Science',
    tuition: 4,
    minScore: 80,
    minIelts: 6.5,
    years: 2,
    intake: 'September',
    description:
      'Research-driven postgraduate degree exploring machine intelligence, parallel systems, and formal verification in English.',
    features: [
      'Low public-university tuition structure',
      'Research assistantships in AI and systems labs',
      'Thesis collaboration with engineering institutes',
    ],
  },
  {
    id: 'c04',
    name: 'BSc Data Science',
    university: 'Harbourview University',
    country: 'Australia',
    level: 'Undergraduate',
    subject: 'Data Science',
    tuition: 28,
    minScore: 70,
    minIelts: 6.5,
    years: 3,
    intake: 'January',
    description:
      'Undergraduate training in statistical modelling, Python analytics, and data engineering backed by real-world business datasets.',
    features: [
      'Applied analytics studio every semester',
      'Cloud data warehouse certification track',
      'Industry-mentored capstone analytics project',
    ],
  },
  {
    id: 'c05',
    name: 'MS Data Analytics',
    university: 'Lakemont State University',
    country: 'USA',
    level: 'Postgraduate',
    subject: 'Data Science',
    tuition: 34,
    minScore: 72,
    minIelts: 7.0,
    years: 2,
    intake: 'September',
    description:
      'STEM-designated graduate programme blending predictive modelling, big-data pipelines, and executive decision storytelling.',
    features: [
      'STEM-aligned quantitative curriculum',
      'Practicum with regional enterprise data teams',
      'Weekly visualisation and SQL clinic sessions',
    ],
  },
  {
    id: 'c06',
    name: 'BBA Global Business',
    university: 'Kestrel College',
    country: 'Canada',
    level: 'Undergraduate',
    subject: 'Business',
    tuition: 18,
    minScore: 60,
    minIelts: 6.0,
    years: 4,
    intake: 'September',
    description:
      'Broad undergraduate management degree covering international trade, finance, and operations through live case simulations.',
    features: [
      'Paid co-op work term options in year three',
      'Cross-border supply chain simulation lab',
      'Dedicated career coaching from first semester',
    ],
  },
  {
    id: 'c07',
    name: 'MSc Management',
    university: 'Northbridge University',
    country: 'UK',
    level: 'Postgraduate',
    subject: 'Business',
    tuition: 26,
    minScore: 65,
    minIelts: 6.5,
    years: 1,
    intake: 'September',
    description:
      'Accelerated one-year master’s designed for graduates transitioning into strategy, product operations, and consulting.',
    features: [
      'One-year intensive format lowers living costs',
      'Live client consulting sprint in term two',
      'Leadership and financial modelling workshops',
    ],
  },
  {
    id: 'c08',
    name: 'BDes Interaction Design',
    university: 'Southern Cross Bay University',
    country: 'Australia',
    level: 'Undergraduate',
    subject: 'Design',
    tuition: 23,
    minScore: 65,
    minIelts: 6.0,
    years: 3,
    intake: 'January',
    description:
      'Studio-based degree teaching human-centred product design, accessible interfaces, and interactive prototyping from day one.',
    features: [
      'Dedicated usability testing and prototyping lab',
      'Annual portfolio showcase with design studios',
      'Cross-disciplinary projects with engineering peers',
    ],
  },
  {
    id: 'c09',
    name: 'MA User Experience Design',
    university: 'Harbourview University',
    country: 'Australia',
    level: 'Postgraduate',
    subject: 'Design',
    tuition: 27,
    minScore: 68,
    minIelts: 6.5,
    years: 2,
    intake: 'September',
    description:
      'Postgraduate UX studio focused on design research, service systems, and accessible digital product strategy.',
    features: [
      'Field research sprints with community partners',
      'Design systems and accessibility specialisation',
      'One-on-one portfolio reviews with senior designers',
    ],
  },
  {
    id: 'c10',
    name: 'BEng Mechanical Engineering',
    university: 'Rheinfeld Technical University',
    country: 'Germany',
    level: 'Undergraduate',
    subject: 'Engineering',
    tuition: 5,
    minScore: 78,
    minIelts: 6.0,
    years: 3,
    intake: 'September',
    description:
      'Rigorous English-taught engineering bachelor’s covering thermodynamics, CAD simulation, and precision manufacturing.',
    features: [
      'Low tuition with hands-on workshop training',
      'Mandatory industrial internship semester',
      'Access to robotics and materials testing labs',
    ],
  },
  {
    id: 'c11',
    name: 'BSc Public Health',
    university: 'Lakemont State University',
    country: 'USA',
    level: 'Undergraduate',
    subject: 'Health Sciences',
    tuition: 30,
    minScore: 65,
    minIelts: 6.5,
    years: 4,
    intake: 'January',
    description:
      'Interdisciplinary health degree combining epidemiology, community health policy, and biostatistics with field placements.',
    features: [
      'Supervised community health field practicum',
      'Biostatistics and health policy core modules',
      'Pre-health advising for graduate pathways',
    ],
  },
  {
    id: 'c12',
    name: 'MSc Health Informatics',
    university: 'Maple Crest Institute',
    country: 'Canada',
    level: 'Postgraduate',
    subject: 'Health Sciences',
    tuition: 21,
    minScore: 68,
    minIelts: 6.5,
    years: 2,
    intake: 'January',
    description:
      'Graduate programme bridging clinical workflows, health data standards, and digital care analytics in hospital settings.',
    features: [
      'Applied hospital data interoperability projects',
      'Interdisciplinary cohort of health and tech grads',
      'Co-op placement with digital health providers',
    ],
  },
] as const;

export function getCourseById(id: string): Course | undefined {
  return COURSES.find((course) => course.id === id);
}
