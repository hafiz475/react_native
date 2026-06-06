import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import { createAlarmThunk, updateAlarmThunk } from '../redux/alarmSlice';
import { emitAlarmChange } from '../services/socket';
import { COLORS, SIZES } from '../constants/theme';
import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';

export const CreateAlarmScreen = ({ route, navigation }: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  
  // Check if editing existing alarm
  const editingAlarm = route.params?.alarm;

  // Initial States
  const initialTime = editingAlarm?.time || '07:00';
  const [initialHours, initialMinutes] = initialTime.split(':');
  
  const [hours, setHours] = useState(parseInt(initialHours, 10));
  const [minutes, setMinutes] = useState(parseInt(initialMinutes, 10));
  const [ampm, setAmpm] = useState(parseInt(initialHours, 10) >= 12 ? 'PM' : 'AM');
  const [selectedDays, setSelectedDays] = useState<string[]>(editingAlarm?.days || []);
  const [selectedSound, setSelectedSound] = useState(editingAlarm?.sound || 'azan.mp3');
  const [threshold, setThreshold] = useState(editingAlarm?.movementThreshold || 100);

  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const sounds = [
    { name: 'Azan', file: 'azan.mp3' },
    { name: 'Cyber Alert', file: 'cyber.mp3' },
    { name: 'Soft Breeze', file: 'soft.mp3' }
  ];

  // Convert to 24h format for database save
  const get24HourTime = () => {
    let h24 = hours;
    if (ampm === 'PM' && hours < 12) h24 += 12;
    if (ampm === 'AM' && hours === 12) h24 = 0;
    return `${String(h24).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  };

  const handleDayToggle = (day: string) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter((d) => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const incrementHours = () => {
    setHours((prev) => (prev === 12 ? 1 : prev + 1));
  };

  const decrementHours = () => {
    setHours((prev) => (prev === 1 ? 12 : prev - 1));
  };

  const incrementMinutes = () => {
    setMinutes((prev) => (prev === 59 ? 0 : prev + 1));
  };

  const decrementMinutes = () => {
    setMinutes((prev) => (prev === 0 ? 59 : prev - 1));
  };

  const handleSave = async () => {
    const alarmTime = get24HourTime();
    const alarmData = {
      time: alarmTime,
      days: selectedDays,
      sound: selectedSound,
      movementThreshold: threshold,
    };

    let result;
    if (editingAlarm) {
      result = await dispatch(updateAlarmThunk({ id: editingAlarm._id, alarmData }));
    } else {
      result = await dispatch(createAlarmThunk(alarmData));
    }

    if (user?._id) {
      emitAlarmChange(user._id);
    }
    navigation.navigate('Dashboard');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{editingAlarm ? 'Edit Alarm' : 'New Alarm'}</Text>
        <TouchableOpacity style={styles.saveHeaderButton} onPress={handleSave}>
          <Text style={styles.saveHeaderText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Time Selector */}
        <GlassCard style={styles.timePickerCard}>
          <Text style={styles.cardHeader}>SET TIME</Text>
          <View style={styles.pickerRow}>
            {/* Hours */}
            <View style={styles.digitColumn}>
              <TouchableOpacity style={styles.adjustButton} onPress={incrementHours}>
                <Text style={styles.adjustText}>▲</Text>
              </TouchableOpacity>
              <Text style={styles.timeDigit}>{String(hours).padStart(2, '0')}</Text>
              <TouchableOpacity style={styles.adjustButton} onPress={decrementHours}>
                <Text style={styles.adjustText}>▼</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.colon}>:</Text>

            {/* Minutes */}
            <View style={styles.digitColumn}>
              <TouchableOpacity style={styles.adjustButton} onPress={incrementMinutes}>
                <Text style={styles.adjustText}>▲</Text>
              </TouchableOpacity>
              <Text style={styles.timeDigit}>{String(minutes).padStart(2, '0')}</Text>
              <TouchableOpacity style={styles.adjustButton} onPress={decrementMinutes}>
                <Text style={styles.adjustText}>▼</Text>
              </TouchableOpacity>
            </View>

            {/* AM/PM */}
            <View style={styles.ampmColumn}>
              <TouchableOpacity 
                style={[styles.ampmButton, ampm === 'AM' && styles.ampmActive]} 
                onPress={() => setAmpm('AM')}
              >
                <Text style={[styles.ampmText, ampm === 'AM' && styles.ampmActiveText]}>AM</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.ampmButton, ampm === 'PM' && styles.ampmActive]} 
                onPress={() => setAmpm('PM')}
              >
                <Text style={[styles.ampmText, ampm === 'PM' && styles.ampmActiveText]}>PM</Text>
              </TouchableOpacity>
            </View>
          </View>
        </GlassCard>

        {/* Days Repeat */}
        <GlassCard style={styles.daysCard}>
          <Text style={styles.cardHeader}>REPEAT DAYS</Text>
          <View style={styles.daysRow}>
            {daysOfWeek.map((day) => {
              const isSelected = selectedDays.includes(day);
              return (
                <TouchableOpacity
                  key={day}
                  style={[styles.dayButton, isSelected && styles.dayButtonSelected]}
                  onPress={() => handleDayToggle(day)}
                >
                  <Text style={[styles.dayText, isSelected && styles.dayTextSelected]}>
                    {day.substring(0, 3)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </GlassCard>

        {/* Alarm Sound Selection */}
        <GlassCard style={styles.soundCard}>
          <Text style={styles.cardHeader}>SOUND</Text>
          {sounds.map((sound) => {
            const isSelected = selectedSound === sound.file;
            return (
              <TouchableOpacity
                key={sound.file}
                style={[styles.soundRow, isSelected && styles.soundRowSelected]}
                onPress={() => setSelectedSound(sound.file)}
              >
                <Text style={[styles.soundName, isSelected && styles.soundNameSelected]}>
                  {sound.name}
                </Text>
                {isSelected && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
            );
          })}
        </GlassCard>

        {/* Motion Shake Requirement */}
        <GlassCard style={styles.thresholdCard}>
          <Text style={styles.cardHeader}>WAKE REQUIREMENT (SHAKE SCORE)</Text>
          <View style={styles.thresholdButtonRow}>
            {[50, 100, 150].map((val) => {
              const isSelected = threshold === val;
              return (
                <TouchableOpacity
                  key={val}
                  style={[styles.thresholdValBox, isSelected && styles.thresholdValBoxSelected]}
                  onPress={() => setThreshold(val)}
                >
                  <Text style={[styles.thresholdValText, isSelected && styles.thresholdValTextSelected]}>
                    {val === 50 ? 'Light (50)' : val === 100 ? 'Normal (100)' : 'Heavy (150)'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={styles.thresholdDesc}>
            Higher values require more vigorous, sustained physical shaking and motion to silence the alarm.
          </Text>
        </GlassCard>

        <GradientButton
          title={editingAlarm ? 'UPDATE ALARM' : 'SAVE ALARM'}
          onPress={handleSave}
          style={styles.saveButton}
        />
      </ScrollView>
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
  },
  title: {
    color: '#FFFFFF',
    fontSize: SIZES.fontLarge,
    fontWeight: 'bold',
  },
  saveHeaderButton: {
    padding: SIZES.base,
  },
  saveHeaderText: {
    color: COLORS.primary,
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: SIZES.base * 2,
  },
  timePickerCard: {
    marginVertical: SIZES.base,
  },
  cardHeader: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSmall,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: SIZES.base * 2,
  },
  pickerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SIZES.base,
  },
  digitColumn: {
    alignItems: 'center',
    width: 60,
  },
  adjustButton: {
    padding: SIZES.base,
  },
  adjustText: {
    color: COLORS.primary,
    fontSize: SIZES.fontMedium,
  },
  timeDigit: {
    color: '#FFFFFF',
    fontSize: SIZES.fontTitle + 8,
    fontWeight: 'bold',
  },
  colon: {
    color: '#FFFFFF',
    fontSize: SIZES.fontTitle,
    fontWeight: 'bold',
    marginHorizontal: SIZES.base,
    marginTop: -5,
  },
  ampmColumn: {
    marginLeft: SIZES.base * 4,
    justifyContent: 'center',
  },
  ampmButton: {
    paddingVertical: SIZES.base,
    paddingHorizontal: SIZES.base * 2,
    borderRadius: SIZES.radiusSmall,
    marginVertical: SIZES.base / 2,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  ampmActive: {
    backgroundColor: COLORS.primary,
  },
  ampmText: {
    color: COLORS.textSecondary,
    fontWeight: 'bold',
    fontSize: SIZES.fontSmall,
  },
  ampmActiveText: {
    color: '#FFFFFF',
  },
  daysCard: {
    marginVertical: SIZES.base,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  dayButtonSelected: {
    backgroundColor: COLORS.primary,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  dayText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: 'bold',
  },
  dayTextSelected: {
    color: '#FFFFFF',
  },
  soundCard: {
    marginVertical: SIZES.base,
  },
  soundRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SIZES.base * 1.5,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  soundRowSelected: {
    borderBottomColor: COLORS.primary,
  },
  soundName: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMedium,
  },
  soundNameSelected: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  checkmark: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: SIZES.fontMedium,
  },
  thresholdCard: {
    marginVertical: SIZES.base,
  },
  thresholdButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  thresholdValBox: {
    flex: 0.31,
    paddingVertical: SIZES.base * 1.5,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: SIZES.radiusSmall,
    alignItems: 'center',
  },
  thresholdValBoxSelected: {
    backgroundColor: COLORS.primary,
  },
  thresholdValText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: 'bold',
  },
  thresholdValTextSelected: {
    color: '#FFFFFF',
  },
  thresholdDesc: {
    color: COLORS.textMuted,
    fontSize: SIZES.fontSmall - 1,
    marginTop: SIZES.base * 2,
    lineHeight: 16,
  },
  saveButton: {
    marginTop: SIZES.base * 4,
    marginBottom: SIZES.base * 8,
  },
});

export default CreateAlarmScreen;
