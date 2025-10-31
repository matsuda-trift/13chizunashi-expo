import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { TargetProvider } from '@/hooks/useTarget';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <TargetProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        />
        <StatusBar style="light" backgroundColor={colors.background} />
      </TargetProvider>
    </SafeAreaProvider>
  );
}
