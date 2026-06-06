import React from 'react';
import { View, Text, StyleSheet, FlatList, Switch, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import { fetchAlarms, updateAlarmThunk, deleteAlarmThunk, Alarm } from '../redux/alarmSlice';
import { emitAlarmChange } from '../services/socket';
import { COLORS, SIZES } from '../constants/theme';
import GlassCard from '../components/GlassCard';

export const AlarmListScreen = ({ navigation }: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { alarms, loading } = useSelector((state: RootState) => state.alarms);

  const handleToggleActive = async (alarm: Alarm) => {
    const updated = await dispatch(updateAlarmThunk({ id: alarm._id, alarmData: { active: !alarm.active } }));
    if (updateAlarmThunk.fulfilled.match(updated) && user?._id) {
      emitAlarmChange(user._id);
    }
  };

  const handleDeleteAlarm = async (id: string) => {
    const deleted = await dispatch(deleteAlarmThunk(id));
    if (deleteAlarmThunk.fulfilled.match(deleted) && user?._id) {
      emitAlarmChange(user._id);
    }
  };

  // Convert "05:00" to "05:00 AM" format
  const formatTime = (timeStr: string) => {
    const [hStr, mStr] = timeStr.split(':');
    const hours = parseInt(hStr, 10);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const dispHours = hours % 12 || 12;
    return `${String(dispHours).padStart(2, '0')}:${mStr} ${ampm}`;
  };

  const renderAlarmItem = ({ item }: { item: Alarm }) => {
    return (
      <GlassCard style={styles.alarmCard}>
        <View style={styles.alarmRow}>
          <TouchableOpacity 
            style={styles.timeContainer}
            onPress={() => navigation.navigate('CreateAlarm', { alarm: item })}
          >
            <Text style={[styles.timeText, !item.active && styles.inactiveText]}>
              {formatTime(item.time)}
            </Text>
            <Text style={styles.daysText}>
              {item.days.length === 0 ? 'Everyday' : item.days.join(', ')}
            </Text>
          </TouchableOpacity>

          <View style={styles.actionContainer}>
            <Switch
              value={item.active}
              onValueChange={() => handleToggleActive(item)}
              trackColor={{ false: '#3E3E3E', true: COLORS.primary }}
              thumbColor="#FFFFFF"
            />
            <TouchableOpacity style={styles.deleteButton} onPress={() => handleDeleteAlarm(item._id)}>
              <Text style={styles.deleteText}>🗑️</Text>
            </TouchableOpacity>
          </View>
        </View>
      </GlassCard>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Alarms</Text>
        <View style={{ width: 60 }} /> {/* Spacer */}
      </View>

      {/* Alarm List */}
      <FlatList
        data={alarms}
        keyExtractor={(item) => item._id}
        renderItem={renderAlarmItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No alarms configured</Text>
            <Text style={styles.emptySubtext}>Set an alarm to wake up active!</Text>
          </View>
        }
      />

      {/* Floating Add Button */}
      <TouchableOpacity 
        style={styles.floatingButton}
        onPress={() => navigation.navigate('CreateAlarm')}
      >
        <Text style={styles.floatingButtonText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SIZES.base * 4,
    paddingHorizontal: SIZES.base * 2,
    height: 60,
  },
  backButton: {
    padding: SIZES.base,
  },
  backText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
  title: {
    color: '#FFFFFF',
    fontSize: SIZES.fontLarge,
    fontWeight: 'bold',
  },
  listContent: {
    padding: SIZES.base * 2,
    paddingBottom: 100, // Space for floating button
  },
  alarmCard: {
    marginVertical: SIZES.base,
  },
  alarmRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeContainer: {
    flex: 1,
  },
  timeText: {
    color: '#FFFFFF',
    fontSize: SIZES.fontExtraLarge - 4,
    fontWeight: 'bold',
  },
  inactiveText: {
    color: COLORS.textMuted,
  },
  daysText: {
    color: COLORS.primary,
    fontSize: SIZES.fontSmall,
    marginTop: SIZES.base / 2,
    fontWeight: '600',
  },
  actionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteButton: {
    marginLeft: SIZES.base * 2,
    padding: SIZES.base,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: SIZES.radiusSmall,
  },
  deleteText: {
    fontSize: SIZES.fontMedium,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontLarge,
    fontWeight: 'bold',
    marginBottom: SIZES.base,
  },
  emptySubtext: {
    color: COLORS.textMuted,
    fontSize: SIZES.fontMedium,
  },
  floatingButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  floatingButtonText: {
    color: '#FFFFFF',
    fontSize: SIZES.fontTitle,
    fontWeight: 'bold',
    marginTop: -3,
  },
});

export default AlarmListScreen;
