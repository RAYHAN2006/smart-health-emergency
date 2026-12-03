import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import MapScreen from './src/screens/MapScreen';
import EmergencyVaultScreen from './src/screens/EmergencyVaultScreen';
import HospitalSearchScreen from './src/screens/HospitalSearchScreen';
import { useThemeColors } from './src/theme/colors';

export default function App() {
  const [activeTab, setActiveTab] = useState<'gps' | 'vault' | 'search'>('search');
  const { colors, isDarkMode, toggleDarkMode } = useThemeColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />

      {/* Layar Tampilan */}
      <View style={styles.screenContainer}>
        {activeTab === 'gps' && <MapScreen />}
        {activeTab === 'vault' && <EmergencyVaultScreen />}
        {activeTab === 'search' && <HospitalSearchScreen />}
      </View>

      {/* Tombol Dark Mode yang selalu menempel di setiap halaman */}
      <TouchableOpacity
        accessibilityLabel={isDarkMode ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
        style={[
          styles.themeToggleButton,
          {
            backgroundColor: colors.surfaceCardTranslucent,
            borderColor: colors.border,
          },
        ]}
        onPress={toggleDarkMode}
        activeOpacity={0.8}
      >
        <Text style={styles.themeToggleIcon}>{isDarkMode ? '☀️' : '🌙'}</Text>
      </TouchableOpacity>

      {/* Menu Navigasi Bawah 3 Tab */}
      <View
        style={[
          styles.bottomNav,
          {
            backgroundColor: colors.navBg,
            borderTopColor: colors.border,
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

const styles = StyleSheet.create({
  container: { flex: 1 },
  screenContainer: { flex: 1 },
  themeToggleButton: {
    position: 'absolute',
    top: 46,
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
    paddingBottom: 48,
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