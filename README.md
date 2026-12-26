# MAR-SMART — Kabupaten Pati

**MAR-SMART** (*Managed Aquifer Recharge – Spatial Modeling & Allocation Recommendation Tool*) adalah purwarupa aplikasi web Sistem Pendukung Keputusan (SPK) Geospasial untuk penentuan lokasi prioritas imbuhan air tanah (*Managed Aquifer Recharge*) di wilayah rawan kekeringan **Kabupaten Pati, Jawa Tengah**.

Aplikasi memodelkan **9 parameter spasial** (6 peta tematik fisik + 3 parameter citra **Landsat 8 OLI/TIRS**: *Lineament Density*, *Clay Mineral Ratio* SWIR1/SWIR2, dan *Runoff Potential*), menggabungkannya dengan **Skoring Urgensi Kekeringan Desa** (acuan BPBD Kabupaten Pati per 6 November 2026: **85 desa di 11 kecamatan** pada **CAT Kudus** dan **CAT Pati-Rembang**), serta menghasilkan saran **Jenis Struktur Resapan** berbasis *rule-based decision logic*.

> **Catatan Penting:** MAR-SMART merupakan dasar perencanaan konservasi air tanah daerah. Implementasi fisik tetap membutuhkan **verifikasi lapangan** (uji kapasitas infiltrasi, survei kondisi akuifer, serta uji kuantitas dan kualitas sumber air baku).

---

## Cara Menjalankan Aplikasi

Pastikan **Node.js ≥ 18** dan **npm** telah terpasang.

```bash
# 1. Instal seluruh dependency
npm install

# 2. Jalankan server pengembangan (Vite)
npm run dev

# 3. Bangun versi produksi & cek TypeScript
npm run build
```

Buka browser pada alamat yang ditampilkan Vite (default: `http://localhost:5173`). Pada halaman Login, gunakan tombol **Akses Cepat Demo (1-Klik)** untuk masuk langsung sebagai *Perencana Daerah*, *Peneliti / Hidrogeolog*, atau *Mode Tamu / Juri Presentasi*.

> **Catatan Windows (`scripts/run-vite.mjs`):** Jika folder proyek mengandung karakter `#` (seperti `## LOMBA`), skrip `scripts/run-vite.mjs` secara otomatis membuat *directory junction* sementara agar Vite berjalan tanpa kendala resolusi URL fragment. Untuk kemudahan lintas-alat, disarankan tetap menggunakan nama folder tanpa `#` saat deployment produksi.

---

## Struktur Proyek

```text
src/
├── types/mar.ts              # Definisi tipe TypeScript (Site, MCDA, RBAC, Verifikasi)
├── data/
│   ├── districts.ts          # Data 11 kecamatan rawan kekeringan Pati (total 85 desa)
│   ├── marSites.ts           # 18 titik kandidat MAR lengkap dengan 9 skor & metrik fisik
│   ├── patiGeoJson.ts        # Layer GeoJSON WGS 84 (CAT, Kecamatan, Overlay, Sungai, Landsat 8)
│   └── users.ts              # Profil pengguna simulasi RBAC
├── utils/scoring.ts          # Mesin normalisasi bobot MCDA, Weighted Overlay, & Rule-Based Logic
├── services/marDataService.ts# Abstraksi pengambilan data + ekspor CSV & GeoJSON (QGIS-ready)
├── context/AppContext.tsx    # State global (Auth, Dark/Light mode, MCDA real-time, Verifikasi)
├── components/               # AppShell, SiteDetailDrawer, ComparisonModal, PrintSiteModal, Toast
└── pages/                    # LoginPage, MapPage, SimulatorPage, AnalyticsPage, PriorityTablePage, MethodologyPage
```

---

## Panduan Integrasi Data Asli (QGIS / Google Earth Engine / FastAPI)

Seluruh data simulasi terisolasi secara modular di `src/data/` dan diakses melalui `src/services/marDataService.ts`:

1. **Mengganti Layer Peta dari Ekspor QGIS / Google Earth Engine (GEE):**
   - Ekspor layer vektor dari QGIS atau GEE ke format **GeoJSON (EPSG:4326 / WGS 84)**.
   - Ganti koleksi fitur di `src/data/patiGeoJson.ts` (`CAT_ZONES_GEOJSON`, `DROUGHT_DISTRICTS_GEOJSON`, `MAR_SUITABILITY_ZONES_GEOJSON`, `RIVERS_GEOJSON`, `LANDSAT_LINEAMENT_GEOJSON`, `LANDSAT_CLAY_GEOJSON`, `LANDSAT_RUNOFF_GEOJSON`) sambil mempertahankan kunci properti yang dipakai pada tooltip/styling di `src/pages/MapPage.tsx`.
   - Untuk hasil ekstraksi titik kandidat dari QGIS/GEE, isi array `MAR_SITES_RAW` pada `src/data/marSites.ts` mengikuti antarmuka `MarSiteRaw` di `src/types/mar.ts`.

2. **Menghubungkan ke Backend Python FastAPI + PostGIS:**
   - Ubah metode di `src/services/marDataService.ts` menjadi fungsi asinkron (`async`) yang memanggil endpoint FastAPI, misalnya:
     - `GET /api/v1/mar/sites` → mengembalikan array `MarSiteRaw[]`
     - `GET /api/v1/mar/layers/{layer_name}` → mengembalikan GeoJSON `FeatureCollection` dari PostGIS (`ST_AsGeoJSON`)
     - `PATCH /api/v1/mar/sites/{id}/verification` → menyimpan status checklist verifikasi lapangan ke database
   - Perhitungan skor MCDA real-time di `src/utils/scoring.ts` dapat tetap dijalankan di sisi klien agar interaksi slider tetap instan, atau disinkronkan ke endpoint `POST /api/v1/mar/simulate` untuk pemrosesan raster di server.
