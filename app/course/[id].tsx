import { Ionicons } from '@expo/vector-icons';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { ScoreRing } from '@/components/ScoreRing';
import { SegmentedTabs, TabOption } from '@/components/SegmentedTabs';
import { getCourseById } from '@/data/courses';
import { CriterionStatus, getMatch } from '@/logic/match';
import { useAppStore } from '@/store/useAppStore';
import { colors, radius, spacing, typography } from '@/theme/tokens';

type DetailsTab = 'match' | 'overview' | 'fees';

const DETAIL_TABS: readonly TabOption<DetailsTab>[] = [
  { key: 'match', label: 'Match' },
  { key: 'overview', label: 'Overview' },
  { key: 'fees', label: 'Fees and entry' },
];

function getStatusBadge(status: CriterionStatus): {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bg: string;
  text: string;
} {
  switch (status) {
    case 'met':
      return {
        icon: 'checkmark-circle',
        color: colors.success,
        bg: colors.successSoft,
        text: 'Met',
      };
    case 'close':
      return {
        icon: 'alert-circle',
        color: colors.warning,
        bg: colors.warningSoft,
        text: 'Close',
      };
    case 'unmet':
      return {
        icon: 'close-circle',
        color: colors.error,
        bg: colors.errorSoft,
        text: 'Not met',
      };
  }
}

export default function CourseDetailsScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const profile = useAppStore((s) => s.profile);
  const [activeTab, setActiveTab] = useState<DetailsTab>('match');

  const course = id ? getCourseById(id) : undefined;

  const match = useMemo(() => {
    if (!profile || !course) {
      return null;
    }
    return getMatch(profile, course);
  }, [profile, course]);

  if (!profile || !course || !match) {
    return <Redirect href="/" />;
  }

  const improveItems = match.breakdown.filter((item) => item.status !== 'met');
  const durationLabel =
    course.years === 1 ? '1 year' : `${course.years} years`;
  const estimatedTotal = course.tuition * course.years;

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: spacing.xl + 80 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerCard}>
          <View style={styles.headerRow}>
            <View style={styles.headerTextCol}>
              <View style={styles.pillRow}>
                <View style={styles.pill}>
                  <Text style={styles.pillText}>{course.level}</Text>
                </View>
                <View style={styles.pill}>
                  <Text style={styles.pillText}>{course.subject}</Text>
                </View>
              </View>
              <Text style={styles.courseTitle}>{course.name}</Text>
              <View style={styles.universityRow}>
                <Ionicons
                  name="school-outline"
                  size={16}
                  color={colors.textMuted}
                  style={styles.inlineIcon}
                />
                <Text style={styles.universityText}>
                  {course.university} · {course.country}
                </Text>
              </View>
            </View>

            <ScoreRing score={match.score} label={match.label} size="lg" />
          </View>

          <View style={styles.disclaimerRow}>
            <Ionicons
              name="information-circle-outline"
              size={15}
              color={colors.textMuted}
              style={styles.inlineIcon}
            />
            <Text style={styles.disclaimerText}>
              Match score is a guide only, not an admission prediction.
            </Text>
          </View>
        </View>

        <View style={styles.tabsWrapper}>
          <SegmentedTabs
            tabs={DETAIL_TABS}
            activeTab={activeTab}
            onChange={setActiveTab}
          />
        </View>

        {activeTab === 'match' ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Score breakdown</Text>
            {match.breakdown.map((item, idx) => {
              const statusVisual = getStatusBadge(item.status);
              return (
                <View
                  key={item.key}
                  style={[
                    styles.criterionRow,
                    idx === match.breakdown.length - 1 && styles.lastRow,
                  ]}
                >
                  <View style={styles.criterionHeader}>
                    <View style={styles.criterionTitleRow}>
                      <Ionicons
                        name={statusVisual.icon}
                        size={18}
                        color={statusVisual.color}
                        style={styles.inlineIcon}
                      />
                      <Text style={styles.criterionLabel}>{item.label}</Text>
                    </View>

                    <View style={styles.criterionRight}>
                      <View
                        style={[
                          styles.statusTag,
                          { backgroundColor: statusVisual.bg },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusTagText,
                            { color: statusVisual.color },
                          ]}
                        >
                          {statusVisual.text}
                        </Text>
                      </View>
                      <Text style={styles.pointsText}>
                        {item.points}/{item.maxPoints} pts
                      </Text>
                    </View>
                  </View>

                  <View style={styles.criterionValues}>
                    <Text style={styles.valueText}>
                      Your value:{' '}
                      <Text style={styles.valueStrong}>{item.yourValue}</Text>
                    </Text>
                    <Text style={styles.valueText}>
                      Requirement:{' '}
                      <Text style={styles.valueStrong}>{item.requirement}</Text>
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        ) : null}

        {activeTab === 'overview' ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Course overview</Text>
            <Text style={styles.descriptionText}>{course.description}</Text>

            <Text style={styles.subheading}>Key features</Text>
            {course.features.map((feature) => (
              <View key={feature} style={styles.featureRow}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={17}
                  color={colors.primary}
                  style={styles.featureIcon}
                />
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}

            <View style={styles.factGrid}>
              <View style={styles.factBox}>
                <Text style={styles.factBoxLabel}>Duration</Text>
                <Text style={styles.factBoxValue}>{durationLabel}</Text>
              </View>
              <View style={styles.factBox}>
                <Text style={styles.factBoxLabel}>Next intake</Text>
                <Text style={styles.factBoxValue}>{course.intake}</Text>
              </View>
            </View>
          </View>
        ) : null}

        {activeTab === 'fees' ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Fees and entry requirements</Text>

            <View style={styles.feeRow}>
              <Text style={styles.feeLabel}>Yearly tuition</Text>
              <Text style={styles.feeValue}>₹{course.tuition} lakh / year</Text>
            </View>
            <View style={styles.feeRow}>
              <Text style={styles.feeLabel}>
                Estimated total ({durationLabel})
              </Text>
              <Text style={styles.feeValue}>₹{estimatedTotal} lakh</Text>
            </View>
            <View style={styles.feeRow}>
              <Text style={styles.feeLabel}>Minimum academic score</Text>
              <Text style={styles.feeValue}>{course.minScore}%</Text>
            </View>
            <View style={[styles.feeRow, styles.lastRow]}>
              <Text style={styles.feeLabel}>Minimum IELTS score</Text>
              <Text style={styles.feeValue}>{course.minIelts.toFixed(1)}</Text>
            </View>
          </View>
        ) : null}

        <View style={styles.improveBox}>
          <View style={styles.improveHeader}>
            <Ionicons
              name={
                improveItems.length > 0
                  ? 'bulb-outline'
                  : 'checkmark-done-circle-outline'
              }
              size={18}
              color={
                improveItems.length > 0 ? colors.warning : colors.success
              }
              style={styles.inlineIcon}
            />
            <Text style={styles.improveTitle}>To improve your fit</Text>
          </View>

          {improveItems.length > 0 ? (
            improveItems.map((item) => {
              const badge = getStatusBadge(item.status);
              return (
                <View key={item.key} style={styles.improveRow}>
                  <Ionicons
                    name={badge.icon}
                    size={16}
                    color={badge.color}
                    style={styles.improveItemIcon}
                  />
                  <Text style={styles.improveText}>
                    <Text style={styles.improveItemLabel}>{item.label}: </Text>
                    {item.improvementTip}
                  </Text>
                </View>
              );
            })
          ) : (
            <Text style={styles.improveAllMet}>
              Your profile already meets every criterion for this course.
            </Text>
          )}
        </View>
      </ScrollView>

      <View
        style={[
          styles.stickyFooter,
          { paddingBottom: Math.max(insets.bottom, spacing.md) },
        ]}
      >
        <Button
          label="Request counselling"
          icon="chatbubbles-outline"
          onPress={() => router.push(`/request/${course.id}`)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  headerCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  headerTextCol: {
    flex: 1,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  pill: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.chip,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  pillText: {
    ...typography.captionSemibold,
    color: colors.primaryDark,
    fontSize: 12,
  },
  courseTitle: {
    ...typography.title,
    fontSize: 22,
    lineHeight: 28,
    color: colors.primaryDark,
    marginBottom: spacing.xs,
  },
  universityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  inlineIcon: {
    marginRight: spacing.xs,
    marginTop: 2,
  },
  universityText: {
    ...typography.body,
    color: colors.textMuted,
    flex: 1,
  },
  disclaimerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  disclaimerText: {
    ...typography.caption,
    color: colors.textMuted,
    flex: 1,
  },
  tabsWrapper: {
    marginBottom: spacing.md,
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.section,
    color: colors.primaryDark,
    marginBottom: spacing.md,
  },
  criterionRow: {
    paddingBottom: spacing.md,
    marginBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  lastRow: {
    paddingBottom: 0,
    marginBottom: 0,
    borderBottomWidth: 0,
  },
  criterionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  criterionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  criterionLabel: {
    ...typography.bodySemibold,
    color: colors.text,
  },
  criterionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusTag: {
    borderRadius: radius.chip,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  statusTagText: {
    ...typography.captionSemibold,
    fontSize: 12,
  },
  pointsText: {
    ...typography.captionSemibold,
    color: colors.primaryDark,
  },
  criterionValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  valueText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  valueStrong: {
    color: colors.text,
    fontWeight: '600',
  },
  descriptionText: {
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.lg,
  },
  subheading: {
    ...typography.bodySemibold,
    color: colors.primaryDark,
    marginBottom: spacing.sm,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  featureIcon: {
    marginRight: spacing.sm,
    marginTop: 2,
  },
  featureText: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  factGrid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  factBox: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  factBoxLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  factBoxValue: {
    ...typography.bodySemibold,
    color: colors.text,
  },
  feeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.md,
    marginBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  feeLabel: {
    ...typography.body,
    color: colors.textMuted,
    flex: 1,
  },
  feeValue: {
    ...typography.bodySemibold,
    color: colors.text,
  },
  improveBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  improveHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  improveTitle: {
    ...typography.section,
    color: colors.primaryDark,
  },
  improveRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  improveItemIcon: {
    marginRight: spacing.sm,
    marginTop: 3,
  },
  improveText: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  improveItemLabel: {
    fontWeight: '600',
  },
  improveAllMet: {
    ...typography.body,
    color: colors.success,
  },
  stickyFooter: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
});
