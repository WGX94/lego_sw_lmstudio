import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StoreProvider } from '../lib/store';
import { C } from '../lib/theme';

export default function Racine() {
  return (
    <StoreProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: C.fond },
          headerTintColor: C.jaune,
          headerTitleStyle: { color: C.texte },
          contentStyle: { backgroundColor: C.fond },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="objet/[id]" options={{ title: 'Fiche' }} />
      </Stack>
    </StoreProvider>
  );
}
