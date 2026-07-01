import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BackgroundScene, GlassCard, PrimaryButton } from '../components';
import { colors, rarityColors, radius, spacing, type } from '../theme';
import { useAuth } from '../context/AuthContext';
import { useCollection } from '../context/CollectionContext';
import type { Rarity } from '../types';

const RARITIES: Rarity[] = ['Common', 'Uncommon', 'Rare', 'Legendary'];

export function ProfileScreen() {
  const { user, signOut, backendEnabled } = useAuth();
  const { streak, stats } = useCollection();

  return (
    <BackgroundScene category="animal">
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.email}>
            {user?.isGuest ? 'Local explorer (no account)' : user?.email ?? 'Signed in'}
          </Text>

          {/* Streak */}
          <GlassCard strong style={styles.streakCard}>
            <View style={styles.streakLeft}>
              <Ionicons name="flame" size={40} color={rarityColors.Legendary} />
            </View>
            <View>
              <Text style={styles.streakNumber}>{streak}</Text>
              <Text style={styles.streakLabel}>
                day streak · scan daily to keep it alive
              </Text>
            </View>
          </GlassCard>

          {/* Stats */}
          <View style={styles.statRow}>
            <GlassCard style={styles.statCard} strong>
              <Text style={styles.statNumber}>{stats.uniqueSpecies}</Text>
              <Text style={styles.statLabel}>Species</Text>
            </GlassCard>
            <GlassCard style={styles.statCard} strong>
              <Text style={styles.statNumber}>{stats.totalSightings}</Text>
              <Text style={styles.statLabel}>Sightings</Text>
            </GlassCard>
          </View>

          {/* Rarity breakdown */}
          <GlassCard strong style={styles.card}>
            <Text style={styles.sectionLabel}>COLLECTION BY RARITY</Text>
            {RARITIES.map((r) => (
              <View key={r} style={styles.rarityRow}>
                <View style={[styles.dot, { backgroundColor: rarityColors[r] }]} />
                <Text style={styles.rarityName}>{r}</Text>
                <Text style={styles.rarityCount}>{stats.byRarity[r] ?? 0}</Text>
              </View>
            ))}
          </GlassCard>

          {/* Privacy */}
          <GlassCard style={styles.card}>
            <Text style={styles.sectionLabel}>PRIVACY</Text>
            <Text style={styles.privacy}>
              NatureLog uses your camera to identify wildlife and your location to record where a
              sighting was made. Location is optional — deny it and scanning still works. Photos and
              sightings are stored to your account.
            </Text>
          </GlassCard>

          {backendEnabled && (
            <PrimaryButton
              label="Sign out"
              variant="ghost"
              onPress={signOut}
              style={styles.signOut}
            />
          )}

          <Text style={styles.version}>NatureLog · prototype</Text>
        </ScrollView>
      </SafeAreaView>
    </BackgroundScene>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: spacing.lg, paddingBottom: 120 },
  title: { ...type.hero, fontSize: 30, color: colors.white },
  email: { ...type.caption, color: 'rgba(255,255,255,0.9)', marginTop: 2, marginBottom: spacing.lg },
  streakCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
    marginBottom: spacing.lg,
  },
  streakLeft: { alignItems: 'center', justifyContent: 'center' },
  streakNumber: { ...type.hero, color: colors.onGlass },
  streakLabel: { ...type.caption, color: colors.onGlassSoft, maxWidth: 200 },
  statRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
  statCard: { flex: 1, alignItems: 'center', padding: spacing.xl },
  statNumber: { ...type.hero, fontSize: 30, color: colors.onGlass },
  statLabel: { ...type.caption, color: colors.onGlassSoft },
  card: { padding: spacing.xl, marginBottom: spacing.lg },
  sectionLabel: { ...type.label, color: colors.onGlassSoft, marginBottom: spacing.md, letterSpacing: 1 },
  rarityRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
  dot: { width: 12, height: 12, borderRadius: 6, marginRight: spacing.md },
  rarityName: { ...type.body, color: colors.onGlass, flex: 1 },
  rarityCount: { ...type.heading, color: colors.onGlass },
  privacy: { ...type.body, color: colors.onGlass },
  signOut: { marginTop: spacing.sm },
  version: { ...type.caption, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginTop: spacing.xl },
});
