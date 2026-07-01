import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import { supabase } from '../lib/supabase';
import { isSupabaseConfigured } from '../config/env';

export interface AuthUser {
  id: string;
  email: string | null;
  isGuest?: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  initializing: boolean;
  backendEnabled: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  signInWithApple: () => Promise<void>;
  signOut: () => Promise<void>;
}

const GUEST: AuthUser = { id: 'local-guest', email: null, isGuest: true };

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let mounted = true;

    // No backend configured → run in local guest mode so the app is usable.
    if (!supabase) {
      setUser(GUEST);
      setInitializing(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const s = data.session;
      setUser(s ? { id: s.user.id, email: s.user.email ?? null } : null);
      setInitializing(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session ? { id: session.user.id, email: session.user.email ?? null } : null);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      initializing,
      backendEnabled: isSupabaseConfigured,

      async signInWithEmail(email, password) {
        if (!supabase) throw new Error('Backend not configured.');
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      },

      async signUpWithEmail(email, password) {
        if (!supabase) throw new Error('Backend not configured.');
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
      },

      async signInWithApple() {
        if (!supabase) throw new Error('Backend not configured.');
        if (Platform.OS !== 'ios') throw new Error('Apple Sign-In is only available on iOS.');
        const available = await AppleAuthentication.isAvailableAsync();
        if (!available) throw new Error('Apple Sign-In is not available on this device.');

        const credential = await AppleAuthentication.signInAsync({
          requestedScopes: [
            AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
            AppleAuthentication.AppleAuthenticationScope.EMAIL,
          ],
        });
        if (!credential.identityToken) throw new Error('No identity token returned from Apple.');

        const { error } = await supabase.auth.signInWithIdToken({
          provider: 'apple',
          token: credential.identityToken,
        });
        if (error) throw error;
      },

      async signOut() {
        if (supabase) {
          await supabase.auth.signOut();
        } else {
          setUser(GUEST);
        }
      },
    }),
    [user, initializing],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
