export type UserRole = 'planner' | 'researcher' | 'guest';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  organization: string;
  avatarInitials: string;
  permissions: {
    canEditWeights: boolean;
    canUpdateVerification: boolean;
    canExportData: boolean;
  };
}

export type CatZone = 'CAT Kudus' | 'CAT Pati-Rembang';

export type SuitabilityClass = 'Sangat Sesuai' | 'Sesuai' | 'Cukup Sesuai';

export type MarStructureType =
  | 'Infiltration Basin'
  | 'Sumur Resapan (Recharge Well)'
  | 'Check Dam'
  | 'Embung Resapan';

export type ParameterKey =
  | 'geology'
  | 'hydrogeology'
  | 'soil'
  | 'slope'
  | 'rainfall'
  | 'waterSourceDistance'
  | 'lineamentDensity'
  | 'clayMineralRatio'
  | 'runoffPotential';

export type ParameterWeights = Record<ParameterKey, number>;

export interface ParameterMeta {
  key: ParameterKey;
  label: string;
  shortLabel: string;
  category: 'Tematik Fisik' | 'Landsat 8 OLI/TIRS';
  source: string;
  unit: string;
  description: string;
  defaultWeight: number;
}

export interface ParameterScores {
  geology: number;
  hydrogeology: number;
  soil: number;
  slope: number;
  rainfall: number;
  waterSourceDistance: number;
  lineamentDensity: number;
  clayMineralRatio: number;
  runoffPotential: number;
}

export interface SitePhysicalMetrics {
  lithology: string;
  aquiferProductivity: string;
  soilType: string;
  slopePercent: number;
  rainfallMmYear: number;
  nearestWaterSource: string;
  distanceToWaterMeters: number;
  lineamentKmPerKm2: number;
  clayMineralRatioValue: number; // SWIR1 / SWIR2 (Band 6 / Band 7)
  runoffCoefficient: number; // 0 - 1
  estimatedRechargeM3Year: number;
  villagesServed: number;
}

export interface VerificationChecklist {
  infiltrationTest: boolean;
  aquiferSurvey: boolean;
  waterQualityQuantityTest: boolean;
  updatedBy?: string;
  updatedAt?: string;
}

export interface MarSiteRaw {
  id: string; // e.g., MAR-PT-01
  name: string;
  village: string;
  district: string;
  catZone: CatZone;
  lat: number;
  lng: number;
  droughtUrgencyIndex: number; // 0 - 100
  droughtNotes: string;
  parameterScores: ParameterScores;
  metrics: SitePhysicalMetrics;
  defaultVerification: VerificationChecklist;
}

export interface StructureRecommendation {
  type: MarStructureType;
  ruleId: string;
  technicalRationale: string;
  keyDrivers: string[];
  estimatedUnitCostLabel: string;
  maintenanceNote: string;
}

export interface MarSiteComputed extends MarSiteRaw {
  physicalSuitabilityIndex: number; // 0 - 100
  compositePriorityScore: number; // 0 - 100
  physicalSuitabilityClass: SuitabilityClass;
  suitabilityClass: SuitabilityClass;
  rank: number;
  recommendation: StructureRecommendation;
}

export interface DistrictDroughtData {
  id: string;
  name: string;
  catZone: CatZone;
  affectedVillages: number;
  totalVillages: number;
  affectedPopulationEst: number;
  bpbdDropLiters: number;
  severityLevel: 'Sangat Tinggi' | 'Tinggi' | 'Sedang';
  center: [number, number];
}

export type BasemapType = 'dark' | 'light' | 'satellite' | 'topo';

export interface LayerVisibilityState {
  catZones: { visible: boolean; opacity: number };
  droughtDistricts: { visible: boolean; opacity: number };
  marSuitability: { visible: boolean; opacity: number };
  rivers: { visible: boolean; opacity: number };
  landsatLineament: { visible: boolean; opacity: number };
  landsatClay: { visible: boolean; opacity: number };
  landsatRunoff: { visible: boolean; opacity: number };
  marMarkers: { visible: boolean; opacity: number };
}

export type ActivePage = 'map' | 'simulator' | 'analytics' | 'table' | 'methodology';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}
