import { useState, useCallback } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { saveToScopedStorage, deleteEmergencyFile } from '../utils/fileVault';

export function useEmergencyPhoto() {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const capturePhoto = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      // Check 1: Explicit Permission Just-In-Time
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setErrorMessage('Izin kamera ditolak. Tidak dapat mengambil foto darurat.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.6,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const tempUri = result.assets[0].uri;
        const fileName = `emergency_${Date.now()}.jpg`;
        const permanentUri = await saveToScopedStorage(tempUri, fileName);
        setPhotoUri(permanentUri);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal mengambil foto darurat');
    } finally {
      setLoading(false);
    }
  }, []);

  const removePhoto = useCallback(async () => {
    if (!photoUri) return;
    try {
      setErrorMessage(null);
      await deleteEmergencyFile(photoUri);
      setPhotoUri(null);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal menghapus foto dari Scoped Storage');
    }
  }, [photoUri]);

  return { photoUri, loading, errorMessage, capturePhoto, removePhoto };
}