import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Image, Alert, ScrollView } from 'react-native';
import { saveMedicalProfile, getMedicalProfile, EmergencyMedicalProfile } from '../utils/secureStorage';
import { useEmergencyPhoto } from '../hooks/useEmergencyPhoto';
import { useThemeColors } from '../theme/colors';

export default function EmergencyVaultScreen() {
  const { colors } = useThemeColors();
  // State data rekam medis terenkripsi (Anggota 1)
  const [nik, setNik] = useState('');
  const [bloodType, setBloodType] = useState('');
  const [allergies, setAllergies] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  // Hook kamera & Scoped Storage (Anggota 3)
  const { photoUri, loading, errorMessage, capturePhoto, removePhoto } = useEmergencyPhoto();

  // Ambil profil saat pertama kali dibuka (Offline-First)
  useEffect(() => {
    async function loadData() {
      const data = await getMedicalProfile();
      if (data) {
        setNik(data.nik);
        setBloodType(data.bloodType);
        setAllergies(data.allergies);
        setEmergencyContact(data.emergencyContact);
        setIsSaved(true);
      }
    }
    loadData();
  }, []);

  // Simpan data teks ke SecureStore
  const handleSaveProfile = async () => {
    const profile: EmergencyMedicalProfile = { nik, bloodType, allergies, emergencyContact };
    const success = await saveMedicalProfile(profile);
    if (success) {
      setIsSaved(true);
      Alert.alert('Sukses', 'Data rekam medis berhasil dienkripsi ke Keystore HP!');
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.surface }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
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

      {/* Bagian 1: SecureStore (Tugas Anggota 1) */}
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

      {/* Bagian 2: Scoped Storage & Kamera (Tugas Anggota 3) */}
      <View style={[styles.card, { backgroundColor: colors.surfaceCard, borderColor: colors.border }]}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardHeaderIcon}>📁</Text>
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

            {/* Tombol Hapus / Ambil Ulang Foto */}
            <TouchableOpacity
              style={[
                styles.deleteButton,
                { backgroundColor: colors.errorContainer, borderColor: colors.errorText },
              ]}
              onPress={removePhoto}
            >
              <Text style={[styles.deleteButtonText, { color: colors.onErrorContainer }]}>
                Hapus & Ambil Ulang Foto
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8FA',
  },
  contentContainer: {
    paddingTop: 48,
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 16,
    paddingRight: 56,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIcon: {
    fontSize: 18,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    letterSpacing: -0.2,
    flex: 1,
  },
  subtitle: {
    fontSize: 12,
    color: '#4B5563',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 12,
  },
  cardHeaderIcon: {
    fontSize: 16,
    marginTop: 2,
  },
  cardHeader: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    lineHeight: 22,
    flex: 1,
  },
  fieldGroup: {
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: '#4B5563',
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  input: {
    backgroundColor: '#F1F5F9',
    color: '#111827',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 44,
    fontSize: 14,
  },
  button: {
    backgroundColor: '#D91B24',
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  cameraButton: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: 'rgba(220, 38, 38, 0.3)',
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraButtonText: {
    color: '#991B1B',
    fontWeight: '600',
    fontSize: 14,
  },
  errorText: {
    color: '#DC2626',
    marginTop: 8,
    fontSize: 13,
  },
  previewBox: {
    marginTop: 16,
    alignItems: 'center',
  },
  previewLabel: {
    color: '#4B5563',
    fontSize: 12,
    marginBottom: 8,
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  deleteButton: {
    marginTop: 12,
    backgroundColor: '#FEE2E2',
    borderColor: '#DC2626',
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: 'center',
    width: '100%',
  },
  deleteButtonText: {
    color: '#991B1B',
    fontWeight: '600',
    fontSize: 14,
  },
});