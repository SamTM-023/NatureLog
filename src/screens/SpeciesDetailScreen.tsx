import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BackgroundScene, GlassCard, PrimaryButton, RarityBadge } from '../components';
import { colors, radius, spacing, type } from '../theme';
import { useCollection } from '../context/CollectionContext';
import type { Sighting } from '../types';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'SpeciesDetail'>;

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function InfoRow({ icon, label, value }: { icon: keyof typeof import('@expo/vector-icons').Ionicons.glyphMap; label: string; value: string }) {
  if (!value) return null;
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={18} color={colors.mossDeep} style={styles.infoIcon} />
      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

function SightingThumb({ sighting }: { sighting: Sighting }) {
  const uri = sighting.photoUrl ?? sighting.photoUri;
  return (
    <View style={styles.thumb}>
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
      ) : (
        <View style={styles.thumbFallback}>
          <Ionicons name="image-outline" size={22} color={colors.slate} />
        </View>
      )}
      <View style={styles.thumbCaption}>
        <Text style={styles.thumbDate}>{formatDate(sighting.createdAt)}</Text>
        {sighting.placeName ? (
          <Text style={styles.thumbPlace} numberOfLines={1}>
            {sighting.placeName}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

export function SpeciesDetailScreen({ route, navigation }: Props) {
  const { speciesKey } = route.params;
  const { speciesByKey } = useCollection();
  const species = speciesByKey[speciesKey];

  if (!species) {
    return (
      <BackgroundScene>
        <SafeAreaView style={styles.missing}>
          <Text style={styles.missingText}>This species isn't in your collection yet.</Text>
          <PrimaryButton label="Go back" onPress={() => navigation.goBack()} style={{ marginTop: spacing.lg }} />
        </SafeAreaView>
      </BackgroundScene>
    );
  }

  const { profile } = species;
  const hero = species.sightings.find((s) => s.photoUrl || s.photoUri);
  const heroUri = hero?.photoUrl ?? hero?.photoUri ?? null;

  return (
    <BackgroundScene category={species.category}>
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <View style={styles.topBar}>
          <Ionicons
            name="chevron-back"
            size={28}
            color={colors.white}
            onPress={() => navigation.goBack()}
          />
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {heroUri && (
            <View style={styles.heroWrap}>
              <Image source={{ uri: heroUri }} style={styles.hero} contentFit="cover" transition={250} />
            </View>
          )}

          <GlassCard strong style={styles.card}>
            <View style={styles.badgeRow}>
              <RarityBadge rarity={species.rarity} />
              <Text style={styles.category}>{species.category.toUpperCase()}</Text>
            </View>
            <Text style={styles.common}>{profile.commonName}</Text>
            <Text style={styles.scientific}>{profile.scientificName}</Text>

            {profile.funFact ? <Text style={styles.funFact}>{profile.funFact}</Text> : null}

            <View style={styles.divider} />

            <InfoRow icon="home-outline" label="Habitat" value={profile.habitat} />
            <InfoRow icon="restaurant-outline" label="Diet" value={profile.diet} />
            <InfoRow icon="resize-outline" label="Average size" value={profile.averageSize} />
            <InfoRow icon="hourglass-outline" label="Lifespan" value={profile.lifespan} />
          </GlassCard>

          {profile.didYouKnow ? (
            <GlassCard style={styles.card}>
              <Text style={styles.sectionLabel}>DID YOU KNOW</Text>
              <Text style={styles.paragraph}>{profile.didYouKnow}</Text>
            </GlassCard>
          ) : null}

          <GlassCard style={styles.card}>
            <Text style={styles.sectionLabel}>
              YOUR SIGHTINGS ({species.sightings.length})
            </Text>
            <View style={styles.gallery}>
              {species.sightings.map((s) => (
                <SightingThumb key={s.id} sighting={s} />
              ))}
            </View>
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </BackgroundScene>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  scroll: { padding: spacing.lg, paddingBottom: 120 },
  heroWrap: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.glassBorder,
    marginBottom: spacing.lg,
  },
  hero: { width: '100%', aspectRatio: 1.3 },
  card: { padding: spacing.xl, marginBottom: spacing.lg },
  badgeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  category: { ...type.caption, color: colors.onGlassSoft, letterSpacing: 1 },
  common: { ...type.journalTitle, color: colors.onGlass, marginTop: spacing.md },
  scientific: { ...type.journalItalic, color: colors.onGlassSoft, marginTop: 2 },
  funFact: { ...type.body, color: colors.onGlass, fontStyle: 'italic', marginTop: spacing.md },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.glassBorder,
    marginVertical: spacing.lg,
  },
  infoRow: { flexDirection: 'row', marginBottom: spacing.md },
  infoIcon: { marginTop: 2, marginRight: spacing.md },
  infoText: { flex: 1 },
  infoLabel: { ...type.caption, color: colors.onGlassSoft, letterSpacing: 0.6 },
  infoValue: { ...type.body, color: colors.onGlass },
  sectionLabel: { ...type.label, color: colors.onGlassSoft, marginBottom: spacing.md, letterSpacing: 1 },
  paragraph: { ...type.body, color: colors.onGlass },
  gallery: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  thumb: {
    width: 96,
    height: 120,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'flex-end',
  },
  thumbFallback: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbCaption: { backgroundColor: 'rgba(0,0,0,0.35)', paddingHorizontal: 6, paddingVertical: 4 },
  thumbDate: { ...type.caption, color: '#fff', fontSize: 11 },
  thumbPlace: { ...type.caption, color: 'rgba(255,255,255,0.85)', fontSize: 10 },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  missingText: { ...type.body, color: colors.white, textAlign: 'center' },
});
