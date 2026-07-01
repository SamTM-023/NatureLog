import React from 'react';
import { StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import { colors, radius } from '../theme';

/**
 * A clean, soft white card — rounded corners, a hairline border, and a gentle
 * drop shadow, floating on the light background.
 *
 * (Props `intensity` / `strong` are kept for API compatibility with earlier
 * glassmorphic callers; `strong` simply uses the most opaque surface.)
 */
export function GlassCard({
  children,
  style,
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
    <View
      style={[
        styles.card,
        { backgroundColor: strong ? colors.card : colors.cardSoft },
        padded && styles.padded,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    shadowColor: colors.cardShadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 3,
  },
  padded: {
    padding: 18,
  },
});
