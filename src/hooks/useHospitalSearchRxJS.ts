import { useState, useEffect, useMemo, useCallback } from 'react';
import { Subject, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { calculateHaversineDistance, formatDistance } from '../utils/haversine';
import { Coordinates, HospitalItem } from '../types/location';

// Database Faskes Rujukan Malang (Koordinat Pas di Gedung RS)
export const MALANG_HOSPITALS: HospitalItem[] = [
  {
    id: '1',
    name: 'RSUD Dr. Saiful Anwar',
    address: 'Jl. Jaksa Agung Suprapto No.2, Klojen',
    phone: '0815-5560-6668',
    coordinates: { latitude: -7.97332, longitude: 112.63208 },
  },
  {
    id: '2',
    name: 'Rumah Sakit UMM',
    address: 'Jl. Raya Tlogomas No.45, Lowokwaru',
    phone: '0341-561666',
    coordinates: { latitude: -7.9263, longitude: 112.5991 },
  },
  {
    id: '3',
    name: 'RS Universitas Brawijaya (RSUB)',
    address: 'Jl. Soekarno Hatta No.9, Lowokwaru',
    phone: '0341-403000',
    coordinates: { latitude: -7.941089, longitude: 112.621526 },
  },
  {
    id: '4',
    name: 'RSI UNISMA Malang',
    address: 'Jl. Mayjen Haryono No.139, Dinoyo',
    phone: '0341-551356',
    coordinates: { latitude: -7.9402, longitude: 112.6090 },
  },
  {
    id: '5',
    name: 'RS Panti Nirmala',
    address: 'Jl. Kebalen Wetan No.2-8, Kebonsari',
    phone: '0341-362459',
    coordinates: { latitude: -7.99425, longitude: 112.6340 },
  },
];

export function useHospitalSearchRxJS(userLocation: Coordinates | null) {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<HospitalItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOfflineFallback, setIsOfflineFallback] = useState(false);

  const searchSubject$ = useMemo(() => new Subject<string>(), []);

  useEffect(() => {
    const subscription = searchSubject$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((query) => {
          setIsSearching(true);
          const lowerQuery = query.toLowerCase().trim();

          const filtered = MALANG_HOSPITALS.filter(
            (h) =>
              h.name.toLowerCase().includes(lowerQuery) ||
              h.address.toLowerCase().includes(lowerQuery)
          ).map((hospital) => {
            if (userLocation) {
              const distance = calculateHaversineDistance(userLocation, hospital.coordinates);
              return {
                ...hospital,
                distanceInMeters: distance,
                formattedDistance: formatDistance(distance),
              };
            }
            return hospital;
          });

          filtered.sort((a, b) => (a.distanceInMeters || 0) - (b.distanceInMeters || 0));
          return of(filtered);
        }),
        catchError(() => {
          // Check 2: Graceful Offline Fallback
          setIsOfflineFallback(true);
          return of(MALANG_HOSPITALS);
        })
      )
      .subscribe((data) => {
        setResults(data);
        setIsSearching(false);
      });

    searchSubject$.next('');

    // Check 3: Unsubscribe RxJS saat effect berubah / unmount
    return () => {
      subscription.unsubscribe();
    };
  }, [searchSubject$, userLocation]);

  // Check 3: Complete Subject hanya saat hook benar-benar unmount (Zero Memory Leak)
  useEffect(() => {
    return () => {
      searchSubject$.complete();
    };
  }, [searchSubject$]);

  // 16ms Mandate: Stabilkan referensi handler dengan useCallback
  const handleSearchChange = useCallback(
    (text: string) => {
      setSearchTerm(text);
      searchSubject$.next(text);
    },
    [searchSubject$]
  );

  return {
    searchTerm,
    results,
    isSearching,
    isOfflineFallback,
    handleSearchChange,
  };
}