import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme';

/**
 * The app background. Two modes:
 *  - default: a soft, airy off-white/green wash (clean, photo-forward look).
 *  - `photo`: a full-bleed nature photograph with a gentle scrim, for heroes.
 */
export function BackgroundScene({
  photo,
  style,
  children,
}: {
  /** Kept for API compatibility; no longer tints the plain background. */
  category?: string;
  photo?: string;
  style?: ViewStyle;
  children?: React.ReactNode;
}) {
  if (photo) {
    return (
      <View style={[styles.root, style]}>
        <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
        <LinearGradient
          colors={['rgba(20,32,20,0.28)', 'rgba(20,32,20,0.55)']}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        {children}
      </View>
    );
  }

  return (
    <View style={[styles.rootLight, style]}>
      <LinearGradient
        colors={[colors.bgWarm, colors.bg]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.mossDeep },
  rootLight: { flex: 1, backgroundColor: colors.bg },
});
