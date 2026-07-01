import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BackgroundScene, GlassCard, RarityBadge } from '../components';
import { colors, radius, spacing, type, natureImages } from '../theme';
import { useCollection } from '../context/CollectionContext';
import { CATALOG, CATALOG_BY_KEY } from '../data/catalog';
import type { DiscoveredSpecies } from '../types';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

interface Card {
  key: string;
  commonName: string;
  discovered: boolean;
  species?: DiscoveredSpecies;
  category: string;
}

const CATEGORY_ICON: Record<string, keyof typeof Ionicons.glyphMap> = {
  animal: 'paw-outline',
  insect: 'bug-outline',
  plant: 'leaf-outline',
};

export function CollectionScreen() {
  const navigation = useNavigation<Nav>();
  const { species, speciesByKey } = useCollection();

  const cards = useMemo<Card[]>(() => {
    const catalogCards: Card[] = CATALOG.map((e) => ({
      key: e.speciesKey,
      commonName: e.commonName,
      category: e.category,
      discovered: !!speciesByKey[e.speciesKey],
      species: speciesByKey[e.speciesKey],
    }));

    // Discovered species that aren't part of the curated catalog.
    const extras: Card[] = species
      .filter((s) => !CATALOG_BY_KEY[s.speciesKey])
      .map((s) => ({
        key: s.speciesKey,
        commonName: s.commonName,
        category: s.category,
        discovered: true,
        species: s,
      }));

    return [...catalogCards, ...extras];
  }, [species, speciesByKey]);

  const discoveredCount = cards.filter((c) => c.discovered).length;

  return (
    <BackgroundScene>
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <FlatList
          data={cards}
          keyExtractor={(item) => item.key}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.hero}>
              <Image source={{ uri: natureImages.path }} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
              <LinearGradient
                colors={['rgba(20,32,20,0.15)', 'rgba(20,32,20,0.7)']}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.heroText}>
                <Text style={styles.title}>Field Journal</Text>
                <Text style={styles.subtitle}>
                  {discoveredCount} of {cards.length} species discovered
                </Text>
              </View>
            </View>
          }
          renderItem={({ item }) => (
            <CollectionCard
              card={item}
              onPress={
                item.discovered
                  ? () => navigation.navigate('SpeciesDetail', { speciesKey: item.key })
                  : undefined
              }
            />
          )}
        />
      </SafeAreaView>
    </BackgroundScene>
  );
}

function CollectionCard({ card, onPress }: { card: Card; onPress?: () => void }) {
  const icon = CATEGORY_ICON[card.category] ?? 'leaf-outline';

  if (!card.discovered) {
    return (
      <View style={styles.cardOuter}>
        <View style={[styles.card, styles.locked]}>
          <Ionicons name={icon} size={34} color={colors.mossLight} />
          <Text style={styles.lockedText}>? ? ?</Text>
        </View>
      </View>
    );
  }

  const cover = card.species?.coverPhoto ?? null;

  return (
    <Pressable
      style={styles.cardOuter}
      onPress={onPress}
      android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
    >
      <GlassCard style={styles.card} padded={false} strong>
        <View style={styles.cover}>
          {cover ? (
            <Image source={{ uri: cover }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
          ) : (
            <View style={styles.coverFallback}>
              <Ionicons name={icon} size={34} color={colors.mossDeep} />
            </View>
          )}
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.cardName} numberOfLines={1}>
            {card.commonName}
          </Text>
          {card.species && <RarityBadge rarity={card.species.rarity} small />}
        </View>
      </GlassCard>
    </Pressable>
  );
}

const CARD_HEIGHT = 190;

const styles = StyleSheet.create({
  safe: { flex: 1 },
  hero: {
    height: 152,
    borderRadius: radius.lg,
    overflow: 'hidden',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    justifyContent: 'flex-end',
  },
  heroText: { padding: spacing.lg },
  title: { ...type.hero, fontSize: 28, color: colors.white },
  subtitle: { ...type.caption, color: 'rgba(255,255,255,0.92)', marginTop: 2 },
  list: { paddingHorizontal: spacing.md, paddingBottom: 120 },
  row: { justifyContent: 'space-between' },
  cardOuter: { width: '48%', marginBottom: spacing.md },
  card: { height: CARD_HEIGHT, borderRadius: radius.lg, overflow: 'hidden' },
  cover: { flex: 1, backgroundColor: colors.cardSoft },
  coverFallback: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  cardBody: { padding: spacing.md, gap: 6 },
  cardName: { ...type.heading, fontSize: 15, color: colors.onGlass },
  locked: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.cardSoft,
  },
  lockedText: { ...type.label, color: colors.slate, letterSpacing: 3 },
});
