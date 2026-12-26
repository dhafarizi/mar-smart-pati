import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  MapPin,
  Droplets,
  AlertTriangle,
  CheckSquare,
  Square,
  GitCompare,
  Printer,
  Waves,
  Layers,
  Info,
  BarChart2,
  Radar as RadarIcon,
  ShieldCheck,
  ChevronDown,
  Trophy,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { MarSiteComputed } from '../types/mar';
import {
  PARAMETER_METADATA,
  getStructureBorderClass,
  getStructureDotClass,
  getStructureTextClass,
  getSuitabilityBadgeClass,
} from '../utils/scoring';

const EXIT_ANIMATION_MS = 220;

/** Thin SVG meter (avoids inline styles; matches ComparisonModal convention). */
const ScoreMeter: React.FC<{ value: number; fillClass: string }> = ({ value, fillClass }) => (
  <svg
    className="meter-track bg-slate-200 dark:bg-slate-800"
    viewBox="0 0 100 6"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <rect x={0} y={0} width={Math.max(0, Math.min(100, value))} height={6} rx={3} className={fillClass} />
  </svg>
);

export const SiteDetailDrawer: React.FC = () => {
  const {
    selectedSite,
    setSelectedSiteId,
    verifications,
    toggleVerificationItem,
    comparisonIds,
    comparisonOpen,
    toggleComparisonSite,
    setComparisonOpen,
    printSiteId,
    setPrintSiteId,
    weights,
    physicalRatio,
    sites,
    user,
    theme,
  } = useApp();

  const [chartMode, setChartMode] = useState<'radar' | 'bar'>('radar');
  const [rationaleExpanded, setRationaleExpanded] = useState(false);
  // Keep last site mounted briefly so the drawer / bottom sheet can animate out smoothly
  const [renderedSite, setRenderedSite] = useState<MarSiteComputed | null>(selectedSite);
  const [closing, setClosing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const checklistRef = useRef<HTMLDivElement>(null);
  const touchStartYRef = useRef<number | null>(null);

  useEffect(() => {
    if (selectedSite) {
      setRenderedSite(selectedSite);
      setClosing(false);
      return;
    }
    if (!renderedSite) return;
    setClosing(true);
    const t = window.setTimeout(() => {
      setRenderedSite(null);
      setClosing(false);
    }, EXIT_ANIMATION_MS);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSite]);

  // Reset reading position when switching to another site
  useEffect(() => {
    setRationaleExpanded(false);
    scrollRef.current?.scrollTo({ top: 0 });
  }, [selectedSite?.id]);

  // ESC closes the drawer (unless a modal is on top)
  useEffect(() => {
    if (!selectedSite) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !comparisonOpen && !printSiteId) {
        setSelectedSiteId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedSite, comparisonOpen, printSiteId, setSelectedSiteId]);

  const site = selectedSite ?? renderedSite;
  if (!site) return null;

  const verification = verifications[site.id] ?? site.defaultVerification;
  const verifyItems = [
    verification.infiltrationTest,
    verification.aquiferSurvey,
    verification.waterQualityQuantityTest,
  ];
  const verifyCount = verifyItems.filter(Boolean).length;
  const verifyComplete = verifyCount === 3;

  const isCompared = comparisonIds.includes(site.id);

  const paramData = PARAMETER_METADATA.map((meta) => ({
    key: meta.key,
    name: meta.shortLabel,
    fullName: meta.label,
    score: site.parameterScores[meta.key],
    weight: weights[meta.key],
    category: meta.category,
  }));

  const axisColor = theme === 'dark' ? '#94a3b8' : '#334155';
  const gridColor = theme === 'dark' ? '#334155' : '#94a3b8';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
    borderColor: theme === 'dark' ? '#334155' : '#94a3b8',
    borderRadius: '10px',
    fontSize: '12px',
    color: theme === 'dark' ? '#f1f5f9' : '#0f172a',
    boxShadow: '0 10px 24px -10px rgba(15,23,42,0.35)',
  };

  const scrollToChecklist = () => {
    checklistRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleHeaderTouchStart = (e: React.TouchEvent) => {
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleHeaderTouchEnd = (e: React.TouchEvent) => {
    if (touchStartYRef.current === null) return;
    const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
    if (endY - touchStartYRef.current > 65) {
      setSelectedSiteId(null);
    }
    touchStartYRef.current = null;
  };

  return (
    <>
      {/* Smartphone Backdrop (< md) */}
      <div
        className={`no-print md:hidden fixed inset-0 z-[1290] bg-slate-950/60 backdrop-blur-[2px] transition-opacity duration-200 ${
          closing ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        onClick={() => setSelectedSiteId(null)}
        aria-hidden="true"
      />

      {/* Responsive Container:
          - HP (< md): Fixed Bottom Sheet (h-[85dvh] rounded-t-2xl) sliding up
          - Tablet & Desktop (md+): Right Slide-Over Drawer (w-[400px] lg:w-[440px])
      */}
      <aside
        className={`no-print fixed inset-x-0 bottom-0 h-[85dvh] max-h-[85dvh] rounded-t-2xl border-t border-slate-300 dark:border-slate-700/90 md:rounded-none md:border-t-0 md:border-l md:absolute md:inset-y-0 md:right-0 md:left-auto md:h-auto md:max-h-none md:w-[400px] lg:w-[440px] z-[1300] md:z-[900] bg-white dark:bg-[#0F172A]/95 backdrop-blur-xl shadow-2xl shadow-slate-900/25 dark:shadow-black/60 flex flex-col ${
          closing
            ? 'max-md:animate-slide-out-down md:animate-slide-out-right pointer-events-none'
            : 'max-md:animate-slide-in-up md:animate-slide-in-right'
        }`}
        aria-label={`Detail lokasi ${site.id}`}
      >
        {/* Mobile Visual Drag Handle (< md) */}
        <div
          className="md:hidden pt-2.5 pb-1 flex justify-center shrink-0 cursor-grab active:cursor-grabbing select-none"
          onTouchStart={handleHeaderTouchStart}
          onTouchEnd={handleHeaderTouchEnd}
          onClick={() => setSelectedSiteId(null)}
          title="Geser ke bawah atau ketuk untuk menutup"
        >
          <span className="w-11 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
        </div>

        {/* ---------- Header: identity ---------- */}
        <div
          className="px-4 sm:px-5 pt-2 md:pt-3.5 pb-3 border-b border-slate-200 dark:border-slate-800 shrink-0"
          onTouchStart={handleHeaderTouchStart}
          onTouchEnd={handleHeaderTouchEnd}
        >
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <span className="px-2 py-0.5 rounded-md text-[11px] font-mono tabular-nums font-bold bg-cyan-500/15 text-cyan-800 dark:text-cyan-200 border border-cyan-500/40">
                  {site.id}
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {site.catZone}
                </span>
              </div>
              <h2 className="text-base sm:text-[17px] font-bold text-slate-900 dark:text-white leading-snug line-clamp-2">
                {site.name}
              </h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                  Desa {site.village}, Kec. {site.district}
                </span>
                <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                  {site.lat.toFixed(4)}°, {site.lng.toFixed(4)}°
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedSiteId(null)}
              className="min-h-[40px] min-w-[40px] lg:min-h-[36px] lg:min-w-[36px] rounded-xl inline-flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-200/80 dark:hover:bg-slate-700 transition-colors shrink-0"
              aria-label="Tutup panel detail (Esc)"
              title="Tutup (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ---------- Scrollable Body ---------- */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain">
          <div key={site.id} className="p-4 sm:p-5 space-y-3.5 animate-fade-in">
            {/* 1. HERO — Priority score first */}
            <section className="grid grid-cols-1 min-[390px]:grid-cols-[auto,1fr] gap-3.5 p-3.5 sm:p-4 rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-cyan-500/10 via-transparent to-transparent dark:from-cyan-500/10">
              <div className="pb-3 border-b border-cyan-500/20 min-[390px]:pb-0 min-[390px]:border-b-0 min-[390px]:pr-4 min-[390px]:border-r flex min-[390px]:block items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-800 dark:text-cyan-300">
                    Skor Prioritas
                  </div>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-4xl sm:text-[42px] leading-none font-extrabold font-mono tabular-nums tracking-tight text-slate-900 dark:text-white">
                      {site.compositePriorityScore.toFixed(1)}
                    </span>
                    <span className="text-xs font-mono tabular-nums font-semibold text-slate-500 dark:text-slate-400">
                      /100
                    </span>
                  </div>
                </div>
                <span
                  className={`min-[390px]:mt-2 inline-flex px-2 py-0.5 rounded-md text-[11px] font-bold border ${getSuitabilityBadgeClass(
                    site.suitabilityClass
                  )}`}
                >
                  {site.suitabilityClass}
                </span>
              </div>

              <div className="min-w-0 self-center space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                  <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span className="font-semibold">Peringkat</span>
                  <span className="font-mono tabular-nums font-extrabold text-slate-900 dark:text-white">
                    #{site.rank}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">dari {sites.length}</span>
                </div>
                <div>
                  <div className="flex items-baseline justify-between text-[11px] mb-1">
                    <span className="font-medium text-slate-600 dark:text-slate-400">
                      Kelayakan Fisik{' '}
                      <span className="font-mono tabular-nums text-[10px]">({physicalRatio}%)</span>
                    </span>
                    <span className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-300">
                      {site.physicalSuitabilityIndex.toFixed(1)}
                    </span>
                  </div>
                  <ScoreMeter value={site.physicalSuitabilityIndex} fillClass="fill-emerald-500" />
                </div>
                <div>
                  <div className="flex items-baseline justify-between text-[11px] mb-1">
                    <span className="font-medium text-slate-600 dark:text-slate-400">
                      Urgensi Kekeringan{' '}
                      <span className="font-mono tabular-nums text-[10px]">({100 - physicalRatio}%)</span>
                    </span>
                    <span className="font-mono tabular-nums font-bold text-amber-700 dark:text-amber-300">
                      {site.droughtUrgencyIndex.toFixed(1)}
                    </span>
                  </div>
                  <ScoreMeter value={site.droughtUrgencyIndex} fillClass="fill-amber-500" />
                </div>
              </div>
            </section>

            {/* 2. Structure recommendation + technical rationale */}
            <section
              className={`p-3.5 sm:p-4 rounded-2xl border-l-4 border bg-slate-50 dark:bg-slate-900/80 ${getStructureBorderClass(
                site.recommendation.type
              )}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${getStructureDotClass(
                      site.recommendation.type
                    )}`}
                  />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 truncate">
                    Rekomendasi Struktur Resapan
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded font-mono tabular-nums text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 shrink-0">
                  Aturan {site.recommendation.ruleId}
                </span>
              </div>

              <div
                className={`mt-1.5 text-base sm:text-lg font-extrabold tracking-tight leading-snug ${getStructureTextClass(
                  site.recommendation.type
                )}`}
              >
                {site.recommendation.type}
              </div>

              <div className="mt-1.5">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Alasan Teknis
                </div>
                <p
                  className={`mt-0.5 text-xs text-slate-800 dark:text-slate-200 leading-relaxed ${
                    rationaleExpanded ? '' : 'line-clamp-3'
                  }`}
                >
                  {site.recommendation.technicalRationale}
                </p>
                <button
                  type="button"
                  onClick={() => setRationaleExpanded((v) => !v)}
                  className="mt-1 min-h-[36px] inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-700 dark:text-cyan-300 hover:underline"
                  aria-expanded={rationaleExpanded}
                >
                  {rationaleExpanded ? 'Ringkas' : 'Baca selengkapnya'}
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      rationaleExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5">
                {site.recommendation.keyDrivers.map((driver) => (
                  <span
                    key={driver}
                    className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  >
                    {driver}
                  </span>
                ))}
              </div>

              <div className="mt-2.5 pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-[11px] text-slate-600 dark:text-slate-400">
                <span>Estimasi Indikatif</span>
                <span className="font-semibold text-right text-slate-900 dark:text-slate-100">
                  {site.recommendation.estimatedUnitCostLabel}
                </span>
              </div>
            </section>

            {/* 3. Critical facts: Water source distance + Field verification status */}
            <section className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5">
              <div className="p-3 rounded-2xl border border-sky-500/30 bg-sky-500/[0.07] dark:bg-sky-500/10 min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wide text-sky-800 dark:text-sky-300 flex items-center gap-1">
                  <Waves className="w-3.5 h-3.5 shrink-0" />
                  Jarak Sumber Air
                </div>
                <div className="mt-1 text-2xl font-extrabold font-mono tabular-nums leading-none text-slate-900 dark:text-white">
                  {site.metrics.distanceToWaterMeters.toLocaleString('id-ID')}
                  <span className="ml-0.5 text-sm font-bold text-slate-500 dark:text-slate-400">m</span>
                </div>
                <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-snug">
                  {site.metrics.nearestWaterSource}
                </div>
              </div>

              <button
                type="button"
                onClick={scrollToChecklist}
                className={`text-left p-3 rounded-2xl border min-w-0 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                  verifyComplete
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-amber-500/60 bg-amber-500/10 dark:bg-amber-500/10'
                }`}
                title="Lihat checklist verifikasi lapangan"
              >
                <div
                  className={`text-[10px] font-bold uppercase tracking-wide flex items-center gap-1 ${
                    verifyComplete
                      ? 'text-emerald-800 dark:text-emerald-300'
                      : 'text-amber-800 dark:text-amber-300'
                  }`}
                >
                  {verifyComplete ? (
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  )}
                  Verifikasi Lapangan
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-2xl font-extrabold font-mono tabular-nums leading-none text-slate-900 dark:text-white">
                    {verifyCount}
                    <span className="text-sm font-bold text-slate-500 dark:text-slate-400">/3</span>
                  </span>
                  <span className="flex gap-1" aria-hidden="true">
                    {verifyItems.map((done, i) => (
                      <span
                        key={i}
                        className={`w-4 h-1.5 rounded-full ${
                          done ? 'bg-emerald-500' : 'bg-amber-500/35 dark:bg-amber-400/30'
                        }`}
                      />
                    ))}
                  </span>
                </div>
                <div
                  className={`mt-1 text-[11px] font-semibold leading-snug ${
                    verifyComplete
                      ? 'text-emerald-800 dark:text-emerald-300'
                      : 'text-amber-800 dark:text-amber-200'
                  }`}
                >
                  {verifyComplete ? 'Seluruh uji lapangan terpenuhi' : 'Wajib sebelum konstruksi fisik →'}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1 text-[9px] font-semibold">
                  {(
                    [
                      ['Infiltrasi', verification.infiltrationTest],
                      ['Akuifer', verification.aquiferSurvey],
                      ['Air Baku', verification.waterQualityQuantityTest],
                    ] as const
                  ).map(([lbl, ok]) => (
                    <span
                      key={lbl}
                      className={`px-1.5 py-0.5 rounded border ${
                        ok
                          ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/40'
                          : 'bg-white/70 dark:bg-slate-900/60 text-amber-900 dark:text-amber-200 border-amber-500/40'
                      }`}
                    >
                      {ok ? '✓ ' : '• '}
                      {lbl}
                    </span>
                  ))}
                </div>
              </button>
            </section>

            {/* 4. 9-Parameter profile chart */}
            <section className="p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
              <div className="flex items-center justify-between mb-1.5 gap-2">
                <div className="min-w-0">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    Profil 9 Parameter
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Skor kesesuaian tiap kriteria (0–100)
                  </p>
                </div>
                <div
                  className="inline-flex rounded-xl p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0"
                  role="group"
                  aria-label="Mode grafik"
                >
                  <button
                    type="button"
                    onClick={() => setChartMode('radar')}
                    aria-pressed={chartMode === 'radar'}
                    className={`min-h-[38px] min-w-[38px] lg:min-h-[30px] lg:min-w-[30px] inline-flex items-center justify-center rounded-lg transition-colors ${
                      chartMode === 'radar'
                        ? 'bg-cyan-500 text-slate-950 shadow-sm'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                    title="Grafik Radar"
                    aria-label="Grafik Radar"
                  >
                    <RadarIcon className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMode('bar')}
                    aria-pressed={chartMode === 'bar'}
                    className={`min-h-[38px] min-w-[38px] lg:min-h-[30px] lg:min-w-[30px] inline-flex items-center justify-center rounded-lg transition-colors ${
                      chartMode === 'bar'
                        ? 'bg-cyan-500 text-slate-950 shadow-sm'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                    title="Grafik Batang"
                    aria-label="Grafik Batang"
                  >
                    <BarChart2 className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
                  </button>
                </div>
              </div>

              <div className="h-52 w-full min-w-0">
                {chartMode === 'radar' ? (
                  <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                    <RadarChart data={paramData} outerRadius="68%">
                      <PolarGrid
                        stroke={gridColor}
                        strokeDasharray="3 3"
                        strokeOpacity={theme === 'dark' ? 1 : 0.7}
                      />
                      <PolarAngleAxis
                        dataKey="name"
                        tick={{ fill: axisColor, fontSize: 9.5, fontWeight: 600 }}
                      />
                      <PolarRadiusAxis
                        angle={30}
                        domain={[0, 100]}
                        tick={{ fill: axisColor, fontSize: 9 }}
                      />
                      <Tooltip
                        contentStyle={tooltipStyle}
                        formatter={(
                          value: number,
                          _name: string,
                          props: { payload?: { weight?: number } }
                        ) => [
                          `${value} / 100 (Bobot ${props.payload?.weight ?? 0}%)`,
                          'Skor Parameter',
                        ]}
                      />
                      <Radar
                        name="Skor Parameter"
                        dataKey="score"
                        stroke={theme === 'dark' ? '#06B6D4' : '#0891B2'}
                        fill="#06B6D4"
                        fillOpacity={theme === 'dark' ? 0.32 : 0.28}
                        strokeWidth={2}
                        isAnimationActive={false}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                ) : (
                  <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                    <BarChart
                      data={paramData}
                      layout="vertical"
                      margin={{ top: 4, right: 14, left: 4, bottom: 4 }}
                    >
                      <XAxis type="number" domain={[0, 100]} hide />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={82}
                        tick={{ fill: axisColor, fontSize: 10, fontWeight: 600 }}
                      />
                      <Tooltip
                        contentStyle={tooltipStyle}
                        cursor={{
                          fill: theme === 'dark' ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.05)',
                        }}
                        formatter={(
                          value: number,
                          _name: string,
                          props: { payload?: { weight?: number } }
                        ) => [`${value} / 100 (Bobot ${props.payload?.weight ?? 0}%)`, 'Skor']}
                      />
                      <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={13} isAnimationActive={false}>
                        {paramData.map((entry) => (
                          <Cell
                            key={entry.key}
                            fill={entry.category === 'Landsat 8 OLI/TIRS' ? '#10B981' : '#06B6D4'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[10px] font-medium text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-500" />6 Parameter Tematik Fisik
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />3 Parameter Landsat 8
                </span>
              </div>
            </section>

            {/* 5. Hydrogeological detail */}
            <section className="p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                Informasi Lapangan &amp; Akuifer
              </h3>

              <div className="p-2.5 rounded-xl bg-emerald-500/[0.07] dark:bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-3">
                <div className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  Potensi Imbuhan
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
                    {site.metrics.estimatedRechargeM3Year.toLocaleString('id-ID')} m³/thn
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    Melayani ±{site.metrics.villagesServed} desa sekitar
                  </div>
                </div>
              </div>

              <dl className="text-xs">
                {[
                  ['Litologi', site.metrics.lithology],
                  ['Produktivitas Akuifer', site.metrics.aquiferProductivity],
                  ['Jenis Tanah', site.metrics.soilType],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-3 py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0"
                  >
                    <dt className="text-slate-500 dark:text-slate-400 shrink-0">{label}</dt>
                    <dd className="font-medium text-right text-slate-900 dark:text-slate-200">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="grid grid-cols-3 gap-2">
                {[
                  ['Lereng', `${site.metrics.slopePercent.toFixed(1)}%`],
                  ['Lempung SWIR', site.metrics.clayMineralRatioValue.toFixed(2)],
                  ['Rekahan L8', site.metrics.lineamentKmPerKm2.toFixed(2)],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="text-center p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-transparent"
                  >
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">{label}</div>
                    <div className="text-xs font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100">
                      {value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-[11px] text-slate-700 dark:text-slate-400 flex items-start gap-2">
                <Info className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
                <span>{site.droughtNotes}</span>
              </div>
            </section>

            {/* 6. Mandatory Field Verification checklist */}
            <section
              ref={checklistRef}
              className="scroll-mt-4 p-3.5 sm:p-4 rounded-2xl border border-amber-500/50 bg-amber-500/10 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-xs font-bold text-amber-900 dark:text-amber-300">
                      Wajib Verifikasi Lapangan Sebelum Konstruksi
                    </h3>
                    <p className="text-[11px] text-amber-900/85 dark:text-amber-200/80 mt-0.5 leading-relaxed">
                      Hasil MAR-SMART merupakan tahap perencanaan spasial. Pastikan 3 uji lapangan
                      berikut terpenuhi sebelum pembangunan fisik:
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono tabular-nums font-bold bg-amber-500/20 text-amber-900 dark:text-amber-200 shrink-0">
                  {verifyCount}/3
                </span>
              </div>

              <div className="space-y-2">
                {(
                  [
                    {
                      field: 'infiltrationTest' as const,
                      title: 'Uji Kapasitas Infiltrasi Lapangan',
                      desc: 'Double-ring infiltrometer / uji permeabilitas tanah permukaan',
                    },
                    {
                      field: 'aquiferSurvey' as const,
                      title: 'Survei Kondisi & Geometri Akuifer',
                      desc: 'Geolistrik (VES/ERT), kedalaman muka air tanah, & log bor',
                    },
                    {
                      field: 'waterQualityQuantityTest' as const,
                      title: 'Uji Kuantitas & Kualitas Air Baku',
                      desc: 'Debit musim hujan, kekeruhan/TSS, TDS, dan parameter baku mutu',
                    },
                  ] as const
                ).map((item) => {
                  const checked = verification[item.field];
                  const canVerify = Boolean(user?.permissions.canUpdateVerification);
                  return (
                    <button
                      key={item.field}
                      type="button"
                      onClick={() => toggleVerificationItem(site.id, item.field)}
                      aria-pressed={checked}
                      className={`w-full min-h-[48px] text-left p-3 rounded-xl border transition-all duration-200 flex items-start gap-2.5 ${
                        !canVerify ? 'opacity-85 cursor-not-allowed ' : ''
                      }${
                        checked
                          ? 'bg-emerald-500/15 border-emerald-500/50'
                          : 'bg-white dark:bg-slate-900/70 border-amber-500/30 hover:border-amber-500/70'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div
                          className={`text-xs font-semibold ${
                            checked
                              ? 'text-emerald-900 dark:text-emerald-300'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {item.title}
                        </div>
                        <div className="text-[10px] text-slate-600 dark:text-slate-400">
                          {item.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-amber-900/85 dark:text-amber-200/70 pt-0.5">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 shrink-0" />
                  {user?.permissions.canUpdateVerification
                    ? 'Ketuk item untuk menyimpan ke penyimpanan lokal'
                    : 'Mode Tamu (hanya baca) — masuk sbg Perencana/Peneliti untuk mencentang'}
                </span>
                {(verification.updatedBy || verification.updatedAt) && (
                  <span className="font-mono tabular-nums">
                    {verification.updatedBy ? `${verification.updatedBy}` : ''}
                    {verification.updatedBy && verification.updatedAt ? ' • ' : ''}
                    {verification.updatedAt ?? ''}
                  </span>
                )}
              </div>
            </section>
          </div>
        </div>

        {/* ---------- Footer Actions ---------- */}
        <div className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 shrink-0 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (isCompared) {
                setComparisonOpen(true);
              } else {
                toggleComparisonSite(site.id);
              }
            }}
            className={`flex-1 min-h-[44px] lg:min-h-[40px] py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all duration-200 active:scale-[0.98] ${
              isCompared
                ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-700 hover:border-cyan-500'
            }`}
          >
            <GitCompare className="w-4 h-4 lg:w-3.5 lg:h-3.5 shrink-0" />
            <span className="truncate">
              {isCompared ? `Perbandingan (${comparisonIds.length})` : 'Bandingkan'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setPrintSiteId(site.id)}
            className="flex-1 min-h-[44px] lg:min-h-[40px] py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 shadow-sm transition-all duration-200 active:scale-[0.98]"
          >
            <Printer className="w-4 h-4 lg:w-3.5 lg:h-3.5 shrink-0" />
            <span className="truncate">Cetak Ringkasan</span>
          </button>
        </div>
      </aside>
    </>
  );
};
