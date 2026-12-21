import React, { useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Linking, Alert, useWindowDimensions } from 'react-native';
import MapView, { Marker, Callout, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocationTracking } from '../hooks/useLocationTracking';
import { calculateHaversineDistance, formatDistance } from '../utils/haversine';
import { useEmergencyStore } from '../store/emergencyStore';
import { useThemeColors } from '../theme/colors';
import PanicButton from '../components/PanicButton';
import { MapSkeleton } from '../components/SkeletonLoader';

function MapScreen() {
  const { colors } = useThemeColors();
  // Precision Selectors (Zustand) agar hanya re-render saat state terkait berubah
  const selectedHospital = useEmergencyStore((s) => s.selectedHospital);
  const isPanicActive = useEmergencyStore((s) => s.isPanicActive);
  const activeAmbulance = useEmergencyStore((s) => s.activeAmbulance);

  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isLandscape = width > height;

  const topSafe = isLandscape ? Math.max(insets.top + 8, 34) : Math.max(insets.top + 8, 46);
  const rightSafe = isLandscape ? Math.max(insets.right + 16, 60) : Math.max(insets.right + 16, 16);
  const leftSafe = isLandscape ? Math.max(insets.left + 16, 20) : Math.max(insets.left + 16, 16);

  const { currentLocation, errorMsg, isLoading } = useLocationTracking({
    distanceInterval: 5,
    timeInterval: 3000,
  });

  const targetCoords = selectedHospital.coordinates;

  // 16ms Mandate: Cache kalkulasi Haversine dengan useMemo
  const distanceInMeters = useMemo(() => {
    if (!currentLocation) return 0;
    return calculateHaversineDistance(currentLocation, targetCoords);
  }, [currentLocation, targetCoords]);

  // 16ms Mandate: Cache array koordinat Polyline
  const routeCoordinates = useMemo(() => {
    if (!currentLocation) return [];
    return [
      { latitude: currentLocation.latitude, longitude: currentLocation.longitude },
      { latitude: targetCoords.latitude, longitude: targetCoords.longitude },
    ];
  }, [currentLocation, targetCoords]);

  // 16ms Mandate: Cache region & padding peta
  const mapRegion = useMemo(() => {
    if (!currentLocation) return undefined;
    const latDelta = Math.max(Math.abs(currentLocation.latitude - targetCoords.latitude) * 1.8, 0.02);
    const lonDelta = Math.max(Math.abs(currentLocation.longitude - targetCoords.longitude) * 1.8, 0.02);
    return {
      latitude: (currentLocation.latitude + targetCoords.latitude) / 2,
      longitude: (currentLocation.longitude + targetCoords.longitude) / 2,
      latitudeDelta: latDelta,
      longitudeDelta: lonDelta,
    };
  }, [currentLocation, targetCoords]);

  const mapPadding = useMemo(
    () => ({
      top: topSafe + 50,
      right: isLandscape ? 54 : 8,
      bottom: 0,
      left: 0,
    }),
    [topSafe, isLandscape]
  );

  // Check 1 & 16ms Mandate: useCallback + Explicit Error Handling
  const openGoogleMapsDirections = useCallback(async () => {
    try {
      const destinationQuery = encodeURIComponent(
        `${selectedHospital.name}, ${selectedHospital.address}, Malang`
      );
      const url = `https://www.google.com/maps/dir/?api=1&destination=${destinationQuery}`;
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Peringatan', 'Aplikasi Google Maps tidak ditemukan pada perangkat ini.');
      }
    } catch {
      Alert.alert('Gagal', 'Tidak dapat membuka rute Google Maps saat ini.');
    }
  }, [selectedHospital.name, selectedHospital.address]);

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

  return (
    <View style={styles.container}>
      {currentLocation && mapRegion && (
        <MapView
          provider={PROVIDER_DEFAULT}
          style={styles.map}
          region={mapRegion}
          showsUserLocation={true}
          followsUserLocation={false}
          mapPadding={mapPadding}
        >
          <Polyline
            coordinates={routeCoordinates}
            strokeColor={colors.primary}
            strokeWidth={5}
            lineCap="round"
            lineJoin="round"
          />

          <Marker
            coordinate={currentLocation}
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

      <View style={[styles.topFloatingHeader, { top: topSafe, left: leftSafe }]}>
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

      {isLandscape && (
        <View style={[styles.panicLandscapeWrapper, { right: rightSafe }]}>
          <PanicButton />
        </View>
      )}

      <View
        style={[
          styles.bottomOverlay,
          { left: leftSafe, right: rightSafe },
          isLandscape && {
            width: Math.min(width * 0.42, 330),
            right: undefined,
            bottom: 10,
          },
        ]}
      >
        {!isLandscape && <PanicButton />}

        <View
          style={[
            styles.infoCard,
            isLandscape && styles.infoCardLandscape,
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
          <Text style={[styles.cardTitle, isLandscape && { fontSize: 15 }, { color: colors.textPrimary }]}>
            {selectedHospital.name}
          </Text>
          <Text style={[styles.cardAddress, { color: colors.textSecondary }]} numberOfLines={1}>
            {selectedHospital.address}
          </Text>
          {isPanicActive && activeAmbulance && (
            <Text style={[styles.ambulanceDriver, { color: colors.primary }]} numberOfLines={1}>
              Driver: {activeAmbulance.driverName}
            </Text>
          )}
          <View style={[styles.distanceRow, isLandscape && { marginTop: 6, paddingTop: 6 }, { borderTopColor: colors.border }]}>
            <Text style={[styles.cardDistance, { color: colors.textSecondary }]}>Jarak Lurus (Haversine)</Text>
            <Text style={[styles.highlightText, { color: colors.primary }]}>{formatDistance(distanceInMeters)}</Text>
          </View>

          <TouchableOpacity
            style={[
              styles.gmapsButton,
              isLandscape && { marginTop: 8, paddingVertical: 8 },
              { backgroundColor: colors.primary },
            ]}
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

export default React.memo(MapScreen);

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { fontSize: 14, textAlign: 'center', paddingHorizontal: 20 },
  topFloatingHeader: { position: 'absolute', flexDirection: 'row', alignItems: 'center' },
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
  panicLandscapeWrapper: { position: 'absolute', bottom: 14, zIndex: 50 },
  bottomOverlay: { position: 'absolute', bottom: 16, gap: 10 },
  infoCard: { borderRadius: 16, padding: 16, elevation: 4, borderWidth: 1 },
  infoCardLandscape: { padding: 12, borderRadius: 14 },
  badgeRow: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 9999,
    marginBottom: 6,
  },
  badgeText: { fontSize: 10, fontWeight: '600', letterSpacing: 0.3 },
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
  gmapsButton: { marginTop: 12, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  gmapsButtonText: { fontWeight: 'bold', fontSize: 13 },
  calloutView: { padding: 6 },
  calloutTitle: { fontWeight: '600', fontSize: 13, color: '#111827' },
  calloutSub: { color: '#D91B24', fontSize: 12 },
});