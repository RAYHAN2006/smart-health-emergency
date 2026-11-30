import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import MapScreen from './src/screens/MapScreen';
import EmergencyVaultScreen from './src/screens/EmergencyVaultScreen';
import HospitalSearchScreen from './src/screens/HospitalSearchScreen';

export default function App() {
  const [activeTab, setActiveTab] = useState<'gps' | 'vault' | 'search'>('search');

  return (
    <View style={styles.container}>
      {/* Layar Tampilan */}
      <View style={styles.screenContainer}>
        {activeTab === 'gps' && <MapScreen />}
        {activeTab === 'vault' && <EmergencyVaultScreen />}
        {activeTab === 'search' && <HospitalSearchScreen />}
      </View>

      {/* Menu Navigasi Bawah 3 Tab */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={[styles.navButton, activeTab === 'gps' && styles.activeNavButton]}
          onPress={() => setActiveTab('gps')}
        >
          <Text style={[styles.navText, activeTab === 'gps' && styles.activeNavText]}>
            📍 Peta (M9)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navButton, activeTab === 'vault' && styles.activeNavButton]}
          onPress={() => setActiveTab('vault')}
        >
          <Text style={[styles.navText, activeTab === 'vault' && styles.activeNavText]}>
            🔐 Vault (M10)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navButton, activeTab === 'search' && styles.activeNavButton]}
          onPress={() => setActiveTab('search')}
        >
          <Text style={[styles.navText, activeTab === 'search' && styles.activeNavText]}>
            🔎 Cari (M11)
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  screenContainer: { flex: 1 },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#1A1A1A',
    borderTopWidth: 1,
    borderTopColor: '#333333',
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
    backgroundColor: '#282828',
  },
  activeNavButton: { backgroundColor: '#1565C0' },
  navText: { color: '#9E9E9E', fontSize: 12, fontWeight: '600' },
  activeNavText: { color: '#FFFFFF', fontWeight: 'bold' },
});