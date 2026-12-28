import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import MapScreen from './src/screens/MapScreen';
import EmergencyVaultScreen from './src/screens/EmergencyVaultScreen';
import HospitalSearchScreen from './src/screens/HospitalSearchScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import { useThemeColors } from './src/theme/colors';
import { useEmergencyStore } from './src/store/emergencyStore';
import { useAuthStore } from './src/store/authStore';

const sosMascot = require('./assets/sos-mascot.jpg');

const MainApp = React.memo(function MainApp() {
  // Precision Selectors Zustand (Single Source of Truth tanpa over-subscription)
  const activeTab = useEmergencyStore((s) => s.activeTab);
  const setActiveTab = useEmergencyStore((s) => s.setActiveTab);

  const session = useAuthStore((s) => s.session);
  const isLoadingAuth = useAuthStore((s) => s.isLoading);
  const initializeAuth = useAuthStore((s) => s.initialize);

  const [authScreen, setAuthScreen] = useState<'login' | 'register'>('login');

  useEffect(() => {
    const unsubscribe = initializeAuth();
    return unsubscribe;
  }, [initializeAuth]);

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
  const handleShowRegister = useCallback(() => setAuthScreen('register'), []);
  const handleShowLogin = useCallback(() => setAuthScreen('login'), []);

  const themeToggle = (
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
  );

  if (isLoadingAuth) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.surface }]}>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        <View
          style={[
            styles.loadingMascotFrame,
            {
              backgroundColor: isDarkMode ? '#1E293B' : '#E0F2FE',
              borderColor: isDarkMode ? '#334155' : '#BAE6FD',
            },
          ]}
        >
          <Image source={sosMascot} style={styles.loadingMascotImage} resizeMode="cover" />
        </View>
        <ActivityIndicator size="large" color={colors.primary} style={styles.loadingSpinner} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Memeriksa sesi akun...
        </Text>
      </View>
    );
  }

  if (!session) {
    return (
      <View style={[styles.container, { backgroundColor: colors.surface }]}>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        {authScreen === 'login' ? (
          <LoginScreen onNavigateToRegister={handleShowRegister} />
        ) : (
          <RegisterScreen onNavigateToLogin={handleShowLogin} />
        )}
        {themeToggle}
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />

      <View style={styles.screenContainer}>
        {activeTab === 'gps' && <MapScreen />}
        {activeTab === 'vault' && <EmergencyVaultScreen />}
        {activeTab === 'search' && <HospitalSearchScreen />}
      </View>

      {themeToggle}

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
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  loadingMascotFrame: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    overflow: 'hidden',
  },
  loadingMascotImage: { width: '100%', height: '100%' },
  loadingSpinner: { marginTop: 20 },
  loadingText: { marginTop: 12, fontSize: 13, fontWeight: '500' },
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