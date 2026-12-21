import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { Coordinates } from '../types/location';

interface UseLocationTrackingOptions {
  distanceInterval?: number;
  timeInterval?: number;
}

export function useLocationTracking(options: UseLocationTrackingOptions = {}) {
  const { distanceInterval = 5, timeInterval = 3000 } = options;
  const [currentLocation, setCurrentLocation] = useState<Coordinates | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let subscriber: Location.LocationSubscription | null = null;
    let isMounted = true;

    async function startWatching() {
      try {
        setIsLoading(true);
        setErrorMsg(null);

        // Check 1: Explicit Runtime Permission Just-In-Time
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          if (isMounted) {
            setErrorMsg('Izin akses lokasi ditolak oleh pengguna.');
            setIsLoading(false);
          }
          return;
        }

        const initialLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        if (!isMounted) return;

        setCurrentLocation({
          latitude: initialLocation.coords.latitude,
          longitude: initialLocation.coords.longitude,
        });
        setIsLoading(false);

        const activeSubscriber = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            distanceInterval,
            timeInterval,
          },
          (location) => {
            if (isMounted) {
              setCurrentLocation({
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
              });
            }
          }
        );

        // Check 3: Jika komponen sudah terlanjur unmount saat await, langsung matikan GPS
        if (!isMounted) {
          activeSubscriber.remove();
          return;
        }

        subscriber = activeSubscriber;
      } catch (err: any) {
        if (isMounted) {
          setErrorMsg(err?.message || 'Gagal memuat sinyal GPS');
          setIsLoading(false);
        }
      }
    }

    startWatching();

    // Check 3: Cleanup sempurna saat unmount (Zero Memory Leak)
    return () => {
      isMounted = false;
      if (subscriber) {
        subscriber.remove();
        subscriber = null;
      }
    };
  }, [distanceInterval, timeInterval]);

  return { currentLocation, errorMsg, isLoading };
}