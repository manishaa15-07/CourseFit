import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ScoreRing } from '@/components/ScoreRing';
import { Course } from '@/data/courses';
import { MatchResult } from '@/logic/match';
import { colors, layout, radius, spacing, typography } from '@/theme/tokens';

interface CourseCardProps {
  course: Course;
  match: MatchResult;
  onPress: () => void;
  testID?: string;
}

export function CourseCard({
  course,
  match,
  onPress,
  testID,
}: CourseCardProps) {
  const durationLabel =
    course.years === 1 ? '1 year' : `${course.years} years`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${course.name} at ${course.university}, ${course.country}, match score ${match.score}, ${match.label}`}
      testID={testID}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.topRow}>
        <View style={styles.infoColumn}>
          <View style={styles.subjectBadge}>
            <Text style={styles.subjectText}>{course.subject}</Text>
          </View>
          <Text style={styles.courseName} numberOfLines={2}>
            {course.name}
          </Text>
          <View style={styles.metaRow}>
            <Ionicons
              name="school-outline"
              size={15}
              color={colors.textMuted}
              style={styles.metaIcon}
            />
            <Text style={styles.universityText} numberOfLines={2}>
              {course.university} · {course.country}
            </Text>
          </View>
        </View>

        <View style={styles.scoreColumn}>
          <ScoreRing score={match.score} label={match.label} size="sm" />
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.bottomRow}>
        <View style={styles.factItem}>
          <Ionicons
            name="wallet-outline"
            size={15}
            color={colors.primaryDark}
            style={styles.metaIcon}
          />
          <Text style={styles.factText}>₹{course.tuition}L / year</Text>
        </View>

        <View style={styles.factItem}>
          <Ionicons
            name="time-outline"
            size={15}
            color={colors.primaryDark}
            style={styles.metaIcon}
          />
          <Text style={styles.factText}>{durationLabel}</Text>
        </View>

        <View style={styles.viewDetailsRow}>
          <Text style={styles.viewDetailsText}>Details</Text>
          <Ionicons
            name="chevron-forward"
            size={16}
            color={colors.primary}
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
    minHeight: layout.minTouchTarget,
  },
  pressed: {
    opacity: 0.9,
    borderColor: colors.primary,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  infoColumn: {
    flex: 1,
    paddingRight: spacing.md,
  },
  scoreColumn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  subjectBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.chip,
    marginBottom: spacing.sm,
  },
  subjectText: {
    ...typography.captionSemibold,
    color: colors.primaryDark,
    fontSize: 12,
  },
  courseName: {
    ...typography.section,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  metaIcon: {
    marginRight: spacing.xs,
    marginTop: 2,
  },
  universityText: {
    ...typography.body,
    color: colors.textMuted,
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  factItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  factText: {
    ...typography.captionSemibold,
    color: colors.text,
  },
  viewDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewDetailsText: {
    ...typography.captionSemibold,
    color: colors.primary,
    marginRight: 2,
  },
});
