import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { sceneGradients } from '../theme';

/**
 * Full-bleed nature "scene" that the glass panels float over. Uses a soft
 * organic gradient (keyed by subject category) instead of a solid color.
 *
 * To use real full-bleed photography instead, drop an <ImageBackground> here
 * behind the gradient — the rest of the UI already assumes a live scene.
 */
export function BackgroundScene({
  category = 'default',
  style,
  children,
}: {
  category?: keyof typeof sceneGradients | string;
  style?: ViewStyle;
  children?: React.ReactNode;
}) {
  const gradient = sceneGradients[category] ?? sceneGradients.default;

  return (
    <View style={[styles.root, style]}>
      <LinearGradient colors={gradient} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={StyleSheet.absoluteFill} />
      {/* faint light streaks, like sun through a window */}
      <LinearGradient
        colors={['rgba(255,255,255,0.18)', 'rgba(255,255,255,0)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.6, y: 0.5 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#8BA9B6' },
});
