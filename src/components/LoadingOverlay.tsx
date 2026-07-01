import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { colors, type } from '../theme';

/** Full-screen frosted overlay shown while the AI identifies a subject. */
export function LoadingOverlay({ visible, message }: { visible: boolean; message?: string }) {
  if (!visible) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="auto">
      <BlurView intensity={50} tint="light" style={styles.fill}>
        <ActivityIndicator size="large" color={colors.mossDeep} />
        <Text style={styles.text}>{message ?? 'Identifying…'}</Text>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  text: { ...type.heading, color: colors.onGlass, marginTop: 16 },
});
