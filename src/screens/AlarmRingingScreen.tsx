import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Vibration, Animated, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Accelerometer } from 'expo-sensors';
import { Audio } from 'expo-av';
import { RootState, AppDispatch } from '../redux/store';
import { clearRingingAlarm, saveSessionThunk } from '../redux/alarmSlice';
import { emitRingingStop, emitSessionCompleted } from '../services/socket';
import { calculateMovementDelta, resetMovementFilter } from '../sensors/movementTracker';
import { COLORS, SIZES } from '../constants/theme';
import { LinearGradient } from 'expo-linear-gradient';

export const AlarmRingingScreen = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { ringingAlarm } = useSelector((state: RootState) => state.alarms);

  const [score, setScore] = useState(0);
  const [accelerometerAvailable, setAccelerometerAvailable] = useState(true);
  const triggerTimeRef = useRef(new Date());

  // Animation values
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Refs for audio and sensors
  const soundRef = useRef<Audio.Sound | null>(null);
  const subscriptionRef = useRef<any>(null);

  const threshold = ringingAlarm?.movementThreshold || 100;

  // 1. Setup Animations
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1.0,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  // Update progress animation when score changes
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: Math.min(1, score / threshold),
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [score, threshold, progressAnim]);

  // 2. Play Sound & Vibration
  useEffect(() => {
    let active = true;

    const startMedia = async () => {
      // Start vibration pattern: [delay, vibrate, sleep, vibrate...]
      Vibration.vibrate([1000, 1000, 1000, 1000], true);

      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: true,
          playThroughEarpieceAndroid: false,
          staysActiveInBackground: true,
        });

        const soundObject = new Audio.Sound();
        soundRef.current = soundObject;

        // Try playing sound. Fallback to network URL if local file fails or doesn't exist
        try {
          await soundObject.loadAsync({ uri: 'https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg' });
        } catch (e) {
          console.log('Could not load online audio, using fallback silent mode.');
        }
        
        if (active) {
          await soundObject.setIsLoopingAsync(true);
          await soundObject.playAsync();
        }
      } catch (error) {
        console.error('Audio startup failed:', error);
      }
    };

    startMedia();

    return () => {
      active = false;
      Vibration.cancel();
      if (soundRef.current) {
        soundRef.current.stopAsync().catch(() => {});
        soundRef.current.unloadAsync().catch(() => {});
        soundRef.current = null;
      }
    };
  }, []);

  // 3. Accelerometer Subscription
  useEffect(() => {
    resetMovementFilter();
    Accelerometer.setUpdateInterval(100);

    const checkAvailability = async () => {
      const isAvail = await Accelerometer.isAvailableAsync();
      setAccelerometerAvailable(isAvail);

      if (isAvail) {
        subscriptionRef.current = Accelerometer.addListener(({ x, y, z }) => {
          const delta = calculateMovementDelta(x, y, z);
          // If delta is significant (e.g. shaking), accumulate it
          if (delta > 0.15) {
            setScore((prev) => {
              const next = prev + Math.round(delta * 12);
              return next;
            });
          }
        });
      }
    };

    checkAvailability();

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
        subscriptionRef.current = null;
      }
    };
  }, []);

  // 4. Check for Alarm Stop Condition
  useEffect(() => {
    if (score >= threshold) {
      handleStopAlarm();
    }
  }, [score, threshold]);

  const handleStopAlarm = async () => {
    // 1. Cancel Media
    Vibration.cancel();
    if (soundRef.current) {
      await soundRef.current.stopAsync().catch(() => {});
      await soundRef.current.unloadAsync().catch(() => {});
      soundRef.current = null;
    }

    // 2. Log Session to Database
    const stopTime = new Date();
    if (ringingAlarm) {
      dispatch(
        saveSessionThunk({
          alarmId: ringingAlarm._id,
          triggeredAt: triggerTimeRef.current.toISOString(),
          stoppedAt: stopTime.toISOString(),
          movementScore: score,
        })
      );

      // 3. Socket broadcast updates
      if (user?._id) {
        emitRingingStop(user._id, ringingAlarm._id);
        emitSessionCompleted(user._id);
      }
    }

    // 4. Clear Ringing State
    dispatch(clearRingingAlarm());
  };

  // Developer Helper: Manual shake click
  const simulateShake = () => {
    setScore((prev) => prev + 15);
  };

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1E112A', '#0D0814']} style={styles.gradient}>
        
        {/* Animated Breathing Wake Title */}
        <Animated.View style={[styles.headerContainer, { transform: [{ scale: pulseAnim }] }]}>
          <Text style={styles.bell}>🔔</Text>
          <Text style={styles.alarmTitle}>WAKE UP!</Text>
          <Text style={styles.alarmSubtitle}>Dynamic Movement Required</Text>
        </Animated.View>

        {/* Circular Progress & Score display */}
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreTitle}>Movement Score</Text>
          <Text style={styles.scoreBig}>{score} <Text style={styles.scoreSlash}>/ {threshold}</Text></Text>
          
          {/* Progress bar wrapper */}
          <View style={styles.progressBarWrapper}>
            <Animated.View style={[styles.progressBarFill, { width: progressWidth }]} />
          </View>

          <Text style={styles.sensorStatus}>
            {accelerometerAvailable ? '✓ Accelerometer Listening' : '⚠ Using Manual Simulator Mode'}
          </Text>
        </View>

        <Text style={styles.actionPrompt}>Shake the phone vigorously to stop the alarm!</Text>

        {/* Fallback Simulator Shake Trigger */}
        <TouchableOpacity style={styles.shakeButton} onPress={simulateShake} activeOpacity={0.8}>
          <LinearGradient
            colors={[COLORS.primary, COLORS.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.shakeBtnGradient}
          >
            <Text style={styles.shakeBtnText}>⚡ SIMULATE PHYSICAL MOTION (+15 Score)</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Remote Shutoff info */}
        <Text style={styles.remoteNote}>
          Synchronization active. Silencing this will update all connected devices.
        </Text>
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
    justifyContent: 'space-between',
    paddingVertical: SIZES.base * 8,
    paddingHorizontal: SIZES.base * 4,
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: SIZES.base * 4,
  },
  bell: {
    fontSize: 54,
    marginBottom: SIZES.base * 2,
  },
  alarmTitle: {
    color: COLORS.danger,
    fontSize: SIZES.fontTitle + 8,
    fontWeight: '900',
    letterSpacing: 2,
  },
  alarmSubtitle: {
    color: '#FFFFFF',
    fontSize: SIZES.fontMedium,
    marginTop: SIZES.base,
    opacity: 0.8,
  },
  scoreContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: SIZES.radiusLarge,
    width: '100%',
    padding: SIZES.base * 3,
    alignItems: 'center',
  },
  scoreTitle: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSmall,
    fontWeight: 'bold',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  scoreBig: {
    color: '#FFFFFF',
    fontSize: SIZES.fontTitle + 12,
    fontWeight: '900',
    marginVertical: SIZES.base * 2,
  },
  scoreSlash: {
    color: COLORS.textMuted,
    fontSize: SIZES.fontLarge,
    fontWeight: 'normal',
  },
  progressBarWrapper: {
    height: 12,
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 6,
    overflow: 'hidden',
    marginTop: SIZES.base * 2,
    marginBottom: SIZES.base * 2,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.success,
    borderRadius: 6,
    shadowColor: COLORS.success,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
  },
  sensorStatus: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: SIZES.base,
  },
  actionPrompt: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMedium,
    textAlign: 'center',
    marginVertical: SIZES.base * 2,
    lineHeight: 22,
  },
  shakeButton: {
    width: '100%',
    borderRadius: SIZES.radiusMedium,
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  shakeBtnGradient: {
    paddingVertical: SIZES.base * 2,
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
  },
  shakeBtnText: {
    color: '#FFFFFF',
    fontSize: SIZES.fontSmall + 1,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  remoteNote: {
    color: COLORS.textMuted,
    fontSize: 10,
    textAlign: 'center',
    opacity: 0.6,
  },
});

export default AlarmRingingScreen;
