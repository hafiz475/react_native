import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SIZES } from '../constants/theme';

export const SplashScreen = () => {
  const pulseAnim = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.0,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.4,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0F0C20', COLORS.background]}
        style={styles.gradient}
      >
        <Animated.View style={[styles.logoContainer, { opacity: pulseAnim }]}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>⏰</Text>
          </View>
        </Animated.View>

        <Text style={styles.title}>SMART WAKE</Text>
        <Text style={styles.subtitle}>Get up. Move. Awake.</Text>

        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Syncing wake profiles...</Text>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SIZES.base * 4,
  },
  logoContainer: {
    marginBottom: SIZES.base * 4,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  logoText: {
    fontSize: 48,
  },
  title: {
    color: '#FFFFFF',
    fontSize: SIZES.fontExtraLarge + 4,
    fontWeight: '900',
    letterSpacing: 2,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMedium,
    marginTop: SIZES.base,
    letterSpacing: 1,
  },
  loaderContainer: {
    position: 'absolute',
    bottom: 80,
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.textMuted,
    fontSize: SIZES.fontSmall,
    marginTop: SIZES.base * 2,
    letterSpacing: 0.5,
  },
});

export default SplashScreen;
