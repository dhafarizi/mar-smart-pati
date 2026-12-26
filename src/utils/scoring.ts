import {
  MarSiteComputed,
  MarSiteRaw,
  MarStructureType,
  ParameterKey,
  ParameterMeta,
  ParameterWeights,
  StructureRecommendation,
  SuitabilityClass,
} from '../types/mar';

export const PARAMETER_METADATA: ParameterMeta[] = [
  {
    key: 'geology',
    label: 'Geologi / Litologi',
    shortLabel: 'Geologi',
    category: 'Tematik Fisik',
    source: 'Peta Geologi Lembar Kudus & Rembang (ESDM)',
    unit: 'Kelas Permeabilitas Batuan',
    description:
      'Menentukan porositas primer dan kapasitas penyimpanan batuan penyusun akuifer (aluvium, batugamping klastik, napal).',
    defaultWeight: 12,
  },
  {
    key: 'hydrogeology',
    label: 'Hidrogeologi / Produktivitas Akuifer',
    shortLabel: 'Hidrogeologi',
    category: 'Tematik Fisik',
    source: 'Peta Hidrogeologi Indonesia Skala 1:250.000 (PATGTL)',
    unit: 'L/detik/sumur',
    description:
      'Menggambarkan keterdapatan air tanah, transmisivitas, serta potensi simpanan pada CAT Kudus dan CAT Pati-Rembang.',
    defaultWeight: 16,
  },
  {
    key: 'soil',
    label: 'Jenis Tanah',
    shortLabel: 'Tanah',
    category: 'Tematik Fisik',
    source: 'Peta Tanah Semi-Detail BBSDLP Kementerian Pertanian',
    unit: 'Tekstur & Drainase',
    description:
      'Mengontrol laju infiltrasi permukaan awal dari aluvial berpasir, latosol, mediteran, hingga grumusol berlempung.',
    defaultWeight: 10,
  },
  {
    key: 'slope',
    label: 'Kemiringan Lereng (Slope)',
    shortLabel: 'Lereng',
    category: 'Tematik Fisik',
    source: 'DEMNAS BIG Resolusi 8.25 m',
    unit: 'Persen (%)',
    description:
      'Lereng landai meningkatkan waktu tinggal air untuk infiltrasi; lereng curam mempercepat limpasan namun cocok untuk bendung penahan.',
    defaultWeight: 11,
  },
  {
    key: 'rainfall',
    label: 'Curah Hujan',
    shortLabel: 'Curah Hujan',
    category: 'Tematik Fisik',
    source: 'CHIRPS & Stasiun BMKG Kabupaten Pati (2015–2025)',
    unit: 'mm/tahun',
    description:
      'Menentukan ketersediaan pasokan air hujan musiman sebagai sumber air imbuhan selama periode basah (Nov–Apr).',
    defaultWeight: 10,
  },
  {
    key: 'waterSourceDistance',
    label: 'Jaringan & Jarak Sumber Air',
    shortLabel: 'Sumber Air',
    category: 'Tematik Fisik',
    source: 'RBI BIG 1:25.000 & Inventarisasi Sungai/Embung PU Pati',
    unit: 'Meter (m)',
    description:
      'Kedekatan terhadap Sungai Juwana/Silugonggo, anak sungai musiman, atau embung menurunkan biaya transmisi air baku MAR.',
    defaultWeight: 12,
  },
  {
    key: 'lineamentDensity',
    label: 'Landsat 8 — Zona Rekahan Batuan (Lineament Density)',
    shortLabel: 'Rekahan (L8)',
    category: 'Landsat 8 OLI/TIRS',
    source: 'Ekstraksi Directional Filtering Band 8 (Pankromatik) & Band 5 NIR Landsat 8',
    unit: 'km/km²',
    description:
      'Kepadatan kelurusan struktur mencerminkan porositas sekunder & jalur rekahan yang mempercepat perkolasi menuju akuifer dalam.',
    defaultWeight: 11,
  },
  {
    key: 'clayMineralRatio',
    label: 'Landsat 8 — Kandungan Lempung Permukaan (Clay Mineral Ratio)',
    shortLabel: 'Lempung (L8)',
    category: 'Landsat 8 OLI/TIRS',
    source: 'Rasio Band SWIR1 / SWIR2 (Band 6 / Band 7) Landsat 8 OLI',
    unit: 'Indeks Rasio B6/B7',
    description:
      'Rasio B6/B7 tinggi menandakan mineral lempung dominan yang menghambat infiltrasi dangkal sehingga mengarahkan tipe struktur resapan.',
    defaultWeight: 9,
  },
  {
    key: 'runoffPotential',
    label: 'Landsat 8 — Potensi Limpasan Hujan (Runoff Potential)',
    shortLabel: 'Limpasan (L8)',
    category: 'Landsat 8 OLI/TIRS',
    source: 'Integrasi NDVI/NDBI Landsat 8 OLI + SCS-CN & Slope',
    unit: 'Koefisien Limpasan (C)',
    description:
      'Mengestimasi volume air limpasan permukaan yang dapat dipanen (harvestable runoff) saat kejadian hujan puncak.',
    defaultWeight: 9,
  },
];

export const DEFAULT_WEIGHTS: ParameterWeights = {
  geology: 12,
  hydrogeology: 16,
  soil: 10,
  slope: 11,
  rainfall: 10,
  waterSourceDistance: 12,
  lineamentDensity: 11,
  clayMineralRatio: 9,
  runoffPotential: 9,
};

export interface WeightScenarioPreset {
  id: string;
  name: string;
  description: string;
  physicalRatio: number; // % for Physical Suitability; (100 - physicalRatio) for Drought Urgency
  weights: ParameterWeights;
}

export const WEIGHT_PRESETS: WeightScenarioPreset[] = [
  {
    id: 'balanced',
    name: 'Default Seimbang',
    description:
      'Konfigurasi standar ilmiah (60% Kelayakan Fisik : 40% Urgensi Kekeringan) dengan keseimbangan peta tematik & Landsat 8.',
    physicalRatio: 60,
    weights: { ...DEFAULT_WEIGHTS },
  },
  {
    id: 'drought-emergency',
    name: 'Prioritas Darurat Kekeringan',
    description:
      'Memprioritaskan desa rawan kekeringan kritis (40% Fisik : 60% Urgensi) serta kedekatan sumber air dan panen limpasan.',
    physicalRatio: 40,
    weights: {
      geology: 9,
      hydrogeology: 13,
      soil: 8,
      slope: 9,
      rainfall: 12,
      waterSourceDistance: 17,
      lineamentDensity: 9,
      clayMineralRatio: 8,
      runoffPotential: 15,
    },
  },
  {
    id: 'hydrogeology-optimal',
    name: 'Optimalisasi Geologi–Hidrogeologi',
    description:
      'Fokus efektivitas imbuhan jangka panjang (75% Fisik : 25% Urgensi) dengan bobot tinggi pada akuifer, litologi, & rekahan batuan.',
    physicalRatio: 75,
    weights: {
      geology: 16,
      hydrogeology: 22,
      soil: 10,
      slope: 9,
      rainfall: 7,
      waterSourceDistance: 8,
      lineamentDensity: 15,
      clayMineralRatio: 8,
      runoffPotential: 5,
    },
  },
];

export interface DecisionRuleRow {
  ruleId: string;
  structure: MarStructureType;
  slopeCondition: string;
  clayCondition: string;
  lineamentCondition: string;
  waterRunoffCondition: string;
  engineeringNote: string;
}

export const DECISION_RULES: DecisionRuleRow[] = [
  {
    ruleId: 'R-01',
    structure: 'Check Dam',
    slopeCondition: 'Lereng > 7% (bergelombang–kaki perbukitan Kendeng)',
    clayCondition: 'Semua kelas (diutamakan rendah–sedang)',
    lineamentCondition: 'Sedang–Tinggi (mendukung resapan dasar alur)',
    waterRunoffCondition: 'Potensi limpasan tinggi (C ≥ 0,52) & jarak alur air ≤ 450 m',
    engineeringNote:
      'Menahan kecepatan aliran musiman di lembah hulu, memperpanjang waktu genangan, dan mengisi akuifer alur sungai.',
  },
  {
    ruleId: 'R-02',
    structure: 'Sumur Resapan (Recharge Well)',
    slopeCondition: 'Lereng ≤ 7% (datar hingga landai-bergelombang)',
    clayCondition: 'Kandungan Lempung Sedang–Tinggi (Rasio SWIR1/SWIR2 ≥ 1,35)',
    lineamentCondition: 'Zona Rekahan Tinggi (≥ 2,10 km/km²)',
    waterRunoffCondition: 'Jarak sumber air ≤ 600 m & skor hidrogeologi ≥ 72 (perlu pra-filtrasi)',
    engineeringNote:
      'Menembus lapisan permukaan semi-kedap/lempung untuk menginjeksi air langsung ke zona rekahan batuan & akuifer produktif.',
  },
  {
    ruleId: 'R-03',
    structure: 'Infiltration Basin',
    slopeCondition: 'Lereng datar–landai (≤ 5%)',
    clayCondition: 'Kandungan Lempung Rendah (Rasio SWIR1/SWIR2 < 1,35)',
    lineamentCondition: 'Rendah–Tinggi (infiltrasi primer dominan)',
    waterRunoffCondition: 'Dekat sumber air permukaan (≤ 600 m) & tanah berpasir/lempung berpasir',
    engineeringNote:
      'Kolam resapan dangkal berkapasitas besar di dataran aluvial permeabel dengan biaya konstruksi & operasi ekonomis.',
  },
  {
    ruleId: 'R-04',
    structure: 'Embung Resapan',
    slopeCondition: 'Lereng datar–landai (≤ 7%) pada cekungan mikro/dataran',
    clayCondition: 'Kandungan Lempung Sedang–Tinggi (Rasio SWIR1/SWIR2 ≥ 1,35)',
    lineamentCondition: 'Rendah–Sedang (< 2,10 km/km²)',
    waterRunoffCondition: 'Sumber air/limpasan musiman tersedia (≤ 650 m) untuk retensi & imbuhan',
    engineeringNote:
      'Berfungsi ganda sebagai tampungan permukaan (cadangan air kemarau) sekaligus imbuhan lambat vertikal–lateral.',
  },
];

/**
 * Normalize parameter weights so their sum is strictly 100 (preserving proportions).
 */
export function normalizeWeights(
  weights: ParameterWeights,
  changedKey?: ParameterKey,
  newValue?: number
): ParameterWeights {
  const keys = PARAMETER_METADATA.map((m) => m.key);

  if (changedKey && newValue !== undefined && Number.isFinite(newValue)) {
    const clampedNew = Math.max(0, Math.min(100, Math.round(newValue)));
    const otherKeys = keys.filter((k) => k !== changedKey);
    const otherSum = otherKeys.reduce((acc, k) => acc + Math.max(0, weights[k] ?? 0), 0);
    const remainingTarget = 100 - clampedNew;

    const result: ParameterWeights = { ...weights, [changedKey]: clampedNew };

    if (remainingTarget === 0) {
      for (const k of otherKeys) {
        result[k] = 0;
      }
      return result;
    }

    if (otherSum === 0) {
      const base = Math.floor(remainingTarget / otherKeys.length);
      let rem = remainingTarget - base * otherKeys.length;
      for (const k of otherKeys) {
        result[k] = base + (rem > 0 ? 1 : 0);
        if (rem > 0) rem--;
      }
      return result;
    }

    const rawValues = otherKeys.map((k) => ({
      key: k,
      exact: (Math.max(0, weights[k] ?? 0) / otherSum) * remainingTarget,
    }));

    let sumFloored = 0;
    const floored = rawValues.map((item) => {
      const fl = Math.floor(item.exact);
      sumFloored += fl;
      return { ...item, floored: fl, frac: item.exact - fl };
    });

    let remainder = remainingTarget - sumFloored;
    floored
      .slice()
      .sort((a, b) => b.frac - a.frac)
      .forEach((item) => {
        if (remainder > 0) {
          item.floored += 1;
          remainder--;
        }
      });

    for (const item of floored) {
      result[item.key] = item.floored;
    }
    return result;
  }

  const total = keys.reduce((sum, k) => sum + Math.max(0, weights[k] ?? 0), 0);
  if (total === 0) return { ...DEFAULT_WEIGHTS };
  const exacts = keys.map((k) => ({
    key: k,
    exact: (Math.max(0, weights[k] ?? 0) / total) * 100,
  }));
  let floorSum = 0;
  const items = exacts.map((e) => {
    const fl = Math.floor(e.exact);
    floorSum += fl;
    return { ...e, val: fl, frac: e.exact - fl };
  });
  let diff = 100 - floorSum;
  items
    .slice()
    .sort((a, b) => b.frac - a.frac)
    .forEach((it) => {
      if (diff > 0) {
        it.val += 1;
        diff--;
      }
    });

  const normalized = {} as ParameterWeights;
  for (const it of items) {
    normalized[it.key] = it.val;
  }
  return normalized;
}

/**
 * Classifies composite MCDA suitability/priority so both 9-parameter weights
 * and Physical:Urgency ratio updates are reflected dynamically on markers & charts.
 */
export function classifySuitability(score: number): SuitabilityClass {
  if (score >= 80) return 'Sangat Sesuai';
  if (score >= 72) return 'Sesuai';
  return 'Cukup Sesuai';
}

export function classifyPhysicalSuitability(physicalScore: number): SuitabilityClass {
  if (physicalScore >= 79) return 'Sangat Sesuai';
  if (physicalScore >= 70) return 'Sesuai';
  return 'Cukup Sesuai';
}

function describeLineamentLevel(lineamentKmPerKm2: number): string {
  if (lineamentKmPerKm2 >= 2.1) return 'tinggi';
  if (lineamentKmPerKm2 >= 1.55) return 'sedang';
  return 'rendah';
}

function describeClayLevel(clayRatio: number): string {
  if (clayRatio >= 1.5) return 'tinggi';
  if (clayRatio >= 1.35) return 'sedang–tinggi';
  return 'rendah';
}

function describeSlopeLevel(slopePercent: number): string {
  if (slopePercent <= 2.0) return 'datar';
  if (slopePercent <= 5.0) return 'datar–landai';
  if (slopePercent <= 7.0) return 'landai';
  return 'agak curam–terjal';
}

/**
 * Deterministic rule-based engine recommending the MAR recharge structure
 * strictly from physical parameters (slope, surface clay ratio, fracture zone, water source distance).
 */
export function evaluateStructureRecommendation(site: MarSiteRaw): StructureRecommendation {
  const m = site.metrics;
  const slopeDesc = describeSlopeLevel(m.slopePercent);
  const clayDesc = describeClayLevel(m.clayMineralRatioValue);
  const linDesc = describeLineamentLevel(m.lineamentKmPerKm2);

  // Rule R-01: Check Dam — Steeper foothill slopes (> 7%) with strong runoff (C >= 0.52) near stream channels (<= 450 m)
  if (m.slopePercent > 7.0 && m.runoffCoefficient >= 0.52 && m.distanceToWaterMeters <= 450) {
    return {
      type: 'Check Dam',
      ruleId: 'R-01',
      technicalRationale: `Kemiringan lereng ${slopeDesc} (${m.slopePercent.toFixed(1)}% > 7%) disertai koefisien limpasan tinggi (C=${m.runoffCoefficient.toFixed(2)} ≥ 0,52) dan jarak dekat ke alur ${m.nearestWaterSource} (${m.distanceToWaterMeters} m ≤ 450 m) menjadikan bendung penahan (Check Dam) paling efektif untuk memperlambat aliran permukaan dan mengimbuhkan air ke alur batuan dasar.`,
      keyDrivers: [
        `Lereng ${m.slopePercent.toFixed(1)}% (> 7%)`,
        `Koefisien Limpasan ${m.runoffCoefficient.toFixed(2)} (≥ 0,52)`,
        `Jarak sumber air ${m.distanceToWaterMeters} m (≤ 450 m)`,
      ],
      estimatedUnitCostLabel: 'Rp 450 – 850 Juta / unit',
      maintenanceNote:
        'Pengerukan sedimen pasca-puncak musim hujan dan inspeksi tubuh bendung setiap 6 bulan.',
    };
  }

  // Rule R-02: Sumur Resapan (Recharge Well) — Gentle-moderate slope (<= 7%), surface clay barrier (>= 1.35), high fracture density (>= 2.1 km/km2), productive aquifer, water source <= 600 m
  if (
    m.slopePercent <= 7.0 &&
    m.clayMineralRatioValue >= 1.35 &&
    m.lineamentKmPerKm2 >= 2.1 &&
    m.distanceToWaterMeters <= 600 &&
    site.parameterScores.hydrogeology >= 72
  ) {
    return {
      type: 'Sumur Resapan (Recharge Well)',
      ruleId: 'R-02',
      technicalRationale: `Pada lereng ${slopeDesc} (${m.slopePercent.toFixed(1)}% ≤ 7%) dengan kandungan lempung permukaan ${clayDesc} (SWIR1/SWIR2 ${m.clayMineralRatioValue.toFixed(2)} ≥ 1,35), kepadatan zona rekahan ${linDesc} (${m.lineamentKmPerKm2.toFixed(2)} km/km² ≥ 2,10), serta jarak sumber air ${m.distanceToWaterMeters} m (${m.nearestWaterSource}), Sumur Resapan optimal menembus lapisan penutup semi-kedap langsung menuju akuifer produktif (${m.aquiferProductivity}).`,
      keyDrivers: [
        `Zona Rekahan ${m.lineamentKmPerKm2.toFixed(2)} km/km² (≥ 2,10)`,
        `Rasio Lempung SWIR ${m.clayMineralRatioValue.toFixed(2)} (≥ 1,35)`,
        `Lereng ${m.slopePercent.toFixed(1)}% • Air ${m.distanceToWaterMeters} m`,
      ],
      estimatedUnitCostLabel: 'Rp 180 – 380 Juta / klaster sumur',
      maintenanceNote:
        'Wajib dilengkapi bak pengendap (silt trap) & filter kerikil-pasir untuk mencegah penyumbatan (clogging) pori rekahan.',
    };
  }

  // Rule R-03: Infiltration Basin — Flat/gentle terrain (<= 5%), low surface clay (< 1.35), near water source (<= 600 m)
  if (
    m.slopePercent <= 5.0 &&
    m.clayMineralRatioValue < 1.35 &&
    m.distanceToWaterMeters <= 600
  ) {
    return {
      type: 'Infiltration Basin',
      ruleId: 'R-03',
      technicalRationale: `Topografi ${slopeDesc} (${m.slopePercent.toFixed(1)}% ≤ 5%), kandungan lempung permukaan ${clayDesc} pada rasio SWIR1/SWIR2 (${m.clayMineralRatioValue.toFixed(2)} < 1,35), tekstur tanah ${m.soilType}, serta jarak dekat ke ${m.nearestWaterSource} (${m.distanceToWaterMeters} m ≤ 600 m) sangat optimal untuk kolam resapan terbuka (Infiltration Basin).`,
      keyDrivers: [
        `Lereng ${slopeDesc} ${m.slopePercent.toFixed(1)}% (≤ 5%)`,
        `Rasio Lempung rendah ${m.clayMineralRatioValue.toFixed(2)} (< 1,35)`,
        `Jarak sumber air ${m.distanceToWaterMeters} m (≤ 600 m)`,
      ],
      estimatedUnitCostLabel: 'Rp 600 Juta – 1,2 Miliar / cekungan',
      maintenanceNote:
        'Pembersihan lapisan lumpur halus (scraping) di dasar kolam setiap awal musim kemarau agar laju infiltrasi tetap tinggi.',
    };
  }

  // Rule R-04: Embung Resapan — Gentle terrain (<= 7%), moderate-high surface clay (>= 1.35), low-moderate fracture density (< 2.1 km/km2), water source <= 650 m
  if (
    m.slopePercent <= 7.0 &&
    m.clayMineralRatioValue >= 1.35 &&
    m.lineamentKmPerKm2 < 2.1 &&
    m.distanceToWaterMeters <= 650
  ) {
    return {
      type: 'Embung Resapan',
      ruleId: 'R-04',
      technicalRationale: `Kandungan lempung permukaan ${clayDesc} (rasio SWIR1/SWIR2 ${m.clayMineralRatioValue.toFixed(2)} ≥ 1,35), lereng ${slopeDesc} ${m.slopePercent.toFixed(1)}% (≤ 7%), kepadatan rekahan ${linDesc} (${m.lineamentKmPerKm2.toFixed(2)} km/km² < 2,10), dan jarak sumber air ${m.distanceToWaterMeters} m (${m.nearestWaterSource}) mengarahkan pembangunan Embung Resapan untuk menampung limpasan musiman (C=${m.runoffCoefficient.toFixed(2)}) sekaligus imbuhan bertahap.`,
      keyDrivers: [
        `Rasio Lempung ${m.clayMineralRatioValue.toFixed(2)} (≥ 1,35)`,
        `Rekahan ${linDesc} (${m.lineamentKmPerKm2.toFixed(2)} km/km²)`,
        `Lereng ${m.slopePercent.toFixed(1)}% • Air ${m.distanceToWaterMeters} m`,
      ],
      estimatedUnitCostLabel: 'Rp 950 Juta – 2,1 Miliar / embung',
      maintenanceNote:
        'Integrasikan zona dasar tanpa pelapisan kedap (unlined bottom) sebagian + parit pengarah limpasan (inlet) dan pelimpah (spillway).',
    };
  }

  // Deterministic physical fallback for custom out-of-envelope QGIS/GEE candidate points
  if (m.slopePercent > 7.0) {
    return {
      type: 'Check Dam',
      ruleId: 'R-01',
      technicalRationale: `Kemiringan lereng ${slopeDesc} (${m.slopePercent.toFixed(1)}% > 7%) dengan koefisien limpasan C=${m.runoffCoefficient.toFixed(2)} dan jarak sumber air ${m.distanceToWaterMeters} m (${m.nearestWaterSource}) membutuhkan struktur penahan aliran (Check Dam) agar limpasan tidak terbuang ke hilir.`,
      keyDrivers: [
        `Lereng ${m.slopePercent.toFixed(1)}% (> 7%)`,
        `Koefisien Limpasan ${m.runoffCoefficient.toFixed(2)}`,
        `Jarak sumber air ${m.distanceToWaterMeters} m`,
      ],
      estimatedUnitCostLabel: 'Rp 450 – 850 Juta / unit',
      maintenanceNote:
        'Pengerukan sedimen pasca-puncak musim hujan dan inspeksi tubuh bendung setiap 6 bulan.',
    };
  }

  if (m.clayMineralRatioValue < 1.35) {
    return {
      type: 'Infiltration Basin',
      ruleId: 'R-03',
      technicalRationale: `Kandungan lempung permukaan ${clayDesc} (SWIR1/SWIR2 ${m.clayMineralRatioValue.toFixed(2)} < 1,35) pada lereng ${slopeDesc} (${m.slopePercent.toFixed(1)}%) dengan jarak sumber air ${m.distanceToWaterMeters} m (${m.nearestWaterSource}) mendukung infiltrasi langsung melalui Infiltration Basin.`,
      keyDrivers: [
        `Rasio Lempung rendah ${m.clayMineralRatioValue.toFixed(2)} (< 1,35)`,
        `Lereng ${m.slopePercent.toFixed(1)}%`,
        `Jarak sumber air ${m.distanceToWaterMeters} m`,
      ],
      estimatedUnitCostLabel: 'Rp 600 Juta – 1,2 Miliar / cekungan',
      maintenanceNote:
        'Pembersihan lapisan lumpur halus (scraping) di dasar kolam setiap awal musim kemarau agar laju infiltrasi tetap tinggi.',
    };
  }

  if (m.lineamentKmPerKm2 >= 2.1 && site.parameterScores.hydrogeology >= 72) {
    return {
      type: 'Sumur Resapan (Recharge Well)',
      ruleId: 'R-02',
      technicalRationale: `Kepadatan zona rekahan ${linDesc} (${m.lineamentKmPerKm2.toFixed(2)} km/km² ≥ 2,10) di bawah lapisan lempung ${clayDesc} (SWIR1/SWIR2 ${m.clayMineralRatioValue.toFixed(2)}) pada lereng ${m.slopePercent.toFixed(1)}% mendukung injeksi vertikal melalui Sumur Resapan dengan jarak transmisi air ${m.distanceToWaterMeters} m.`,
      keyDrivers: [
        `Zona Rekahan ${m.lineamentKmPerKm2.toFixed(2)} km/km² (≥ 2,10)`,
        `Rasio Lempung SWIR ${m.clayMineralRatioValue.toFixed(2)} (≥ 1,35)`,
        `Jarak air ${m.distanceToWaterMeters} m`,
      ],
      estimatedUnitCostLabel: 'Rp 180 – 380 Juta / klaster sumur',
      maintenanceNote:
        'Wajib dilengkapi bak pengendap (silt trap) & filter kerikil-pasir untuk mencegah penyumbatan (clogging) pori rekahan.',
    };
  }

  return {
    type: 'Embung Resapan',
    ruleId: 'R-04',
    technicalRationale: `Kandungan lempung permukaan ${clayDesc} (rasio SWIR1/SWIR2 ${m.clayMineralRatioValue.toFixed(2)}), lereng ${slopeDesc} ${m.slopePercent.toFixed(1)}%, kepadatan rekahan ${linDesc} (${m.lineamentKmPerKm2.toFixed(2)} km/km²), dan jarak sumber air ${m.distanceToWaterMeters} m (${m.nearestWaterSource}) mengarahkan pembangunan Embung Resapan untuk retensi limpasan musiman (C=${m.runoffCoefficient.toFixed(2)}) sekaligus imbuhan bertahap.`,
    keyDrivers: [
      `Rasio Lempung ${m.clayMineralRatioValue.toFixed(2)}`,
      `Rekahan ${linDesc} (${m.lineamentKmPerKm2.toFixed(2)} km/km²)`,
      `Lereng ${m.slopePercent.toFixed(1)}% • Air ${m.distanceToWaterMeters} m`,
    ],
    estimatedUnitCostLabel: 'Rp 950 Juta – 2,1 Miliar / embung',
    maintenanceNote:
      'Integrasikan zona dasar tanpa pelapisan kedap (unlined bottom) sebagian + parit pengarah limpasan (inlet) dan pelimpah (spillway).',
  };
}

export function computeAllMarSites(
  rawSites: MarSiteRaw[],
  weights: ParameterWeights,
  physicalRatio: number // e.g., 60 means 60% physical, 40% urgency
): MarSiteComputed[] {
  const keys = PARAMETER_METADATA.map((m) => m.key);
  const totalWeight = keys.reduce((acc, k) => acc + (weights[k] ?? 0), 0) || 100;
  const clampedRatio = Math.max(0, Math.min(100, physicalRatio));
  const urgencyRatio = 100 - clampedRatio;

  const scored = rawSites.map((site) => {
    const weightedPhysical = keys.reduce((sum, key) => {
      return sum + ((weights[key] ?? 0) / totalWeight) * site.parameterScores[key];
    }, 0);

    const physicalSuitabilityIndex = Math.round(weightedPhysical * 10) / 10;
    const compositePriorityScore =
      Math.round(
        ((clampedRatio / 100) * physicalSuitabilityIndex +
          (urgencyRatio / 100) * site.droughtUrgencyIndex) *
          10
      ) / 10;

    return {
      ...site,
      physicalSuitabilityIndex,
      compositePriorityScore,
      physicalSuitabilityClass: classifyPhysicalSuitability(physicalSuitabilityIndex),
      suitabilityClass: classifySuitability(compositePriorityScore),
      rank: 0,
      recommendation: evaluateStructureRecommendation(site),
    };
  });

  // Sort by compositePriorityScore descending, tie-break by physicalSuitabilityIndex then droughtUrgencyIndex
  scored.sort((a, b) => {
    if (b.compositePriorityScore !== a.compositePriorityScore) {
      return b.compositePriorityScore - a.compositePriorityScore;
    }
    if (b.physicalSuitabilityIndex !== a.physicalSuitabilityIndex) {
      return b.physicalSuitabilityIndex - a.physicalSuitabilityIndex;
    }
    return b.droughtUrgencyIndex - a.droughtUrgencyIndex;
  });

  return scored.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}

export function getStructureColor(type: MarStructureType): string {
  switch (type) {
    case 'Infiltration Basin':
      return '#06B6D4'; // Cyan
    case 'Sumur Resapan (Recharge Well)':
      return '#10B981'; // Emerald
    case 'Check Dam':
      return '#F59E0B'; // Amber
    case 'Embung Resapan':
      return '#8B5CF6'; // Violet
  }
}

export function getSuitabilityColor(cls: SuitabilityClass): string {
  switch (cls) {
    case 'Sangat Sesuai':
      return '#10B981';
    case 'Sesuai':
      return '#06B6D4';
    case 'Cukup Sesuai':
      return '#F59E0B';
  }
}

export function getSuitabilityTextClass(cls: SuitabilityClass): string {
  switch (cls) {
    case 'Sangat Sesuai':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'Sesuai':
      return 'text-cyan-700 dark:text-cyan-400';
    case 'Cukup Sesuai':
      return 'text-amber-700 dark:text-amber-400';
  }
}

export function getSuitabilityBadgeClass(cls: SuitabilityClass): string {
  switch (cls) {
    case 'Sangat Sesuai':
      return 'bg-emerald-50 text-emerald-800 border-emerald-500/50 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/40';
    case 'Sesuai':
      return 'bg-cyan-50 text-cyan-800 border-cyan-500/50 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/40';
    case 'Cukup Sesuai':
      return 'bg-amber-50 text-amber-800 border-amber-500/50 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/40';
  }
}

export function getStructureTextClass(type: MarStructureType): string {
  switch (type) {
    case 'Infiltration Basin':
      return 'text-cyan-700 dark:text-cyan-400';
    case 'Sumur Resapan (Recharge Well)':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'Check Dam':
      return 'text-amber-700 dark:text-amber-400';
    case 'Embung Resapan':
      return 'text-violet-700 dark:text-violet-400';
  }
}

export function getStructureDotClass(type: MarStructureType): string {
  switch (type) {
    case 'Infiltration Basin':
      return 'bg-cyan-500';
    case 'Sumur Resapan (Recharge Well)':
      return 'bg-emerald-500';
    case 'Check Dam':
      return 'bg-amber-500';
    case 'Embung Resapan':
      return 'bg-violet-500';
  }
}

export function getStructureBorderClass(type: MarStructureType): string {
  switch (type) {
    case 'Infiltration Basin':
      return 'border-cyan-500/55 dark:border-cyan-500/40';
    case 'Sumur Resapan (Recharge Well)':
      return 'border-emerald-500/55 dark:border-emerald-500/40';
    case 'Check Dam':
      return 'border-amber-500/55 dark:border-amber-500/40';
    case 'Embung Resapan':
      return 'border-violet-500/55 dark:border-violet-500/40';
  }
}
