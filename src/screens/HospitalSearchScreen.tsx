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

export default function HospitalSearchScreen() {
  const { currentLocation } = useLocationTracking();
  const { isNetworkConnected } = useEmergencyStore();
  const { searchTerm, results, isSearching, isOfflineFallback, handleSearchChange } =
    useHospitalSearchRxJS(currentLocation);

  const renderHospitalCard = ({ item }: { item: HospitalItem }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.hospitalName}>🏥 {item.name}</Text>
        {item.formattedDistance && (
          <View style={styles.distanceBadge}>
            <Text style={styles.distanceText}>{item.formattedDistance}</Text>
          </View>
        )}
      </View>
      <Text style={styles.addressText}>📍 {item.address}</Text>
      <Text style={styles.phoneText}>📞 Telp IGD: {item.phone}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header & Status Jaringan */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🔎 Cari Faskes Rujukan (M11)</Text>
        <Text style={styles.headerSub}>RxJS Pipeline & Offline-First Search</Text>
      </View>

      {/* Banner Offline Fallback (Deliverable 3) */}
      {!isNetworkConnected || isOfflineFallback ? (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineBannerText}>
            ⚠️ Mode Offline Aktif: Menampilkan data faskes lokal cache
          </Text>
        </View>
      ) : (
        <View style={styles.onlineBanner}>
          <Text style={styles.onlineBannerText}>🟢 Data Pipeline Terhubung (Real-Time)</Text>
        </View>
      )}

      {/* Kotak Input Pencarian RxJS */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Ketik nama RS atau wilayah (cth: Saiful, UMM, Lowokwaru)..."
          placeholderTextColor="#888"
          value={searchTerm}
          onChangeText={handleSearchChange}
          autoCapitalize="none"
        />
        {isSearching && <ActivityIndicator size="small" color="#00E5FF" style={styles.searchSpinner} />}
      </View>

      {/* Daftar Hasil Penapisan RxJS */}
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={renderHospitalCard}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          !isSearching ? (
            <Text style={styles.emptyText}>Tidak ada rumah sakit yang cocok dengan kata kunci.</Text>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: 50, paddingHorizontal: 16 },
  header: { marginBottom: 12 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  headerSub: { fontSize: 13, color: '#9E9E9E', marginTop: 2 },
  onlineBanner: { backgroundColor: '#1B3820', padding: 8, borderRadius: 8, marginBottom: 12 },
  onlineBannerText: { color: '#81C784', fontSize: 12, fontWeight: '600' },
  offlineBanner: { backgroundColor: '#3E2723', padding: 8, borderRadius: 8, marginBottom: 12 },
  offlineBannerText: { color: '#FFB74D', fontSize: 12, fontWeight: '600' },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 14,
  },
  searchInput: { flex: 1, height: 46, color: '#FFF', fontSize: 14 },
  searchSpinner: { marginLeft: 8 },
  listContainer: { paddingBottom: 100 },
  card: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  hospitalName: { fontSize: 15, fontWeight: 'bold', color: '#FFF', flex: 1, marginRight: 8 },
  distanceBadge: { backgroundColor: '#0D47A1', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  distanceText: { color: '#00E5FF', fontWeight: 'bold', fontSize: 12 },
  addressText: { color: '#B0BEC5', fontSize: 13, marginTop: 6 },
  phoneText: { color: '#81C784', fontSize: 13, marginTop: 4, fontWeight: '500' },
  emptyText: { color: '#757575', textAlign: 'center', marginTop: 30, fontSize: 14 },
});