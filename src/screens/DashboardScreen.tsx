import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import { logout } from '../redux/authSlice';
import { fetchAlarms, fetchStats, setRingingAlarm, updateAlarmThunk, Alarm } from '../redux/alarmSlice';
import { connectSocket, disconnectSocket, emitRingingStart } from '../services/socket';
import { COLORS, SIZES } from '../constants/theme';
import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';

export const DashboardScreen = ({ navigation }: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { alarms, stats, loading } = useSelector((state: RootState) => state.alarms);

  const [socketConnected, setSocketConnected] = useState(false);

  // Load alarms and stats
  useEffect(() => {
    dispatch(fetchAlarms());
    dispatch(fetchStats());
  }, [dispatch]);

  // Connect socket.io
  useEffect(() => {
    if (user?._id) {
      const socket = connectSocket(
        user._id,
        (triggerData) => {
          // Socket callback to trigger ringing alarm
          const matchingAlarm = alarms.find(a => a._id === triggerData.alarmId) || {
            _id: triggerData.alarmId,
            userId: user._id,
            time: triggerData.time,
            sound: triggerData.sound,
            movementThreshold: triggerData.movementThreshold,
            days: [],
            active: true
          };
          dispatch(setRingingAlarm(matchingAlarm));
        },
        () => dispatch(fetchAlarms()),
        () => dispatch(fetchStats())
      );

      setSocketConnected(true);

      return () => {
        disconnectSocket();
        setSocketConnected(false);
      };
    }
  }, [user?._id, alarms, dispatch]);

  const activeAlarms = alarms.filter((a) => a.active);
  const nextAlarm: Alarm | undefined = activeAlarms[0]; // Already sorted by time in slice

  // Format 24h to 12h AM/PM
  const formatTime = (timeStr?: string) => {
    if (!timeStr) return '--:--';
    const [hStr, mStr] = timeStr.split(':');
    const hours = parseInt(hStr, 10);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const dispHours = hours % 12 || 12;
    return `${String(dispHours).padStart(2, '0')}:${mStr} ${ampm}`;
  };

  const handleToggleActive = (alarm: Alarm) => {
    dispatch(updateAlarmThunk({ id: alarm._id, alarmData: { active: !alarm.active } }));
  };

  const triggerTestAlarm = () => {
    // Quick local simulation of alarm ringing in 2 seconds
    alert('Alarm Ringing simulation will start in 2 seconds!');
    setTimeout(() => {
      const dummyAlarm: Alarm = nextAlarm || {
        _id: 'dummy_id_123',
        userId: user?._id || '',
        time: '07:00',
        days: [],
        active: true,
        sound: 'azan.mp3',
        movementThreshold: 100
      };
      
      // Notify other devices (Socket.io)
      if (user?._id) {
        emitRingingStart(user._id, dummyAlarm._id);
      }
      dispatch(setRingingAlarm(dummyAlarm));
    }, 2000);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Hello,</Text>
          <Text style={styles.userName}>{user?.name || 'Active Sleeper'}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={() => dispatch(logout())}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Socket connection indicator */}
      <View style={styles.statusRow}>
        <View style={[styles.statusIndicator, { backgroundColor: socketConnected ? COLORS.success : COLORS.danger }]} />
        <Text style={styles.statusText}>{socketConnected ? 'Realtime sync active' : 'Offline sync'}</Text>
      </View>

      {/* Next Alarm Card */}
      <GlassCard style={styles.nextAlarmCard}>
        <Text style={styles.cardHeader}>NEXT ALARM</Text>
        {nextAlarm ? (
          <View style={styles.alarmTimeRow}>
            <View>
              <Text style={styles.alarmTime}>{formatTime(nextAlarm.time)}</Text>
              <Text style={styles.alarmDays}>
                {nextAlarm.days.length === 0 ? 'Everyday' : nextAlarm.days.join(', ')}
              </Text>
            </View>
            <View style={styles.actionContainer}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Active</Text>
              </View>
              <Switch
                value={nextAlarm.active}
                onValueChange={() => handleToggleActive(nextAlarm)}
                trackColor={{ false: '#3E3E3E', true: COLORS.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        ) : (
          <View style={styles.noAlarmContainer}>
            <Text style={styles.noAlarmText}>No active alarms scheduled</Text>
            <TouchableOpacity onPress={() => navigation.navigate('CreateAlarm')}>
              <Text style={styles.addAlarmLink}>+ Add Alarm</Text>
            </TouchableOpacity>
          </View>
        )}
      </GlassCard>

      {/* Stats Summary Grid */}
      <Text style={styles.sectionTitle}>TODAY'S WAKE STATS</Text>
      <View style={styles.statsGrid}>
        <GlassCard style={styles.statBox}>
          <Text style={styles.statLabel}>Avg. Wake Time</Text>
          <Text style={styles.statValue}>
            {stats.averageWakeDuration > 0 ? `${stats.averageWakeDuration}s` : '--'}
          </Text>
        </GlassCard>
        <GlassCard style={styles.statBox}>
          <Text style={styles.statLabel}>Fastest Wake</Text>
          <Text style={styles.statValue}>
            {stats.fastestWake > 0 && stats.fastestWake !== Infinity ? `${stats.fastestWake}s` : '--'}
          </Text>
        </GlassCard>
      </View>

      <GlassCard style={styles.wideStatBox}>
        <View style={styles.statRow}>
          <Text style={styles.wideStatLabel}>Total Sessions</Text>
          <Text style={styles.wideStatValue}>{stats.totalSessions}</Text>
        </View>
      </GlassCard>

      {/* Navigation Buttons */}
      <View style={styles.navContainer}>
        <GradientButton
          title="MANAGE ALARMS"
          onPress={() => navigation.navigate('AlarmList')}
          colors={[COLORS.primary, '#6366F1']}
          style={styles.navButton}
        />
        <GradientButton
          title="VIEW STATISTICS"
          onPress={() => navigation.navigate('Statistics')}
          colors={['#10B981', '#059669']}
          style={styles.navButton}
        />
      </View>

      {/* Debug Trigger */}
      <TouchableOpacity style={styles.debugTrigger} onPress={triggerTestAlarm}>
        <Text style={styles.debugTriggerText}>⚡ TEST ALARM TRIGGER (2s Delay) ⚡</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SIZES.base * 2.5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SIZES.base * 4,
    marginBottom: SIZES.base * 2,
  },
  welcomeText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMedium,
  },
  userName: {
    color: '#FFFFFF',
    fontSize: SIZES.fontExtraLarge,
    fontWeight: 'bold',
  },
  logoutButton: {
    paddingVertical: SIZES.base,
    paddingHorizontal: SIZES.base * 2,
    borderRadius: SIZES.radiusSmall,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
  },
  logoutText: {
    color: COLORS.danger,
    fontSize: SIZES.fontSmall,
    fontWeight: 'bold',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.base * 3,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SIZES.base,
  },
  statusText: {
    color: COLORS.textMuted,
    fontSize: SIZES.fontSmall,
    fontWeight: '500',
  },
  nextAlarmCard: {
    marginVertical: SIZES.base,
  },
  cardHeader: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSmall,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: SIZES.base,
  },
  alarmTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alarmTime: {
    color: '#FFFFFF',
    fontSize: SIZES.fontTitle - 4,
    fontWeight: 'bold',
  },
  alarmDays: {
    color: COLORS.primary,
    fontSize: SIZES.fontSmall + 1,
    marginTop: SIZES.base / 2,
    fontWeight: '600',
  },
  actionContainer: {
    alignItems: 'flex-end',
  },
  badge: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.25)',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 2,
    paddingHorizontal: 8,
    marginBottom: SIZES.base,
  },
  badgeText: {
    color: COLORS.success,
    fontSize: 10,
    fontWeight: 'bold',
  },
  noAlarmContainer: {
    paddingVertical: SIZES.base,
    alignItems: 'center',
  },
  noAlarmText: {
    color: COLORS.textMuted,
    fontSize: SIZES.fontMedium,
    marginBottom: SIZES.base,
  },
  addAlarmLink: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: SIZES.fontMedium,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    marginTop: SIZES.base * 4,
    marginBottom: SIZES.base * 2,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statBox: {
    flex: 0.48,
    alignItems: 'center',
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSmall,
    marginBottom: SIZES.base,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: SIZES.fontExtraLarge - 4,
    fontWeight: 'bold',
  },
  wideStatBox: {
    marginVertical: SIZES.base,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  wideStatLabel: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMedium,
  },
  wideStatValue: {
    color: '#FFFFFF',
    fontSize: SIZES.fontLarge,
    fontWeight: 'bold',
  },
  navContainer: {
    marginTop: SIZES.base * 3,
  },
  navButton: {
    marginVertical: SIZES.base,
  },
  debugTrigger: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.25)',
    borderRadius: SIZES.radiusMedium,
    paddingVertical: SIZES.base * 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SIZES.base * 4,
  },
  debugTriggerText: {
    color: COLORS.warning,
    fontWeight: 'bold',
    fontSize: SIZES.fontSmall,
    letterSpacing: 0.5,
  },
});

export default DashboardScreen;
