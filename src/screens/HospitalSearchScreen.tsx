import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { useLocationTracking } from '../hooks/useLocationTracking';
import { useHospitalSearchRxJS } from '../hooks/useHospitalSearchRxJS';
import { useEmergencyStore } from '../store/emergencyStore';
import { useThemeColors } from '../theme/colors';
import { HospitalItem } from '../types/location';
import { HospitalListSkeleton } from '../components/SkeletonLoader';

export default function HospitalSearchScreen() {
  const { currentLocation } = useLocationTracking();
  const { isNetworkConnected, selectHospitalAndNavigate } = useEmergencyStore();
  const { colors } = useThemeColors();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const { searchTerm, results, isSearching, isOfflineFallback, handleSearchChange } =
    useHospitalSearchRxJS(currentLocation);

  const renderHospitalCard = ({ item }: { item: HospitalItem }) => (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() => selectHospitalAndNavigate(item)}
      style={[
        styles.card,
        isLandscape && styles.cardLandscape,
        { backgroundColor: colors.surfaceCard, borderColor: colors.border },
      ]}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardIcon}>🏥</Text>
        <Text style={[styles.hospitalName, { color: colors.textPrimary }]}>{item.name}</Text>
        {item.formattedDistance && (
          <View style={[styles.distanceBadge, { backgroundColor: colors.primaryContainer }]}>
            <Text style={[styles.distanceText, { color: colors.onPrimaryContainer }]}>
              {item.formattedDistance}
            </Text>
          </View>
        )}
      </View>
      <View style={styles.cardBody}>
        <Text style={[styles.addressText, { color: colors.textSecondary }]}>📍 {item.address}</Text>
        <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
          <Text style={[styles.phoneText, { color: colors.successText }]}>📞 Telp IGD: {item.phone}</Text>
          <Text style={[styles.routeActionText, { color: colors.primary }]}>Lihat Rute di Peta ➔</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Text style={styles.headerIcon}>🔎</Text>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Cari Faskes Rujukan (M11)</Text>
        </View>
        <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
          RxJS Pipeline & Offline-First Search
        </Text>
      </View>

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

      {isSearching && results.length === 0 ? (
        <HospitalListSkeleton />
      ) : (
        <FlatList
          key={isLandscape ? 'landscape-grid' : 'portrait-list'}
          numColumns={isLandscape ? 2 : 1}
          columnWrapperStyle={isLandscape ? styles.columnWrapper : undefined}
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
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 16 },
  header: { marginBottom: 12, paddingRight: 56 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerIcon: { fontSize: 18 },
  headerTitle: { fontSize: 20, fontWeight: '600', letterSpacing: -0.2 },
  headerSub: { fontSize: 12, marginTop: 4 },
  onlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9999,
    marginBottom: 12,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9999,
    marginBottom: 12,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  onlineBannerText: { fontSize: 11, fontWeight: '500' },
  offlineBannerText: { fontSize: 11, fontWeight: '500', flex: 1 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    minHeight: 48,
    borderWidth: 1,
    marginBottom: 12,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, minHeight: 46, fontSize: 14 },
  searchSpinner: { marginLeft: 8 },
  listContainer: { paddingBottom: 24 },
  columnWrapper: { gap: 10 },
  card: {
    borderRadius: 16,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    gap: 8,
  },
  cardLandscape: {
    flex: 1,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  cardIcon: { fontSize: 16, marginTop: 2 },
  hospitalName: { fontSize: 16, fontWeight: '600', flex: 1, lineHeight: 22 },
  distanceBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  distanceText: { fontWeight: '600', fontSize: 11 },
  cardBody: { paddingLeft: 24, gap: 4 },
  addressText: { fontSize: 12, lineHeight: 16 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
  },
  phoneText: { fontSize: 12, fontWeight: '500', fontVariant: ['tabular-nums'] },
  routeActionText: { fontSize: 12, fontWeight: 'bold' },
  emptyText: { textAlign: 'center', marginTop: 32, fontSize: 14 },
});