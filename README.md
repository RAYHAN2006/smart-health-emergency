# Smart Health & Emergency Response System (SDG 3)

Aplikasi seluler tanggap darurat medis berbasis **Location-Based Service (LBS)** yang dirancang menggunakan **React Native (Expo SDK)**, **Zustand (Unidirectional Data Flow)**, **RxJS**, **Supabase Auth**, **Expo Secure Store**, **Scoped Storage**, dan **Leaflet OpenStreetMap WebView**.

Proyek ini dikembangkan untuk memenuhi Tugas Besar Mata Kuliah **Pemrograman Mobile (Pertemuan 9–15)** dengan menerapkan alur kerja *AI Vibe Coding*, *Architect's Audit Protocol*, *16-Millisecond Mandate (60 FPS)*, serta nilai-nilai **Al-Islam dan Kemuhammadiyahan (Ikhlas, Itqan, Amanah)**.

---

## Identitas Kelompok 7 (Kelas C — Topik A / SDG 3)

| Peran | Nama & NIM | Akun GitHub | Tanggung Jawab Utama |
| :--- | :--- | :--- | :--- |
| **Anggota 1** *(Lead System Architect & Security Engineer)* | Muhammad Syakhish Al Hanif (`202410370110189`) | `@GEKKO7E` | Arsitektur Zustand UDF (`emergencyStore`, `authStore`), Enkripsi `expo-secure-store`, Integrasi Supabase Auth & Schema RLS, Automated Testing & EAS Build |
| **Anggota 2** *(Lead Frontend & Performance Specialist)* | Danishwara Eka Putra Widiyanto (`202410370110181`) | `@CreamyButDreamy` | UI Deklaratif & Responsif (Portrait/Landscape), Dark/Light Theme, Animasi `react-native-reanimated` (`PanicButton`, `SkeletonLoader`), Audit 60 FPS (*16ms Mandate*) |
| **Anggota 3** *(Lead Hardware & Spatial/Network Engineer)* | Maulana Rayhan Zulkarnaen (`202410370110170`) | `@RAYHAN2006` | Peta Interaktif & Pelacakan GPS (`expo-location`, Leaflet WebView), Komputasi Spasial **Haversine**, Scoped Storage (`expo-file-system`), Pencarian Reaktif **RxJS Pipeline** & Offline Fallback |

---

## Fitur Utama

1. **Autentikasi Pengguna (Supabase Auth + RLS):**
   - Halaman **Login** dan **Register** (`src/screens/LoginScreen.tsx`, `src/screens/RegisterScreen.tsx`) terhubung ke Supabase dengan manajemen sesi di `src/store/authStore.ts` dan penyimpanan sesi lokal via `AsyncStorage`.
   - Profil pengguna otomatis dibuat melalui trigger PostgreSQL dan dilindungi *Row Level Security (RLS)* (`supabase/schema.sql`).
2. **Peta Darurat & Pelacakan GPS Real-Time (M9):**
   - Pemetaan lokasi pengguna dan 5 rumah sakit rujukan di Kota Malang menggunakan **Leaflet + OpenStreetMap WebView** (`src/screens/MapScreen.tsx`) yang bebas *crash* di APK *standalone*, mendukung tema **Dark Mode** dan **Light Mode**, serta tombol navigasi rute ke Google Maps.
   - Pelacakan GPS real-time adaptif melalui `src/hooks/useLocationTracking.ts` (`distanceInterval: 5m`, `timeInterval: 3000ms`) dengan *cleanup* otomatis saat unmount (*Zero Memory Leak*).
   - Perhitungan jarak lurus presisi menggunakan **Formulasi Haversine** (`src/utils/haversine.ts`).
   - Tombol darurat **PANIC SOS** dengan animasi pulse 60 FPS (`src/components/PanicButton.tsx`) yang mengaktifkan status unit ambulans (`ON_THE_WAY`).
3. **Emergency Vault — Enkripsi & Scoped Storage Offline-First (M10):**
   - Penyimpanan data medis sensitif (NIK, Golongan Darah, Alergi, Kontak Darurat) terenkripsi *hardware-backed* menggunakan `expo-secure-store` (`src/utils/secureStorage.ts`).
   - Penyimpanan foto kondisi darurat/dokumen secara privat di *sandbox* aplikasi (`FileSystem.documentDirectory`) menggunakan `expo-file-system` (`src/utils/fileVault.ts`) dengan izin *runtime* Just-In-Time (`src/hooks/useEmergencyPhoto.ts`).
4. **Pencarian Faskes Reaktif & Offline Fallback (M11):**
   - Pencarian rumah sakit real-time dengan **RxJS Pipeline** (`debounceTime(300)`, `distinctUntilChanged`, `switchMap`, `catchError`) di `src/hooks/useHospitalSearchRxJS.ts`.
   - Pemilihan rumah sakit otomatis mengarahkan peta ke lokasi tujuan dan memperbarui rute evakuasi.

---

## Arsitektur Sistem & Struktur Folder

Aplikasi menerapkan pemisahan tanggung jawab (*Separation of Concerns*) dan pola **Unidirectional Data Flow (UDF)** berbasis Zustand:

```text
smart-health-emergency/
├── App.tsx                         # Entry point, SafeAreaProvider, Auth Gate & Bottom Navigation
├── app.json                        # Konfigurasi Expo, izin runtime Android, adaptive icon & EAS ID
├── eas.json                        # Konfigurasi EAS Build (development, preview APK, production)
├── .env.example                    # Template environment variable Supabase (aman tanpa kredensial)
├── assets/                         # Icon maskot SOS (sos-icon.png, sos-mascot.jpg)
├── supabase/
│   └── schema.sql                  # Skema tabel profiles, RLS policies & trigger auth Supabase
└── src/
    ├── components/
    │   ├── PanicButton.tsx         # Tombol SOS dengan animasi Reanimated (UI thread)
    │   ├── SkeletonLoader.tsx      # Loading skeleton shimmer adaptif tema
    │   └── __tests__/              # Integration test komponen UI
    ├── hooks/
    │   ├── useEmergencyPhoto.ts    # Custom hook izin kamera/galeri & simpan foto ke vault
    │   ├── useHospitalSearchRxJS.ts# Reactive search pipeline RxJS + kalkulasi jarak Haversine
    │   └── useLocationTracking.ts  # Custom hook GPS watchPositionAsync + cleanup memory leak
    ├── lib/
    │   └── supabase.ts             # Konfigurasi Supabase client via EXPO_PUBLIC_* env vars
    ├── screens/
    │   ├── LoginScreen.tsx         # Layar masuk akun Supabase
    │   ├── RegisterScreen.tsx      # Layar pendaftaran akun baru
    │   ├── MapScreen.tsx           # Peta darurat Leaflet OSM, rute garis lurus & info ambulans
    │   ├── EmergencyVaultScreen.tsx# Brankas data medis terenkripsi, foto dokumen & tombol keluar
    │   └── HospitalSearchScreen.tsx# Pencarian faskes responsif & fallback offline
    ├── store/
    │   ├── authStore.ts            # Zustand store autentikasi & profil Supabase
    │   ├── emergencyStore.ts       # Zustand store navigasi tab, RS terpilih, Panic SOS & tema
    │   └── __tests__/              # Unit test Zustand store
    ├── theme/colors.ts             # Token warna Light & Dark Mode
    ├── types/location.ts           # Definisi tipe TypeScript (Coordinates, HospitalItem)
    └── utils/
        ├── fileVault.ts            # Utilitas Scoped Storage (expo-file-system)
        ├── haversine.ts            # Rumus komputasi jarak Haversine
        ├── secureStorage.ts        # Utilitas enkripsi expo-secure-store
        └── __tests__/              # Unit test utilitas spasial Haversine
```

---

## Panduan Instalasi & Menjalankan Proyek

### Prasyarat
- **Node.js** (v18 atau lebih baru) & **npm**
- Aplikasi **Expo Go** di smartphone Android (untuk mode pengembangan) atau **EAS CLI** (untuk build APK)
- Akun/Project **Supabase** (menjalankan `supabase/schema.sql` di SQL Editor)

### Langkah Instalasi

1. **Clone repositori:**
   ```bash
   git clone https://github.com/RAYHAN2006/smart-health-emergency.git
   cd smart-health-emergency
   ```

2. **Install seluruh dependensi:**
   ```bash
   npm install
   ```

3. **Konfigurasi Environment Variables:**
   Salin file `.env.example` menjadi `.env`, lalu isi kredensial Supabase kamu *(file `.env` diabaikan oleh `.gitignore` sehingga tidak ikut ter-push ke GitHub)*:
   ```bash
   cp .env.example .env
   ```
   Isi file `.env`:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://PROJECT_ID_KAMU.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=ANON_KEY_SUPABASE_KAMU
   ```

4. **Jalankan aplikasi secara lokal (Expo Go):**
   ```bash
   npx expo start -c
   ```
   Scan QR Code yang muncul menggunakan aplikasi **Expo Go** di Android.

---

## Pengujian & Build APK Standalone

### 1. Menjalankan Automated Test & TypeScript Check
```bash
npm test
npx tsc --noEmit
```
Seluruh test suite (`haversine.test.ts`, `emergencyStore.test.ts`, dan `PanicButton.test.tsx`) berjalan menggunakan **Jest** dan **React Native Testing Library** (3 test suites / 9 tests lulus).

### 2. Membangun File APK Android (Expo EAS Build)
Pastikan environment variable sudah diset di EAS Project sebelum build:
```bash
npx eas-cli@latest env:set --name EXPO_PUBLIC_SUPABASE_URL --value "URL_SUPABASE" --environment preview --visibility plaintext
npx eas-cli@latest env:set --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "ANON_KEY_SUPABASE" --environment preview --visibility plaintext
npx eas-cli@latest build -p android --profile preview
```
