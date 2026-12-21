import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';

import { colors, layout, radius, spacing, typography } from '@/theme/tokens';

interface FieldProps {
  label: string;
  required?: boolean;
  hint?: string;
  rightText?: string;
  error?: string;
  children?: ReactNode;
  inputProps?: TextInputProps;
}

export function Field({
  label,
  required = false,
  hint,
  rightText,
  error,
  children,
  inputProps,
}: FieldProps) {
  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.required}> *</Text> : null}
        </Text>
        {rightText ? <Text style={styles.rightText}>{rightText}</Text> : null}
      </View>

      {hint ? <Text style={styles.hint}>{hint}</Text> : null}

      {children ? (
        children
      ) : (
        <TextInput
          placeholderTextColor={colors.textMuted}
          {...inputProps}
          style={[
            styles.input,
            error ? styles.inputError : null,
            inputProps?.multiline ? styles.multilineInput : null,
            inputProps?.style,
          ]}
        />
      )}

      {error ? (
        <View style={styles.errorRow} accessibilityLiveRegion="polite">
          <Ionicons
            name="alert-circle"
            size={15}
            color={colors.error}
            style={styles.errorIcon}
          />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  label: {
    ...typography.bodySemibold,
    color: colors.text,
  },
  required: {
    color: colors.error,
  },
  rightText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  hint: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  input: {
    minHeight: layout.minTouchTarget,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.input,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...typography.body,
    color: colors.text,
  },
  multilineInput: {
    minHeight: 96,
    paddingTop: spacing.md,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: colors.error,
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
});
