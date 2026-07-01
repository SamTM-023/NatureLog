import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackgroundScene, GlassCard, PrimaryButton } from '../components';
import { colors, radius, spacing, type, natureImages } from '../theme';
import { useAuth } from '../context/AuthContext';

export function AuthScreen() {
  const { signInWithEmail, signUpWithEmail, signInWithApple } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    setNotice(null);
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signup') {
        await signUpWithEmail(email.trim(), password);
        setNotice('Account created. Check your email if confirmation is required, then sign in.');
        setMode('signin');
      } else {
        await signInWithEmail(email.trim(), password);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };

  const apple = async () => {
    setError(null);
    setBusy(true);
    try {
      await signInWithApple();
    } catch (e) {
      // User cancellation shouldn't read as an error.
      const msg = e instanceof Error ? e.message : 'Apple Sign-In failed.';
      if (!/cancel/i.test(msg)) setError(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <BackgroundScene photo={natureImages.forest}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.header}>
              <Text style={styles.brand}>NatureLog</Text>
              <Text style={styles.tagline}>A field journal for the wild things you find.</Text>
            </View>

            <GlassCard strong style={styles.card}>
              <Text style={styles.cardTitle}>
                {mode === 'signin' ? 'Welcome back' : 'Create your journal'}
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor={colors.onGlassSoft}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor={colors.onGlassSoft}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />

              {error && <Text style={styles.error}>{error}</Text>}
              {notice && <Text style={styles.notice}>{notice}</Text>}

              <PrimaryButton
                label={mode === 'signin' ? 'Sign in' : 'Sign up'}
                onPress={submit}
                loading={busy}
                style={{ marginTop: spacing.sm }}
              />

              <Text
                style={styles.toggle}
                onPress={() => {
                  setError(null);
                  setNotice(null);
                  setMode(mode === 'signin' ? 'signup' : 'signin');
                }}
              >
                {mode === 'signin'
                  ? "Don't have an account? Sign up"
                  : 'Already have an account? Sign in'}
              </Text>

              {Platform.OS === 'ios' && (
                <View style={styles.appleWrap}>
                  <AppleAuthentication.AppleAuthenticationButton
                    buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
                    buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                    cornerRadius={radius.pill}
                    style={styles.appleButton}
                    onPress={apple}
                  />
                </View>
              )}
            </GlassCard>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </BackgroundScene>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
  header: { alignItems: 'center', marginBottom: spacing.xl },
  brand: { ...type.hero, color: colors.white },
  tagline: { ...type.body, color: 'rgba(255,255,255,0.9)', marginTop: spacing.sm, textAlign: 'center' },
  card: { padding: spacing.xl },
  cardTitle: { ...type.title, color: colors.onGlass, marginBottom: spacing.lg },
  input: {
    ...type.body,
    color: colors.ink,
    backgroundColor: colors.cardSoft,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    height: 50,
    marginBottom: spacing.md,
  },
  error: { ...type.caption, color: colors.danger, marginBottom: spacing.sm },
  notice: { ...type.caption, color: colors.mossDeep, marginBottom: spacing.sm },
  toggle: { ...type.caption, color: colors.mossDeep, textAlign: 'center', marginTop: spacing.lg },
  appleWrap: { marginTop: spacing.lg },
  appleButton: { height: 50, width: '100%' },
});
