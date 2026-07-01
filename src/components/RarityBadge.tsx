import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { rarityColors, radius, type } from '../theme';
import type { Rarity } from '../types';

export function RarityBadge({ rarity, small = false }: { rarity: Rarity; small?: boolean }) {
  const color = rarityColors[rarity];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: color },
        small ? styles.small : styles.regular,
      ]}
    >
      <Text style={[styles.text, small && styles.textSmall]}>{rarity.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  regular: { paddingHorizontal: 14, paddingVertical: 6 },
  small: { paddingHorizontal: 9, paddingVertical: 3 },
  text: { ...type.label, color: '#fff', letterSpacing: 1 },
  textSmall: { fontSize: 10, letterSpacing: 0.8 },
});
