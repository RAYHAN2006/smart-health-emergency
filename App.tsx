import React, { useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import MapScreen from './src/screens/MapScreen';
import EmergencyVaultScreen from './src/screens/EmergencyVaultScreen';
import HospitalSearchScreen from './src/screens/HospitalSearchScreen';
import { useThemeColors } from './src/theme/colors';
import { useEmergencyStore } from './src/store/emergencyStore';

const MainApp = React.memo(function MainApp() {
  // Precision Selectors Zustand (Single Source of Truth tanpa over-subscription)
  const activeTab = useEmergencyStore((s) => s.activeTab);
  const setActiveTab = useEmergencyStore((s) => s.setActiveTab);

  const { colors, isDarkMode, toggleDarkMode } = useThemeColors();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const topSafe = isLandscape ? Math.max(insets.top + 8, 34) : Math.max(insets.top + 8, 42);
  const rightSafe = isLandscape ? Math.max(insets.right + 16, 60) : Math.max(insets.right + 16, 16);
  const leftSafe = isLandscape ? Math.max(insets.left + 16, 20) : Math.max(insets.left + 16, 16);

  const handleGoGps = useCallback(() => setActiveTab('gps'), [setActiveTab]);
  const handleGoVault = useCallback(() => setActiveTab('vault'), [setActiveTab]);
  const handleGoSearch = useCallback(() => setActiveTab('search'), [setActiveTab]);

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />

      <View style={styles.screenContainer}>
        {activeTab === 'gps' && <MapScreen />}
        {activeTab === 'vault' && <EmergencyVaultScreen />}
        {activeTab === 'search' && <HospitalSearchScreen />}
      </View>

      <TouchableOpacity
        accessibilityLabel={isDarkMode ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
        style={[
          styles.themeToggleButton,
          {
            top: topSafe,
            right: rightSafe,
            backgroundColor: colors.surfaceCardTranslucent,
            borderColor: colors.border,
          },
        ]}
        onPress={toggleDarkMode}
        activeOpacity={0.8}
      >
        <Text style={styles.themeToggleIcon}>{isDarkMode ? '☀️' : '🌙'}</Text>
      </TouchableOpacity>

      <View
        style={[
          styles.bottomNav,
          {
            backgroundColor: colors.navBg,
            borderTopColor: colors.border,
            paddingTop: isLandscape ? 6 : 10,
            paddingBottom: Math.max(insets.bottom + 4, isLandscape ? 8 : 16),
            paddingLeft: leftSafe,
            paddingRight: rightSafe,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.navButton,
            isLandscape && { paddingVertical: 7 },
            { backgroundColor: colors.navButtonBg },
            activeTab === 'gps' && { backgroundColor: colors.primary },
          ]}
          onPress={handleGoGps}
        >
          <Text
            style={[
              styles.navText,
              { color: colors.navText },
              activeTab === 'gps' && styles.activeNavText,
            ]}
          >
            📍 Peta (M9)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.navButton,
            isLandscape && { paddingVertical: 7 },
            { backgroundColor: colors.navButtonBg },
            activeTab === 'vault' && { backgroundColor: colors.primary },
          ]}
          onPress={handleGoVault}
        >
          <Text
            style={[
              styles.navText,
              { color: colors.navText },
              activeTab === 'vault' && styles.activeNavText,
            ]}
          >
            🔐 Vault (M10)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.navButton,
            isLandscape && { paddingVertical: 7 },
            { backgroundColor: colors.navButtonBg },
            activeTab === 'search' && { backgroundColor: colors.primary },
          ]}
          onPress={handleGoSearch}
        >
          <Text
            style={[
              styles.navText,
              { color: colors.navText },
              activeTab === 'search' && styles.activeNavText,
            ]}
          >
            🔎 Cari (M11)
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

export default function App() {
  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  screenContainer: { flex: 1 },
  themeToggleButton: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    zIndex: 200,
  },
  themeToggleIcon: { fontSize: 18 },
  bottomNav: { flexDirection: 'row', borderTopWidth: 1, elevation: 12, zIndex: 100 },
  navButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    marginHorizontal: 4,
  },
  navText: { fontSize: 12, fontWeight: '600' },
  activeNavText: { color: '#FFFFFF', fontWeight: 'bold' },
});