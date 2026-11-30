import { useState, useEffect, useMemo } from 'react';
import { Subject, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { calculateHaversineDistance, formatDistance } from '../utils/haversine';
import { Coordinates } from '../types/location';

export interface HospitalItem {
  id: string;
  name: string;
  address: string;
  phone: string;
  coordinates: Coordinates;
  distanceInMeters?: number;
  formattedDistance?: string;
}

// Database Faskes Rujukan Malang (Offline Fallback Cache)
export const MALANG_HOSPITALS: HospitalItem[] = [
  {
    id: '1',
    name: 'RSUD Dr. Saiful Anwar (RSSA)',
    address: 'Jl. Jaksa Agung Suprapto No.2, Klojen',
    phone: '0815-5560-6668',
    coordinates: { latitude: -7.9726, longitude: 112.6319 },
  },
  {
    id: '2',
    name: 'RS Universitas Muhammadiyah Malang (RS UMM)',
    address: 'Jl. Raya Tlogomas No.45, Lowokwaru',
    phone: '0341-561666',
    coordinates: { latitude: -7.9208, longitude: 112.5973 },
  },
  {
    id: '3',
    name: 'RS Universitas Brawijaya (RSUB)',
    address: 'Jl. Soekarno Hatta No.9, Lowokwaru',
    phone: '0341-403000',
    coordinates: { latitude: -7.9439, longitude: 112.6163 },
  },
  {
    id: '4',
    name: 'RS Islam Malang (UNISMA)',
    address: 'Jl. Mayjen Haryono No.139, Dinoyo',
    phone: '0341-551356',
    coordinates: { latitude: -7.9405, longitude: 112.6074 },
  },
  {
    id: '5',
    name: 'RS Panti Nirmala',
    address: 'Jl. Kebalen Wetan No.2-8, Kebonsari',
    phone: '0341-362459',
    coordinates: { latitude: -7.9890, longitude: 112.6360 },
  },
];

export function useHospitalSearchRxJS(userLocation: Coordinates | null) {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<HospitalItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOfflineFallback, setIsOfflineFallback] = useState(false);

  // Subject RxJS untuk menangkap ketikan pengguna
  const searchSubject$ = useMemo(() => new Subject<string>(), []);

  useEffect(() => {
    // Pipeline RxJS sesuai Sub-CPMK 9
    const subscription = searchSubject$
      .pipe(
        debounceTime(300),           // 1. Operator: debounceTime
        distinctUntilChanged(),      // 2. Operator: distinctUntilChanged
        switchMap((query) => {       // 3. Operator: switchMap
          setIsSearching(true);
          const lowerQuery = query.toLowerCase().trim();

          // Penapisan data rumah sakit berdasarkan nama atau alamat
          const filtered = MALANG_HOSPITALS.filter(
            (h) =>
              h.name.toLowerCase().includes(lowerQuery) ||
              h.address.toLowerCase().includes(lowerQuery)
          ).map((hospital) => {
            // Hitung jarak Haversine otomatis ke posisi live user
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

          // Urutkan dari yang terdekat
          filtered.sort((a, b) => (a.distanceInMeters || 0) - (b.distanceInMeters || 0));

          return of(filtered);
        }),
        catchError(() => {
          // Graceful Offline Fallback jika ada kegagalan query
          setIsOfflineFallback(true);
          return of(MALANG_HOSPITALS);
        })
      )
      .subscribe((data) => {
        setResults(data);
        setIsSearching(false);
      });

    // Jalankan pencarian awal sekali saat komponen pertama kali dibuka
    searchSubject$.next('');

    // Cleanup memori saat unmount (Zero Memory Leak)
    return () => {
      subscription.unsubscribe();
    };
  }, [searchSubject$, userLocation]);

  const handleSearchChange = (text: string) => {
    setSearchTerm(text);
    searchSubject$.next(text);
  };

  return {
    searchTerm,
    results,
    isSearching,
    isOfflineFallback,
    handleSearchChange,
  };
}