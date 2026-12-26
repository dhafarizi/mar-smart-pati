import React, { useEffect } from 'react';
import {
  Map,
  SlidersHorizontal,
  BarChart3,
  Table2,
  BookOpen,
  Droplets,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  LogOut,
  GitCompare,
  ShieldAlert,
  Menu,
  X,
  FlaskConical,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useScenarioStatus } from '../hooks/useScenarioStatus';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { ActivePage } from '../types/mar';

interface AppShellProps {
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: ActivePage;
  label: string;
  shortLabel: string;
  mobileLabel: string;
  icon: React.ReactNode;
  badge?: string;
}[] = [
  {
    id: 'map',
    label: 'Peta Interaktif MAR',
    shortLabel: 'Peta MAR',
    mobileLabel: 'Peta',
    icon: <Map className="w-[18px] h-[18px]" />,
  },
  {
    id: 'simulator',
    label: 'Simulator Bobot MCDA',
    shortLabel: 'Simulator',
    mobileLabel: 'Simulator',
    icon: <SlidersHorizontal className="w-[18px] h-[18px]" />,
    badge: 'Lab',
  },
  {
    id: 'analytics',
    label: 'Analitik & Ringkasan',
    shortLabel: 'Analitik',
    mobileLabel: 'Analitik',
    icon: <BarChart3 className="w-[18px] h-[18px]" />,
  },
  {
    id: 'table',
    label: 'Tabel Prioritas & Ekspor',
    shortLabel: 'Prioritas',
    mobileLabel: 'Prioritas',
    icon: <Table2 className="w-[18px] h-[18px]" />,
  },
  {
    id: 'methodology',
    label: 'Metodologi & Metadata',
    shortLabel: 'Metodologi',
    mobileLabel: 'Metode',
    icon: <BookOpen className="w-[18px] h-[18px]" />,
  },
];

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const {
    user,
    logout,
    theme,
    toggleTheme,
    activePage,
    setActivePage,
    sidebarCollapsed,
    setSidebarCollapsed,
    resetWeights,
    comparisonIds,
    setComparisonOpen,
  } = useApp();

  const scenario = useScenarioStatus();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [drawerMenuOpen, setDrawerMenuOpen] = React.useState(false);

  // Close slide-over menu automatically if viewport crosses into lg+ desktop
  useEffect(() => {
    if (isDesktop && drawerMenuOpen) {
      setDrawerMenuOpen(false);
    }
  }, [isDesktop, drawerMenuOpen]);

  // Escape closes slide-over menu
  useEffect(() => {
    if (!drawerMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerMenuOpen]);

  const roleBadgeClass =
    user?.role === 'planner'
      ? 'bg-cyan-50 text-cyan-800 border-cyan-500/45 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/30'
      : user?.role === 'researcher'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-500/45 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
      : 'bg-amber-50 text-amber-800 border-amber-500/45 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30';

  const currentNav = NAV_ITEMS.find((n) => n.id === activePage);
  const canEditWeights = Boolean(user?.permissions.canEditWeights);

  // On Tablet (md: 768–1023px), permanent rail stays icon-only so canvas stays wide;
  // on Desktop (lg: >=1024px), sidebarCollapsed controls inline width (72px vs 244px).
  const isRailCollapsed = !isDesktop || sidebarCollapsed;

  const handleToggleMenu = () => {
    if (isDesktop) {
      setSidebarCollapsed(!sidebarCollapsed);
    } else {
      setDrawerMenuOpen((v) => !v);
    }
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden flex bg-slate-100 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors print-reset-layout">
      {/* Tablet Icon Rail (md..lg) & Desktop Collapsible Sidebar (lg+) */}
      <aside
        className={`no-print hidden md:flex flex-col shrink-0 border-r border-slate-300/80 dark:border-slate-800/90 bg-white dark:bg-[#0F172A] transition-[width] duration-200 ease-out z-30 ${
          isRailCollapsed ? 'w-[72px]' : 'w-[244px]'
        }`}
      >
        {/* Brand Header */}
        <div
          className={`h-14 lg:h-[52px] shrink-0 border-b border-slate-200 dark:border-slate-800/90 flex items-center ${
            isRailCollapsed ? 'justify-center px-2' : 'justify-between px-3.5 gap-2'
          }`}
        >
          {isRailCollapsed ? (
            <button
              type="button"
              onClick={handleToggleMenu}
              className="min-h-[40px] min-w-[40px] w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-500 flex items-center justify-center shadow-glow hover:scale-105 active:scale-95 transition-transform"
              title="MAR-SMART — Klik untuk membuka menu"
              aria-label="Buka menu navigasi"
            >
              <Droplets className="w-5 h-5 text-slate-950 stroke-[2.4]" />
            </button>
          ) : (
            <>
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-500 flex items-center justify-center shrink-0 shadow-glow">
                  <Droplets className="w-4 h-4 text-slate-950 stroke-[2.5]" />
                </div>
                <div className="min-w-0">
                  <div className="font-extrabold text-[15px] tracking-tight text-slate-900 dark:text-white leading-none truncate">
                    MAR-SMART
                  </div>
                  <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    SPK Air Tanah Kab. Pati
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSidebarCollapsed(true)}
                className="w-8 h-8 rounded-lg shrink-0 inline-flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Ciutkan menu kiri (maksimalkan kanvas peta)"
                aria-label="Ciutkan menu kiri"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-2.5 space-y-1.5 overflow-y-auto" aria-label="Navigasi modul utama">
          {/* Fixed-height section header prevents vertical icon jump when toggling sidebar */}
          <div className="h-6 flex items-center px-2.5">
            {isRailCollapsed ? (
              <div className="w-6 mx-auto border-t border-slate-200 dark:border-slate-800" />
            ) : (
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                Modul Geospasial
              </span>
            )}
          </div>

          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            const showSimDot = item.id === 'simulator' && scenario.isModified;
            return (
              <div key={item.id} className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -left-2.5 top-1/2 -translate-y-1/2 w-1 rounded-r-full bg-cyan-500 transition-all duration-200 ${
                    isActive ? 'h-5 opacity-100' : 'h-0 opacity-0'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setActivePage(item.id)}
                  title={isRailCollapsed ? item.label : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group flex items-center gap-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200 ${
                    isRailCollapsed
                      ? 'min-h-[44px] min-w-[44px] w-11 h-11 mx-auto justify-center'
                      : 'w-full min-h-[42px] px-3 py-2.5'
                  } ${
                    isActive
                      ? 'bg-cyan-50 dark:bg-cyan-500/15 text-cyan-800 dark:text-cyan-200 border border-cyan-500/40 dark:border-cyan-500/30 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100 border border-transparent'
                  }`}
                >
                  <span
                    className={`relative shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                      isActive ? 'text-cyan-600 dark:text-cyan-400' : ''
                    }`}
                  >
                    {item.icon}
                    {isRailCollapsed && showSimDot && (
                      <span
                        className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-[#0F172A]"
                        title="Simulasi bobot aktif"
                      />
                    )}
                  </span>
                  {!isRailCollapsed && (
                    <>
                      <span className="flex-1 text-left truncate">{item.label}</span>
                      {showSimDot ? (
                        <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase rounded bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40 shrink-0">
                          Aktif
                        </span>
                      ) : (
                        item.badge && (
                          <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400 border border-emerald-500/35 shrink-0">
                            {item.badge}
                          </span>
                        )
                      )}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </nav>

        {/* Field Verification Reminder Card (when expanded on lg+) */}
        {!isRailCollapsed && (
          <div className="mx-2.5 mb-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-500/40 dark:border-amber-500/25 text-[11px] text-amber-900 dark:text-amber-200/90">
            <div className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-300 mb-0.5">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              Batasan Implementasi
            </div>
            <p className="leading-snug opacity-95">
              Rekomendasi bersifat indikatif spasial; konstruksi fisik wajib verifikasi lapangan.
            </p>
          </div>
        )}

        {/* Consistent Sidebar Collapse / Expand Toggle above Footer */}
        <div className="px-2.5 pb-2 flex justify-center">
          <button
            type="button"
            onClick={handleToggleMenu}
            className={`min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-300 hover:border-cyan-500/50 inline-flex items-center gap-2 text-xs font-semibold transition-colors ${
              isRailCollapsed ? 'min-w-[44px] w-11 justify-center' : 'w-full px-3 justify-between'
            }`}
            title={isRailCollapsed ? 'Buka Menu Kiri' : 'Ciutkan Menu Kiri'}
            aria-label={isRailCollapsed ? 'Buka Menu Kiri' : 'Ciutkan Menu Kiri'}
          >
            {isRailCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <>
                <span>Ciutkan Menu</span>
                <PanelLeftClose className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* User Profile Footer */}
        <div className="p-2.5 border-t border-slate-200 dark:border-slate-800/90">
          {!isRailCollapsed ? (
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-800 to-slate-900 dark:from-cyan-500/20 dark:to-emerald-500/20 border border-slate-300 dark:border-cyan-500/30 flex items-center justify-center text-xs font-bold text-white dark:text-cyan-300 shrink-0">
                  {user?.avatarInitials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {user?.name}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {user?.organization}
                  </div>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span
                  className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md border truncate ${roleBadgeClass}`}
                >
                  {user?.role === 'planner'
                    ? 'Perencana Daerah'
                    : user?.role === 'researcher'
                    ? 'Hidrogeolog'
                    : 'Tamu / Juri'}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1 py-1 px-1.5 rounded-md text-[11px] font-semibold text-slate-600 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 transition-colors"
                  title="Keluar dari akun"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Keluar
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5">
              <button
                type="button"
                onClick={() => setDrawerMenuOpen(true)}
                className="min-h-[40px] min-w-[40px] w-10 h-10 rounded-lg bg-cyan-500/15 border border-cyan-500/35 flex items-center justify-center text-xs font-bold text-cyan-800 dark:text-cyan-300"
                title={`${user?.name} (${user?.roleLabel})`}
                aria-label="Profil pengguna"
              >
                {user?.avatarInitials}
              </button>
              <button
                type="button"
                onClick={logout}
                className="min-h-[40px] min-w-[40px] w-10 h-10 rounded-lg inline-flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Keluar"
                aria-label="Keluar dari akun"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Slide-Over Menu Drawer (Mobile < md & Tablet md..lg) */}
      {drawerMenuOpen && (
        <div className="no-print fixed inset-0 z-[1400] lg:hidden flex animate-fade-in">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
            onClick={() => setDrawerMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[84vw] bg-white dark:bg-[#0F172A] h-[100dvh] flex flex-col border-r border-slate-300 dark:border-slate-800 z-10 shadow-2xl">
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-500 flex items-center justify-center shrink-0 shadow-glow">
                  <Droplets className="w-4 h-4 text-slate-950 stroke-[2.5]" />
                </div>
                <div className="min-w-0">
                  <div className="font-extrabold text-base text-slate-900 dark:text-white leading-none">
                    MAR-SMART
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    SPK Air Tanah Kab. Pati
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerMenuOpen(false)}
                className="min-h-[40px] min-w-[40px] rounded-xl inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Tutup menu navigasi"
                aria-label="Tutup menu navigasi"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto" aria-label="Menu navigasi">
              <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Modul Geospasial
              </div>
              {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                const showSimDot = item.id === 'simulator' && scenario.isModified;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActivePage(item.id);
                      setDrawerMenuOpen(false);
                    }}
                    className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-cyan-50 dark:bg-cyan-500/15 text-cyan-800 dark:text-cyan-200 border border-cyan-500/40'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 border border-transparent'
                    }`}
                  >
                    <span className={isActive ? 'text-cyan-600 dark:text-cyan-400' : ''}>
                      {item.icon}
                    </span>
                    <span className="flex-1 text-left truncate">{item.label}</span>
                    {showSimDot && (
                      <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase rounded bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40">
                        Aktif
                      </span>
                    )}
                  </button>
                );
              })}

              {/* Scenario quick status inside drawer */}
              <div className="pt-2">
                <div
                  className={`p-3 rounded-xl border text-xs ${
                    scenario.isModified
                      ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-500/45 text-amber-900 dark:text-amber-200'
                      : 'bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-bold">
                    <span className="inline-flex items-center gap-1.5">
                      <FlaskConical className="w-3.5 h-3.5" />
                      {scenario.isModified ? 'Simulasi Aktif' : 'Skenario Default'}
                    </span>
                    <span className="font-mono tabular-nums">{scenario.ratioLabel}</span>
                  </div>
                  <div className="text-[11px] opacity-85 mt-0.5">{scenario.label}</div>
                  {scenario.isModified && canEditWeights && (
                    <button
                      type="button"
                      onClick={() => {
                        resetWeights();
                        setDrawerMenuOpen(false);
                      }}
                      className="mt-2 w-full min-h-[40px] rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-900 dark:text-amber-200 font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset ke Default (60:40)
                    </button>
                  )}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-500/40 dark:border-amber-500/25 text-[11px] text-amber-900 dark:text-amber-200/90">
                <div className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-300 mb-0.5">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                  Batasan Implementasi
                </div>
                <p className="leading-snug opacity-95">
                  Rekomendasi bersifat indikatif spasial; konstruksi fisik wajib verifikasi lapangan.
                </p>
              </div>
            </nav>

            <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 shrink-0 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/35 flex items-center justify-center text-xs font-bold text-cyan-800 dark:text-cyan-300 shrink-0">
                  {user?.avatarInitials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {user?.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {user?.organization}
                  </div>
                  <span
                    className={`mt-1 inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md border ${roleBadgeClass}`}
                  >
                    {user?.roleLabel}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDrawerMenuOpen(false);
                  logout();
                }}
                className="w-full min-h-[42px] py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-700 dark:text-red-400 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Keluar Sesi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0 h-[100dvh] overflow-hidden print-reset-layout">
        {/* Topbar */}
        <header className="no-print h-14 lg:h-[52px] shrink-0 px-2.5 sm:px-4 lg:px-5 border-b border-slate-300/80 dark:border-slate-800/90 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md flex items-center justify-between gap-1.5 sm:gap-2 z-20">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink-0 md:shrink">
            {/* Hamburger on HP (< md) */}
            <button
              type="button"
              onClick={() => setDrawerMenuOpen(true)}
              className="md:hidden min-h-[38px] min-w-[38px] rounded-xl inline-flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              aria-label="Buka menu dan profil"
              title="Menu & Profil"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Mobile Brand Mark (< md) — never truncate MAR-SMART title on 430px viewports */}
            <div className="md:hidden flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-500 flex items-center justify-center shrink-0 shadow-glow">
                <Droplets className="w-4 h-4 text-slate-950 stroke-[2.5]" />
              </div>
              <div className="leading-tight shrink-0">
                <div className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                  MAR-SMART
                </div>
                <div className="text-[10px] font-semibold text-cyan-700 dark:text-cyan-300 whitespace-nowrap">
                  {currentNav?.shortLabel}
                </div>
              </div>
            </div>

            {/* Sidebar Toggle on Tablet & Desktop (md+) */}
            <button
              type="button"
              onClick={handleToggleMenu}
              className="hidden md:inline-flex min-h-[40px] min-w-[40px] lg:min-h-[34px] lg:min-w-[34px] lg:w-8 lg:h-8 items-center justify-center rounded-xl lg:rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-300 hover:border-cyan-500/50 transition-colors shrink-0"
              title={isRailCollapsed ? 'Buka Menu Kiri' : 'Ciutkan Menu Kiri'}
              aria-label={isRailCollapsed ? 'Buka Menu Kiri' : 'Ciutkan Menu Kiri'}
            >
              {isRailCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>

            {/* Module Title on Tablet & Desktop (md+) */}
            <div className="hidden md:flex min-w-0 items-center gap-2">
              <h1 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white truncate">
                {currentNav?.label}
              </h1>
              <span className="hidden xl:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono tabular-nums font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300/80 dark:border-slate-700 shrink-0">
                Kab. Pati • 85 Desa / 11 Kec.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Active MCDA Scenario / Simulation Indicator */}
            {scenario.isModified ? (
              <div className="inline-flex items-center rounded-xl border border-amber-500/60 bg-amber-50 dark:bg-amber-500/15 text-amber-900 dark:text-amber-200 shadow-sm overflow-hidden animate-scale-in">
                <button
                  type="button"
                  onClick={() => setActivePage('simulator')}
                  className="min-h-[38px] lg:min-h-[34px] inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 text-[11px] font-semibold hover:bg-amber-500/10 transition-colors"
                  title={`Skenario aktif: ${scenario.label} (${scenario.ratioLabel}). Klik untuk membuka Simulator MCDA.`}
                >
                  <span className="relative flex w-2 h-2 shrink-0">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75 animate-ping" />
                    <span className="relative inline-flex w-2 h-2 rounded-full bg-amber-500" />
                  </span>
                  <FlaskConical className="hidden xs:inline-block sm:inline-block w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span className="hidden sm:inline font-bold">Simulasi Aktif</span>
                  <span className="font-mono tabular-nums font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-[10px]">
                    {scenario.ratioLabel}
                  </span>
                </button>
                {canEditWeights && (
                  <button
                    type="button"
                    onClick={resetWeights}
                    className="hidden sm:inline-flex min-h-[40px] min-w-[40px] lg:min-h-[34px] lg:min-w-[32px] items-center justify-center px-2 border-l border-amber-500/35 hover:bg-amber-500/20 text-amber-800 dark:text-amber-200 transition-colors"
                    title="Reset ke skenario Default Seimbang (60:40)"
                    aria-label="Reset ke skenario Default Seimbang"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setActivePage('simulator')}
                className="hidden sm:inline-flex min-h-[40px] lg:min-h-[34px] items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-mono tabular-nums font-semibold bg-slate-100 dark:bg-slate-800/90 border border-slate-300/80 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-500/60 transition-colors"
                title="Skenario Default Seimbang aktif (60% Fisik : 40% Urgensi). Klik untuk simulasi MCDA."
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Bobot {scenario.ratioLabel}</span>
              </button>
            )}

            {/* Compare Button */}
            {comparisonIds.length > 0 && (
              <button
                type="button"
                onClick={() => setComparisonOpen(true)}
                className="min-h-[40px] min-w-[40px] lg:min-h-[34px] inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-50 dark:bg-cyan-500/15 text-cyan-800 dark:text-cyan-200 border border-cyan-500/50 dark:border-cyan-500/40 hover:bg-cyan-100 dark:hover:bg-cyan-500/25 transition-colors animate-scale-in"
                title="Buka perbandingan titik MAR"
                aria-label={`Bandingkan ${comparisonIds.length} lokasi`}
              >
                <GitCompare className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
                <span className="tabular-nums">
                  <span className="hidden sm:inline">Bandingkan </span>({comparisonIds.length}/3)
                </span>
              </button>
            )}

            {/* Theme Toggle (Dark/Light Mode) */}
            <button
              type="button"
              onClick={toggleTheme}
              className="min-h-[40px] min-w-[40px] lg:min-h-[34px] inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-300/80 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 hover:border-cyan-500/60 transition-colors"
              title="Alihkan Mode Gelap / Terang (Optimal untuk Proyektor)"
              aria-label={theme === 'dark' ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 lg:w-3.5 lg:h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Terang</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 lg:w-3.5 lg:h-3.5 text-cyan-700" />
                  <span className="hidden sm:inline">Gelap</span>
                </>
              )}
            </button>

            {/* Compact Role Pill (visible on wide desktop) */}
            <div
              className={`hidden 2xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border ${roleBadgeClass}`}
            >
              <span>{user?.roleLabel}</span>
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 min-h-0 relative overflow-y-auto overflow-x-hidden print-reset-layout">
          {children}
        </main>

        {/* Smartphone Bottom Navigation Bar (< md) — thumb-friendly 5 main modules */}
        <nav
          aria-label="Navigasi bawah perangkat seluler"
          className="no-print md:hidden shrink-0 border-t border-slate-300/85 dark:border-slate-800/90 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] z-30"
        >
          <div className="grid grid-cols-5">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              const showSimDot = item.id === 'simulator' && scenario.isModified;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActivePage(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative min-h-[56px] px-1 py-1.5 flex flex-col items-center justify-center gap-1 transition-colors ${
                    isActive
                      ? 'text-cyan-700 dark:text-cyan-300 font-bold'
                      : 'text-slate-500 dark:text-slate-400 font-medium hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 left-1/2 -translate-x-1/2 h-[3px] rounded-b-full bg-cyan-500 transition-all duration-200 ${
                      isActive ? 'w-8 opacity-100' : 'w-0 opacity-0'
                    }`}
                  />
                  <span className="relative">
                    {item.icon}
                    {showSimDot && (
                      <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-[#0F172A]" />
                    )}
                  </span>
                  <span className="text-[10px] leading-none truncate max-w-full">
                    {item.mobileLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};
