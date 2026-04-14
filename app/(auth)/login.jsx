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
import { apiLogin } from '@/lib/spiritualwellness-api';

export default function LoginScreen() {
  const params = useLocalSearchParams();
  const emailParam = params?.email;
  const initialEmail = typeof emailParam === 'string' ? emailParam : '';

  const border = '#c1c1c1';
  const primaryButtonBg = '#6D28D9';
  const textColor = useThemeColor({}, 'text');
  const page = useThemeColor({}, 'background');
  const surface = useThemeColor({ light: '#F6F7F9', dark: '#1B1D1F' }, 'background');

  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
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

  async function onLogin() {
    const cleanedEmail = email.trim();
    if (!cleanedEmail || !password) {
      Alert.alert('Missing info', 'Please enter email and password.');
      return;
    }

    setLoading(true);
    try {
      await apiLogin({ email: cleanedEmail, password });
      router.replace('/(tabs)');
      setTimeout(() => Alert.alert('Logged in', 'Login successful.'), 0);
    } catch (e) {
      Alert.alert('Login failed', e instanceof Error ? e.message : 'Unknown error');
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
              Welcome back
            </ThemedText>
            <ThemedText style={styles.subtitle}>Login to continue.</ThemedText>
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
                <ThemedText style={styles.label}>Password</ThemedText>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  placeholderTextColor={`${textColor}77`}
                  secureTextEntry
                  autoCapitalize="none"
                  style={inputStyle}
                  editable={!loading}
                />
              </View>

              <Pressable
                onPress={onLogin}
                disabled={loading}
                style={({ pressed }) => [
                  styles.primaryButton,
                  { backgroundColor: primaryButtonBg, opacity: loading || pressed ? 0.85 : 1 },
                ]}>
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <ThemedText style={styles.primaryButtonText}>Login</ThemedText>
                )}
              </Pressable>

              <Pressable onPress={() => router.replace('/(auth)/signup')} disabled={loading}>
                <ThemedText type="link" style={styles.link}>
                  {"Don't have an account? Sign up"}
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
  container: { flex: 1 },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 36,
    gap: 16,
  },
  header: { gap: 6 },
  title: { marginTop: 0 },
  subtitle: { opacity: 0.85 },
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
  primaryButtonText: { color: '#fff', fontWeight: '700' },
  link: { textAlign: 'center', marginTop: 6 },
});

