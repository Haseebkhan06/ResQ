import { Stack } from 'expo-router';

export default function SettingsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="emergency-contacts" />
      <Stack.Screen name="safety-guide" />
      <Stack.Screen name="emergency-information" />
      <Stack.Screen name="data-privacy" />
      <Stack.Screen name="stored-offline-data" />
      <Stack.Screen name="help-support" />
      <Stack.Screen name="about-resq" />
    </Stack>
  );
}