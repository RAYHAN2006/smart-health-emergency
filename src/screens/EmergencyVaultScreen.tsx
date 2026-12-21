import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { saveMedicalProfile, getMedicalProfile, EmergencyMedicalProfile } from '../utils/secureStorage';
import { useEmergencyPhoto } from '../hooks/useEmergencyPhoto';
import { useThemeColors } from '../theme/colors';

function EmergencyVaultScreen() {
  const { colors } = useThemeColors();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const topSafe = isLandscape ? Math.max(insets.top + 8, 34) : Math.max(insets.top + 8, 46);
  const rightSafe = isLandscape ? Math.max(insets.right + 16, 60) : Math.max(insets.right + 16, 16);
  const leftSafe = isLandscape ? Math.max(insets.left + 16, 20) : Math.max(insets.left + 16, 16);

  const [nik, setNik] = useState('');
  const [bloodType, setBloodType] = useState('');
  const [allergies, setAllergies] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  const { photoUri, loading, errorMessage, capturePhoto, removePhoto } = useEmergencyPhoto();

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const data = await getMedicalProfile();
        if (data && isMounted) {
          setNik(data.nik);
          setBloodType(data.bloodType);
          setAllergies(data.allergies);
          setEmergencyContact(data.emergencyContact);
          setIsSaved(true);
        }
      } catch {
        if (isMounted) {
          Alert.alert('Peringatan', 'Gagal membaca data medis terenkripsi dari perangkat.');
        }
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Check 1 & 16ms Mandate: useCallback + Validasi & Explicit Error Handling
  const handleSaveProfile = useCallback(async () => {
    if (!nik.trim() || !bloodType.trim()) {
      Alert.alert('Validasi', 'NIK Pasien dan Golongan Darah wajib diisi.');
      return;
    }

    try {
      const profile: EmergencyMedicalProfile = { nik, bloodType, allergies, emergencyContact };
      const success = await saveMedicalProfile(profile);
      if (success) {
        setIsSaved(true);
        Alert.alert('Sukses', 'Data rekam medis berhasil dienkripsi ke Keystore HP!');
      } else {
        Alert.alert('Gagal', 'Tidak dapat menyimpan data terenkripsi.');
      }
    } catch {
      Alert.alert('Error', 'Terjadi kesalahan saat mengenkripsi data ke Keystore.');
    }
  }, [nik, bloodType, allergies, emergencyContact]);

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.surface, paddingTop: topSafe }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[
          styles.contentContainer,
          { paddingLeft: leftSafe, paddingRight: rightSafe },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.headerTitleRow}>
            <Text style={styles.headerIcon}>🔐</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Emergency Vault (Offline-First)</Text>
          </View>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Penyimpanan Terenkripsi & Media Sandbox
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surfaceCard, borderColor: colors.border }]}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardHeaderIcon}>🛡️</Text>
            <Text style={[styles.cardHeader, { color: colors.textPrimary }]}>
              Data Rekam Medis (SecureStore Terenkripsi)
            </Text>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>NIK Pasien</Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.surfaceInput, borderColor: colors.border, color: colors.textPrimary },
              ]}
              placeholder="Masukkan NIK Pasien"
              placeholderTextColor={colors.textMuted}
              value={nik}
              onChangeText={setNik}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Golongan Darah</Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.surfaceInput, borderColor: colors.border, color: colors.textPrimary },
              ]}
              placeholder="Contoh: O+"
              placeholderTextColor={colors.textMuted}
              value={bloodType}
              onChangeText={setBloodType}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Riwayat Alergi Obat</Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.surfaceInput, borderColor: colors.border, color: colors.textPrimary },
              ]}
              placeholder="Riwayat Alergi Obat"
              placeholderTextColor={colors.textMuted}
              value={allergies}
              onChangeText={setAllergies}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Nomor Kontak Darurat</Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.surfaceInput, borderColor: colors.border, color: colors.textPrimary },
              ]}
              placeholder="Nomor Kontak Darurat"
              placeholderTextColor={colors.textMuted}
              value={emergencyContact}
              onChangeText={setEmergencyContact}
              keyboardType="phone-pad"
            />
          </View>

          <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary }]} onPress={handleSaveProfile}>
            <Text style={[styles.buttonText, { color: colors.onPrimary }]}>
              {isSaved ? 'Perbarui Data Enkripsi' : 'Simpan Data Terenkripsi'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surfaceCard, borderColor: colors.border }]}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardHeaderIcon}>📸</Text>
            <Text style={[styles.cardHeader, { color: colors.textPrimary }]}>
              Foto Bukti Darurat (Scoped Storage Sandbox)
            </Text>
          </View>
          <TouchableOpacity
            style={[
              styles.cameraButton,
              { backgroundColor: colors.errorContainer, borderColor: colors.errorBorder },
            ]}
            onPress={capturePhoto}
          >
            <Text style={[styles.cameraButtonText, { color: colors.onErrorContainer }]}>
              {loading ? 'Memproses Kamera...' : '📷 Ambil Foto Kondisi Darurat'}
            </Text>
          </TouchableOpacity>

          {errorMessage && <Text style={[styles.errorText, { color: colors.errorText }]}>⚠️ {errorMessage}</Text>}

          {photoUri && (
            <View style={styles.previewBox}>
              <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>
                Foto Tersimpan di documentDirectory:
              </Text>
              <Image source={{ uri: photoUri }} style={[styles.imagePreview, { borderColor: colors.border }]} />

              <TouchableOpacity
                style={[
                  styles.deleteButton,
                  { backgroundColor: colors.errorContainer, borderColor: colors.errorText },
                ]}
                onPress={removePhoto}
              >
                <Text style={[styles.deleteButtonText, { color: colors.onErrorContainer }]}>
                  🗑️ Hapus & Ambil Ulang Foto
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default React.memo(EmergencyVaultScreen);

const styles = StyleSheet.create({
  container: { flex: 1 },
  contentContainer: { paddingTop: 4, paddingBottom: 32 },
  header: { marginBottom: 16, paddingRight: 56 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerIcon: { fontSize: 18 },
  title: { fontSize: 20, fontWeight: '600', letterSpacing: -0.2, flex: 1 },
  subtitle: { fontSize: 12, marginTop: 4 },
  card: { borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1 },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 12 },
  cardHeaderIcon: { fontSize: 16, marginTop: 2 },
  cardHeader: { fontSize: 16, fontWeight: '600', lineHeight: 22, flex: 1 },
  fieldGroup: { marginBottom: 12 },
  fieldLabel: { fontSize: 11, fontWeight: '500', marginBottom: 4, letterSpacing: 0.3 },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 44,
    fontSize: 14,
  },
  button: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  buttonText: { fontWeight: '600', fontSize: 14 },
  cameraButton: {
    borderWidth: 1,
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraButtonText: { fontWeight: '600', fontSize: 14 },
  errorText: { marginTop: 8, fontSize: 13 },
  previewBox: { marginTop: 16, alignItems: 'center' },
  previewLabel: { fontSize: 12, marginBottom: 8 },
  imagePreview: { width: '100%', height: 200, borderRadius: 12, borderWidth: 1 },
  deleteButton: {
    marginTop: 12,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: 'center',
    width: '100%',
  },
  deleteButtonText: { fontWeight: '600', fontSize: 14 },
});