import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { Field } from '@/components/Field';
import {
  COUNTRY_FILTERS,
  STUDY_LEVELS,
  SUBJECT_FILTERS,
} from '@/data/courses';
import {
  EMPTY_PROFILE_FORM,
  ProfileFormInput,
  ProfileFormOutput,
  SAMPLE_PROFILE_FORM,
  profileFormSchema,
  toProfileFormValues,
  toStudentProfile,
} from '@/schemas/profile';
import { useAppStore } from '@/store/useAppStore';
import { colors, layout, radius, spacing, typography } from '@/theme/tokens';

const STEPS = [
  { number: '1', label: 'Profile', active: true },
  { number: '2', label: 'Match', active: false },
  { number: '3', label: 'Counsel', active: false },
] as const;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const storedProfile = useAppStore((s) => s.profile);
  const setProfile = useAppStore((s) => s.setProfile);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormInput, unknown, ProfileFormOutput>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: storedProfile
      ? toProfileFormValues(storedProfile)
      : EMPTY_PROFILE_FORM,
    mode: 'onSubmit',
  });

  const onSubmit = (values: ProfileFormOutput) => {
    const profile = toStudentProfile(values);
    setProfile(profile);
    router.push('/explore');
  };

  const handleUseSampleProfile = () => {
    reset(SAMPLE_PROFILE_FORM, { keepErrors: false });
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={
          Platform.OS === 'web'
            ? undefined
            : Platform.OS === 'ios'
            ? 'padding'
            : 'height'
        }
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xl }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.hero,
              { paddingTop: Math.max(insets.top, spacing.lg) + spacing.md },
            ]}
          >
            <View style={styles.brandRow}>
              <View style={styles.brandIcon}>
                <Ionicons
                  name="school"
                  size={20}
                  color={colors.primaryDark}
                />
              </View>
              <Text style={styles.appName}>CourseFit</Text>
            </View>

            <Text style={styles.tagline}>
              Find courses that fit your marks, budget and goals.
            </Text>

            <View style={styles.stepRow}>
              {STEPS.map((step, index) => (
                <View key={step.label} style={styles.stepItem}>
                  <View
                    style={[
                      styles.stepPill,
                      step.active ? styles.stepPillActive : styles.stepPillIdle,
                    ]}
                  >
                    <Text
                      style={[
                        styles.stepNumber,
                        step.active
                          ? styles.stepNumberActive
                          : styles.stepNumberIdle,
                      ]}
                    >
                      {step.number}
                    </Text>
                    <Text
                      style={[
                        styles.stepLabel,
                        step.active
                          ? styles.stepLabelActive
                          : styles.stepLabelIdle,
                      ]}
                    >
                      {step.label}
                    </Text>
                  </View>
                  {index < STEPS.length - 1 ? (
                    <Ionicons
                      name="chevron-forward"
                      size={14}
                      color={colors.heroMuted}
                      style={styles.stepChevron}
                    />
                  ) : null}
                </View>
              ))}
            </View>
          </View>

          <View style={styles.body}>
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Your academic profile</Text>
                <Pressable
                  onPress={handleUseSampleProfile}
                  accessibilityRole="button"
                  accessibilityLabel="Try a sample profile"
                  style={({ pressed }) => [
                    styles.sampleLinkButton,
                    pressed && styles.sampleLinkPressed,
                  ]}
                >
                  <Ionicons
                    name="sparkles-outline"
                    size={15}
                    color={colors.primary}
                    style={styles.sampleLinkIcon}
                  />
                  <Text style={styles.sampleLinkText}>Try a sample profile</Text>
                </Pressable>
              </View>

              <Controller
                control={control}
                name="studyLevel"
                render={({ field: { value, onChange } }) => (
                  <Field
                    label="Study level"
                    required
                    error={errors.studyLevel?.message}
                  >
                    <View style={styles.chipWrap}>
                      {STUDY_LEVELS.map((level) => (
                        <Chip
                          key={level}
                          label={level}
                          selected={value === level}
                          onPress={() => onChange(level)}
                          icon={
                            value === level ? 'checkmark-circle' : undefined
                          }
                        />
                      ))}
                    </View>
                  </Field>
                )}
              />

              <Controller
                control={control}
                name="subject"
                render={({ field: { value, onChange } }) => (
                  <Field
                    label="Preferred subject"
                    error={errors.subject?.message}
                  >
                    <View style={styles.chipWrap}>
                      {SUBJECT_FILTERS.map((subject) => (
                        <Chip
                          key={subject}
                          label={subject}
                          selected={value === subject}
                          onPress={() => onChange(subject)}
                        />
                      ))}
                    </View>
                  </Field>
                )}
              />

              <Controller
                control={control}
                name="academicScore"
                render={({ field: { value, onChange, onBlur } }) => (
                  <Field
                    label="Academic score (%)"
                    required
                    hint="Enter a percentage between 0 and 100."
                    error={errors.academicScore?.message}
                    inputProps={{
                      value,
                      onChangeText: onChange,
                      onBlur,
                      placeholder: 'e.g. 78',
                      keyboardType: 'decimal-pad',
                      inputMode: 'decimal',
                      returnKeyType: 'next',
                    }}
                  />
                )}
              />

              <Controller
                control={control}
                name="ielts"
                render={({ field: { value, onChange, onBlur } }) => (
                  <Field
                    label="IELTS score"
                    required
                    hint="Enter 0 to 9 in 0.5 steps (e.g. 6.5, 7.0)."
                    error={errors.ielts?.message}
                    inputProps={{
                      value,
                      onChangeText: onChange,
                      onBlur,
                      placeholder: 'e.g. 7.0',
                      keyboardType: 'decimal-pad',
                      inputMode: 'decimal',
                      returnKeyType: 'next',
                    }}
                  />
                )}
              />

              <Controller
                control={control}
                name="maxTuition"
                render={({ field: { value, onChange, onBlur } }) => (
                  <Field
                    label="Maximum yearly tuition (INR lakh)"
                    required
                    hint="Enter a budget between 1 and 100 INR lakh per year."
                    error={errors.maxTuition?.message}
                    inputProps={{
                      value,
                      onChangeText: onChange,
                      onBlur,
                      placeholder: 'e.g. 25',
                      keyboardType: 'decimal-pad',
                      inputMode: 'decimal',
                      returnKeyType: 'done',
                    }}
                  />
                )}
              />

              <Controller
                control={control}
                name="country"
                render={({ field: { value, onChange } }) => (
                  <Field
                    label="Preferred country"
                    error={errors.country?.message}
                  >
                    <View style={styles.chipWrap}>
                      {COUNTRY_FILTERS.map((country) => (
                        <Chip
                          key={country}
                          label={country}
                          selected={value === country}
                          onPress={() => onChange(country)}
                        />
                      ))}
                    </View>
                  </Field>
                )}
              />

              <Button
                label="Show my matches"
                onPress={handleSubmit(onSubmit)}
                icon="arrow-forward"
                style={styles.submitButton}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  hero: {
    backgroundColor: colors.primaryDark,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radius.card,
    borderBottomRightRadius: radius.card,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  brandIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.chip,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  appName: {
    ...typography.title,
    color: colors.onPrimary,
  },
  tagline: {
    ...typography.body,
    color: colors.heroMuted,
    marginBottom: spacing.lg,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.chip,
  },
  stepPillActive: {
    backgroundColor: colors.surface,
  },
  stepPillIdle: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  stepNumber: {
    ...typography.captionSemibold,
    marginRight: spacing.xs,
  },
  stepNumberActive: {
    color: colors.primary,
  },
  stepNumberIdle: {
    color: colors.heroMuted,
  },
  stepLabel: {
    ...typography.captionSemibold,
  },
  stepLabelActive: {
    color: colors.primaryDark,
  },
  stepLabelIdle: {
    color: colors.onPrimary,
  },
  stepChevron: {
    marginHorizontal: spacing.xs,
  },
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  cardTitle: {
    ...typography.section,
    color: colors.primaryDark,
  },
  sampleLinkButton: {
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  sampleLinkPressed: {
    opacity: 0.7,
  },
  sampleLinkIcon: {
    marginRight: spacing.xs,
  },
  sampleLinkText: {
    ...typography.captionSemibold,
    color: colors.primary,
    textDecorationLine: 'underline',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  submitButton: {
    marginTop: spacing.sm,
  },
});
