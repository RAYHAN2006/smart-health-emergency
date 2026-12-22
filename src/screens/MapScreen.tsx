import React, { useMemo, useCallback, useRef, useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Linking,
  Alert,
  useWindowDimensions,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocationTracking } from '../hooks/useLocationTracking';
import { calculateHaversineDistance, formatDistance } from '../utils/haversine';
import { useEmergencyStore } from '../store/emergencyStore';
import { useThemeColors } from '../theme/colors';
import PanicButton from '../components/PanicButton';
import { MapSkeleton } from '../components/SkeletonLoader';

interface WebViewHandle {
  injectJavaScript: (script: string) => void;
}

interface LeafletWebViewProps {
  ref?: React.RefObject<WebViewHandle | null>;
  originWhitelist?: string[];
  source: { html: string };
  style?: StyleProp<ViewStyle>;
  javaScriptEnabled?: boolean;
  domStorageEnabled?: boolean;
  onLoadStart?: () => void;
  onLoadEnd?: () => void;
}

const LeafletWebView = WebView as unknown as React.ComponentType<LeafletWebViewProps>;

function MapScreen() {
  const { colors, isDarkMode } = useThemeColors();
  const selectedHospital = useEmergencyStore((s) => s.selectedHospital);
  const isPanicActive = useEmergencyStore((s) => s.isPanicActive);
  const activeAmbulance = useEmergencyStore((s) => s.activeAmbulance);

  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isLandscape = width > height;

  const webViewRef = useRef<WebViewHandle | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);

  const topSafe = isLandscape ? Math.max(insets.top + 8, 34) : Math.max(insets.top + 8, 46);
  const rightSafe = isLandscape ? Math.max(insets.right + 16, 60) : Math.max(insets.right + 16, 16);
  const leftSafe = isLandscape ? Math.max(insets.left + 16, 20) : Math.max(insets.left + 16, 16);

  const { currentLocation, errorMsg, isLoading } = useLocationTracking({
    distanceInterval: 5,
    timeInterval: 3000,
  });

  const targetCoords = selectedHospital.coordinates;

  const distanceInMeters = useMemo(() => {
    if (!currentLocation) return 0;
    return calculateHaversineDistance(currentLocation, targetCoords);
  }, [currentLocation, targetCoords]);

  // OpenStreetMap 100% Gratis + Tema Dinamis via JS (tanpa reload WebView!)
  const mapHtml = useMemo(() => {
    return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; }
    .leaflet-control-attribution { display: none; }
  </style>
  <style id="theme-style">
    html, body, #map { background: #E5E7EB; }
    .leaflet-tile-pane { filter: saturate(95%) contrast(98%); }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: false }).setView([-7.95, 112.61], 13);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);

    var userMarker = null;
    var hospitalMarker = null;
    var routeLine = null;
    var lastBounds = null;
    var currentRouteColor = '#D91B24';

    var userIcon = L.divIcon({
      className: 'user-dot',
      html: '<div style="width:16px;height:16px;border-radius:50%;background:#2563EB;border:3px solid #FFFFFF;box-shadow:0 0 8px rgba(37,99,235,0.8);"></div>',
      iconSize: [22, 22],
      iconAnchor: [11, 11]
    });

    var hospitalIcon = L.divIcon({
      className: 'hospital-pin',
      html: '<div style="width:28px;height:28px;border-radius:50%;background:#D91B24;border:3px solid #FFFFFF;display:flex;align-items:center;justify-content:center;color:#FFF;font-weight:bold;font-size:13px;box-shadow:0 2px 8px rgba(0,0,0,0.4);">H</div>',
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });

    window.setTheme = function(isDark, routeColor) {
      currentRouteColor = routeColor || '#D91B24';
      var bg = isDark ? '#121826' : '#E5E7EB';
      var filter = isDark
        ? 'grayscale(75%) invert(100%) sepia(35%) hue-rotate(190deg) brightness(82%) contrast(108%)'
        : 'saturate(95%) contrast(98%)';

      var themeStyle = document.getElementById('theme-style');
      if (themeStyle) {
        themeStyle.textContent =
          'html, body, #map { background: ' + bg + '; } ' +
          '.leaflet-tile-pane { filter: ' + filter + '; }';
      }

      if (routeLine) {
        routeLine.setStyle({ color: currentRouteColor });
      }
    };

    window.updateMapData = function(uLat, uLon, hLat, hLon, hName, distText) {
      if (!userMarker) {
        userMarker = L.marker([uLat, uLon], { icon: userIcon }).addTo(map).bindPopup('<b>Lokasi Anda</b>');
      } else {
        userMarker.setLatLng([uLat, uLon]);
      }

      if (!hospitalMarker) {
        hospitalMarker = L.marker([hLat, hLon], { icon: hospitalIcon }).addTo(map);
      } else {
        hospitalMarker.setLatLng([hLat, hLon]);
      }
      hospitalMarker.bindPopup('<b>🏥 ' + hName + '</b><br/>Jarak Lurus: ' + distText);

      var latlngs = [[uLat, uLon], [hLat, hLon]];
      if (!routeLine) {
        routeLine = L.polyline(latlngs, { color: currentRouteColor, weight: 5, opacity: 0.9 }).addTo(map);
      } else {
        routeLine.setLatLngs(latlngs);
      }

      lastBounds = L.latLngBounds(latlngs);
      map.fitBounds(lastBounds, { padding: [55, 55], maxZoom: 15 });
    };

    window.centerMap = function() {
      if (lastBounds) {
        map.fitBounds(lastBounds, { padding: [55, 55], maxZoom: 15 });
      }
    };
  </script>
</body>
</html>`;
  }, []);

  const syncThemeToWebView = useCallback(() => {
    if (!isMapReady || !webViewRef.current) return;
    const routeColor = JSON.stringify(colors.primary);
    const script = `
      if (window.setTheme) {
        window.setTheme(${isDarkMode}, ${routeColor});
      }
      true;
    `;
    webViewRef.current.injectJavaScript(script);
  }, [isMapReady, isDarkMode, colors.primary]);

  useEffect(() => {
    syncThemeToWebView();
  }, [syncThemeToWebView]);

  const syncMapToWebView = useCallback(() => {
    if (!isMapReady || !currentLocation || !webViewRef.current) return;
    const hName = JSON.stringify(selectedHospital.name);
    const distText = JSON.stringify(formatDistance(distanceInMeters));
    const script = `
      if (window.updateMapData) {
        window.updateMapData(${currentLocation.latitude}, ${currentLocation.longitude}, ${targetCoords.latitude}, ${targetCoords.longitude}, ${hName}, ${distText});
      }
      true;
    `;
    webViewRef.current.injectJavaScript(script);
  }, [isMapReady, currentLocation, targetCoords, selectedHospital.name, distanceInMeters]);

  useEffect(() => {
    syncMapToWebView();
  }, [syncMapToWebView]);

  const handleLoadStart = useCallback(() => {
    setIsMapReady(false);
  }, []);

  const handleLoadEnd = useCallback(() => {
    setIsMapReady(true);
  }, []);

  const handleCenterMap = useCallback(() => {
    webViewRef.current?.injectJavaScript('if (window.centerMap) { window.centerMap(); } true;');
  }, []);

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
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      {currentLocation && (
        <LeafletWebView
          ref={webViewRef}
          originWhitelist={['*']}
          source={{ html: mapHtml }}
          style={styles.map}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          onLoadStart={handleLoadStart}
          onLoadEnd={handleLoadEnd}
        />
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

      <TouchableOpacity
        accessibilityLabel="Pusatkan Peta"
        onPress={handleCenterMap}
        activeOpacity={0.8}
        style={[
          styles.centerButton,
          {
            top: topSafe + 52,
            right: rightSafe,
            backgroundColor: colors.surfaceCardTranslucent,
            borderColor: colors.border,
          },
        ]}
      >
        <Text style={styles.centerButtonIcon}>🎯</Text>
      </TouchableOpacity>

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
  map: { flex: 1, width: '100%', height: '100%' },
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
  centerButton: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    zIndex: 150,
  },
  centerButtonIcon: { fontSize: 18 },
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
});