export const colors = {
  primary: '#4F46E5',
  primaryDark: '#312E81',
  primarySoft: '#EEF2FF',
  accent: '#F59E0B',
  accentSoft: '#FEF3C7',
  background: '#F8F7FF',
  surface: '#FFFFFF',
  text: '#1E1B4B',
  textMuted: '#64748B',
  border: '#E2E8F0',
  success: '#15803D',
  successSoft: '#DCFCE7',
  warning: '#B45309',
  warningSoft: '#FEF3C7',
  error: '#B91C1C',
  errorSoft: '#FEE2E2',
  onPrimary: '#FFFFFF',
  heroMuted: '#C7D2FE',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  card: 16,
  input: 12,
  chip: 999,
} as const;

export const typography = {
  title: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '700' as const,
  },
  section: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400' as const,
  },
  bodySemibold: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600' as const,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400' as const,
  },
  captionSemibold: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600' as const,
  },
} as const;

export const layout = {
  minTouchTarget: 44,
} as const;
