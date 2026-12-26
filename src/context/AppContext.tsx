import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  ActivePage,
  MarSiteComputed,
  ParameterKey,
  ParameterWeights,
  ToastMessage,
  UserProfile,
  UserRole,
  VerificationChecklist,
} from '../types/mar';
import { DEMO_USERS } from '../data/users';
import { marDataService } from '../services/marDataService';
import {
  computeAllMarSites,
  DEFAULT_WEIGHTS,
  normalizeWeights,
  WEIGHT_PRESETS,
} from '../utils/scoring';

const STORAGE_USER_KEY = 'marsmart_user_v1';
const STORAGE_THEME_KEY = 'marsmart_theme_v1';
const STORAGE_VERIFY_KEY = 'marsmart_verifications_v1';

export interface MapFocusTarget {
  siteId: string;
  lat: number;
  lng: number;
  zoom: number;
  nonce: number;
}

interface AppContextValue {
  user: UserProfile | null;
  loginAsRole: (role: UserRole, customEmail?: string) => void;
  logout: () => void;

  theme: 'dark' | 'light';
  toggleTheme: () => void;

  activePage: ActivePage;
  setActivePage: (page: ActivePage) => void;
  isPageLoading: boolean;

  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;

  weights: ParameterWeights;
  physicalRatio: number; // 10..90, default 60
  activePresetId: string | null;
  updateSingleWeight: (key: ParameterKey, value: number) => void;
  setPhysicalRatio: (ratio: number) => void;
  applyPreset: (presetId: string) => void;
  resetWeights: () => void;

  sites: MarSiteComputed[];
  selectedSiteId: string | null;
  selectedSite: MarSiteComputed | null;
  setSelectedSiteId: (id: string | null) => void;
  focusSiteOnMap: (siteId: string) => void;
  mapFocusTarget: MapFocusTarget | null;
  clearMapFocusTarget: () => void;

  comparisonIds: string[];
  comparisonOpen: boolean;
  setComparisonOpen: (open: boolean) => void;
  toggleComparisonSite: (siteId: string) => void;
  clearComparison: () => void;

  printSiteId: string | null;
  setPrintSiteId: (siteId: string | null) => void;

  verifications: Record<string, VerificationChecklist>;
  toggleVerificationItem: (
    siteId: string,
    field: 'infiltrationTest' | 'aquiferSurvey' | 'waterQualityQuantityTest'
  ) => void;

  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function formatLocalDateYmd(date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function loadInitialUser(): UserProfile | null {
  try {
    const saved = localStorage.getItem(STORAGE_USER_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as Partial<UserProfile>;
    if (!parsed.role || !(parsed.role in DEMO_USERS)) return null;
    const authoritativeBase = DEMO_USERS[parsed.role];
    return {
      ...authoritativeBase,
      email: typeof parsed.email === 'string' && parsed.email.trim() ? parsed.email.trim() : authoritativeBase.email,
      permissions: { ...authoritativeBase.permissions },
    };
  } catch {
    return null;
  }
}

function loadInitialVerifications(): Record<string, VerificationChecklist> {
  const initial: Record<string, VerificationChecklist> = {};
  for (const s of marDataService.getMarSitesRaw()) {
    initial[s.id] = { ...s.defaultVerification };
  }

  try {
    const saved = localStorage.getItem(STORAGE_VERIFY_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Record<string, Partial<VerificationChecklist>>;
      if (parsed && typeof parsed === 'object') {
        for (const [siteId, val] of Object.entries(parsed)) {
          if (val && typeof val === 'object') {
            const base = initial[siteId] ?? {
              infiltrationTest: false,
              aquiferSurvey: false,
              waterQualityQuantityTest: false,
            };
            initial[siteId] = {
              infiltrationTest:
                typeof val.infiltrationTest === 'boolean' ? val.infiltrationTest : base.infiltrationTest,
              aquiferSurvey:
                typeof val.aquiferSurvey === 'boolean' ? val.aquiferSurvey : base.aquiferSurvey,
              waterQualityQuantityTest:
                typeof val.waterQualityQuantityTest === 'boolean'
                  ? val.waterQualityQuantityTest
                  : base.waterQualityQuantityTest,
              updatedBy: typeof val.updatedBy === 'string' ? val.updatedBy : base.updatedBy,
              updatedAt: typeof val.updatedAt === 'string' ? val.updatedAt : base.updatedAt,
            };
          }
        }
      }
    }
  } catch {
    // ignore storage errors
  }

  return initial;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(loadInitialUser);

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore
    }
    return 'dark';
  });

  const [activePage, setActivePageState] = useState<ActivePage>('map');
  const [isPageLoading, setIsPageLoading] = useState(false);
  // Auto-collapse sidebar on compact 14" laptops (<1440px) so map & tables get >=80% viewport
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 && window.innerWidth < 1440 : false
  );

  const [weights, setWeights] = useState<ParameterWeights>({ ...DEFAULT_WEIGHTS });
  const [physicalRatio, setPhysicalRatioState] = useState<number>(60);
  const [activePresetId, setActivePresetId] = useState<string | null>('balanced');

  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);
  const [mapFocusTarget, setMapFocusTarget] = useState<MapFocusTarget | null>(null);

  const [comparisonIds, setComparisonIds] = useState<string[]>([]);
  const [comparisonOpen, setComparisonOpen] = useState(false);
  const [printSiteId, setPrintSiteId] = useState<string | null>(null);

  const [verifications, setVerifications] = useState<Record<string, VerificationChecklist>>(
    loadInitialVerifications
  );

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loginAsRole = useCallback(
    (role: UserRole, customEmail?: string) => {
      const base = DEMO_USERS[role];
      const profile: UserProfile = {
        ...base,
        email: customEmail && customEmail.trim() ? customEmail.trim() : base.email,
        permissions: { ...base.permissions },
      };
      setUser(profile);
      try {
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(profile));
      } catch {
        // ignore
      }
      addToast({
        type: 'success',
        title: `Selamat datang, ${profile.name}`,
        description: `Masuk sebagai ${profile.roleLabel}`,
      });
    },
    [addToast]
  );

  const logout = useCallback(() => {
    setUser(null);
    setSelectedSiteId(null);
    setMapFocusTarget(null);
    try {
      localStorage.removeItem(STORAGE_USER_KEY);
    } catch {
      // ignore
    }
    addToast({
      type: 'info',
      title: 'Sesi berakhir',
      description: 'Anda telah keluar dari sistem MAR-SMART.',
    });
  }, [addToast]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      addToast({
        type: 'info',
        title: next === 'dark' ? 'Mode Gelap Aktif' : 'Mode Terang (Proyektor) Aktif',
        description:
          next === 'dark'
            ? 'Tampilan command center kontras tinggi.'
            : 'Tampilan terang optimal untuk presentasi ruangan.',
      });
      return next;
    });
  }, [addToast]);

  const setActivePage = useCallback((page: ActivePage) => {
    setActivePageState((current) => {
      if (current === page) return current;
      setIsPageLoading(true);
      setTimeout(() => setIsPageLoading(false), 140);
      return page;
    });
  }, []);

  const updateSingleWeight = useCallback(
    (key: ParameterKey, value: number) => {
      if (user && !user.permissions.canEditWeights) {
        addToast({
          type: 'warning',
          title: 'Akses ubah bobot dibatasi',
          description: 'Peran Anda tidak memiliki izin untuk mengubah bobot parameter.',
        });
        return;
      }
      setWeights((prev) => normalizeWeights(prev, key, value));
      setActivePresetId(null);
    },
    [user, addToast]
  );

  const setPhysicalRatio = useCallback(
    (ratio: number) => {
      if (user && !user.permissions.canEditWeights) {
        addToast({
          type: 'warning',
          title: 'Akses ubah rasio dibatasi',
          description: 'Peran Anda tidak memiliki izin untuk mengubah rasio prioritas.',
        });
        return;
      }
      if (!Number.isFinite(ratio)) return;
      setPhysicalRatioState(Math.max(10, Math.min(90, Math.round(ratio))));
      setActivePresetId(null);
    },
    [user, addToast]
  );

  const applyPreset = useCallback(
    (presetId: string) => {
      if (user && !user.permissions.canEditWeights) {
        addToast({
          type: 'warning',
          title: 'Akses skenario dibatasi',
          description: 'Peran Anda tidak memiliki izin untuk mengubah skenario bobot.',
        });
        return;
      }
      const preset = WEIGHT_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      setWeights(normalizeWeights({ ...preset.weights }));
      setPhysicalRatioState(preset.physicalRatio);
      setActivePresetId(preset.id);
      addToast({
        type: 'success',
        title: `Skenario "${preset.name}" diterapkan`,
        description: `Rasio ${preset.physicalRatio}% Fisik : ${100 - preset.physicalRatio}% Urgensi Kekeringan. Peta, analitik & peringkat diperbarui.`,
      });
    },
    [user, addToast]
  );

  const resetWeights = useCallback(() => {
    applyPreset('balanced');
  }, [applyPreset]);

  const rawSites = useMemo(() => marDataService.getMarSitesRaw(), []);

  const sites = useMemo(
    () => computeAllMarSites(rawSites, weights, physicalRatio),
    [rawSites, weights, physicalRatio]
  );

  const selectedSite = useMemo(
    () => sites.find((s) => s.id === selectedSiteId) ?? null,
    [sites, selectedSiteId]
  );

  const clearMapFocusTarget = useCallback(() => {
    setMapFocusTarget(null);
  }, []);

  const focusSiteOnMap = useCallback(
    (siteId: string) => {
      const target = sites.find((s) => s.id === siteId);
      if (!target) return;
      setIsPageLoading(false);
      setSelectedSiteId(siteId);
      setMapFocusTarget({
        siteId: target.id,
        lat: target.lat,
        lng: target.lng,
        zoom: 13,
        nonce: Date.now() + Math.random(),
      });
      setActivePageState('map');
    },
    [sites]
  );

  const toggleComparisonSite = useCallback(
    (siteId: string) => {
      setComparisonIds((prev) => {
        if (prev.includes(siteId)) {
          return prev.filter((id) => id !== siteId);
        }
        if (prev.length >= 3) {
          addToast({
            type: 'warning',
            title: 'Batas perbandingan tercapai',
            description: 'Maksimal 3 titik MAR dapat dibandingkan secara berdampingan.',
          });
          return prev;
        }
        const site = sites.find((s) => s.id === siteId);
        addToast({
          type: 'info',
          title: `${site?.id ?? siteId} ditambahkan ke perbandingan`,
          description: `${prev.length + 1}/3 lokasi dipilih. Klik tombol Bandingkan untuk membuka tabel komparasi.`,
        });
        return [...prev, siteId];
      });
    },
    [addToast, sites]
  );

  const clearComparison = useCallback(() => {
    setComparisonIds([]);
    setComparisonOpen(false);
  }, []);

  const toggleVerificationItem = useCallback(
    (
      siteId: string,
      field: 'infiltrationTest' | 'aquiferSurvey' | 'waterQualityQuantityTest'
    ) => {
      if (!user || !user.permissions.canUpdateVerification) {
        addToast({
          type: 'warning',
          title: 'Akses terbatas pada Mode Tamu',
          description:
            'Masuk sebagai Perencana Daerah atau Peneliti/Hidrogeolog untuk menyimpan status verifikasi lapangan.',
        });
        return;
      }

      const rawSite = rawSites.find((s) => s.id === siteId);
      setVerifications((prev) => {
        const current = prev[siteId] ??
          rawSite?.defaultVerification ?? {
            infiltrationTest: false,
            aquiferSurvey: false,
            waterQualityQuantityTest: false,
          };
        const updated: VerificationChecklist = {
          ...current,
          [field]: !current[field],
          updatedBy: user.name,
          updatedAt: formatLocalDateYmd(),
        };
        const next = { ...prev, [siteId]: updated };
        try {
          localStorage.setItem(STORAGE_VERIFY_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });

      addToast({
        type: 'success',
        title: 'Status verifikasi lapangan diperbarui',
        description: `Tersimpan di penyimpanan lokal untuk ${siteId} oleh ${user.name}.`,
      });
    },
    [user, rawSites, addToast]
  );

  const value: AppContextValue = {
    user,
    loginAsRole,
    logout,
    theme,
    toggleTheme,
    activePage,
    setActivePage,
    isPageLoading,
    sidebarCollapsed,
    setSidebarCollapsed,
    weights,
    physicalRatio,
    activePresetId,
    updateSingleWeight,
    setPhysicalRatio,
    applyPreset,
    resetWeights,
    sites,
    selectedSiteId,
    selectedSite,
    setSelectedSiteId,
    focusSiteOnMap,
    mapFocusTarget,
    clearMapFocusTarget,
    comparisonIds,
    comparisonOpen,
    setComparisonOpen,
    toggleComparisonSite,
    clearComparison,
    printSiteId,
    setPrintSiteId,
    verifications,
    toggleVerificationItem,
    toasts,
    addToast,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp harus digunakan di dalam AppProvider');
  }
  return ctx;
}
