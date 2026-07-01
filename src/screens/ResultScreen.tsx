import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BackgroundScene, GlassCard, PrimaryButton, RarityBadge } from '../components';
import { colors, radius, spacing, type } from '../theme';
import { useCollection } from '../context/CollectionContext';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Result'>;

export function ResultScreen({ route, navigation }: Props) {
  const { result, photoUri, base64, mediaType, location } = route.params;
  const { addSighting } = useCollection();
  const [saving, setSaving] = useState(false);

  const confidencePct = Math.round(result.confidence * 100);

  const save = async () => {
    setSaving(true);
    try {
      await addSighting({ result, photoUri, base64, mediaType, location });
      navigation.navigate('Tabs', { screen: 'Collection' });
    } catch {
      setSaving(false);
    }
  };

  // --- Could-not-identify state ---
  if (!result.identified) {
    return (
      <BackgroundScene category={result.category}>
        <SafeAreaView style={styles.safe}>
          <View style={styles.centered}>
            <GlassCard strong style={styles.retryCard}>
              <Ionicons name="help-circle-outline" size={44} color={colors.mossDeep} />
              <Text style={styles.retryTitle}>Hmm, not sure about that one</Text>
              <Text style={styles.retryBody}>
                Try again with the subject centered, in focus, and well lit. Getting closer helps a
                lot.
              </Text>
              <PrimaryButton
                label="Try another photo"
                onPress={() => navigation.goBack()}
                style={{ marginTop: spacing.lg }}
              />
            </GlassCard>
          </View>
        </SafeAreaView>
      </BackgroundScene>
    );
  }

  return (
    <BackgroundScene category={result.category}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.photoWrap}>
            <Image source={{ uri: photoUri }} style={styles.photo} contentFit="cover" transition={250} />
          </View>

          <GlassCard strong style={styles.card}>
            <View style={styles.badgeRow}>
              <RarityBadge rarity={result.rarity} />
              <Text style={styles.category}>{result.category.toUpperCase()}</Text>
            </View>

            <Text style={styles.common}>{result.commonName}</Text>
            <Text style={styles.scientific}>{result.scientificName}</Text>

            <View style={styles.confidenceRow}>
              <View style={styles.confidenceTrack}>
                <View style={[styles.confidenceFill, { width: `${confidencePct}%` }]} />
              </View>
              <Text style={styles.confidenceText}>{confidencePct}% match</Text>
            </View>

            <View style={styles.funFact}>
              <Ionicons name="sparkles-outline" size={16} color={colors.mossDeep} />
              <Text style={styles.funFactText}>{result.funFact}</Text>
            </View>
          </GlassCard>

          <PrimaryButton
            label="Add to Collection"
            onPress={save}
            loading={saving}
            style={styles.addButton}
          />
          <PrimaryButton
            label="Discard"
            variant="ghost"
            onPress={() => navigation.goBack()}
            style={{ marginTop: spacing.md }}
          />
        </ScrollView>
      </SafeAreaView>
    </BackgroundScene>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  photoWrap: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.glassBorder,
    marginBottom: spacing.lg,
    shadowColor: colors.glassShadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.8,
    shadowRadius: 16,
  },
  photo: { width: '100%', aspectRatio: 1 },
  card: { padding: spacing.xl },
  badgeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  category: { ...type.caption, color: colors.onGlassSoft, letterSpacing: 1 },
  common: { ...type.journalTitle, color: colors.onGlass, marginTop: spacing.md },
  scientific: { ...type.journalItalic, color: colors.onGlassSoft, marginTop: 2 },
  confidenceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.lg },
  confidenceTrack: {
    flex: 1,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.5)',
    overflow: 'hidden',
  },
  confidenceFill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.moss },
  confidenceText: { ...type.caption, color: colors.onGlass },
  funFact: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.glassBorder,
  },
  funFactText: { ...type.body, color: colors.onGlass, flex: 1, fontStyle: 'italic' },
  addButton: { marginTop: spacing.xl },
  retryCard: { alignItems: 'center', padding: spacing.xl },
  retryTitle: { ...type.title, color: colors.onGlass, marginTop: spacing.md, textAlign: 'center' },
  retryBody: { ...type.body, color: colors.onGlassSoft, textAlign: 'center', marginTop: spacing.sm },
});
