import React from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import MapView, { Marker, Callout, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { useLocationTracking } from '../hooks/useLocationTracking';
import { calculateHaversineDistance, formatDistance } from '../utils/haversine';
import { Coordinates } from '../types/location';
import { useThemeColors } from '../theme/colors';

// Titik Koordinat RSUD Dr. Saiful Anwar Malang
const SAIFUL_ANWAR_COORDS: Coordinates = {
  latitude: -7.9726,
  longitude: 112.6319,
};

export default function MapScreen() {
  const { colors } = useThemeColors();
  const { currentLocation, errorMsg, isLoading } = useLocationTracking({
    distanceInterval: 5,
    timeInterval: 3000,
  });

  if (isLoading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.surface }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Mendapatkan Lokasi GPS...</Text>
      </View>
    );
  }

  if (errorMsg) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.surface }]}>
        <Text style={[styles.errorText, { color: colors.errorText }]}>{errorMsg}</Text>
      </View>
    );
  }

  // Hitung jarak dari posisi HP user ke RSUD Saiful Anwar Malang
  const distanceInMeters = currentLocation
    ? calculateHaversineDistance(currentLocation, SAIFUL_ANWAR_COORDS)
    : 0;

  // Jalur rute evakuasi darurat yang menghubungkan posisi Anda ke RSUD
  const routeCoordinates = currentLocation
    ? [
        { latitude: currentLocation.latitude, longitude: currentLocation.longitude },
        { latitude: -7.9350, longitude: 112.6080 }, // Titik jalan via Suhat / MT Haryono
        { latitude: -7.9550, longitude: 112.6200 }, // Titik jalan via Celaket
        { latitude: SAIFUL_ANWAR_COORDS.latitude, longitude: SAIFUL_ANWAR_COORDS.longitude },
      ]
    : [];

  return (
    <View style={styles.container}>
      {currentLocation && (
        <MapView
          provider={PROVIDER_DEFAULT}
          style={styles.map}
          initialRegion={{
            latitude: (currentLocation.latitude + SAIFUL_ANWAR_COORDS.latitude) / 2,
            longitude: (currentLocation.longitude + SAIFUL_ANWAR_COORDS.longitude) / 2,
            latitudeDelta: 0.09, // Zoom disesuaikan agar kedua titik langsung terlihat
            longitudeDelta: 0.09,
          }}
          showsUserLocation={true}
          followsUserLocation={false}
        >
          {/* Garis Jalur Rute Evakuasi Darurat */}
          <Polyline
            coordinates={routeCoordinates}
            strokeColor="#D91B24"
            strokeWidth={5}
            lineCap="round"
            lineJoin="round"
          />

          {/* Marker Lokasi Pengguna */}
          <Marker
            coordinate={{
              latitude: currentLocation.latitude,
              longitude: currentLocation.longitude,
            }}
            title="Lokasi Anda"
            description="Posisi Korban / Pengguna"
            pinColor="blue"
          />

          {/* Marker RSUD Dr. Saiful Anwar */}
          <Marker
            coordinate={SAIFUL_ANWAR_COORDS}
            title="RSUD Dr. Saiful Anwar"
            description="Faskes Rujukan Darurat Utama"
            pinColor="red"
          >
            <Callout>
              <View style={styles.calloutView}>
                <Text style={styles.calloutTitle}>🏥 RSUD Dr. Saiful Anwar</Text>
                <Text style={styles.calloutSub}>Jarak Lurus: {formatDistance(distanceInMeters)}</Text>
              </View>
            </Callout>
          </Marker>
        </MapView>
      )}

      {/* Top Floating Label */}
      <View style={styles.topFloatingHeader}>
        <View
          style={[
            styles.mapTitlePill,
            { backgroundColor: colors.surfaceCardTranslucent, borderColor: colors.border },
          ]}
        >
          <Text style={styles.mapTitleIcon}>🧭</Text>
          <Text style={[styles.mapTitleText, { color: colors.textPrimary }]}>Peta Darurat Malang</Text>
        </View>
      </View>

      {/* Floating Card Info Dinaikkan ke atas agar tidak menabrak menu */}
      <View
        style={[
          styles.infoCard,
          { backgroundColor: colors.surfaceCardTranslucent, borderColor: colors.border },
        ]}
      >
        <View style={[styles.badgeRow, { backgroundColor: colors.errorContainer }]}>
          <Text style={[styles.badgeText, { color: colors.onErrorContainer }]}>🚑 JALUR DARURAT AKTIF</Text>
        </View>
        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>RSUD Dr. Saiful Anwar Malang</Text>
        <View style={[styles.distanceRow, { borderTopColor: colors.border }]}>
          <Text style={[styles.cardDistance, { color: colors.textSecondary }]}>Jarak Lurus (Haversine)</Text>
          <Text style={[styles.highlightText, { color: colors.primary }]}>{formatDistance(distanceInMeters)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8FA',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7F8FA',
  },
  loadingText: {
    marginTop: 10,
    color: '#4B5563',
    fontSize: 14,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  topFloatingHeader: {
    position: 'absolute',
    top: 48,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  mapTitlePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    elevation: 3,
  },
  mapTitleIcon: {
    fontSize: 14,
  },
  mapTitleText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#111827',
    letterSpacing: 0.3,
  },
  infoCard: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 16,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  badgeRow: {
    alignSelf: 'flex-start',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    marginBottom: 8,
  },
  badgeText: {
    color: '#991B1B',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    letterSpacing: -0.2,
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  cardDistance: {
    fontSize: 12,
    color: '#4B5563',
  },
  highlightText: {
    color: '#D91B24',
    fontWeight: '600',
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  calloutView: {
    padding: 6,
  },
  calloutTitle: {
    fontWeight: '600',
    fontSize: 13,
    color: '#111827',
  },
  calloutSub: {
    color: '#D91B24',
    fontSize: 12,
  },
});