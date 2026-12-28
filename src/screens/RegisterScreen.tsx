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

interface RegisterScreenProps {
  onNavigateToLogin: () => void;
}

function RegisterScreen({ onNavigateToLogin }: RegisterScreenProps) {
  const { colors, isDarkMode } = useThemeColors();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const signUp = useAuthStore((s) => s.signUp);
  const isSubmitting = useAuthStore((s) => s.isSubmitting);
  const errorMessage = useAuthStore((s) => s.errorMessage);
  const clearMessages = useAuthStore((s) => s.clearMessages);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const topSafe = isLandscape ? Math.max(insets.top + 12, 24) : Math.max(insets.top + 12, 42);
  const bottomSafe = Math.max(insets.bottom + 16, 24);
  const sideSafe = isLandscape ? Math.max(insets.left + 20, 32) : 20;

  const handleRegister = useCallback(async () => {
    setLocalError(null);
    clearMessages();

    if (fullName.trim().length < 2) {
      setLocalError('Nama lengkap wajib diisi (minimal 2 karakter).');
      return;
    }
    const cleanPhone = phone.trim();
    if (!cleanPhone || cleanPhone.length < 8) {
      setLocalError('Nomor telepon aktif wajib diisi.');
      return;
    }
    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setLocalError('Format email tidak valid.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Kata sandi minimal 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    const result = await signUp({
      fullName: fullName.trim(),
      phone: cleanPhone,
      email: trimmedEmail,
      password,
    });

    if (result.ok && result.needsEmailConfirmation) {
      onNavigateToLogin();
    }
  }, [fullName, phone, email, password, confirmPassword, signUp, clearMessages, onNavigateToLogin]);

  const handleGoLogin = useCallback(() => {
    setLocalError(null);
    clearMessages();
    onNavigateToLogin();
  }, [clearMessages, onNavigateToLogin]);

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
          {/* Header Compact dengan Maskot */}
          <View style={styles.headerRow}>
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
            <View style={styles.headerTextBox}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Buat Akun Baru</Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Daftar untuk menyimpan profil dan mengakses layanan darurat.
              </Text>
            </View>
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
                  Salin .env.example menjadi .env, lalu isi URL & Anon Key Supabase.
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
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Nama Lengkap</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surfaceInput,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
                placeholder="Contoh: Budi Santoso"
                placeholderTextColor={colors.textMuted}
                value={fullName}
                onChangeText={(val) => {
                  setFullName(val);
                  if (localError) setLocalError(null);
                }}
                textContentType="name"
                editable={!isSubmitting}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Nomor Telepon</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surfaceInput,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
                placeholder="0812xxxxxxxx"
                placeholderTextColor={colors.textMuted}
                value={phone}
                onChangeText={(val) => {
                  setPhone(val);
                  if (localError) setLocalError(null);
                }}
                keyboardType="phone-pad"
                textContentType="telephoneNumber"
                editable={!isSubmitting}
              />
            </View>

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
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                Kata Sandi (min. 6 karakter)
              </Text>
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
                  placeholder="Buat kata sandi"
                  placeholderTextColor={colors.textMuted}
                  value={password}
                  onChangeText={(val) => {
                    setPassword(val);
                    if (localError) setLocalError(null);
                  }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="newPassword"
                  editable={!isSubmitting}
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

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                Konfirmasi Kata Sandi
              </Text>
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
                  placeholder="Ulangi kata sandi"
                  placeholderTextColor={colors.textMuted}
                  value={confirmPassword}
                  onChangeText={(val) => {
                    setConfirmPassword(val);
                    if (localError) setLocalError(null);
                  }}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="newPassword"
                  editable={!isSubmitting}
                  onSubmitEditing={handleRegister}
                  returnKeyType="done"
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword((prev) => !prev)}
                  style={styles.eyeButton}
                  accessibilityLabel={
                    showConfirmPassword ? 'Sembunyikan konfirmasi kata sandi' : 'Lihat konfirmasi kata sandi'
                  }
                >
                  <Text style={styles.eyeText}>{showConfirmPassword ? '🙈' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.primaryButton,
                { backgroundColor: colors.primary },
                isSubmitting && styles.buttonDisabled,
              ]}
              onPress={handleRegister}
              disabled={isSubmitting}
              activeOpacity={0.85}
            >
              {isSubmitting ? (
                <ActivityIndicator color={colors.onPrimary} size="small" />
              ) : (
                <Text style={[styles.primaryButtonText, { color: colors.onPrimary }]}>
                  Daftar Akun
                </Text>
              )}
            </TouchableOpacity>

            <View style={styles.footerRow}>
              <Text style={[styles.footerText, { color: colors.textSecondary }]}>
                Sudah punya akun?{' '}
              </Text>
              <TouchableOpacity onPress={handleGoLogin} disabled={isSubmitting}>
                <Text style={[styles.footerLink, { color: colors.primary }]}>Masuk</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default React.memo(RegisterScreen);

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center' },
  contentWrapper: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  contentWrapperLandscape: { maxWidth: 500 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    paddingRight: 52,
    gap: 14,
  },
  mascotFrame: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  mascotImage: { width: '100%', height: '100%' },
  headerTextBox: { flex: 1 },
  title: { fontSize: 22, fontWeight: '700', letterSpacing: -0.3 },
  subtitle: { fontSize: 12, marginTop: 3, lineHeight: 17 },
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
  fieldGroup: { marginBottom: 12 },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginBottom: 5 },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    minHeight: 46,
    fontSize: 14,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 46,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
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
    marginTop: 8,
  },
  buttonDisabled: { opacity: 0.7 },
  primaryButtonText: { fontSize: 15, fontWeight: '700' },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  footerText: { fontSize: 13 },
  footerLink: { fontSize: 13, fontWeight: '700' },
});
