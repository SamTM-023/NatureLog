import React, { useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard, LoadingOverlay, PrimaryButton, BackgroundScene } from '../components';
import { colors, radius, rarityColors, spacing, type } from '../theme';
import { identifySpecies } from '../lib/identify';
import { isAIConfigured } from '../config/env';
import { useCollection } from '../context/CollectionContext';
import type { LocationInfo } from '../types';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

/** Best-effort location; never blocks the scan if denied or slow. */
async function getLocation(): Promise<LocationInfo | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return null;
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    let placeName: string | null = null;
    try {
      const places = await Location.reverseGeocodeAsync(pos.coords);
      const p = places[0];
      if (p) placeName = [p.city ?? p.subregion, p.region].filter(Boolean).join(', ') || null;
    } catch {
      /* reverse geocode is optional */
    }
    return { latitude: pos.coords.latitude, longitude: pos.coords.longitude, placeName };
  } catch {
    return null;
  }
}

export function ScanScreen() {
  const navigation = useNavigation<Nav>();
  const { streak } = useCollection();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [busy, setBusy] = useState(false);

  const capture = async () => {
    if (!cameraRef.current || busy) return;

    if (!isAIConfigured) {
      Alert.alert(
        'AI not configured',
        'Add EXPO_PUBLIC_GEMINI_API_KEY to enable identification. Get a free key at aistudio.google.com/apikey.',
      );
      return;
    }

    setBusy(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.5 });
      if (!photo?.base64) throw new Error('Could not read the captured photo.');

      const location = await getLocation();
      const result = await identifySpecies(photo.base64, 'image/jpeg');

      navigation.navigate('Result', {
        result,
        photoUri: photo.uri,
        base64: photo.base64,
        mediaType: 'image/jpeg',
        location,
      });
    } catch (e) {
      Alert.alert('Identification failed', e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  // Permission still loading.
  if (!permission) {
    return <BackgroundScene />;
  }

  // Permission not granted yet.
  if (!permission.granted) {
    return (
      <BackgroundScene category="animal">
        <SafeAreaView style={styles.permitSafe}>
          <GlassCard strong style={styles.permitCard}>
            <Ionicons name="camera-outline" size={40} color={colors.mossDeep} />
            <Text style={styles.permitTitle}>Camera access</Text>
            <Text style={styles.permitBody}>
              NatureLog uses your camera to photograph and identify wildlife you find. Photos are
              saved to your collection.
            </Text>
            <PrimaryButton label="Enable camera" onPress={requestPermission} style={{ marginTop: spacing.lg }} />
          </GlassCard>
        </SafeAreaView>
      </BackgroundScene>
    );
  }

  return (
    <View style={styles.root}>
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" />

      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        <View style={styles.topRow}>
          <GlassCard style={styles.streakPill} padded={false}>
            <View style={styles.streakInner}>
              <Ionicons name="flame" size={18} color={rarityColors.Legendary} />
              <Text style={styles.streakText}>
                {streak} day{streak === 1 ? '' : 's'}
              </Text>
            </View>
          </GlassCard>
        </View>

        <View style={styles.bottom} pointerEvents="box-none">
          <Text style={styles.hint}>Point at an animal, insect, or plant</Text>
          <Pressable
            onPress={capture}
            disabled={busy}
            style={({ pressed }) => [styles.shutter, pressed && { transform: [{ scale: 0.94 }] }]}
          >
            <View style={styles.shutterInner} />
          </Pressable>
        </View>
      </SafeAreaView>

      <LoadingOverlay visible={busy} message="Reading the field marks…" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  overlay: { flex: 1, justifyContent: 'space-between' },
  topRow: { flexDirection: 'row', justifyContent: 'center', paddingTop: spacing.sm },
  streakPill: { borderRadius: radius.pill },
  streakInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: 6,
  },
  streakText: { ...type.label, color: colors.onGlass },
  bottom: { alignItems: 'center', paddingBottom: spacing.xxl + 60 },
  hint: {
    ...type.caption,
    color: '#fff',
    marginBottom: spacing.lg,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowRadius: 6,
  },
  shutter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
  },
  permitSafe: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  permitCard: { alignItems: 'center', padding: spacing.xl },
  permitTitle: { ...type.title, color: colors.onGlass, marginTop: spacing.md },
  permitBody: { ...type.body, color: colors.onGlassSoft, textAlign: 'center', marginTop: spacing.sm },
});
