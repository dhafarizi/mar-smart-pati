import { MarSiteComputed, VerificationChecklist } from '../types/mar';
import { MAR_SITES_RAW } from '../data/marSites';
import { DROUGHT_DISTRICTS } from '../data/districts';
import {
  CAT_ZONES_GEOJSON,
  DROUGHT_DISTRICTS_GEOJSON,
  MAR_SUITABILITY_ZONES_GEOJSON,
  RIVERS_GEOJSON,
  LANDSAT_LINEAMENT_GEOJSON,
  LANDSAT_CLAY_GEOJSON,
  LANDSAT_RUNOFF_GEOJSON,
} from '../data/patiGeoJson';

/**
 * Abstraction layer for spatial data fetching & exports.
 * Replace these functions with fetch('https://api.example.com/v1/...') when connecting
 * to a Python FastAPI / PostGIS / Google Earth Engine backend.
 */
export const marDataService = {
  getMarSitesRaw: () => MAR_SITES_RAW,
  getDroughtDistricts: () => DROUGHT_DISTRICTS,
  getGeoJsonLayers: () => ({
    catZones: CAT_ZONES_GEOJSON,
    droughtDistricts: DROUGHT_DISTRICTS_GEOJSON,
    marSuitability: MAR_SUITABILITY_ZONES_GEOJSON,
    rivers: RIVERS_GEOJSON,
    landsatLineament: LANDSAT_LINEAMENT_GEOJSON,
    landsatClay: LANDSAT_CLAY_GEOJSON,
    landsatRunoff: LANDSAT_RUNOFF_GEOJSON,
  }),

  exportSitesToCsv(
    sites: MarSiteComputed[],
    verifications: Record<string, VerificationChecklist>
  ): void {
    const headers = [
      'Peringkat',
      'Kode_Titik',
      'Nama_Lokasi',
      'Desa',
      'Kecamatan',
      'Zona_CAT',
      'Latitude',
      'Longitude',
      'Indeks_Kelayakan_Fisik',
      'Kelas_Kelayakan_Fisik',
      'Indeks_Urgensi_Kekeringan',
      'Skor_Prioritas_Komposit',
      'Kelas_Prioritas_MCDA',
      'Rekomendasi_Struktur_MAR',
      'Kode_Aturan',
      'Lereng_Persen',
      'Rasio_Lempung_SWIR',
      'Lineament_km_km2',
      'Koefisien_Limpasan',
      'Jarak_Sumber_Air_m',
      'Sumber_Air_Terdekat',
      'Estimasi_Imbuhan_m3_Tahun',
      'Desa_Terlayani',
      'Verifikasi_Lapangan_Selesai',
      'Verifikasi_Oleh',
      'Verifikasi_Tanggal',
    ];

    const escapeCell = (val: string | number) => {
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = sites.map((s) => {
      const v = verifications[s.id] ?? s.defaultVerification;
      const doneCount = [
        v.infiltrationTest,
        v.aquiferSurvey,
        v.waterQualityQuantityTest,
      ].filter(Boolean).length;

      return [
        s.rank,
        s.id,
        s.name,
        s.village,
        s.district,
        s.catZone,
        s.lat.toFixed(6),
        s.lng.toFixed(6),
        s.physicalSuitabilityIndex.toFixed(1),
        s.physicalSuitabilityClass,
        s.droughtUrgencyIndex.toFixed(1),
        s.compositePriorityScore.toFixed(1),
        s.suitabilityClass,
        s.recommendation.type,
        s.recommendation.ruleId,
        s.metrics.slopePercent.toFixed(1),
        s.metrics.clayMineralRatioValue.toFixed(2),
        s.metrics.lineamentKmPerKm2.toFixed(2),
        s.metrics.runoffCoefficient.toFixed(2),
        s.metrics.distanceToWaterMeters,
        s.metrics.nearestWaterSource,
        s.metrics.estimatedRechargeM3Year,
        s.metrics.villagesServed,
        `${doneCount}/3`,
        v.updatedBy ?? '-',
        v.updatedAt ?? '-',
      ]
        .map(escapeCell)
        .join(',');
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    triggerDownload(blob, `MAR-SMART_Prioritas_Pati_${formatFileDate()}.csv`);
  },

  /**
   * Builds a strict RFC 7946 GeoJSON FeatureCollection (WGS 84, [lng, lat] coordinate order,
   * no obsolete 'crs' member, valid 'bbox') ready to open directly in QGIS / ArcGIS / GEE.
   */
  buildSitesGeoJson(
    sites: MarSiteComputed[],
    verifications: Record<string, VerificationChecklist>
  ) {
    const lngs = sites.map((s) => Number(s.lng.toFixed(6)));
    const lats = sites.map((s) => Number(s.lat.toFixed(6)));
    const bbox =
      sites.length > 0
        ? [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)]
        : undefined;

    return {
      type: 'FeatureCollection' as const,
      name: 'MAR_SMART_Rekomendasi_Pati',
      ...(bbox ? { bbox } : {}),
      metadata: {
        system:
          'MAR-SMART (Managed Aquifer Recharge - Spatial Modeling & Allocation Recommendation Tool)',
        region: 'Kabupaten Pati, Jawa Tengah',
        datum: 'WGS 84 (EPSG:4326 / OGC:CRS84 — RFC 7946 [longitude, latitude])',
        referenceData: 'BPBD Kabupaten Pati (6 November 2026) - 85 Desa, 11 Kecamatan',
        exportedAt: new Date().toISOString(),
        disclaimer:
          'Hasil merupakan dasar perencanaan spasial; implementasi fisik memerlukan verifikasi lapangan.',
      },
      features: sites.map((s) => {
        const v = verifications[s.id] ?? s.defaultVerification;
        return {
          type: 'Feature' as const,
          id: s.id,
          geometry: {
            type: 'Point' as const,
            coordinates: [Number(s.lng.toFixed(6)), Number(s.lat.toFixed(6))] as [number, number],
          },
          properties: {
            rank: s.rank,
            kode_titik: s.id,
            nama_lokasi: s.name,
            desa: s.village,
            kecamatan: s.district,
            zona_cat: s.catZone,
            indeks_kelayakan_fisik: s.physicalSuitabilityIndex,
            kelas_kelayakan_fisik: s.physicalSuitabilityClass,
            indeks_urgensi_kekeringan: s.droughtUrgencyIndex,
            skor_prioritas_komposit: s.compositePriorityScore,
            kelas_kelayakan: s.suitabilityClass,
            rekomendasi_struktur: s.recommendation.type,
            aturan_keputusan: s.recommendation.ruleId,
            alasan_teknis: s.recommendation.technicalRationale,
            litologi: s.metrics.lithology,
            produktivitas_akuifer: s.metrics.aquiferProductivity,
            jenis_tanah: s.metrics.soilType,
            lereng_persen: s.metrics.slopePercent,
            curah_hujan_mm_tahun: s.metrics.rainfallMmYear,
            sumber_air_terdekat: s.metrics.nearestWaterSource,
            jarak_sumber_air_m: s.metrics.distanceToWaterMeters,
            landsat8_lineament_km_km2: s.metrics.lineamentKmPerKm2,
            landsat8_clay_ratio_swir1_swir2: s.metrics.clayMineralRatioValue,
            landsat8_runoff_coeff: s.metrics.runoffCoefficient,
            estimasi_imbuhan_m3_tahun: s.metrics.estimatedRechargeM3Year,
            desa_terlayani: s.metrics.villagesServed,
            skor_geologi: s.parameterScores.geology,
            skor_hidrogeologi: s.parameterScores.hydrogeology,
            skor_tanah: s.parameterScores.soil,
            skor_lereng: s.parameterScores.slope,
            skor_curah_hujan: s.parameterScores.rainfall,
            skor_jarak_air: s.parameterScores.waterSourceDistance,
            skor_rekahan_l8: s.parameterScores.lineamentDensity,
            skor_lempung_l8: s.parameterScores.clayMineralRatio,
            skor_limpasan_l8: s.parameterScores.runoffPotential,
            verifikasi_infiltrasi: v.infiltrationTest,
            verifikasi_akuifer: v.aquiferSurvey,
            verifikasi_kualitas_kuantitas_air: v.waterQualityQuantityTest,
            verifikasi_diperbarui_oleh: v.updatedBy ?? null,
            verifikasi_tanggal: v.updatedAt ?? null,
          },
        };
      }),
    };
  },

  exportSitesToGeoJson(
    sites: MarSiteComputed[],
    verifications: Record<string, VerificationChecklist>
  ): void {
    const featureCollection = marDataService.buildSitesGeoJson(sites, verifications);
    const blob = new Blob([JSON.stringify(featureCollection, null, 2)], {
      type: 'application/geo+json;charset=utf-8;',
    });
    triggerDownload(blob, `MAR-SMART_Pati_WGS84_${formatFileDate()}.geojson`);
  },
};

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function formatFileDate(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}${mm}${dd}`;
}
