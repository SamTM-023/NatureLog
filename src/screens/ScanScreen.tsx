import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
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
import type { LocationInfo, MediaType } from '../types';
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

const SUPPORTED: MediaType[] = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

/** Sniff the image type from the leading base64 magic bytes. */
function sniffMediaType(base64: string): MediaType | null {
  if (base64.startsWith('/9j/')) return 'image/jpeg';
  if (base64.startsWith('iVBORw0KGgo')) return 'image/png';
  if (base64.startsWith('R0lGOD')) return 'image/gif';
  if (base64.startsWith('UklGR')) return 'image/webp';
  return null;
}

/**
 * Get clean base64 image data + its media type from a captured photo.
 *
 * On the web, `takePictureAsync` returns the image as a data URL
 * (`data:image/webp;base64,....`) — sometimes in `uri`, sometimes even in the
 * `base64` field. We must strip that prefix before sending to the API, or the
 * base64 fails to decode (HTTP 400). This handles either field robustly.
 */
function extractImage(
  photo: { base64?: string | null; uri?: string } | undefined,
): { base64: string; mediaType: MediaType } | null {
  const candidate = photo?.base64 || photo?.uri || '';
  if (!candidate) return null;

  let mediaType: MediaType = 'image/jpeg';
  let data = candidate;

  // If either field is a data URL, split off the prefix and read the mime type.
  const m = candidate.match(/^data:(image\/[a-z0-9.+-]+)?;base64,(.*)$/i);
  if (m) {
    if (m[1] && SUPPORTED.includes(m[1].toLowerCase() as MediaType)) {
      mediaType = m[1].toLowerCase() as MediaType;
    }
    data = m[2];
  }

  // Remove any stray whitespace/newlines that would break decoding.
  data = data.replace(/\s/g, '');
  if (!data) return null;

  // Trust the actual bytes over any declared type.
  const sniffed = sniffMediaType(data);
  if (sniffed) mediaType = sniffed;

  return { base64: data, mediaType };
}

export function ScanScreen() {
  const navigation = useNavigation<Nav>();
  const { streak } = useCollection();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const capture = async () => {
    if (!cameraRef.current || busy) return;
    setError(null);

    if (!isAIConfigured) {
      setError('AI is not configured on this deployment. The Gemini API key is missing.');
      return;
    }

    setBusy(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.5 });
      const image = extractImage(photo);
      if (!image) throw new Error('Could not read the captured photo. Try again.');

      const location = await getLocation();
      const result = await identifySpecies(image.base64, image.mediaType);

      navigation.navigate('Result', {
        result,
        photoUri: photo?.uri ?? '',
        base64: image.base64,
        mediaType: image.mediaType,
        location,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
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
          {error && (
            <Pressable onPress={() => setError(null)} style={styles.errorWrap}>
              <GlassCard strong style={styles.errorCard}>
                <Ionicons name="alert-circle-outline" size={20} color={colors.danger} />
                <Text style={styles.errorText}>{error}</Text>
                <Text style={styles.errorDismiss}>Tap to dismiss</Text>
              </GlassCard>
            </Pressable>
          )}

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
  errorWrap: { width: '86%', marginBottom: spacing.lg },
  errorCard: { alignItems: 'center', padding: spacing.lg, gap: 6 },
  errorText: { ...type.body, color: colors.onGlass, textAlign: 'center' },
  errorDismiss: { ...type.caption, color: colors.onGlassSoft },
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
