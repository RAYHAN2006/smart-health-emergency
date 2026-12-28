import React, { useState, useCallback } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isSupabaseConfigured } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { useThemeColors } from '../theme/colors';

const sosMascot = require('../../assets/sos-mascot.jpg');

interface LoginScreenProps {
  onNavigateToRegister: () => void;
}

function LoginScreen({ onNavigateToRegister }: LoginScreenProps) {
  const { colors, isDarkMode } = useThemeColors();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const signIn = useAuthStore((s) => s.signIn);
  const isSubmitting = useAuthStore((s) => s.isSubmitting);
  const errorMessage = useAuthStore((s) => s.errorMessage);
  const successMessage = useAuthStore((s) => s.successMessage);
  const clearMessages = useAuthStore((s) => s.clearMessages);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const topSafe = isLandscape ? Math.max(insets.top + 12, 24) : Math.max(insets.top + 16, 48);
  const bottomSafe = Math.max(insets.bottom + 16, 24);
  const sideSafe = isLandscape ? Math.max(insets.left + 20, 32) : 20;

  const handleLogin = useCallback(async () => {
    setLocalError(null);
    clearMessages();

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setLocalError('Email wajib diisi.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setLocalError('Format email tidak valid.');
      return;
    }
    if (!password) {
      setLocalError('Kata sandi wajib diisi.');
      return;
    }

    await signIn(trimmedEmail, password);
  }, [email, password, signIn, clearMessages]);

  const handleGoRegister = useCallback(() => {
    setLocalError(null);
    clearMessages();
    onNavigateToRegister();
  }, [clearMessages, onNavigateToRegister]);

  const activeError = localError ?? errorMessage;

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.surface }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: topSafe,
            paddingBottom: bottomSafe,
            paddingHorizontal: sideSafe,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.contentWrapper, isLandscape && styles.contentWrapperLandscape]}>
          {/* Header & Maskot */}
          <View style={styles.heroSection}>
            <View
              style={[
                styles.mascotFrame,
                {
                  backgroundColor: isDarkMode ? '#1E293B' : '#E0F2FE',
                  borderColor: isDarkMode ? '#334155' : '#BAE6FD',
                },
              ]}
            >
              <Image source={sosMascot} style={styles.mascotImage} resizeMode="cover" />
            </View>
            <View style={[styles.brandBadge, { backgroundColor: colors.primaryContainer }]}>
              <Text style={[styles.brandBadgeText, { color: colors.onPrimaryContainer }]}>
                SMART HEALTH EMERGENCY
              </Text>
            </View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Masuk ke Akunmu</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Akses peta rumah sakit, vault medis terenkripsi, dan tombol SOS cepat.
            </Text>
          </View>

          {/* Card Form */}
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surfaceCard,
                borderColor: colors.border,
              },
            ]}
          >
            {!isSupabaseConfigured && (
              <View
                style={[
                  styles.noticeBox,
                  {
                    backgroundColor: isDarkMode ? '#3B2F12' : '#FEF3C7',
                    borderColor: isDarkMode ? '#92400E' : '#F59E0B',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.noticeTitle,
                    { color: isDarkMode ? '#FCD34D' : '#92400E' },
                  ]}
                >
                  ⚠️ Konfigurasi Supabase Diperlukan
                </Text>
                <Text
                  style={[
                    styles.noticeText,
                    { color: isDarkMode ? '#FDE68A' : '#78350F' },
                  ]}
                >
                  Salin .env.example menjadi .env, lalu isi EXPO_PUBLIC_SUPABASE_URL dan
                  EXPO_PUBLIC_SUPABASE_ANON_KEY.
                </Text>
              </View>
            )}

            {successMessage && (
              <View
                style={[
                  styles.alertBox,
                  {
                    backgroundColor: colors.successContainer,
                    borderColor: colors.successBorder,
                  },
                ]}
              >
                <Text style={[styles.alertText, { color: colors.onSuccessContainer }]}>
                  ✅ {successMessage}
                </Text>
              </View>
            )}

            {activeError && (
              <View
                style={[
                  styles.alertBox,
                  {
                    backgroundColor: colors.errorContainer,
                    borderColor: colors.errorBorder,
                  },
                ]}
              >
                <Text style={[styles.alertText, { color: colors.onErrorContainer }]}>
                  ⚠️ {activeError}
                </Text>
              </View>
            )}

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Email</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surfaceInput,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
                placeholder="nama@email.com"
                placeholderTextColor={colors.textMuted}
                value={email}
                onChangeText={(val) => {
                  setEmail(val);
                  if (localError) setLocalError(null);
                }}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                textContentType="emailAddress"
                editable={!isSubmitting}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Kata Sandi</Text>
              <View
                style={[
                  styles.passwordRow,
                  {
                    backgroundColor: colors.surfaceInput,
                    borderColor: colors.border,
                  },
                ]}
              >
                <TextInput
                  style={[styles.passwordInput, { color: colors.textPrimary }]}
                  placeholder="Masukkan kata sandi"
                  placeholderTextColor={colors.textMuted}
                  value={password}
                  onChangeText={(val) => {
                    setPassword(val);
                    if (localError) setLocalError(null);
                  }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="password"
                  editable={!isSubmitting}
                  onSubmitEditing={handleLogin}
                  returnKeyType="done"
                />
                <TouchableOpacity
                  onPress={() => setShowPassword((prev) => !prev)}
                  style={styles.eyeButton}
                  accessibilityLabel={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                >
                  <Text style={styles.eyeText}>{showPassword ? '🙈' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.primaryButton,
                { backgroundColor: colors.primary },
                isSubmitting && styles.buttonDisabled,
              ]}
              onPress={handleLogin}
              disabled={isSubmitting}
              activeOpacity={0.85}
            >
              {isSubmitting ? (
                <ActivityIndicator color={colors.onPrimary} size="small" />
              ) : (
                <Text style={[styles.primaryButtonText, { color: colors.onPrimary }]}>Masuk</Text>
              )}
            </TouchableOpacity>

            <View style={styles.footerRow}>
              <Text style={[styles.footerText, { color: colors.textSecondary }]}>
                Belum punya akun?{' '}
              </Text>
              <TouchableOpacity onPress={handleGoRegister} disabled={isSubmitting}>
                <Text style={[styles.footerLink, { color: colors.primary }]}>Daftar sekarang</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={[styles.securityNote, { color: colors.textMuted }]}>
            🔒 Autentikasi aman didukung oleh Supabase Auth
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default React.memo(LoginScreen);

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center' },
  contentWrapper: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  contentWrapperLandscape: { maxWidth: 500 },
  heroSection: { alignItems: 'center', marginBottom: 20 },
  mascotFrame: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 3,
    overflow: 'hidden',
    marginBottom: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  mascotImage: { width: '100%', height: '100%' },
  brandBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  brandBadgeText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.8 },
  title: { fontSize: 24, fontWeight: '700', letterSpacing: -0.3, textAlign: 'center' },
  subtitle: {
    fontSize: 13,
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 19,
    paddingHorizontal: 12,
  },
  card: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  noticeBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  noticeTitle: { fontSize: 12, fontWeight: '700', marginBottom: 2 },
  noticeText: { fontSize: 11, lineHeight: 16 },
  alertBox: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  alertText: { fontSize: 12, lineHeight: 17, fontWeight: '500' },
  fieldGroup: { marginBottom: 14 },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 48,
    fontSize: 14,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 48,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  eyeButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eyeText: { fontSize: 16 },
  primaryButton: {
    minHeight: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  buttonDisabled: { opacity: 0.7 },
  primaryButtonText: { fontSize: 15, fontWeight: '700' },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },
  footerText: { fontSize: 13 },
  footerLink: { fontSize: 13, fontWeight: '700' },
  securityNote: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 16,
  },
});
