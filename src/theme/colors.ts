import { useEmergencyStore } from '../store/emergencyStore';

export interface ThemeColors {
  surface: string;
  surfaceCard: string;
  surfaceCardTranslucent: string;
  surfaceInput: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  successText: string;
  successContainer: string;
  onSuccessContainer: string;
  successBorder: string;
  errorText: string;
  errorContainer: string;
  onErrorContainer: string;
  errorBorder: string;
  navBg: string;
  navButtonBg: string;
  navText: string;
}

const lightColors: ThemeColors = {
  surface: '#F7F8FA',
  surfaceCard: '#FFFFFF',
  surfaceCardTranslucent: 'rgba(255, 255, 255, 0.95)',
  surfaceInput: '#F1F5F9',
  surfaceElevated: '#F1F5F9',
  textPrimary: '#111827',
  textSecondary: '#4B5563',
  textMuted: '#6B7280',
  border: '#E5E7EB',
  primary: '#D91B24',
  onPrimary: '#FFFFFF',
  primaryContainer: '#FEE2E2',
  onPrimaryContainer: '#7F1D1D',
  successText: '#15803D',
  successContainer: '#DCFCE7',
  onSuccessContainer: '#14532D',
  successBorder: 'rgba(21, 128, 61, 0.3)',
  errorText: '#DC2626',
  errorContainer: '#FEE2E2',
  onErrorContainer: '#991B1B',
  errorBorder: 'rgba(220, 38, 38, 0.3)',
  navBg: '#FFFFFF',
  navButtonBg: '#F1F5F9',
  navText: '#4B5563',
};

const darkColors: ThemeColors = {
  surface: '#121212',
  surfaceCard: '#1E1E1E',
  surfaceCardTranslucent: 'rgba(30, 30, 30, 0.95)',
  surfaceInput: '#2C2C2C',
  surfaceElevated: '#282828',
  textPrimary: '#F9FAFB',
  textSecondary: '#B0BEC5',
  textMuted: '#9CA3AF',
  border: '#333333',
  primary: '#D91B24',
  onPrimary: '#FFFFFF',
  primaryContainer: '#450A0A',
  onPrimaryContainer: '#FCA5A5',
  successText: '#4ADE80',
  successContainer: '#1B3820',
  onSuccessContainer: '#86EFAC',
  successBorder: 'rgba(74, 222, 128, 0.3)',
  errorText: '#F87171',
  errorContainer: '#3B1212',
  onErrorContainer: '#FCA5A5',
  errorBorder: 'rgba(248, 113, 113, 0.35)',
  navBg: '#1A1A1A',
  navButtonBg: '#282828',
  navText: '#9E9E9E',
};

/**
 * Mengembalikan palet warna aktif sesuai status Dark Mode di store global.
 */
export function useThemeColors(): { colors: ThemeColors; isDarkMode: boolean; toggleDarkMode: () => void } {
  const isDarkMode = useEmergencyStore((state) => state.isDarkMode);
  const toggleDarkMode = useEmergencyStore((state) => state.toggleDarkMode);
  return {
    colors: isDarkMode ? darkColors : lightColors,
    isDarkMode,
    toggleDarkMode,
  };
}
