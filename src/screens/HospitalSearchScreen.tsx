import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useLocationTracking } from '../hooks/useLocationTracking';
import { useHospitalSearchRxJS, HospitalItem } from '../hooks/useHospitalSearchRxJS';
import { useEmergencyStore } from '../store/emergencyStore';
import { useThemeColors } from '../theme/colors';

export default function HospitalSearchScreen() {
  const { currentLocation } = useLocationTracking();
  const { isNetworkConnected } = useEmergencyStore();
  const { colors } = useThemeColors();
  const { searchTerm, results, isSearching, isOfflineFallback, handleSearchChange } =
    useHospitalSearchRxJS(currentLocation);

  const renderHospitalCard = ({ item }: { item: HospitalItem }) => (
    <View style={[styles.card, { backgroundColor: colors.surfaceCard, borderColor: colors.border }]}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardIcon}>🏥</Text>
        <Text style={[styles.hospitalName, { color: colors.textPrimary }]}>{item.name}</Text>
        {item.formattedDistance && (
          <View style={[styles.distanceBadge, { backgroundColor: colors.primaryContainer }]}>
            <Text style={[styles.distanceText, { color: colors.onPrimaryContainer }]}>{item.formattedDistance}</Text>
          </View>
        )}
      </View>
      <View style={styles.cardBody}>
        <Text style={[styles.addressText, { color: colors.textSecondary }]}>📍 {item.address}</Text>
        <Text style={[styles.phoneText, { color: colors.successText }]}>📞 Telp IGD: {item.phone}</Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      {/* Header & Status Jaringan */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Text style={styles.headerIcon}>🔎</Text>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Cari Faskes Rujukan (M11)</Text>
        </View>
        <Text style={[styles.headerSub, { color: colors.textSecondary }]}>RxJS Pipeline & Offline-First Search</Text>
      </View>

      {/* Banner Offline Fallback (Deliverable 3) */}
      {!isNetworkConnected || isOfflineFallback ? (
        <View
          style={[
            styles.offlineBanner,
            { backgroundColor: colors.errorContainer, borderColor: colors.errorBorder },
          ]}
        >
          <View style={[styles.statusDot, { backgroundColor: colors.errorText }]} />
          <Text style={[styles.offlineBannerText, { color: colors.onErrorContainer }]}>
            Mode Offline Aktif: Menampilkan data faskes lokal cache
          </Text>
        </View>
      ) : (
        <View
          style={[
            styles.onlineBanner,
            { backgroundColor: colors.successContainer, borderColor: colors.successBorder },
          ]}
        >
          <View style={[styles.statusDot, { backgroundColor: colors.successText }]} />
          <Text style={[styles.onlineBannerText, { color: colors.onSuccessContainer }]}>
            Data Pipeline Terhubung (Real-Time)
          </Text>
        </View>
      )}

      {/* Kotak Input Pencarian RxJS */}
      <View style={[styles.searchContainer, { backgroundColor: colors.surfaceCard, borderColor: colors.border }]}>
        <Text style={[styles.searchIcon, { color: colors.textMuted }]}>🔍</Text>
        <TextInput
          style={[styles.searchInput, { color: colors.textPrimary }]}
          placeholder="Ketik nama RS atau wilayah (cth: Saiful, UMM, Lowok...)"
          placeholderTextColor={colors.textMuted}
          value={searchTerm}
          onChangeText={handleSearchChange}
          autoCapitalize="none"
        />
        {isSearching && <ActivityIndicator size="small" color={colors.primary} style={styles.searchSpinner} />}
      </View>

      {/* Daftar Hasil Penapisan RxJS */}
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={renderHospitalCard}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !isSearching ? (
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              Tidak ada rumah sakit yang cocok dengan kata kunci.
            </Text>
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8FA',
    paddingTop: 48,
    paddingHorizontal: 16,
  },
  header: {
    marginBottom: 12,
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
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    letterSpacing: -0.2,
  },
  headerSub: {
    fontSize: 12,
    color: '#4B5563',
    marginTop: 4,
  },
  onlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: 'rgba(21, 128, 61, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9999,
    marginBottom: 12,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: 'rgba(220, 38, 38, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9999,
    marginBottom: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  onlineDot: {
    backgroundColor: '#15803D',
  },
  offlineDot: {
    backgroundColor: '#DC2626',
  },
  onlineBannerText: {
    color: '#14532D',
    fontSize: 11,
    fontWeight: '500',
  },
  offlineBannerText: {
    color: '#991B1B',
    fontSize: 11,
    fontWeight: '500',
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 12,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
    color: '#6B7280',
  },
  searchInput: {
    flex: 1,
    minHeight: 46,
    color: '#111827',
    fontSize: 14,
  },
  searchSpinner: {
    marginLeft: 8,
  },
  listContainer: {
    paddingBottom: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  cardIcon: {
    fontSize: 16,
    marginTop: 2,
  },
  hospitalName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
    lineHeight: 22,
  },
  distanceBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  distanceText: {
    color: '#7F1D1D',
    fontWeight: '600',
    fontSize: 11,
  },
  cardBody: {
    paddingLeft: 24,
    gap: 4,
  },
  addressText: {
    color: '#4B5563',
    fontSize: 12,
    lineHeight: 16,
  },
  phoneText: {
    color: '#15803D',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  emptyText: {
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 32,
    fontSize: 14,
  },
});