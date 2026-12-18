import React from 'react';
import { Modal, View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useGame } from '../game/GameContext';
import { t } from '../game/i18n';

export default function AdOverlay({ remainingMs }: { remainingMs: number | null }) {
  const { lang } = useGame();
  if (remainingMs == null) return null;
  return (
    <Modal transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <ActivityIndicator color="#EAB308" size="large" />
          <Text style={styles.title}>{t(lang, 'adPlaying')}</Text>
          <Text style={styles.count}>{(remainingMs / 1000).toFixed(1)}</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#171A21',
    borderColor: '#242830',
    borderWidth: 1,
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    gap: 12,
    minWidth: 220,
  },
  title: { color: '#F3F4F6', fontSize: 15, fontWeight: '600' },
  count: { color: '#9CA3AF', fontSize: 22, fontVariant: ['tabular-nums'] },
});
