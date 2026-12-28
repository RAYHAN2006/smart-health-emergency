import { calculateHaversineDistance, formatDistance } from '../haversine';
import { Coordinates } from '../../types/location';

describe('Unit Test: Komputasi Spasial Haversine (Anggota 3)', () => {
  test('menghasilkan jarak 0 meter untuk dua titik koordinat yang sama persis', () => {
    const point: Coordinates = { latitude: -7.9263, longitude: 112.5991 };
    expect(calculateHaversineDistance(point, point)).toBe(0);
  });

  test('menghitung jarak akurat dari area UMM III ke RSUD Dr. Saiful Anwar Malang (~6-7 km)', () => {
    const ummArea: Coordinates = { latitude: -7.9215, longitude: 112.5975 };
    const rssaCoords: Coordinates = { latitude: -7.9723, longitude: 112.6314 };

    const distance = calculateHaversineDistance(ummArea, rssaCoords);
    expect(distance).toBeGreaterThan(6000);
    expect(distance).toBeLessThan(7500);
  });

  test('memformat jarak di bawah 1000 meter ke satuan meter (m)', () => {
    expect(formatDistance(540)).toBe('540 m');
    expect(formatDistance(0)).toBe('0 m');
  });

  test('memformat jarak 1000 meter atau lebih ke satuan kilometer (km)', () => {
    expect(formatDistance(1000)).toBe('1.00 km');
    expect(formatDistance(6950)).toBe('6.95 km');
  });
});