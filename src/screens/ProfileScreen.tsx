import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BackgroundScene, GlassCard, PrimaryButton } from '../components';
import { colors, rarityColors, spacing, type, radius, natureImages } from '../theme';
import { useAuth } from '../context/AuthContext';
import { useCollection } from '../context/CollectionContext';
import type { Rarity } from '../types';

const RARITIES: Rarity[] = ['Common', 'Uncommon', 'Rare', 'Legendary'];

export function ProfileScreen() {
  const { user, signOut, backendEnabled } = useAuth();
  const { streak, stats } = useCollection();

  return (
    <BackgroundScene>
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Streak hero */}
          <View style={styles.hero}>
            <Image source={{ uri: natureImages.fox }} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
            <LinearGradient
              colors={['rgba(20,32,20,0.25)', 'rgba(20,32,20,0.78)']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.heroContent}>
              <Text style={styles.heroWho}>
                {user?.isGuest ? 'Local explorer' : user?.email ?? 'Signed in'}
              </Text>
              <View style={styles.streakRow}>
                <Ionicons name="flame" size={34} color={rarityColors.Legendary} />
                <Text style={styles.streakNumber}>{streak}</Text>
                <Text style={styles.streakUnit}>day streak</Text>
              </View>
              <Text style={styles.heroHint}>Scan something every day to keep it alive.</Text>
            </View>
          </View>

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
          <GlassCard strong style={styles.card}>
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
  hero: {
    height: 190,
    borderRadius: radius.lg,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    marginBottom: spacing.lg,
  },
  heroContent: { padding: spacing.xl },
  heroWho: { ...type.caption, color: 'rgba(255,255,255,0.9)', marginBottom: spacing.xs },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  streakNumber: { ...type.hero, color: colors.white },
  streakUnit: { ...type.heading, color: 'rgba(255,255,255,0.95)', marginBottom: 6 },
  heroHint: { ...type.caption, color: 'rgba(255,255,255,0.85)', marginTop: spacing.xs },
  statRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
  statCard: { flex: 1, alignItems: 'center', padding: spacing.xl },
  statNumber: { ...type.hero, fontSize: 30, color: colors.ink },
  statLabel: { ...type.caption, color: colors.slate },
  card: { padding: spacing.xl, marginBottom: spacing.lg },
  sectionLabel: { ...type.label, color: colors.slate, marginBottom: spacing.md, letterSpacing: 1 },
  rarityRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
  dot: { width: 12, height: 12, borderRadius: 6, marginRight: spacing.md },
  rarityName: { ...type.body, color: colors.ink, flex: 1 },
  rarityCount: { ...type.heading, color: colors.ink },
  privacy: { ...type.body, color: colors.inkSoft },
  signOut: { marginTop: spacing.sm },
  version: { ...type.caption, color: colors.slate, textAlign: 'center', marginTop: spacing.xl },
});
