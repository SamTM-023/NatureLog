import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors, type } from '../theme';
import { useAuth } from '../context/AuthContext';
import { BackgroundScene } from '../components';
import type { RootStackParamList } from './types';
import { TabNavigator } from './TabNavigator';
import { AuthScreen } from '../screens/AuthScreen';
import { ResultScreen } from '../screens/ResultScreen';
import { SpeciesDetailScreen } from '../screens/SpeciesDetailScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: 'transparent' },
};

function Splash() {
  return (
    <BackgroundScene>
      <View style={styles.splash}>
        <Text style={styles.brand}>NatureLog</Text>
        <ActivityIndicator color={colors.mossDeep} style={{ marginTop: 16 }} />
      </View>
    </BackgroundScene>
  );
}

export function RootNavigator() {
  const { user, initializing } = useAuth();

  if (initializing) return <Splash />;

  return (
    <NavigationContainer theme={navTheme}>
      {user ? (
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: 'transparent' },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="Tabs" component={TabNavigator} />
          <Stack.Screen name="Result" component={ResultScreen} />
          <Stack.Screen name="SpeciesDetail" component={SpeciesDetailScreen} />
        </Stack.Navigator>
      ) : (
        <AuthScreen />
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  brand: { ...type.hero, color: colors.mossDeep },
});
