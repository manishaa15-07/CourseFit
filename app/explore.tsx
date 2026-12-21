import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { useMemo } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '@/components/Chip';
import { CourseCard } from '@/components/CourseCard';
import { EmptyState } from '@/components/EmptyState';
import {
  COUNTRY_FILTERS,
  COURSES,
  CountryFilter,
  SUBJECT_FILTERS,
  SubjectFilter,
} from '@/data/courses';
import {
  ExploreFilters,
  RankedCourseMatch,
  getRankedMatches,
  hasActiveFilters,
} from '@/logic/filter';
import { StudentProfile } from '@/schemas/profile';
import { useAppStore } from '@/store/useAppStore';
import { colors, layout, radius, spacing, typography } from '@/theme/tokens';

interface ExploreHeaderProps {
  profile: StudentProfile;
  filters: ExploreFilters;
  filtersActive: boolean;
  resultCount: number;
  onEditProfile: () => void;
  onChangeSearch: (value: string) => void;
  onSelectCountry: (country: CountryFilter) => void;
  onSelectSubject: (subject: SubjectFilter) => void;
  onToggleWithinBudget: () => void;
  onClearAll: () => void;
}

function ExploreHeader({
  profile,
  filters,
  filtersActive,
  resultCount,
  onEditProfile,
  onChangeSearch,
  onSelectCountry,
  onSelectSubject,
  onToggleWithinBudget,
  onClearAll,
}: ExploreHeaderProps) {
  return (
    <View style={styles.headerContainer}>
      <View style={styles.profileSummaryCard}>
        <View style={styles.profileSummaryTop}>
          <View style={styles.profileSummaryTextCol}>
            <Text style={styles.profileSummaryHeading}>Active profile</Text>
            <Text style={styles.profileSummaryLine}>
              {profile.studyLevel} · {profile.subject} · {profile.academicScore}
              % · IELTS {profile.ielts.toFixed(1)} · ₹{profile.maxTuition}L/yr ·{' '}
              {profile.country}
            </Text>
          </View>
          <Pressable
            onPress={onEditProfile}
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
            style={({ pressed }) => [
              styles.editButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="create-outline"
              size={16}
              color={colors.primary}
              style={styles.editIcon}
            />
            <Text style={styles.editText}>Edit</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Ionicons
          name="search-outline"
          size={18}
          color={colors.textMuted}
          style={styles.searchIcon}
        />
        <TextInput
          value={filters.searchQuery}
          onChangeText={onChangeSearch}
          placeholder="Search course or university"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          inputMode="search"
          returnKeyType="search"
          style={styles.searchInput}
          accessibilityLabel="Search courses by name or university"
        />
        {filters.searchQuery.length > 0 ? (
          <Pressable
            onPress={() => onChangeSearch('')}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            style={styles.clearSearchButton}
          >
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.filterToolbar}>
        <Chip
          label="Within budget"
          selected={filters.withinBudgetOnly}
          onPress={onToggleWithinBudget}
          icon={
            filters.withinBudgetOnly ? 'checkmark-circle' : 'wallet-outline'
          }
        />
        <Pressable
          onPress={onClearAll}
          disabled={!filtersActive}
          accessibilityRole="button"
          accessibilityLabel="Clear all filters"
          accessibilityState={{ disabled: !filtersActive }}
          style={({ pressed }) => [
            styles.clearAllButton,
            !filtersActive && styles.clearAllDisabled,
            pressed && filtersActive && styles.pressed,
          ]}
        >
          <Ionicons
            name="refresh-outline"
            size={15}
            color={filtersActive ? colors.primary : colors.textMuted}
            style={styles.clearAllIcon}
          />
          <Text
            style={[
              styles.clearAllText,
              !filtersActive && styles.clearAllTextDisabled,
            ]}
          >
            Clear all
          </Text>
        </Pressable>
      </View>

      <View style={styles.filterGroup}>
        <Text style={styles.filterGroupLabel}>Country</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalChips}
        >
          {COUNTRY_FILTERS.map((country) => (
            <Chip
              key={country}
              label={country}
              selected={filters.country === country}
              onPress={() => onSelectCountry(country)}
            />
          ))}
        </ScrollView>
      </View>

      <View style={styles.filterGroup}>
        <Text style={styles.filterGroupLabel}>Subject</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalChips}
        >
          {SUBJECT_FILTERS.map((subject) => (
            <Chip
              key={subject}
              label={subject}
              selected={filters.subject === subject}
              onPress={() => onSelectSubject(subject)}
            />
          ))}
        </ScrollView>
      </View>

      <View style={styles.resultsBar}>
        <Text style={styles.resultsCount}>
          {resultCount} {resultCount === 1 ? 'course' : 'courses'} found
        </Text>
        <Text style={styles.guideCaption}>
          Score is a guide, not an admission prediction
        </Text>
      </View>
    </View>
  );
}

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const profile = useAppStore((s) => s.profile);
  const filters = useAppStore((s) => s.filters);
  const setSearchQuery = useAppStore((s) => s.setSearchQuery);
  const setCountryFilter = useAppStore((s) => s.setCountryFilter);
  const setSubjectFilter = useAppStore((s) => s.setSubjectFilter);
  const toggleWithinBudget = useAppStore((s) => s.toggleWithinBudget);
  const clearFilters = useAppStore((s) => s.clearFilters);

  const matches = useMemo<RankedCourseMatch[]>(() => {
    if (!profile) {
      return [];
    }
    return getRankedMatches(profile, COURSES, filters);
  }, [profile, filters]);

  if (!profile) {
    return <Redirect href="/" />;
  }

  const filtersActive = hasActiveFilters(filters);

  const handleEditProfile = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <FlatList
      style={styles.list}
      data={matches}
      keyExtractor={(item) => item.course.id}
      ListHeaderComponent={
        <ExploreHeader
          profile={profile}
          filters={filters}
          filtersActive={filtersActive}
          resultCount={matches.length}
          onEditProfile={handleEditProfile}
          onChangeSearch={setSearchQuery}
          onSelectCountry={setCountryFilter}
          onSelectSubject={setSubjectFilter}
          onToggleWithinBudget={toggleWithinBudget}
          onClearAll={clearFilters}
        />
      }
      renderItem={({ item }) => (
        <CourseCard
          course={item.course}
          match={item.match}
          onPress={() => router.push(`/course/${item.course.id}`)}
        />
      )}
      ListEmptyComponent={
        <EmptyState
          icon="search-outline"
          title="No courses match these filters"
          description="Try clearing your search or widening the country, subject, or budget filters."
          actionLabel="Clear filters"
          onAction={clearFilters}
        />
      }
      contentContainerStyle={[
        styles.listContent,
        { paddingBottom: insets.bottom + spacing.xl },
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  headerContainer: {
    marginBottom: spacing.sm,
  },
  profileSummaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  profileSummaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  profileSummaryTextCol: {
    flex: 1,
  },
  profileSummaryHeading: {
    ...typography.captionSemibold,
    color: colors.primaryDark,
    marginBottom: spacing.xs,
  },
  profileSummaryLine: {
    ...typography.caption,
    color: colors.textMuted,
  },
  editButton: {
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editIcon: {
    marginRight: spacing.xs,
  },
  editText: {
    ...typography.captionSemibold,
    color: colors.primary,
  },
  pressed: {
    opacity: 0.8,
  },
  searchBox: {
    minHeight: layout.minTouchTarget,
    backgroundColor: colors.surface,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    marginBottom: spacing.md,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    ...typography.body,
    color: colors.text,
  },
  clearSearchButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  clearAllButton: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearAllDisabled: {
    opacity: 0.5,
  },
  clearAllIcon: {
    marginRight: spacing.xs,
  },
  clearAllText: {
    ...typography.captionSemibold,
    color: colors.primary,
  },
  clearAllTextDisabled: {
    color: colors.textMuted,
  },
  filterGroup: {
    marginBottom: spacing.md,
  },
  filterGroupLabel: {
    ...typography.captionSemibold,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  horizontalChips: {
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  resultsBar: {
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  resultsCount: {
    ...typography.section,
    color: colors.primaryDark,
  },
  guideCaption: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
});
