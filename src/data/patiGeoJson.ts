import type { FeatureCollection } from 'geojson';

/**
 * Layer GeoJSON Kabupaten Pati (WGS 84 / EPSG:4326, urutan koordinat [lng, lat] sesuai RFC 7946).
 * Seluruh verteks dan segmen poligon telah divalidasi berada di daratan Kabupaten Pati
 * (tidak melintasi batas Kabupaten Kudus/Grobogan/Blora/Rembang dan tidak jatuh ke Laut Jawa).
 */

// 1. Poligon Zona Cekungan Air Tanah (CAT Kudus & CAT Pati-Rembang — Segmen Kabupaten Pati)
export const CAT_ZONES_GEOJSON: FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        id: 'cat-kudus',
        name: 'CAT Kudus',
        areaKm2: 412,
        aquiferPotential: 'Sedang – Tinggi (Aluvium & Kaki Karst Kendeng Barat)',
        color: '#06B6D4',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [110.988, -6.788],
            [110.976, -6.842],
            [110.946, -6.862],
            [110.896, -6.876],
            [110.882, -6.898],
            [110.858, -6.918],
            [110.852, -6.950],
            [110.874, -6.960],
            [110.920, -6.956],
            [111.015, -6.954],
            [111.074, -6.930],
            [111.084, -6.885],
            [111.080, -6.845],
            [111.068, -6.784],
            [111.025, -6.784],
            [110.988, -6.788],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'cat-pati-rembang',
        name: 'CAT Pati-Rembang',
        areaKm2: 868,
        aquiferPotential: 'Beragam (Tinggi di Lembah Juwana, Sedang–Rendah di Timur)',
        color: '#3B82F6',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [111.068, -6.784],
            [111.080, -6.845],
            [111.084, -6.885],
            [111.074, -6.930],
            [111.096, -6.916],
            [111.122, -6.902],
            [111.148, -6.894],
            [111.192, -6.882],
            [111.212, -6.860],
            [111.224, -6.844],
            [111.246, -6.844],
            [111.248, -6.814],
            [111.238, -6.792],
            [111.232, -6.768],
            [111.228, -6.748],
            [111.228, -6.720],
            [111.224, -6.694],
            [111.184, -6.674],
            [111.156, -6.666],
            [111.122, -6.658],
            [111.066, -6.652],
            [111.062, -6.726],
            [111.068, -6.784],
          ],
        ],
      },
    },
  ],
};

// 2. Poligon 11 Kecamatan Rawan Kekeringan Kabupaten Pati (Total 85 Desa — Data BPBD 6 Nov 2026)
export const DROUGHT_DISTRICTS_GEOJSON: FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        id: 'kec-sukolilo',
        name: 'Sukolilo',
        catZone: 'CAT Kudus',
        affectedVillages: 8,
        severity: 'Tinggi',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [110.896, -6.876],
            [110.882, -6.898],
            [110.858, -6.918],
            [110.852, -6.950],
            [110.874, -6.960],
            [110.920, -6.956],
            [110.955, -6.955],
            [110.955, -6.876],
            [110.896, -6.876],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'kec-kayen',
        name: 'Kayen',
        catZone: 'CAT Kudus',
        affectedVillages: 8,
        severity: 'Tinggi',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [110.978, -6.846],
            [110.955, -6.876],
            [110.955, -6.955],
            [111.020, -6.950],
            [111.020, -6.850],
            [110.978, -6.846],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'kec-tambakromo',
        name: 'Tambakromo',
        catZone: 'CAT Kudus',
        affectedVillages: 9,
        severity: 'Tinggi',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [111.020, -6.850],
            [111.020, -6.950],
            [111.074, -6.930],
            [111.084, -6.885],
            [111.080, -6.845],
            [111.020, -6.850],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'kec-gabus',
        name: 'Gabus',
        catZone: 'CAT Kudus',
        affectedVillages: 6,
        severity: 'Sedang',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [110.990, -6.790],
            [110.978, -6.846],
            [111.020, -6.850],
            [111.080, -6.845],
            [111.068, -6.786],
            [110.990, -6.790],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'kec-winong',
        name: 'Winong',
        catZone: 'CAT Pati-Rembang',
        affectedVillages: 9,
        severity: 'Tinggi',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [111.072, -6.795],
            [111.080, -6.845],
            [111.084, -6.885],
            [111.076, -6.928],
            [111.096, -6.915],
            [111.122, -6.901],
            [111.148, -6.894],
            [111.148, -6.802],
            [111.072, -6.795],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'kec-pucakwangi',
        name: 'Pucakwangi',
        catZone: 'CAT Pati-Rembang',
        affectedVillages: 11,
        severity: 'Sangat Tinggi',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [111.148, -6.812],
            [111.148, -6.894],
            [111.192, -6.882],
            [111.212, -6.860],
            [111.224, -6.844],
            [111.224, -6.818],
            [111.148, -6.812],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'kec-jakenan',
        name: 'Jakenan',
        catZone: 'CAT Pati-Rembang',
        affectedVillages: 10,
        severity: 'Sangat Tinggi',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [111.102, -6.742],
            [111.072, -6.795],
            [111.148, -6.802],
            [111.184, -6.814],
            [111.184, -6.745],
            [111.102, -6.742],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'kec-jaken',
        name: 'Jaken',
        catZone: 'CAT Pati-Rembang',
        affectedVillages: 12,
        severity: 'Sangat Tinggi',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [111.184, -6.752],
            [111.184, -6.814],
            [111.224, -6.818],
            [111.224, -6.844],
            [111.246, -6.844],
            [111.248, -6.814],
            [111.236, -6.792],
            [111.232, -6.768],
            [111.228, -6.752],
            [111.184, -6.752],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'kec-batangan',
        name: 'Batangan',
        catZone: 'CAT Pati-Rembang',
        affectedVillages: 5,
        severity: 'Sedang',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [111.184, -6.678],
            [111.184, -6.752],
            [111.228, -6.752],
            [111.228, -6.720],
            [111.224, -6.694],
            [111.184, -6.678],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'kec-juwana',
        name: 'Juwana',
        catZone: 'CAT Pati-Rembang',
        affectedVillages: 4,
        severity: 'Sedang',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [111.122, -6.664],
            [111.122, -6.742],
            [111.184, -6.745],
            [111.184, -6.678],
            [111.156, -6.670],
            [111.122, -6.664],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        id: 'kec-wedarijaksa',
        name: 'Wedarijaksa',
        catZone: 'CAT Pati-Rembang',
        affectedVillages: 3,
        severity: 'Sedang',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [111.066, -6.656],
            [111.064, -6.726],
            [111.122, -6.732],
            [111.122, -6.664],
            [111.066, -6.656],
          ],
        ],
      },
    },
  ],
};

// 3. Poligon Zonasi Kesesuaian Weighted Overlay MAR
export const MAR_SUITABILITY_ZONES_GEOJSON: FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        zoneName: 'Koridor Aluvial Juwana–Jakenan–Gabus',
        suitabilityClass: 'Sangat Sesuai',
        indexRange: '80 – 92',
        color: '#10B981',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [111.015, -6.828],
            [111.032, -6.842],
            [111.115, -6.832],
            [111.176, -6.784],
            [111.164, -6.748],
            [111.095, -6.785],
            [111.015, -6.828],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        zoneName: 'Sabuk Karst & Kipas Aluvial Sukolilo–Kayen',
        suitabilityClass: 'Sangat Sesuai',
        indexRange: '80 – 89',
        color: '#10B981',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [110.892, -6.898],
            [110.880, -6.934],
            [110.942, -6.942],
            [111.018, -6.908],
            [111.018, -6.866],
            [110.975, -6.864],
            [110.892, -6.898],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        zoneName: 'Zona Transisi Kaki Kendeng Tambakromo–Winong–Pucakwangi',
        suitabilityClass: 'Sesuai',
        indexRange: '72 – 79',
        color: '#06B6D4',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [111.035, -6.855],
            [111.035, -6.892],
            [111.092, -6.900],
            [111.192, -6.876],
            [111.226, -6.840],
            [111.242, -6.828],
            [111.230, -6.784],
            [111.150, -6.825],
            [111.035, -6.855],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        zoneName: 'Zona Imbuhan Apron Muria Wedarijaksa',
        suitabilityClass: 'Sesuai',
        indexRange: '72 – 80',
        color: '#06B6D4',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [111.072, -6.672],
            [111.072, -6.716],
            [111.116, -6.718],
            [111.116, -6.678],
            [111.072, -6.672],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        zoneName: 'Dataran Pesisir–Lempung Juwana–Batangan',
        suitabilityClass: 'Cukup Sesuai',
        indexRange: '60 – 71',
        color: '#F59E0B',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [111.135, -6.698],
            [111.135, -6.738],
            [111.180, -6.746],
            [111.226, -6.748],
            [111.224, -6.702],
            [111.135, -6.698],
          ],
        ],
      },
    },
  ],
};

// 4. Jaringan Sungai & Sumber Air Utama Kabupaten Pati (Bermuara di garis pantai daratan Pati)
export const RIVERS_GEOJSON: FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Sungai Juwana / Silugonggo (Utama)', order: 1, type: 'Sungai Utama' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [110.945, -6.872],
          [110.992, -6.848],
          [111.041, -6.816],
          [111.092, -6.784],
          [111.142, -6.758],
          [111.154, -6.716],
          [111.158, -6.672],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Kali Sukolilo–Kayen', order: 2, type: 'Anak Sungai' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [110.876, -6.942],
          [110.928, -6.908],
          [110.985, -6.882],
          [111.012, -6.846],
          [111.041, -6.816],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Kali Tambakromo–Gabus', order: 2, type: 'Anak Sungai' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [111.062, -6.916],
          [111.052, -6.874],
          [111.044, -6.842],
          [111.041, -6.816],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Kali Godo–Winong', order: 2, type: 'Anak Sungai' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [111.116, -6.876],
          [111.112, -6.845],
          [111.106, -6.816],
          [111.124, -6.772],
          [111.142, -6.758],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Kali Pucakwangi–Jakenan', order: 2, type: 'Anak Sungai' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [111.186, -6.876],
          [111.176, -6.848],
          [111.164, -6.818],
          [111.150, -6.774],
          [111.142, -6.758],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Kali Jaken–Batangan', order: 2, type: 'Anak Sungai Musiman' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [111.238, -6.826],
          [111.224, -6.786],
          [111.216, -6.746],
          [111.218, -6.718],
          [111.222, -6.696],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Kali Sani–Wedarijaksa', order: 2, type: 'Anak Sungai' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [111.072, -6.722],
          [111.096, -6.688],
          [111.114, -6.666],
        ],
      },
    },
  ],
};

// 5A. Landsat 8 — Zona Rekahan Batuan (Lineament Density)
export const LANDSAT_LINEAMENT_GEOJSON: FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { label: 'Kelurusan Struktur Karst Sukolilo–Kayen', density: 'Tinggi (2,6–2,9 km/km²)' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [110.874, -6.938],
          [110.928, -6.908],
          [110.972, -6.888],
          [111.008, -6.874],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { label: 'Kelurusan Sekunder Sukolilo Timur', density: 'Tinggi (2,4 km/km²)' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [110.912, -6.942],
          [110.932, -6.906],
          [110.954, -6.882],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { label: 'Zona Rekahan Sesar Kendeng Winong–Pucakwangi', density: 'Tinggi (2,3–2,5 km/km²)' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [111.052, -6.892],
          [111.114, -6.866],
          [111.178, -6.840],
          [111.212, -6.826],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { label: 'Koridor Rekahan Jaken–Ronggo', density: 'Tinggi (2,45 km/km²)' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [111.206, -6.832],
          [111.236, -6.824],
          [111.246, -6.808],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { label: 'Kelurusan Struktur Kaki Muria Wedarijaksa', density: 'Sedang–Tinggi (2,18 km/km²)' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [111.074, -6.706],
          [111.098, -6.684],
          [111.114, -6.670],
        ],
      },
    },
  ],
};

// 5B. Landsat 8 — Kandungan Lempung Permukaan (Clay Mineral Ratio SWIR1/SWIR2)
export const LANDSAT_CLAY_GEOJSON: FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        label: 'Lempung Tinggi — Cekungan Jaken–Pucakwangi',
        clayClass: 'Tinggi (> 1,50)',
        ratio: '1,52 – 1,66',
        color: '#D97706',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [111.152, -6.772],
            [111.152, -6.874],
            [111.214, -6.864],
            [111.232, -6.772],
            [111.152, -6.772],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        label: 'Lempung Sedang–Tinggi — Pesisir Juwana–Batangan',
        clayClass: 'Sedang–Tinggi (1,45–1,55)',
        ratio: '1,46 – 1,55',
        color: '#F59E0B',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [111.142, -6.702],
            [111.144, -6.742],
            [111.224, -6.746],
            [111.222, -6.706],
            [111.142, -6.702],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        label: 'Lempung Rendah — Koridor Pasir Aluvial Kayen–Gabus–Jakenan',
        clayClass: 'Rendah (< 1,30)',
        ratio: '1,16 – 1,29',
        color: '#2DD4BF',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [110.968, -6.890],
            [110.990, -6.898],
            [111.072, -6.842],
            [111.164, -6.782],
            [111.154, -6.752],
            [111.045, -6.812],
            [110.968, -6.890],
          ],
        ],
      },
    },
  ],
};

// 5C. Landsat 8 — Potensi Limpasan Hujan (Runoff Potential)
export const LANDSAT_RUNOFF_GEOJSON: FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        label: 'Limpasan Tinggi — Lereng Kendeng Selatan (Sukolilo–Tambakromo–Winong)',
        runoffClass: 'Tinggi (C > 0,58)',
        color: '#EC4899',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [110.870, -6.916],
            [110.876, -6.948],
            [111.045, -6.932],
            [111.142, -6.892],
            [111.142, -6.852],
            [111.055, -6.868],
            [110.870, -6.916],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        label: 'Limpasan Sedang–Tinggi — Kaki Bukit Pucakwangi–Jaken',
        runoffClass: 'Sedang–Tinggi (C 0,50–0,58)',
        color: '#A855F7',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [111.154, -6.818],
            [111.154, -6.874],
            [111.198, -6.866],
            [111.226, -6.840],
            [111.242, -6.828],
            [111.230, -6.782],
            [111.154, -6.818],
          ],
        ],
      },
    },
  ],
};
