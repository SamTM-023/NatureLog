import React from 'react';
import { StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import { BlurView } from 'expo-blur';
import { colors, radius } from '../theme';

/**
 * A frosted, translucent glass panel: background blur + low-opacity white
 * overlay, a thin light border (like rain-streaked glass), and a soft drop
 * shadow for depth.
 */
export function GlassCard({
  children,
  style,
  intensity = 40,
  strong = false,
  padded = true,
}: {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  strong?: boolean;
  padded?: boolean;
}) {
  return (
    <View style={[styles.shadow, style]}>
      <BlurView intensity={intensity} tint="light" style={styles.blur}>
        <View
          style={[
            styles.overlay,
            { backgroundColor: strong ? colors.glassFillStrong : colors.glassFill },
            padded && styles.padded,
          ]}
        >
          {children}
        </View>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    borderRadius: radius.lg,
    shadowColor: colors.glassShadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.9,
    shadowRadius: 18,
    elevation: 6,
  },
  blur: {
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  overlay: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  padded: {
    padding: 18,
  },
});
