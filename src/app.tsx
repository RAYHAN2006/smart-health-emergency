import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import MapScreen from './src/screens/MapScreen';
import EmergencyVaultScreen from './src/screens/EmergencyVaultScreen';
import HospitalSearchScreen from './src/screens/HospitalSearchScreen';
import { useThemeColors } from './src/theme/colors';
import { useEmergencyStore } from './src/store/emergencyStore';

function MainApp() {
  const { activeTab, setActiveTab } = useEmergencyStore();
  const { colors, isDarkMode, toggleDarkMode } = useThemeColors();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />

      <View style={styles.screenContainer}>
        {activeTab === 'gps' && <MapScreen />}
        {activeTab === 'vault' && <EmergencyVaultScreen />}
        {activeTab === 'search' && <HospitalSearchScreen />}
      </View>

      {/* Tombol Dark Mode responsif terhadap Safe Area Top */}
      <TouchableOpacity
        accessibilityLabel={isDarkMode ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
        style={[
          styles.themeToggleButton,
          {
            top: Math.max(insets.top + 8, 42),
            backgroundColor: colors.surfaceCardTranslucent,
            borderColor: colors.border,
          },
        ]}
        onPress={toggleDarkMode}
        activeOpacity={0.8}
      >
        <Text style={styles.themeToggleIcon}>{isDarkMode ? '☀️' : '🌙'}</Text>
      </TouchableOpacity>

      {/* Menu Navigasi Bawah responsif terhadap Safe Area Bottom */}
      <View
        style={[
          styles.bottomNav,
          {
            backgroundColor: colors.navBg,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom + 8, 16),
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.navButton,
            { backgroundColor: colors.navButtonBg },
            activeTab === 'gps' && { backgroundColor: colors.primary },
          ]}
          onPress={() => setActiveTab('gps')}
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
            { backgroundColor: colors.navButtonBg },
            activeTab === 'vault' && { backgroundColor: colors.primary },
          ]}
          onPress={() => setActiveTab('vault')}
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
            { backgroundColor: colors.navButtonBg },
            activeTab === 'search' && { backgroundColor: colors.primary },
          ]}
          onPress={() => setActiveTab('search')}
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
}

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
    right: 16,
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
  bottomNav: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 10,
    paddingHorizontal: 10,
    elevation: 12,
    zIndex: 100,
  },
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