import React from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import MapView, { Marker, Callout, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { useLocationTracking } from '../hooks/useLocationTracking';
import { calculateHaversineDistance, formatDistance } from '../utils/haversine';
import { Coordinates } from '../types/location';

// Titik Koordinat RSUD Dr. Saiful Anwar Malang
const SAIFUL_ANWAR_COORDS: Coordinates = {
  latitude: -7.9726,
  longitude: 112.6319,
};

export default function MapScreen() {
  const { currentLocation, errorMsg, isLoading } = useLocationTracking({
    distanceInterval: 5,
    timeInterval: 3000,
  });

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#E53935" />
        <Text style={styles.loadingText}>Mendapatkan Lokasi GPS...</Text>
      </View>
    );
  }

  if (errorMsg) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{errorMsg}</Text>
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
          {/* Garis Jalur Rute Evakuasi Biru Neon */}
          <Polyline
            coordinates={routeCoordinates}
            strokeColor="#00E5FF"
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

      {/* Floating Card Info Dinaikkan ke atas agar tidak menabrak menu */}
      <View style={styles.infoCard}>
        <View style={styles.badgeRow}>
          <Text style={styles.badgeText}>🚑 JALUR DARURAT AKTIF</Text>
        </View>
        <Text style={styles.cardTitle}>RSUD Dr. Saiful Anwar Malang</Text>
        <Text style={styles.cardDistance}>
          Jarak Lurus (Haversine): <Text style={styles.highlightText}>{formatDistance(distanceInMeters)}</Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121212',
  },
  loadingText: {
    marginTop: 10,
    color: '#B0BEC5',
    fontSize: 14,
  },
  errorText: {
    color: '#FF5252',
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  infoCard: {
    position: 'absolute',
    bottom: 20, // Posisinya pas di atas menu navigasi
    left: 16,
    right: 16,
    backgroundColor: '#1E1E1E',
    borderRadius: 14,
    padding: 16,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#333333',
  },
  badgeRow: {
    alignSelf: 'flex-start',
    backgroundColor: '#C62828',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 6,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  cardDistance: {
    fontSize: 13,
    color: '#B0BEC5',
    marginTop: 4,
  },
  highlightText: {
    color: '#00E5FF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  calloutView: {
    padding: 6,
  },
  calloutTitle: {
    fontWeight: 'bold',
    fontSize: 13,
  },
  calloutSub: {
    color: '#E53935',
    fontSize: 12,
  },
});