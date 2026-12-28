import { create } from 'zustand';
import { Coordinates, HospitalItem } from '../types/location';

export type AppTab = 'gps' | 'vault' | 'search';

export interface AmbulanceUnit {
  id: string;
  plateNumber: string;
  driverName: string;
  status: 'STANDBY' | 'ON_THE_WAY' | 'ARRIVED';
  coordinates: Coordinates;
}

interface EmergencyState {
  activeTab: AppTab;
  selectedHospital: HospitalItem;
  isNetworkConnected: boolean;
  isDarkMode: boolean;
  isPanicActive: boolean;
  activeAmbulance: AmbulanceUnit | null;
  setActiveTab: (tab: AppTab) => void;
  selectHospitalAndNavigate: (hospital: HospitalItem) => void;
  setNetworkStatus: (status: boolean) => void;
  toggleDarkMode: () => void;
  triggerPanic: () => void;
  cancelPanic: () => void;
  updateAmbulancePosition: (coords: Coordinates) => void;
  resetAmbulance: () => void;
}

export const useEmergencyStore = create<EmergencyState>((set) => ({
  activeTab: 'gps',
  selectedHospital: {
    id: '1',
    name: 'RSUD Dr. Saiful Anwar',
    address: 'Jl. Jaksa Agung Suprapto No.2, Klojen',
    phone: '0815-5560-6668',
    coordinates: { latitude: -7.97332, longitude: 112.63208 },
  },
  
  isNetworkConnected: true,
  isDarkMode: false,
  isPanicActive: false,
  activeAmbulance: {
    id: 'AMB-01',
    plateNumber: 'N 1198 AA',
    driverName: 'Pak Slamet (PMI Kota Malang)',
    status: 'STANDBY',
    coordinates: { latitude: -7.9700, longitude: 112.6300 },
  },
  setActiveTab: (tab) => set({ activeTab: tab }),
  selectHospitalAndNavigate: (hospital) =>
    set({
      selectedHospital: hospital,
      activeTab: 'gps',
    }),
  setNetworkStatus: (status) => set({ isNetworkConnected: status }),
  toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
  triggerPanic: () =>
    set((state) => ({
      isPanicActive: true,
      activeAmbulance: state.activeAmbulance
        ? { ...state.activeAmbulance, status: 'ON_THE_WAY' }
        : null,
    })),
  cancelPanic: () =>
    set((state) => ({
      isPanicActive: false,
      activeAmbulance: state.activeAmbulance
        ? { ...state.activeAmbulance, status: 'STANDBY' }
        : null,
    })),
  updateAmbulancePosition: (coords) =>
    set((state) => ({
      activeAmbulance: state.activeAmbulance
        ? { ...state.activeAmbulance, coordinates: coords }
        : null,
    })),
  resetAmbulance: () => set({ activeAmbulance: null }),
}));