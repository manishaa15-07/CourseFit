import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  BackHandler,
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
import { getCourseById } from '@/data/courses';
import {
  COUNSELLING_MODES,
  CounsellingMode,
  EMPTY_REQUEST_FORM,
  PREFERRED_TIMES,
  PreferredTime,
  RequestFormInput,
  RequestFormOutput,
  requestFormSchema,
} from '@/schemas/request';
import { useAppStore } from '@/store/useAppStore';
import { colors, layout, radius, spacing, typography } from '@/theme/tokens';

interface ConfirmationSummary {
  reference: string;
  courseName: string;
  university: string;
  mode: CounsellingMode;
  preferredTime: PreferredTime;
}

function createMockReference(courseId: string, fullName: string): string {
  const seed =
    courseId
      .split('')
      .reduce((acc, ch) => acc + ch.charCodeAt(0) * 19, 0) +
    fullName.trim().length * 53 +
    (Date.now() % 1000);
  const digits = 1000 + (seed % 9000);
  return `CF-${digits}`;
}

export default function RequestScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const profile = useAppStore((s) => s.profile);
  const course = id ? getCourseById(id) : undefined;

  const [confirmation, setConfirmation] = useState<ConfirmationSummary | null>(
    null
  );

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<RequestFormInput, unknown, RequestFormOutput>({
    resolver: zodResolver(requestFormSchema),
    defaultValues: EMPTY_REQUEST_FORM,
    mode: 'onSubmit',
  });

  const messageValue = watch('message') ?? '';

  const returnToMatches = useCallback(() => {
    if (router.canDismiss()) {
      router.dismissTo('/explore');
    } else {
      router.replace('/explore');
    }
  }, []);

  // Choosing a different course always shows that course and a fresh form.
  useEffect(() => {
    setConfirmation(null);
    reset(EMPTY_REQUEST_FORM);
  }, [course?.id, reset]);

  // After success, hardware back on Android must not reopen a filled form.
  useEffect(() => {
    if (!confirmation) {
      return;
    }
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        returnToMatches();
        return true;
      }
    );
    return () => subscription.remove();
  }, [confirmation, returnToMatches]);

  if (!profile || !course) {
    return <Redirect href="/" />;
  }

  const onSubmit = (values: RequestFormOutput) => {
    if (!values.mode || !values.preferredTime) {
      return;
    }
    const reference = createMockReference(course.id, values.fullName);
    const summary: ConfirmationSummary = {
      reference,
      courseName: course.name,
      university: course.university,
      mode: values.mode,
      preferredTime: values.preferredTime,
    };
    reset(EMPTY_REQUEST_FORM);
    setConfirmation(summary);
  };

  if (confirmation) {
    return (
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.confirmationContainer,
          { paddingBottom: insets.bottom + spacing.xl },
        ]}
      >
        <View style={styles.successCard}>
          <View style={styles.successIconCircle}>
            <Ionicons
              name="checkmark-circle"
              size={44}
              color={colors.success}
            />
          </View>

          <Text style={styles.successTitle}>Request sent</Text>

          <View style={styles.refPill}>
            <Text style={styles.refLabel}>Mock reference</Text>
            <Text style={styles.refCode}>{confirmation.reference}</Text>
          </View>

          <View style={styles.summaryTable}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Course</Text>
              <Text style={styles.summaryValue}>
                {confirmation.courseName}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>University</Text>
              <Text style={styles.summaryValue}>
                {confirmation.university}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Mode</Text>
              <Text style={styles.summaryValue}>{confirmation.mode}</Text>
            </View>
            <View style={[styles.summaryRow, styles.lastSummaryRow]}>
              <Text style={styles.summaryKey}>Preferred time</Text>
              <Text style={styles.summaryValue}>
                {confirmation.preferredTime}
              </Text>
            </View>
          </View>

          <Button
            label="Back to matches"
            icon="arrow-back"
            onPress={returnToMatches}
          />
        </View>
      </ScrollView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={
        Platform.OS === 'web'
          ? undefined
          : Platform.OS === 'ios'
          ? 'padding'
          : 'height'
      }
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.formScrollContent,
          { paddingBottom: insets.bottom + spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.courseSummaryCard}>
          <View style={styles.courseSummaryInfo}>
            <Text style={styles.courseSummaryLabel}>Selected course</Text>
            <Text style={styles.courseSummaryTitle}>{course.name}</Text>
            <Text style={styles.courseSummaryMeta}>
              {course.university} · {course.country} · ₹{course.tuition}L/yr
            </Text>
          </View>

          <Pressable
            onPress={returnToMatches}
            accessibilityRole="button"
            accessibilityLabel="Change selected course"
            style={({ pressed }) => [
              styles.changeButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.changeButtonText}>Change</Text>
          </Pressable>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Counselling details</Text>

          <Controller
            control={control}
            name="fullName"
            render={({ field: { value, onChange, onBlur } }) => (
              <Field
                label="Full name"
                required
                error={errors.fullName?.message}
                inputProps={{
                  value,
                  onChangeText: onChange,
                  onBlur,
                  placeholder: 'Enter your full name',
                  autoCapitalize: 'words',
                  returnKeyType: 'next',
                }}
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { value, onChange, onBlur } }) => (
              <Field
                label="Email"
                required
                error={errors.email?.message}
                inputProps={{
                  value,
                  onChangeText: onChange,
                  onBlur,
                  placeholder: 'you@example.com',
                  keyboardType: 'email-address',
                  inputMode: 'email',
                  autoCapitalize: 'none',
                  autoCorrect: false,
                  returnKeyType: 'next',
                }}
              />
            )}
          />

          <Controller
            control={control}
            name="mode"
            render={({ field: { value, onChange } }) => (
              <Field label="Mode" required error={errors.mode?.message}>
                <View style={styles.chipWrap}>
                  {COUNSELLING_MODES.map((mode) => (
                    <Chip
                      key={mode}
                      label={mode}
                      selected={value === mode}
                      onPress={() => onChange(mode)}
                      icon={
                        mode === 'Video call'
                          ? 'videocam-outline'
                          : 'people-outline'
                      }
                    />
                  ))}
                </View>
              </Field>
            )}
          />

          <Controller
            control={control}
            name="preferredTime"
            render={({ field: { value, onChange } }) => (
              <Field
                label="Preferred time"
                required
                error={errors.preferredTime?.message}
              >
                <View style={styles.chipWrap}>
                  {PREFERRED_TIMES.map((slot) => (
                    <Chip
                      key={slot}
                      label={slot}
                      selected={value === slot}
                      onPress={() => onChange(slot)}
                    />
                  ))}
                </View>
              </Field>
            )}
          />

          <Controller
            control={control}
            name="message"
            render={({ field: { value, onChange, onBlur } }) => (
              <Field
                label="Message (optional)"
                rightText={`${messageValue.length}/200`}
                error={errors.message?.message}
                inputProps={{
                  value,
                  onChangeText: onChange,
                  onBlur,
                  placeholder: 'Questions about scholarships, deadlines, or entry',
                  multiline: true,
                  maxLength: 200,
                }}
              />
            )}
          />

          <Controller
            control={control}
            name="acceptedDemo"
            render={({ field: { value, onChange } }) => (
              <View style={styles.checkboxWrapper}>
                <Pressable
                  onPress={() => onChange(!value)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: value }}
                  style={styles.checkboxRow}
                >
                  <Ionicons
                    name={value ? 'checkbox' : 'square-outline'}
                    size={22}
                    color={
                      errors.acceptedDemo
                        ? colors.error
                        : value
                        ? colors.primary
                        : colors.textMuted
                    }
                    style={styles.checkboxIcon}
                  />
                  <Text style={styles.checkboxLabel}>
                    I understand this is a demo
                  </Text>
                </Pressable>
                {errors.acceptedDemo?.message ? (
                  <View style={styles.errorRow}>
                    <Ionicons
                      name="alert-circle"
                      size={15}
                      color={colors.error}
                      style={styles.errorIcon}
                    />
                    <Text style={styles.errorText}>
                      {errors.acceptedDemo.message}
                    </Text>
                  </View>
                ) : null}
              </View>
            )}
          />

          <Button
            label="Submit demo request"
            icon="paper-plane-outline"
            onPress={handleSubmit(onSubmit)}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  formScrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  confirmationContainer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  courseSummaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  courseSummaryInfo: {
    flex: 1,
  },
  courseSummaryLabel: {
    ...typography.captionSemibold,
    color: colors.textMuted,
    marginBottom: 2,
  },
  courseSummaryTitle: {
    ...typography.section,
    color: colors.primaryDark,
    marginBottom: 2,
  },
  courseSummaryMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  changeButton: {
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  changeButtonText: {
    ...typography.captionSemibold,
    color: colors.primary,
  },
  pressed: {
    opacity: 0.8,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  formTitle: {
    ...typography.section,
    color: colors.primaryDark,
    marginBottom: spacing.lg,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  checkboxWrapper: {
    marginBottom: spacing.lg,
  },
  checkboxRow: {
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  checkboxIcon: {
    marginRight: spacing.sm,
  },
  checkboxLabel: {
    ...typography.bodySemibold,
    color: colors.text,
    flex: 1,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  errorIcon: {
    marginRight: spacing.xs,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    flex: 1,
  },
  successCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
  },
  successIconCircle: {
    width: 68,
    height: 68,
    borderRadius: radius.chip,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  successTitle: {
    ...typography.title,
    fontSize: 22,
    color: colors.primaryDark,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  refPill: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.input,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  refLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: 2,
  },
  refCode: {
    ...typography.section,
    color: colors.primaryDark,
  },
  summaryTable: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.input,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingBottom: spacing.sm,
    marginBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  lastSummaryRow: {
    paddingBottom: 0,
    marginBottom: 0,
    borderBottomWidth: 0,
  },
  summaryKey: {
    ...typography.caption,
    color: colors.textMuted,
  },
  summaryValue: {
    ...typography.captionSemibold,
    color: colors.text,
    textAlign: 'right',
    flex: 1,
  },
});
