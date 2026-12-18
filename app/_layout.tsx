import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { GameProvider, useGame } from '../game/GameContext';

function Inner() {
  const { ready } = useGame();
  if (!ready) return null;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}

export default function RootLayout() {
  useFrameworkReady();

  return (
    <GameProvider>
      <>
        <Inner />
        <StatusBar style="light" />
      </>
    </GameProvider>
  );
}
