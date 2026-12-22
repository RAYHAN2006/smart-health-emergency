import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import PanicButton from '../PanicButton';
import { useEmergencyStore } from '../../store/emergencyStore';

// Mock animasi native Reanimated agar berjalan mulus di lingkungan test Jest
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: {
      View,
    },
    useSharedValue: (val: number) => ({ value: val }),
    useAnimatedStyle: () => ({}),
    withRepeat: (val: number) => val,
    withTiming: (val: number) => val,
    withSpring: (val: number) => val,
    cancelAnimation: jest.fn(),
  };
});

describe('Integration Test: Komponen UI PanicButton (Anggota 2)', () => {
  beforeEach(() => {
    useEmergencyStore.setState({ isPanicActive: false });
  });

  test('menampilkan tombol SOS awal dan berubah menjadi BATALKAN DARURAT saat ditekan', async () => {
    const { getByText } = await render(<PanicButton />);

    // 1. Pastikan teks awal muncul
    const sosButton = getByText('🆘 PANIC SOS');
    expect(sosButton).toBeTruthy();

    // 2. Simulasi user menekan tombol Panic SOS
    await fireEvent.press(sosButton);

    // 3. Pastikan UI langsung berubah mengikuti Zustand Store
    expect(getByText('🚨 BATALKAN DARURAT')).toBeTruthy();
    expect(useEmergencyStore.getState().isPanicActive).toBe(true);

    // 4. Tekan lagi untuk membatalkan darurat
    await fireEvent.press(getByText('🚨 BATALKAN DARURAT'));
    expect(getByText('🆘 PANIC SOS')).toBeTruthy();
    expect(useEmergencyStore.getState().isPanicActive).toBe(false);
  }, 15000);
});