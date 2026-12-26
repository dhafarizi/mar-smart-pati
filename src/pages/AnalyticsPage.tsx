import React, { useMemo } from 'react';
import {
  AlertTriangle,
  MapPin,
  Droplets,
  Users,
  Crosshair,
  Layers,
  BarChart3,
  PieChart as PieChartIcon,
  Award,
  FlaskConical,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  PieChart,
  Pie,
  Legend,
  ScatterChart,
  Scatter,
  ZAxis,
  ReferenceLine,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { useScenarioStatus } from '../hooks/useScenarioStatus';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { DROUGHT_DISTRICTS, TOTAL_AFFECTED_VILLAGES } from '../data/districts';
import { getStructureColor, getStructureDotClass, getSuitabilityColor } from '../utils/scoring';
import { MarStructureType } from '../types/mar';

interface ScatterPointDatum {
  id: string;
  name: string;
  village: string;
  district: string;
  x: number;
  y: number;
  z: number;
  composite: number;
  rank: number;
  suitabilityClass: string;
  structure: MarStructureType;
  color: string;
}

const CARD_SURFACE =
  'rounded-2xl border border-slate-300/85 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-sm dark:shadow-none';

export const AnalyticsPage: React.FC = () => {
  const { sites, focusSiteOnMap, theme, physicalRatio, setActivePage } = useApp();
  const scenario = useScenarioStatus();
  const isCompact = useMediaQuery('(max-width: 639px)');

  const stats = useMemo(() => {
    const sangatSesuai = sites.filter((s) => s.suitabilityClass === 'Sangat Sesuai').length;
    const sesuai = sites.filter((s) => s.suitabilityClass === 'Sesuai').length;
    const cukupSesuai = sites.filter((s) => s.suitabilityClass === 'Cukup Sesuai').length;
    const totalRecharge = sites.reduce((acc, s) => acc + s.metrics.estimatedRechargeM3Year, 0);
    const villagesServed = Math.min(
      TOTAL_AFFECTED_VILLAGES,
      sites.reduce((acc, s) => acc + s.metrics.villagesServed, 0)
    );
    const coveragePct = Math.round((villagesServed / TOTAL_AFFECTED_VILLAGES) * 1000) / 10;

    return {
      sangatSesuai,
      sesuai,
      cukupSesuai,
      totalRecharge,
      villagesServed,
      coveragePct,
    };
  }, [sites]);

  // Chart 1: 11 Drought-prone districts sorted descending
  const districtChartData = useMemo(
    () => [...DROUGHT_DISTRICTS].sort((a, b) => b.affectedVillages - a.affectedVillages),
    []
  );

  // Chart 2: MAR Structure distribution
  const structurePieData = useMemo(() => {
    const types: MarStructureType[] = [
      'Infiltration Basin',
      'Sumur Resapan (Recharge Well)',
      'Check Dam',
      'Embung Resapan',
    ];
    return types.map((type) => ({
      name: type,
      shortName: type.replace(' (Recharge Well)', ''),
      value: sites.filter((s) => s.recommendation.type === type).length,
      color: getStructureColor(type),
      dotClass: getStructureDotClass(type),
    }));
  }, [sites]);

  // Chart 3: Suitability class comparison between CAT Kudus and CAT Pati-Rembang
  const catComparisonData = useMemo(() => {
    const zones = ['CAT Kudus', 'CAT Pati-Rembang'] as const;
    return zones.map((zone) => {
      const subset = sites.filter((s) => s.catZone === zone);
      return {
        zone,
        'Sangat Sesuai': subset.filter((s) => s.suitabilityClass === 'Sangat Sesuai').length,
        Sesuai: subset.filter((s) => s.suitabilityClass === 'Sesuai').length,
        'Cukup Sesuai': subset.filter((s) => s.suitabilityClass === 'Cukup Sesuai').length,
      };
    });
  }, [sites]);

  // Chart 4: Quadrant Scatter Plot (Physical Suitability X vs Drought Urgency Y)
  const scatterData: ScatterPointDatum[] = useMemo(
    () =>
      sites.map((s) => ({
        id: s.id,
        name: s.name,
        village: s.village,
        district: s.district,
        x: s.physicalSuitabilityIndex,
        y: s.droughtUrgencyIndex,
        z: Math.round(s.metrics.estimatedRechargeM3Year / 1000),
        composite: s.compositePriorityScore,
        rank: s.rank,
        suitabilityClass: s.suitabilityClass,
        structure: s.recommendation.type,
        color: getSuitabilityColor(s.suitabilityClass),
      })),
    [sites]
  );

  // Chart 5: Top 10 Live Composite Priority Ranking
  const topPriorityChartData = useMemo(() => {
    const urgencyRatio = 100 - physicalRatio;
    return sites.slice(0, 10).map((s) => ({
      id: s.id,
      label: `#${s.rank} ${s.village}`,
      kontribusiFisik: Math.round((physicalRatio / 100) * s.physicalSuitabilityIndex * 10) / 10,
      kontribusiUrgensi: Math.round((urgencyRatio / 100) * s.droughtUrgencyIndex * 10) / 10,
      composite: s.compositePriorityScore,
      district: s.district,
      suitabilityClass: s.suitabilityClass,
    }));
  }, [sites, physicalRatio]);

  const axisColor = theme === 'dark' ? '#94a3b8' : '#334155';
  const gridColor = theme === 'dark' ? '#1e293b' : '#cbd5e1';
  const cursorFill = theme === 'dark' ? 'rgba(148, 163, 184, 0.08)' : 'rgba(15, 23, 42, 0.05)';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
    borderColor: theme === 'dark' ? '#334155' : '#94a3b8',
    borderRadius: '12px',
    fontSize: '12px',
    color: theme === 'dark' ? '#f1f5f9' : '#0f172a',
    boxShadow: '0 12px 28px -10px rgba(15, 23, 42, 0.28)',
  };

  return (
    <div className="p-4 sm:p-5 lg:p-6 space-y-5 max-w-[1440px] mx-auto animate-fade-in">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-400 border border-emerald-500/40 dark:border-emerald-500/30 mb-1.5">
            <BarChart3 className="w-3 h-3" />
            Ringkasan Spasial &amp; Evaluasi CAT Kabupaten Pati
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Analitik Kekeringan &amp; Potensi Imbuhan Air Tanah
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setActivePage('simulator')}
          className={`self-start sm:self-auto min-h-[40px] lg:min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono tabular-nums font-semibold border transition-colors ${
            scenario.isModified
              ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-900 dark:text-amber-200 border-amber-500/50 hover:bg-amber-100/70'
              : 'bg-white dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 border-slate-300/85 dark:border-slate-700 hover:border-cyan-500/60'
          }`}
          title="Klik untuk menyesuaikan skenario bobot di Simulator MCDA"
        >
          {scenario.isModified && (
            <FlaskConical className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          )}
          <span>
            {scenario.isModified ? `Simulasi Aktif (${scenario.label})` : 'Skenario Default'}:{' '}
            {physicalRatio}% Fisik / {100 - physicalRatio}% Urgensi
          </span>
        </button>
      </div>

      {/* 4 Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="kpi-card p-4 sm:p-5 rounded-2xl border border-red-500/35 dark:border-red-500/25 bg-white dark:bg-slate-900/80 shadow-sm dark:shadow-none relative overflow-hidden">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-red-500 to-orange-500"
          />
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Desa Terdampak Kekeringan
              </div>
              <div className="mt-1.5 text-3xl font-extrabold font-mono tabular-nums tracking-tight text-red-600 dark:text-red-400">
                {TOTAL_AFFECTED_VILLAGES}{' '}
                <span className="text-sm font-sans font-bold text-slate-700 dark:text-slate-300">
                  Desa
                </span>
              </div>
              <div className="mt-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                11 Kecamatan • Data BPBD 6 Nov 2026
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/20 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="kpi-card p-4 sm:p-5 rounded-2xl border border-emerald-500/35 dark:border-emerald-500/25 bg-white dark:bg-slate-900/80 shadow-sm dark:shadow-none relative overflow-hidden">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500"
          />
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Titik Potensial MAR Teridentifikasi
              </div>
              <div className="mt-1.5 text-3xl font-extrabold font-mono tabular-nums tracking-tight text-emerald-700 dark:text-emerald-400">
                {sites.length}{' '}
                <span className="text-sm font-sans font-bold text-slate-700 dark:text-slate-300">
                  Lokasi
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1 text-[10px] font-bold tabular-nums">
                <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300 border border-emerald-500/30">
                  {stats.sangatSesuai} Sangat Sesuai
                </span>
                <span className="px-1.5 py-0.5 rounded bg-cyan-50 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-300 border border-cyan-500/30">
                  {stats.sesuai} Sesuai
                </span>
                <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300 border border-amber-500/30">
                  {stats.cukupSesuai} Cukup
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="kpi-card p-4 sm:p-5 rounded-2xl border border-cyan-500/35 dark:border-cyan-500/25 bg-white dark:bg-slate-900/80 shadow-sm dark:shadow-none relative overflow-hidden">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-500 to-sky-500"
          />
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Estimasi Kapasitas Imbuhan Total
              </div>
              <div className="mt-1.5 text-3xl font-extrabold font-mono tabular-nums tracking-tight text-cyan-700 dark:text-cyan-400">
                {(stats.totalRecharge / 1_000_000).toFixed(2)}{' '}
                <span className="text-sm font-sans font-bold text-slate-700 dark:text-slate-300">
                  Jt m³
                </span>
              </div>
              <div className="mt-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                {stats.totalRecharge.toLocaleString('id-ID')} m³ / musim hujan
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border border-cyan-500/20 flex items-center justify-center shrink-0">
              <Droplets className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="kpi-card p-4 sm:p-5 rounded-2xl border border-amber-500/35 dark:border-amber-500/25 bg-white dark:bg-slate-900/80 shadow-sm dark:shadow-none relative overflow-hidden">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-500 to-yellow-500"
          />
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Cakupan Desa Terlayani MAR
              </div>
              <div className="mt-1.5 text-3xl font-extrabold font-mono tabular-nums tracking-tight text-amber-700 dark:text-amber-400">
                {stats.coveragePct}%
              </div>
              <div className="mt-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-400 tabular-nums">
                {stats.villagesServed} dari {TOTAL_AFFECTED_VILLAGES} desa rawan kekeringan
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Chart 1: Horizontal Bar Chart — 11 Drought-Prone Districts */}
        <div className={`lg:col-span-7 p-4 sm:p-5 ${CARD_SURFACE}`}>
          <div className="mb-3 sm:mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Sebaran Desa Terdampak Kekeringan di 11 Kecamatan Kabupaten Pati
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Total 85 desa terdampak (Data BPBD 6 November 2026) — Warna menunjukkan tingkat
              keparahan kecamatan
            </p>
          </div>
          <div className="w-full min-w-0">
            <ResponsiveContainer width="100%" height={isCompact ? 355 : 335} minWidth={1}>
              <BarChart
                data={districtChartData}
                layout="vertical"
                margin={{
                  top: 4,
                  right: isCompact ? 12 : 24,
                  left: isCompact ? 0 : 8,
                  bottom: 4,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 14]}
                  tick={{ fill: axisColor, fontSize: isCompact ? 10 : 11, fontWeight: 500 }}
                  axisLine={{ stroke: gridColor }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={isCompact ? 82 : 96}
                  interval={0}
                  tick={{ fill: axisColor, fontSize: isCompact ? 10 : 11, fontWeight: 600 }}
                  axisLine={{ stroke: gridColor }}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  cursor={{ fill: cursorFill }}
                  formatter={(
                    value: number,
                    _name: string,
                    props: { payload?: { catZone?: string; severityLevel?: string } }
                  ) => [
                    `${value} Desa (${props.payload?.catZone ?? ''})`,
                    `Tingkat: ${props.payload?.severityLevel ?? ''}`,
                  ]}
                />
                <Bar
                  dataKey="affectedVillages"
                  radius={[0, 6, 6, 0]}
                  barSize={isCompact ? 16 : 18}
                >
                  {districtChartData.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={
                        entry.affectedVillages >= 10
                          ? '#EF4444'
                          : entry.affectedVillages >= 8
                          ? '#F97316'
                          : '#F59E0B'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Donut Chart — MAR Structure Types */}
        <div className={`lg:col-span-5 p-4 sm:p-5 flex flex-col ${CARD_SURFACE}`}>
          <div className="mb-3 flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <PieChartIcon className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                Distribusi Jenis Struktur Resapan MAR
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Hasil klasifikasi deterministik rule-based logic pada 18 titik prioritas
              </p>
            </div>
          </div>

          <div className="w-full min-w-0">
            <ResponsiveContainer width="100%" height={isCompact ? 205 : 225} minWidth={1}>
              <PieChart>
                <Pie
                  data={structurePieData}
                  dataKey="value"
                  nameKey="shortName"
                  cx="50%"
                  cy="50%"
                  innerRadius={isCompact ? 48 : 56}
                  outerRadius={isCompact ? 76 : 88}
                  paddingAngle={4}
                >
                  {structurePieData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                      stroke={theme === 'dark' ? '#0f172a' : '#ffffff'}
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: number, name: string) => [
                    `${value} lokasi (${Math.round((value / sites.length) * 100)}%)`,
                    name,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-auto grid grid-cols-1 min-[400px]:grid-cols-2 gap-2 pt-2">
            {structurePieData.map((item) => (
              <div
                key={item.name}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${item.dotClass}`} />
                  <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {item.shortName}
                  </span>
                </div>
                <span className="text-xs font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Grid Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Chart 3: Stacked Bar Chart — CAT Kudus vs CAT Pati-Rembang */}
        <div className={`lg:col-span-5 p-4 sm:p-5 ${CARD_SURFACE}`}>
          <div className="mb-3 sm:mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              Perbandingan Kelas Prioritas MCDA per Zona CAT
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Distribusi titik MAR pada CAT Kudus vs CAT Pati-Rembang (real-time terhadap bobot
              &amp; rasio)
            </p>
          </div>

          <div className="w-full min-w-0">
            <ResponsiveContainer width="100%" height={isCompact ? 275 : 310} minWidth={1}>
              <BarChart
                data={catComparisonData}
                margin={{ top: 12, right: 12, left: isCompact ? -14 : 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="zone"
                  tick={{ fill: axisColor, fontSize: isCompact ? 11 : 12, fontWeight: 600 }}
                  axisLine={{ stroke: gridColor }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: axisColor, fontSize: isCompact ? 10 : 11, fontWeight: 500 }}
                  axisLine={{ stroke: gridColor }}
                />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: cursorFill }} />
                <Legend wrapperStyle={{ fontSize: '11px', color: axisColor }} />
                <Bar
                  dataKey="Sangat Sesuai"
                  stackId="cat"
                  fill="#10B981"
                  radius={[0, 0, 0, 0]}
                  barSize={isCompact ? 42 : 56}
                />
                <Bar
                  dataKey="Sesuai"
                  stackId="cat"
                  fill="#06B6D4"
                  radius={[0, 0, 0, 0]}
                  barSize={isCompact ? 42 : 56}
                />
                <Bar
                  dataKey="Cukup Sesuai"
                  stackId="cat"
                  fill="#F59E0B"
                  radius={[6, 6, 0, 0]}
                  barSize={isCompact ? 42 : 56}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Interactive Quadrant Scatter Plot */}
        <div className={`lg:col-span-7 p-4 sm:p-5 ${CARD_SURFACE}`}>
          <div className="mb-3 sm:mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Crosshair className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                Matriks Kuadran: Kelayakan Fisik (X) vs Urgensi Kekeringan (Y)
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                <strong>Ketuk salah satu titik</strong> pada grafik untuk langsung terbang (flyTo)
                dan membuka detail lokasi di Peta Interaktif.
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-400 border border-emerald-500/40 shrink-0">
              Interaktif (Ketuk Titik)
            </span>
          </div>

          <div className="w-full min-w-0">
            <ResponsiveContainer width="100%" height={isCompact ? 290 : 310} minWidth={1}>
              <ScatterChart
                margin={{
                  top: 12,
                  right: isCompact ? 10 : 20,
                  bottom: 22,
                  left: isCompact ? -12 : 4,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis
                  type="number"
                  dataKey="x"
                  name="Kelayakan Fisik"
                  domain={[50, 100]}
                  tick={{ fill: axisColor, fontSize: isCompact ? 10 : 11, fontWeight: 500 }}
                  axisLine={{ stroke: gridColor }}
                  label={{
                    value: 'Indeks Kelayakan Fisik MAR (0–100)',
                    position: 'insideBottom',
                    offset: -12,
                    fill: axisColor,
                    fontSize: isCompact ? 10 : 11,
                    fontWeight: 600,
                  }}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  name="Urgensi Kekeringan"
                  domain={[55, 100]}
                  tick={{ fill: axisColor, fontSize: isCompact ? 10 : 11, fontWeight: 500 }}
                  axisLine={{ stroke: gridColor }}
                  label={
                    isCompact
                      ? undefined
                      : {
                          value: 'Urgensi Kekeringan',
                          angle: -90,
                          position: 'insideLeft',
                          fill: axisColor,
                          fontSize: 11,
                          fontWeight: 600,
                        }
                  }
                />
                <ZAxis
                  type="number"
                  dataKey="z"
                  range={isCompact ? [65, 200] : [80, 265]}
                  name="Estimasi Imbuhan (ribu m³)"
                />
                <ReferenceLine x={79} stroke="#059669" strokeDasharray="4 4" strokeOpacity={0.75} />
                <ReferenceLine y={82} stroke="#D97706" strokeDasharray="4 4" strokeOpacity={0.75} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3', stroke: axisColor }}
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const d = payload[0].payload as ScatterPointDatum;
                    return (
                      <div className="p-3 rounded-xl border shadow-xl text-xs bg-white dark:bg-[#0f172a] border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 max-w-[250px]">
                        <div className="font-bold text-cyan-700 dark:text-cyan-400">
                          #{d.rank} {d.id} — Desa {d.village}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-300 mb-1.5">
                          Kec. {d.district} • {d.structure}
                        </div>
                        <div className="space-y-0.5 font-mono tabular-nums text-[11px]">
                          <div>
                            Kelayakan Fisik: <b>{d.x.toFixed(1)}</b>
                          </div>
                          <div>
                            Urgensi Kekeringan: <b>{d.y.toFixed(1)}</b>
                          </div>
                          <div>
                            Skor Komposit: <b>{d.composite.toFixed(1)}</b> ({d.suitabilityClass})
                          </div>
                          <div>
                            Imbuhan: <b>{d.z}.000 m³/thn</b>
                          </div>
                        </div>
                        <div className="mt-1.5 text-[10px] text-emerald-700 dark:text-emerald-400 font-bold">
                          Ketuk titik untuk buka di Peta →
                        </div>
                      </div>
                    );
                  }}
                />
                <Scatter
                  name="Lokasi MAR"
                  data={scatterData}
                  onClick={(point: { id?: string; payload?: ScatterPointDatum }) => {
                    const targetId = point?.payload?.id ?? point?.id;
                    if (targetId) {
                      focusSiteOnMap(targetId);
                    }
                  }}
                >
                  {scatterData.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={entry.color}
                      fillOpacity={0.92}
                      stroke={theme === 'dark' ? '#ffffff' : '#0f172a'}
                      strokeWidth={1.5}
                      onClick={() => focusSiteOnMap(entry.id)}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Chart 5: Real-Time Top 10 Composite Priority Decomposition */}
      <div className={`p-4 sm:p-5 ${CARD_SURFACE}`}>
        <div className="mb-3 sm:mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Award className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
              Dekomposisi Skor Prioritas Komposit 10 Lokasi Teratas (Real-Time MCDA)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Proporsi kontribusi Kelayakan Fisik ({physicalRatio}%) vs Urgensi Kekeringan (
              {100 - physicalRatio}%) — Ketuk batang lokasi untuk melihat di Peta
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono tabular-nums font-bold bg-cyan-50 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-300 border border-cyan-500/35">
            Rasio {physicalRatio}:{100 - physicalRatio}
          </span>
        </div>

        <div className="w-full min-w-0">
          <ResponsiveContainer width="100%" height={isCompact ? 295 : 265} minWidth={1}>
            <BarChart
              data={topPriorityChartData}
              margin={{
                top: 8,
                right: isCompact ? 8 : 16,
                left: isCompact ? -16 : 0,
                bottom: isCompact ? 18 : 8,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="label"
                interval={0}
                angle={isCompact ? -35 : 0}
                textAnchor={isCompact ? 'end' : 'middle'}
                height={isCompact ? 62 : 30}
                tick={{ fill: axisColor, fontSize: isCompact ? 9.5 : 11, fontWeight: 600 }}
                axisLine={{ stroke: gridColor }}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: axisColor, fontSize: isCompact ? 10 : 11, fontWeight: 500 }}
                axisLine={{ stroke: gridColor }}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                cursor={{ fill: cursorFill }}
                formatter={(value: number, name: string) => [
                  `${value.toFixed(1)} poin`,
                  name === 'kontribusiFisik'
                    ? `Kontribusi Fisik (${physicalRatio}%)`
                    : `Kontribusi Urgensi (${100 - physicalRatio}%)`,
                ]}
              />
              <Legend
                wrapperStyle={{ fontSize: '11px', color: axisColor }}
                formatter={(value) =>
                  value === 'kontribusiFisik'
                    ? `Kelayakan Fisik (${physicalRatio}%)`
                    : `Urgensi Kekeringan (${100 - physicalRatio}%)`
                }
              />
              <Bar
                dataKey="kontribusiFisik"
                stackId="priority"
                fill="#10B981"
                barSize={isCompact ? 20 : 38}
                onClick={(barData: { id?: string; payload?: { id?: string } }) => {
                  const id = barData?.payload?.id ?? barData?.id;
                  if (id) focusSiteOnMap(id);
                }}
              />
              <Bar
                dataKey="kontribusiUrgensi"
                stackId="priority"
                fill="#F59E0B"
                radius={[6, 6, 0, 0]}
                barSize={isCompact ? 20 : 38}
                onClick={(barData: { id?: string; payload?: { id?: string } }) => {
                  const id = barData?.payload?.id ?? barData?.id;
                  if (id) focusSiteOnMap(id);
                }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
