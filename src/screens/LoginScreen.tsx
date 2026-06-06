import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import { loginUser, registerUser, clearError } from '../redux/authSlice';
import { COLORS, SIZES } from '../constants/theme';
import GradientButton from '../components/GradientButton';
import GlassCard from '../components/GlassCard';

export const LoginScreen = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error } = useSelector((state: RootState) => state.auth);

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  useEffect(() => {
    dispatch(clearError());
  }, [isLogin, dispatch]);

  const handleSubmit = () => {
    if (isLogin) {
      dispatch(loginUser({ email, password }));
    } else {
      dispatch(registerUser({ name, email, password, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' }));
    }
  };

  const handleGoogleLogin = () => {
    // Mock Google Login
    alert('Google Login configuration required for production. Initialising mock environment.');
    dispatch(loginUser({ email: 'demo@smartwake.app', password: 'demouser123' }));
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.icon}>⏰</Text>
          <Text style={styles.title}>SMART WAKE</Text>
          <Text style={styles.subtitle}>
            {isLogin ? 'Welcome back. Stay productive.' : 'Join us. Wake up active.'}
          </Text>
        </View>

        <GlassCard style={styles.card}>
          <Text style={styles.cardTitle}>{isLogin ? 'Login' : 'Create Account'}</Text>
          
          {error && <Text style={styles.errorText}>{error}</Text>}

          {!isLogin && (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your name"
                placeholderTextColor={COLORS.textMuted}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>
          )}

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor={COLORS.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={COLORS.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <GradientButton
            title={isLogin ? 'SIGN IN' : 'SIGN UP'}
            onPress={handleSubmit}
            loading={loading}
            style={styles.button}
          />

          <View style={styles.switchContainer}>
            <Text style={styles.switchText}>
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
            </Text>
            <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
              <Text style={styles.switchLink}>{isLogin ? 'Sign Up' : 'Sign In'}</Text>
            </TouchableOpacity>
          </View>
        </GlassCard>

        <View style={styles.dividerContainer}>
          <View style={styles.line} />
          <Text style={styles.dividerText}>OR</Text>
          <View style={styles.line} />
        </View>

        <TouchableOpacity style={styles.googleButton} onPress={handleGoogleLogin}>
          <Text style={styles.googleIcon}>G</Text>
          <Text style={styles.googleButtonText}>Continue with Google</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SIZES.base * 3,
  },
  header: {
    alignItems: 'center',
    marginBottom: SIZES.base * 4,
  },
  icon: {
    fontSize: 40,
    marginBottom: SIZES.base,
  },
  title: {
    color: '#FFFFFF',
    fontSize: SIZES.fontExtraLarge,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontRegular,
    marginTop: SIZES.base,
  },
  card: {
    marginVertical: SIZES.base * 2,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: SIZES.fontLarge,
    fontWeight: 'bold',
    marginBottom: SIZES.base * 3,
  },
  inputContainer: {
    marginBottom: SIZES.base * 2.5,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSmall,
    fontWeight: '600',
    marginBottom: SIZES.base,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: SIZES.radiusSmall,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    color: '#FFFFFF',
    paddingVertical: SIZES.base * 1.5,
    paddingHorizontal: SIZES.base * 2,
    fontSize: SIZES.fontMedium,
  },
  button: {
    marginTop: SIZES.base * 2,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: SIZES.fontRegular,
    marginBottom: SIZES.base * 2,
    textAlign: 'center',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SIZES.base * 3,
  },
  switchText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontRegular,
  },
  switchLink: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: SIZES.fontRegular,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SIZES.base * 3,
    paddingHorizontal: SIZES.base * 4,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  dividerText: {
    color: COLORS.textMuted,
    marginHorizontal: SIZES.base * 2,
    fontSize: SIZES.fontSmall,
    fontWeight: 'bold',
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: SIZES.radiusMedium,
    paddingVertical: SIZES.base * 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  googleIcon: {
    fontSize: SIZES.fontMedium + 2,
    fontWeight: 'bold',
    color: '#EA4335',
    marginRight: SIZES.base * 1.5,
  },
  googleButtonText: {
    color: '#1F2937',
    fontSize: SIZES.fontMedium,
    fontWeight: 'bold',
  },
});

export default LoginScreen;
