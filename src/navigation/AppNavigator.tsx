import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import { loadStoredUser } from '../redux/authSlice';

// Screens
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import AlarmListScreen from '../screens/AlarmListScreen';
import CreateAlarmScreen from '../screens/CreateAlarmScreen';
import AlarmRingingScreen from '../screens/AlarmRingingScreen';
import StatisticsScreen from '../screens/StatisticsScreen';

const Stack = createStackNavigator();

export const AppNavigator = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, loading } = useSelector((state: RootState) => state.auth);
  const { ringingAlarm } = useSelector((state: RootState) => state.alarms);

  useEffect(() => {
    dispatch(loadStoredUser());
  }, [dispatch]);

  // Premium transitions
  const screenOptions = {
    headerShown: false,
    cardStyle: { backgroundColor: '#0A0A12' },
    gestureEnabled: false,
  };

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={screenOptions}>
        {loading ? (
          <Stack.Screen name="Splash" component={SplashScreen} />
        ) : !isAuthenticated ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : ringingAlarm ? (
          // Force AlarmRinging screen to render on top of the app
          <Stack.Screen name="AlarmRinging" component={AlarmRingingScreen} />
        ) : (
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="AlarmList" component={AlarmListScreen} />
            <Stack.Screen name="CreateAlarm" component={CreateAlarmScreen} />
            <Stack.Screen name="Statistics" component={StatisticsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
