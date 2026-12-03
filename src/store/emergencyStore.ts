import { create } from 'zustand';
import { Coordinates } from '../types/location';

export interface AmbulanceUnit {
  id: string;
  plateNumber: string;
  driverName: string;
  status: 'STANDBY' | 'ON_THE_WAY' | 'ARRIVED';
  coordinates: Coordinates;
}

interface EmergencyState {
  isNetworkConnected: boolean;
  isDarkMode: boolean;
  activeAmbulance: AmbulanceUnit | null;
  setNetworkStatus: (status: boolean) => void;
  toggleDarkMode: () => void;
  updateAmbulancePosition: (coords: Coordinates) => void;
  resetAmbulance: () => void;
}

export const useEmergencyStore = create<EmergencyState>((set) => ({
  isNetworkConnected: true,
  isDarkMode: false,
  activeAmbulance: {
    id: 'AMB-01',
    plateNumber: 'N 1198 AA',
    driverName: 'Pak Slamet (PMI Kota Malang)',
    status: 'STANDBY',
    coordinates: { latitude: -7.9700, longitude: 112.6300 },
  },
  setNetworkStatus: (status) => set({ isNetworkConnected: status }),
  toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
  updateAmbulancePosition: (coords) =>
    set((state) => ({
      activeAmbulance: state.activeAmbulance
        ? { ...state.activeAmbulance, coordinates: coords }
        : null,
    })),
  resetAmbulance: () =>
    set({
      activeAmbulance: null,
    }),
}));
