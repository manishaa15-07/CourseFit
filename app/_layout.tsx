import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { colors, typography } from '@/theme/tokens';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.surface,
          },
          headerTintColor: colors.primaryDark,
          headerTitleStyle: {
            ...typography.section,
            color: colors.text,
          },
          headerShadowVisible: false,
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            headerShown: false,
            title: 'CourseFit',
          }}
        />
        <Stack.Screen
          name="explore"
          options={{
            title: 'Your Matches',
            headerBackTitle: 'Profile',
          }}
        />
        <Stack.Screen
          name="course/[id]"
          options={{
            title: 'Course Details',
            headerBackTitle: 'Matches',
          }}
        />
        <Stack.Screen
          name="request/[id]"
          options={{
            title: 'Request Counselling',
            headerBackTitle: 'Details',
          }}
        />
      </Stack>
    </SafeAreaProvider>
  );
}
