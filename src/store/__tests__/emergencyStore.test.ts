import { useEmergencyStore } from '../emergencyStore';

describe('Unit Test: Zustand Global Emergency Store (Anggota 1)', () => {
  beforeEach(() => {
    useEmergencyStore.setState({
      activeTab: 'search',
      isPanicActive: false,
      isDarkMode: false,
    });
  });

  test('triggerPanic mengaktifkan status darurat dan mengubah status ambulans menjadi ON_THE_WAY', () => {
    useEmergencyStore.getState().triggerPanic();
    const state = useEmergencyStore.getState();

    expect(state.isPanicActive).toBe(true);
    expect(state.activeAmbulance?.status).toBe('ON_THE_WAY');
  });

  test('cancelPanic menonaktifkan status darurat dan mengembalikan ambulans ke STANDBY', () => {
    useEmergencyStore.getState().triggerPanic();
    useEmergencyStore.getState().cancelPanic();
    const state = useEmergencyStore.getState();

    expect(state.isPanicActive).toBe(false);
    expect(state.activeAmbulance?.status).toBe('STANDBY');
  });

  test('selectHospitalAndNavigate memilih rumah sakit target dan memindahkan tab ke gps', () => {
    const targetHospital = {
      id: '2',
      name: 'Rumah Sakit UMM',
      address: 'Jl. Raya Tlogomas No.45, Lowokwaru',
      phone: '0341-561666',
      coordinates: { latitude: -7.9263, longitude: 112.5991 },
    };

    useEmergencyStore.getState().selectHospitalAndNavigate(targetHospital);
    const state = useEmergencyStore.getState();

    expect(state.selectedHospital.name).toBe('Rumah Sakit UMM');
    expect(state.activeTab).toBe('gps');
  });

  test('toggleDarkMode mengubah status mode gelap/terang secara akurat', () => {
    expect(useEmergencyStore.getState().isDarkMode).toBe(false);
    useEmergencyStore.getState().toggleDarkMode();
    expect(useEmergencyStore.getState().isDarkMode).toBe(true);
  });
});