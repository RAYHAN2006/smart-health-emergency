import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Linking, useWindowDimensions } from 'react-native';
import MapView, { Marker, Callout, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { useLocationTracking } from '../hooks/useLocationTracking';
import { calculateHaversineDistance, formatDistance } from '../utils/haversine';
import { useEmergencyStore } from '../store/emergencyStore';
import { useThemeColors } from '../theme/colors';
import PanicButton from '../components/PanicButton';
import { MapSkeleton } from '../components/SkeletonLoader';

export default function MapScreen() {
  const { colors } = useThemeColors();
  const { selectedHospital, isPanicActive, activeAmbulance } = useEmergencyStore();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const { currentLocation, errorMsg, isLoading } = useLocationTracking({
    distanceInterval: 5,
    timeInterval: 3000,
  });

  if (isLoading) {
    return <MapSkeleton />;
  }

  if (errorMsg) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.surface }]}>
        <Text style={[styles.errorText, { color: colors.errorText }]}>{errorMsg}</Text>
      </View>
    );
  }

  const targetCoords = selectedHospital.coordinates;

  const distanceInMeters = currentLocation
    ? calculateHaversineDistance(currentLocation, targetCoords)
    : 0;

  const routeCoordinates = currentLocation
    ? [
        { latitude: currentLocation.latitude, longitude: currentLocation.longitude },
        { latitude: targetCoords.latitude, longitude: targetCoords.longitude },
      ]
    : [];

  const latDelta = currentLocation
    ? Math.max(Math.abs(currentLocation.latitude - targetCoords.latitude) * 1.8, 0.02)
    : 0.05;
  const lonDelta = currentLocation
    ? Math.max(Math.abs(currentLocation.longitude - targetCoords.longitude) * 1.8, 0.02)
    : 0.05;

  const openGoogleMapsDirections = () => {
    const destinationQuery = encodeURIComponent(`${selectedHospital.name}, ${selectedHospital.address}, Malang`);
    const url = `https://www.google.com/maps/dir/?api=1&destination=${destinationQuery}`;
    Linking.openURL(url);
  };

  return (
    <View style={styles.container}>
      {currentLocation && (
        <MapView
          provider={PROVIDER_DEFAULT}
          style={styles.map}
          region={{
            latitude: (currentLocation.latitude + targetCoords.latitude) / 2,
            longitude: (currentLocation.longitude + targetCoords.longitude) / 2,
            latitudeDelta: latDelta,
            longitudeDelta: lonDelta,
          }}
          showsUserLocation={true}
          followsUserLocation={false}
        >
          <Polyline
            coordinates={routeCoordinates}
            strokeColor={colors.primary}
            strokeWidth={5}
            lineCap="round"
            lineJoin="round"
          />

          <Marker
            coordinate={{
              latitude: currentLocation.latitude,
              longitude: currentLocation.longitude,
            }}
            title="Lokasi Anda"
            description="Posisi Korban / Pengguna"
            pinColor="blue"
          />

          <Marker
            coordinate={targetCoords}
            title={selectedHospital.name}
            description={selectedHospital.address}
            pinColor="red"
          >
            <Callout>
              <View style={styles.calloutView}>
                <Text style={styles.calloutTitle}>🏥 {selectedHospital.name}</Text>
                <Text style={styles.calloutSub}>Jarak Lurus: {formatDistance(distanceInMeters)}</Text>
              </View>
            </Callout>
          </Marker>
        </MapView>
      )}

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

      {/* Container responsif (Portrait vs Landscape via useWindowDimensions) */}
      <View
        style={[
          styles.bottomOverlay,
          isLandscape && { width: Math.min(width * 0.48, 380), right: undefined },
        ]}
      >
        <PanicButton />

        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: colors.surfaceCardTranslucent,
              borderColor: isPanicActive ? colors.primary : colors.border,
            },
          ]}
        >
          <View style={[styles.badgeRow, { backgroundColor: colors.errorContainer }]}>
            <Text style={[styles.badgeText, { color: colors.onErrorContainer }]}>
              {isPanicActive && activeAmbulance
                ? `🚨 AMBULANS OTW: ${activeAmbulance.plateNumber}`
                : '🚑 JALUR DARURAT AKTIF'}
            </Text>
          </View>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{selectedHospital.name}</Text>
          <Text style={[styles.cardAddress, { color: colors.textSecondary }]}>{selectedHospital.address}</Text>
          {isPanicActive && activeAmbulance && (
            <Text style={[styles.ambulanceDriver, { color: colors.primary }]}>
              Driver: {activeAmbulance.driverName}
            </Text>
          )}
          <View style={[styles.distanceRow, { borderTopColor: colors.border }]}>
            <Text style={[styles.cardDistance, { color: colors.textSecondary }]}>Jarak Lurus (Haversine)</Text>
            <Text style={[styles.highlightText, { color: colors.primary }]}>{formatDistance(distanceInMeters)}</Text>
          </View>

          <TouchableOpacity
            style={[styles.gmapsButton, { backgroundColor: colors.primary }]}
            onPress={openGoogleMapsDirections}
          >
            <Text style={[styles.gmapsButtonText, { color: colors.onPrimary }]}>
              🧭 Buka Rute Jalan (Google Maps)
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { fontSize: 14, textAlign: 'center', paddingHorizontal: 20 },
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
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    elevation: 3,
  },
  mapTitleIcon: { fontSize: 14 },
  mapTitleText: { fontSize: 11, fontWeight: '600', letterSpacing: 0.3 },
  bottomOverlay: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    gap: 10,
  },
  infoCard: {
    borderRadius: 16,
    padding: 16,
    elevation: 4,
    borderWidth: 1,
  },
  badgeRow: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    marginBottom: 8,
  },
  badgeText: { fontSize: 11, fontWeight: '600', letterSpacing: 0.3 },
  cardTitle: { fontSize: 18, fontWeight: '600', letterSpacing: -0.2 },
  cardAddress: { fontSize: 12, marginTop: 2 },
  ambulanceDriver: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  cardDistance: { fontSize: 12 },
  highlightText: { fontWeight: '600', fontSize: 14, fontVariant: ['tabular-nums'] },
  gmapsButton: {
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  gmapsButtonText: { fontWeight: 'bold', fontSize: 13 },
  calloutView: { padding: 6 },
  calloutTitle: { fontWeight: '600', fontSize: 13, color: '#111827' },
  calloutSub: { color: '#D91B24', fontSize: 12 },
});