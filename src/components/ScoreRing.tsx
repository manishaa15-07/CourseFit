import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { MatchLabel } from '@/logic/match';
import { colors, radius, spacing, typography } from '@/theme/tokens';

interface ScoreRingProps {
  score: number;
  label: MatchLabel;
  size?: 'sm' | 'lg';
  showLabel?: boolean;
}

function getRingStyle(label: MatchLabel): {
  ringColor: string;
  badgeBg: string;
  badgeTextColor: string;
  icon: keyof typeof Ionicons.glyphMap;
} {
  switch (label) {
    case 'Strong fit':
      return {
        ringColor: colors.success,
        badgeBg: colors.successSoft,
        badgeTextColor: colors.success,
        icon: 'checkmark-circle',
      };
    case 'Possible fit':
      return {
        ringColor: colors.accent,
        badgeBg: colors.warningSoft,
        badgeTextColor: colors.warning,
        icon: 'sparkles',
      };
    case 'Stretch':
      return {
        ringColor: colors.error,
        badgeBg: colors.errorSoft,
        badgeTextColor: colors.error,
        icon: 'trending-up',
      };
  }
}

export function ScoreRing({
  score,
  label,
  size = 'sm',
  showLabel = true,
}: ScoreRingProps) {
  const clampedScore = Math.max(0, Math.min(100, score));
  const dimension = size === 'lg' ? 92 : 60;
  const strokeWidth = size === 'lg' ? 8 : 6;
  const center = dimension / 2;
  const circleRadius = center - strokeWidth / 2;
  const circumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset =
    circumference - (clampedScore / 100) * circumference;

  const visual = getRingStyle(label);

  return (
    <View style={styles.wrapper}>
      <View
        style={[styles.ringContainer, { width: dimension, height: dimension }]}
        accessibilityLabel={`Match score ${clampedScore} out of 100, ${label}`}
      >
        <Svg width={dimension} height={dimension}>
          <Circle
            cx={center}
            cy={center}
            r={circleRadius}
            stroke={colors.border}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={center}
            cy={center}
            r={circleRadius}
            stroke={visual.ringColor}
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="none"
            rotation={-90}
            originX={center}
            originY={center}
          />
        </Svg>
        <View style={styles.scoreOverlay}>
          <Text
            style={[
              styles.scoreValue,
              size === 'lg' ? styles.scoreValueLg : styles.scoreValueSm,
            ]}
          >
            {clampedScore}
          </Text>
          {size === 'lg' ? (
            <Text style={styles.scoreOutOf}>/ 100</Text>
          ) : null}
        </View>
      </View>

      {showLabel ? (
        <View style={[styles.badge, { backgroundColor: visual.badgeBg }]}>
          <Ionicons
            name={visual.icon}
            size={13}
            color={visual.badgeTextColor}
            style={styles.badgeIcon}
          />
          <Text style={[styles.badgeText, { color: visual.badgeTextColor }]}>
            {label}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  ringContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreValue: {
    color: colors.text,
    fontWeight: '700',
  },
  scoreValueSm: {
    fontSize: 16,
    lineHeight: 20,
  },
  scoreValueLg: {
    fontSize: 24,
    lineHeight: 28,
  },
  scoreOutOf: {
    ...typography.caption,
    fontSize: 11,
    color: colors.textMuted,
  },
  badge: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.chip,
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeIcon: {
    marginRight: spacing.xs,
  },
  badgeText: {
    ...typography.captionSemibold,
    fontSize: 12,
  },
});
