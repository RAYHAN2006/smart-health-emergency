import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import EmergencyVaultScreen from './src/screens/EmergencyVaultScreen';
import MapScreen from './src/screens/MapScreen';

export default function App() {
  const [activeTab, setActiveTab] = useState<'gps' | 'vault'>('gps');

  return (
    <View style={styles.container}>
      {/* Layar Tampilan */}
      <View style={styles.screenContainer}>
        {activeTab === 'gps' ? <MapScreen /> : <EmergencyVaultScreen />}
      </View>

      {/* Menu Navigasi Bawah (Dinaikkan agar pas di atas tombol home Android) */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={[styles.navButton, activeTab === 'gps' && styles.activeNavButton]}
          onPress={() => setActiveTab('gps')}
        >
          <Text style={[styles.navText, activeTab === 'gps' && styles.activeNavText]}>
            📍 Peta & GPS (M9)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navButton, activeTab === 'vault' && styles.activeNavButton]}
          onPress={() => setActiveTab('vault')}
        >
          <Text style={[styles.navText, activeTab === 'vault' && styles.activeNavText]}>
            🔐 Vault Medis (M10)
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  screenContainer: {
    flex: 1,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#1A1A1A',
    borderTopWidth: 1,
    borderTopColor: '#333333',
    paddingTop: 10,
    paddingBottom: 48, // Jarak dinaikkan pas di atas tombol home/kembali Android
    paddingHorizontal: 14,
    elevation: 12,
    zIndex: 100,
  },
  navButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    marginHorizontal: 5,
    backgroundColor: '#282828',
  },
  activeNavButton: {
    backgroundColor: '#1565C0',
  },
  navText: {
    color: '#9E9E9E',
    fontSize: 13,
    fontWeight: '600',
  },
  activeNavText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});