import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import { fetchStats } from '../redux/alarmSlice';
import { COLORS, SIZES } from '../constants/theme';
import GlassCard from '../components/GlassCard';

export const StatisticsScreen = ({ navigation }: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const { stats, loading } = useSelector((state: RootState) => state.alarms);

  useEffect(() => {
    dispatch(fetchStats());
  }, [dispatch]);

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeklyTimes = stats.weeklyWakeTimes || [0, 0, 0, 0, 0, 0, 0];

  // Calculate maximum value to scale bar heights
  const maxWakeTime = Math.max(...weeklyTimes, 10);
  const chartHeight = 180;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Dashboard</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Wake Analytics</Text>
        <View style={{ width: 80 }} /> {/* Spacer */}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Key Metrics Cards */}
        <View style={styles.metricsRow}>
          <GlassCard style={styles.metricCard}>
            <Text style={styles.metricEmoji}>⏱️</Text>
            <Text style={styles.metricLabel}>Average Wake</Text>
            <Text style={styles.metricValue}>
              {stats.averageWakeDuration > 0 ? `${stats.averageWakeDuration}s` : '--'}
            </Text>
          </GlassCard>

          <GlassCard style={styles.metricCard}>
            <Text style={styles.metricEmoji}>⚡</Text>
            <Text style={styles.metricLabel}>Fastest Wake</Text>
            <Text style={styles.metricValue}>
              {stats.fastestWake > 0 && stats.fastestWake !== Infinity ? `${stats.fastestWake}s` : '--'}
            </Text>
          </GlassCard>
        </View>

        <GlassCard style={styles.totalCard}>
          <View style={styles.totalRow}>
            <View>
              <Text style={styles.totalLabel}>Total Alarm Sessions Logged</Text>
              <Text style={styles.totalSubtext}>Future AI sleep prediction training pool</Text>
            </View>
            <Text style={styles.totalValue}>{stats.totalSessions}</Text>
          </View>
        </GlassCard>

        {/* Custom Premium Bar Chart */}
        <GlassCard style={styles.chartCard}>
          <Text style={styles.chartHeader}>WEEKLY ACTIVITY (SECONDS TO WAKE)</Text>
          
          <View style={[styles.chartContainer, { height: chartHeight }]}>
            {/* Y-Axis labels */}
            <View style={styles.yAxis}>
              <Text style={styles.axisLabel}>{maxWakeTime}s</Text>
              <Text style={styles.axisLabel}>{Math.round(maxWakeTime / 2)}s</Text>
              <Text style={styles.axisLabel}>0s</Text>
            </View>

            {/* Bars */}
            <View style={styles.barsContainer}>
              {weeklyTimes.map((value, index) => {
                // Compute height percentage
                const barHeight = (value / maxWakeTime) * (chartHeight - 20);
                const hasValue = value > 0;

                return (
                  <View key={index} style={styles.barColumn}>
                    <View style={styles.barTrack}>
                      <View 
                        style={[
                          styles.barFill, 
                          { 
                            height: Math.max(4, barHeight),
                            backgroundColor: hasValue ? COLORS.primary : 'rgba(255, 255, 255, 0.05)'
                          }
                        ]} 
                      />
                    </View>
                    <Text style={[styles.barLabel, hasValue && styles.barLabelActive]}>
                      {daysOfWeek[index]}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </GlassCard>

        {/* AI Insight Box */}
        <GlassCard style={styles.insightCard}>
          <Text style={styles.insightHeader}>💡 AI SLEEP PATTERNS INSIGHT</Text>
          <Text style={styles.insightText}>
            {stats.totalSessions < 5 
              ? 'We need at least 5 logged sessions to construct your baseline sleep profile. Continue using the Smart Wake motion engine to collect training data.'
              : `Your average wakeup reaction time is ${stats.averageWakeDuration} seconds. Shaking activity indicates high sleep inertia on mid-week mornings. We recommend adjusting your sleep window.`}
          </Text>
        </GlassCard>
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
    fontWeight: 'bold',
  },
  title: {
    color: '#FFFFFF',
    fontSize: SIZES.fontLarge,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: SIZES.base * 2,
    paddingBottom: SIZES.base * 6,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: SIZES.base,
  },
  metricCard: {
    flex: 0.48,
    alignItems: 'center',
    paddingVertical: SIZES.base * 2,
  },
  metricEmoji: {
    fontSize: 28,
    marginBottom: SIZES.base,
  },
  metricLabel: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSmall,
    fontWeight: '600',
    marginBottom: SIZES.base,
  },
  metricValue: {
    color: '#FFFFFF',
    fontSize: SIZES.fontExtraLarge - 4,
    fontWeight: 'bold',
  },
  totalCard: {
    marginVertical: SIZES.base,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    color: '#FFFFFF',
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
  },
  totalSubtext: {
    color: COLORS.textMuted,
    fontSize: SIZES.fontSmall,
    marginTop: 3,
  },
  totalValue: {
    color: COLORS.success,
    fontSize: SIZES.fontExtraLarge,
    fontWeight: '900',
  },
  chartCard: {
    marginVertical: SIZES.base,
    paddingBottom: SIZES.base,
  },
  chartHeader: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSmall,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: SIZES.base * 3,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'stretch',
  },
  yAxis: {
    justifyContent: 'space-between',
    height: '80%',
    paddingRight: SIZES.base,
    borderRightWidth: 1,
    borderRightColor: 'rgba(255, 255, 255, 0.05)',
  },
  axisLabel: {
    color: COLORS.textMuted,
    fontSize: 10,
    textAlign: 'right',
  },
  barsContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingLeft: SIZES.base,
  },
  barColumn: {
    alignItems: 'center',
    width: '12%',
  },
  barTrack: {
    height: '80%',
    width: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 6,
  },
  barLabel: {
    color: COLORS.textMuted,
    fontSize: 9,
    marginTop: SIZES.base,
    fontWeight: 'bold',
  },
  barLabelActive: {
    color: '#FFFFFF',
  },
  insightCard: {
    marginVertical: SIZES.base,
    backgroundColor: 'rgba(139, 92, 246, 0.04)',
    borderColor: 'rgba(139, 92, 246, 0.15)',
  },
  insightHeader: {
    color: COLORS.primary,
    fontSize: SIZES.fontSmall + 1,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    marginBottom: SIZES.base,
  },
  insightText: {
    color: '#FFFFFF',
    fontSize: SIZES.fontSmall + 1,
    lineHeight: 18,
    opacity: 0.9,
  },
});

export default StatisticsScreen;
