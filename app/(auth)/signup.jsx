import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { apiRegister } from '@/lib/spiritualwellness-api';

export default function SignupScreen() {
  const border = '#c1c1c1';
  const primaryButtonBg = '#6D28D9';
  const textColor = useThemeColor({}, 'text');
  const tint = useThemeColor({}, 'tint');
  const page = useThemeColor({}, 'background');
  const surface = useThemeColor({ light: '#F6F7F9', dark: '#1B1D1F' }, 'background');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);

  const inputStyle = useMemo(
    () => [
      styles.input,
      {
        color: textColor,
        borderColor: border,
        backgroundColor: surface,
      },
    ],
    [border, surface, textColor]
  );

  async function onSignup() {
    const cleanedEmail = email.trim();
    const cleanedName = name.trim();
    const cleanedMobile = mobile.trim();

    if (!cleanedName || !cleanedEmail || !cleanedMobile || !password || !passwordConfirmation) {
      Alert.alert('Missing info', 'Please fill all fields.');
      return;
    }
    const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail);
    if (!emailLooksValid) {
      Alert.alert('Invalid email', 'Please enter a valid email address (example: name@gmail.com).');
      return;
    }
    if (password !== passwordConfirmation) {
      Alert.alert('Password mismatch', 'Password and confirmation must match.');
      return;
    }

    setLoading(true);
    try {
      await apiRegister({
        name: cleanedName,
        email: cleanedEmail,
        mobile: cleanedMobile,
        password,
        password_confirmation: passwordConfirmation,
      });

      Alert.alert('Registered', 'OTP sent to your email. Please verify.');
      router.replace({ pathname: '/(auth)/verify-otp', params: { email: cleanedEmail } });
    } catch (e) {
      Alert.alert('Sign up failed', e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ThemedView style={[styles.container, { backgroundColor: page }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <ThemedText type="title" style={styles.title}>
              Create account
            </ThemedText>
            <ThemedText style={styles.subtitle}>Sign up to get started.</ThemedText>
          </View>

          <ThemedView style={[styles.card, { borderColor: border, backgroundColor: surface }]}>
            <View style={styles.form}>
              <View style={styles.field}>
                <ThemedText style={styles.label}>Full name</ThemedText>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="John Doe"
                  placeholderTextColor={`${textColor}77`}
                  autoCapitalize="words"
                  style={inputStyle}
                  editable={!loading}
                />
              </View>

              <View style={styles.field}>
                <ThemedText style={styles.label}>Email</ThemedText>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor={`${textColor}77`}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={inputStyle}
                  editable={!loading}
                />
              </View>

              <View style={styles.field}>
                <ThemedText style={styles.label}>Mobile</ThemedText>
                <TextInput
                  value={mobile}
                  onChangeText={setMobile}
                  placeholder="9876543210"
                  placeholderTextColor={`${textColor}77`}
                  keyboardType="phone-pad"
                  autoCapitalize="none"
                  style={inputStyle}
                  editable={!loading}
                />
              </View>

              <View style={styles.field}>
                <ThemedText style={styles.label}>Password</ThemedText>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Create a password"
                  placeholderTextColor={`${textColor}77`}
                  secureTextEntry
                  autoCapitalize="none"
                  style={inputStyle}
                  editable={!loading}
                />
              </View>

              <View style={styles.field}>
                <ThemedText style={styles.label}>Confirm password</ThemedText>
                <TextInput
                  value={passwordConfirmation}
                  onChangeText={setPasswordConfirmation}
                  placeholder="Re-enter your password"
                  placeholderTextColor={`${textColor}77`}
                  secureTextEntry
                  autoCapitalize="none"
                  style={inputStyle}
                  editable={!loading}
                />
              </View>

              <Pressable
                onPress={onSignup}
                disabled={loading}
                style={({ pressed }) => [
                  styles.primaryButton,
                  { backgroundColor: primaryButtonBg, opacity: loading || pressed ? 0.85 : 1 },
                ]}>
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <ThemedText style={styles.primaryButtonText}>Sign up</ThemedText>
                )}
              </Pressable>

              <Pressable onPress={() => router.replace('/(auth)/login')} disabled={loading}>
                <ThemedText type="link" style={styles.link}>
                  Already have an account? Login
                </ThemedText>
              </Pressable>
            </View>
          </ThemedView>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 36,
    gap: 16,
  },
  title: {
    marginTop: 0,
  },
  header: {
    gap: 6,
  },
  subtitle: {
    opacity: 0.85,
  },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
  },
  form: { gap: 14 },
  field: { gap: 8 },
  label: { opacity: 0.8, fontSize: 14 },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  primaryButton: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#0a7ea4',
    marginTop: 4,
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  link: {
    textAlign: 'center',
    marginTop: 6,
  },
});

