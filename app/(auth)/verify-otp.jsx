import { router, useLocalSearchParams } from 'expo-router';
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
import { apiVerifyOtp } from '@/lib/spiritualwellness-api';

export default function VerifyOtpScreen() {
  const params = useLocalSearchParams();
  const emailParam = params?.email;
  const initialEmail = typeof emailParam === 'string' ? emailParam : '';

  const border = '#c1c1c1';
  const primaryButtonBg = '#6D28D9';
  const textColor = useThemeColor({}, 'text');
  const tint = useThemeColor({}, 'tint');
  const page = useThemeColor({}, 'background');
  const surface = useThemeColor({ light: '#F6F7F9', dark: '#1B1D1F' }, 'background');

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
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

  async function onVerify() {
    const cleanedEmail = email.trim();
    const cleanedOtp = otp.trim();

    if (!cleanedEmail || !cleanedOtp) {
      Alert.alert('Missing info', 'Please enter email and OTP.');
      return;
    }

    setLoading(true);
    try {
      await apiVerifyOtp({ email: cleanedEmail, otp: cleanedOtp });
      Alert.alert('Verified', 'OTP verified successfully. Please login.');
      router.replace({ pathname: '/(auth)/login', params: { email: cleanedEmail } });
    } catch (e) {
      Alert.alert('Verification failed', e instanceof Error ? e.message : 'Unknown error');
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
              Verify OTP
            </ThemedText>
            <ThemedText style={styles.subtitle}>Enter the OTP sent to your email.</ThemedText>
          </View>

          <ThemedView style={[styles.card, { borderColor: border, backgroundColor: surface }]}>
            <View style={styles.form}>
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
                <ThemedText style={styles.label}>OTP</ThemedText>
                <TextInput
                  value={otp}
                  onChangeText={setOtp}
                  placeholder="6-digit OTP"
                  placeholderTextColor={`${textColor}77`}
                  keyboardType="number-pad"
                  autoCapitalize="none"
                  style={inputStyle}
                  editable={!loading}
                  maxLength={6}
                />
              </View>

              <Pressable
                onPress={onVerify}
                disabled={loading}
                style={({ pressed }) => [
                  styles.primaryButton,
                  { backgroundColor: primaryButtonBg, opacity: loading || pressed ? 0.85 : 1 },
                ]}>
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <ThemedText style={styles.primaryButtonText}>Verify</ThemedText>
                )}
              </Pressable>

              <Pressable onPress={() => router.replace('/(auth)/signup')} disabled={loading}>
                <ThemedText type="link" style={styles.link}>
                  Back to Sign up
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

