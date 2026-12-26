import React, { useMemo } from 'react';
import {
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  ArrowUp,
  ArrowDown,
  Minus,
  MapPin,
  Cpu,
  Scale,
  CheckCircle2,
  Satellite,
  Layers,
  FlaskConical,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useScenarioStatus } from '../hooks/useScenarioStatus';
import {
  computeAllMarSites,
  DECISION_RULES,
  DEFAULT_WEIGHTS,
  getStructureDotClass,
  getStructureTextClass,
  getSuitabilityBadgeClass,
  getSuitabilityTextClass,
  PARAMETER_METADATA,
  WEIGHT_PRESETS,
} from '../utils/scoring';
import { marDataService } from '../services/marDataService';

const CARD_SURFACE =
  'rounded-2xl border border-slate-300/85 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-sm dark:shadow-none';

export const SimulatorPage: React.FC = () => {
  const {
    weights,
    physicalRatio,
    activePresetId,
    updateSingleWeight,
    setPhysicalRatio,
    applyPreset,
    resetWeights,
    sites,
    focusSiteOnMap,
    setActivePage,
  } = useApp();
  const scenario = useScenarioStatus();

  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);

  // Baseline rank comparison (Default Seimbang 60:40)
  const baselineRanks = useMemo(() => {
    const base = computeAllMarSites(marDataService.getMarSitesRaw(), DEFAULT_WEIGHTS, 60);
    const map: Record<string, number> = {};
    for (const s of base) {
      map[s.id] = s.rank;
    }
    return map;
  }, []);

  const topMovers = useMemo(() => {
    return sites.filter((s) => baselineRanks[s.id] !== s.rank).length;
  }, [sites, baselineRanks]);

  return (
    <div className="p-4 sm:p-5 lg:p-6 space-y-4 sm:space-y-5 max-w-[1440px] mx-auto animate-fade-in">
      {/* Mobile & Tablet Sticky Summary Bar (< lg) */}
      <div className="no-print lg:hidden sticky top-0 z-20 -mx-4 sm:-mx-5 -mt-4 sm:-mt-5 px-4 sm:px-5 py-2.5 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-300/85 dark:border-slate-800 shadow-sm flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-1 rounded-lg font-mono tabular-nums text-xs font-extrabold bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300 border border-emerald-500/40 inline-flex items-center gap-1 shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {totalWeight}%
          </span>
          <div className="min-w-0 leading-tight">
            <div className="text-[11px] font-bold text-slate-900 dark:text-white truncate">
              Rasio {physicalRatio}:{100 - physicalRatio}
            </div>
            <div className="text-[10px] text-slate-600 dark:text-slate-400 truncate tabular-nums">
              {topMovers > 0 ? `${topMovers} peringkat berubah` : 'Default Seimbang'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={resetWeights}
            className="min-h-[40px] min-w-[40px] px-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1"
            title="Reset ke Default Seimbang"
            aria-label="Reset bobot ke default"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={() => setActivePage('map')}
            className="min-h-[40px] px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 shadow-sm active:scale-[0.98]"
          >
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>Lihat di Peta</span>
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-50 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-400 border border-cyan-500/40 dark:border-cyan-500/30">
              <SlidersHorizontal className="w-3 h-3" />
              MCDA Interactive Lab • Real-Time Weighted Overlay
            </span>
            {scenario.isModified && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300 border border-amber-500/50 animate-scale-in">
                <FlaskConical className="w-3 h-3" />
                Simulasi Aktif: {scenario.label} ({scenario.ratioLabel})
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Simulator Pembobotan Parameter &amp; Rasio Prioritas
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Ubah bobot 9 parameter fisik &amp; Landsat 8 atau rasio Kelayakan vs Urgensi. Seluruh
            skor dan peringkat langsung tersinkronisasi ke Peta Interaktif.
          </p>
        </div>

        {/* Desktop Header Actions (lg+) */}
        <div className="hidden lg:flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={resetWeights}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-cyan-500 flex items-center gap-1.5 transition-all shadow-sm dark:shadow-none"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Default
          </button>
          <button
            type="button"
            onClick={() => setActivePage('map')}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 shadow-glow flex items-center gap-1.5 transition-all active:scale-[0.98]"
          >
            <MapPin className="w-3.5 h-3.5" />
            Terapkan &amp; Lihat di Peta
          </button>
        </div>
      </div>

      {/* Scenario Presets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {WEIGHT_PRESETS.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <button
              type="button"
              key={preset.id}
              onClick={() => applyPreset(preset.id)}
              aria-pressed={isActive}
              className={`kpi-card text-left p-4 rounded-2xl border transition-all ${
                isActive
                  ? 'bg-cyan-50 dark:bg-cyan-500/15 border-cyan-500 shadow-glow'
                  : 'bg-white dark:bg-slate-900/75 border-slate-300/85 dark:border-slate-800 hover:border-cyan-500/60 shadow-sm dark:shadow-none'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Sparkles
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-400'
                    }`}
                  />
                  {preset.name}
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono tabular-nums font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shrink-0">
                  {preset.physicalRatio}:{100 - preset.physicalRatio}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {preset.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Grid: Vertical Stack on Mobile/Tablet (< lg), Two-Column on Desktop (lg+) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Controls (5 cols on lg+) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Composite Priority Ratio Card */}
          <div className={`p-4 sm:p-5 space-y-4 ${CARD_SURFACE}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  Rasio Komposit: Fisik vs Urgensi Kekeringan
                </h3>
              </div>
              <span className="text-xs font-mono tabular-nums font-bold text-cyan-700 dark:text-cyan-400 shrink-0">
                {physicalRatio}% : {100 - physicalRatio}%
              </span>
            </div>

            <input
              type="range"
              title="Rasio Kelayakan Fisik terhadap Urgensi Kekeringan"
              aria-label="Rasio Kelayakan Fisik terhadap Urgensi Kekeringan"
              min={10}
              max={90}
              step={5}
              value={physicalRatio}
              onChange={(e) => setPhysicalRatio(Number(e.target.value))}
              className="mar-slider w-full h-2 rounded-full bg-gradient-to-r from-emerald-500/60 via-cyan-500/60 to-amber-500/60"
            />

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-500/35 dark:border-emerald-500/25">
                <div className="text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-400">
                  Kelayakan Fisik MAR
                </div>
                <div className="text-xl font-extrabold font-mono tabular-nums text-emerald-700 dark:text-emerald-300 mt-0.5">
                  {physicalRatio}%
                </div>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-500/35 dark:border-amber-500/25">
                <div className="text-[10px] font-bold uppercase text-amber-800 dark:text-amber-400">
                  Urgensi Kekeringan Desa
                </div>
                <div className="text-xl font-extrabold font-mono tabular-nums text-amber-700 dark:text-amber-300 mt-0.5">
                  {100 - physicalRatio}%
                </div>
              </div>
            </div>
          </div>

          {/* 9 Parameter Weight Sliders */}
          <div className={`p-4 sm:p-5 space-y-4 ${CARD_SURFACE}`}>
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  Bobot 9 Parameter Spasial (Auto-Normalisasi)
                </h3>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Menggeser satu slider otomatis menyeimbangkan parameter lain ke 100%
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-lg font-mono tabular-nums text-xs font-bold bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-400 border border-emerald-500/40 flex items-center gap-1 shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {totalWeight}%
              </span>
            </div>

            <div className="space-y-3.5">
              {PARAMETER_METADATA.map((meta) => {
                const val = weights[meta.key];
                const isChanged = val !== DEFAULT_WEIGHTS[meta.key];
                const isL8 = meta.category === 'Landsat 8 OLI/TIRS';
                return (
                  <div key={meta.key} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {isL8 ? (
                          <Satellite className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <Layers className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                        )}
                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {meta.shortLabel}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                            isL8
                              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-400 border border-emerald-500/25'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {isL8 ? 'Landsat 8' : 'Tematik'}
                        </span>
                      </div>
                      <span
                        className={`font-mono tabular-nums font-bold w-11 text-right ${
                          isChanged
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-cyan-700 dark:text-cyan-400'
                        }`}
                      >
                        {val}%
                      </span>
                    </div>

                    <input
                      type="range"
                      title={meta.label}
                      aria-label={`Bobot parameter ${meta.shortLabel}`}
                      min={0}
                      max={100}
                      step={1}
                      value={val}
                      onChange={(e) => updateSingleWeight(meta.key, Number(e.target.value))}
                      className="mar-slider w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Live Preview Ranking Table (7 cols on lg+) */}
        <div className={`lg:col-span-7 flex flex-col overflow-hidden ${CARD_SURFACE}`}>
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Pratinjau Peringkat Prioritas Real-Time (18 Lokasi MAR)
              </h3>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                Perbandingan pergeseran peringkat terhadap skenario Default Seimbang (60:40)
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono tabular-nums font-bold border ${
                topMovers > 0
                  ? 'bg-amber-50 text-amber-800 border-amber-500/45 dark:bg-amber-500/15 dark:text-amber-300'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {topMovers} lokasi berubah peringkat
            </span>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-100/90 dark:bg-slate-950/60 border-b border-slate-300/85 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                  <th className="sticky left-0 z-10 bg-slate-100 dark:bg-slate-950 py-2.5 px-2.5 text-left font-bold">
                    Rank
                  </th>
                  <th className="py-2.5 px-2.5 text-left font-bold min-w-[145px]">
                    Lokasi / Kecamatan
                  </th>
                  <th className="py-2.5 px-2.5 text-right font-bold">Fisik</th>
                  <th className="py-2.5 px-2.5 text-right font-bold">Urgensi</th>
                  <th className="py-2.5 px-2.5 text-right font-bold">Komposit</th>
                  <th className="py-2.5 px-2.5 text-left font-bold">Struktur</th>
                  <th className="py-2.5 px-2 text-center font-bold">Peta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/70">
                {sites.map((s) => {
                  const delta = baselineRanks[s.id] - s.rank;

                  return (
                    <tr
                      key={s.id}
                      className="hover:bg-slate-50/90 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="sticky left-0 z-10 bg-white dark:bg-[#0F172A] py-2 px-2.5 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <span className="font-mono tabular-nums font-extrabold text-slate-900 dark:text-white w-6">
                            #{s.rank}
                          </span>
                          {delta > 0 ? (
                            <span className="inline-flex items-center text-[10px] font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                              <ArrowUp className="w-3 h-3" />
                              {delta}
                            </span>
                          ) : delta < 0 ? (
                            <span className="inline-flex items-center text-[10px] font-mono tabular-nums font-bold text-red-600 dark:text-red-400">
                              <ArrowDown className="w-3 h-3" />
                              {Math.abs(delta)}
                            </span>
                          ) : (
                            <span className="inline-flex items-center text-[10px] text-slate-400">
                              <Minus className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-2 px-2.5">
                        <div className="font-bold text-slate-900 dark:text-slate-100">
                          <span className="font-mono tabular-nums text-cyan-700 dark:text-cyan-400 mr-1.5">
                            {s.id}
                          </span>
                          {s.village}
                        </div>
                        <div className="text-[10px] text-slate-600 dark:text-slate-400">
                          Kec. {s.district} • {s.catZone}
                        </div>
                      </td>

                      <td className="py-2 px-2.5 text-right font-mono tabular-nums">
                        <span
                          className={`font-bold ${getSuitabilityTextClass(
                            s.physicalSuitabilityClass
                          )}`}
                        >
                          {s.physicalSuitabilityIndex.toFixed(1)}
                        </span>
                      </td>

                      <td className="py-2 px-2.5 text-right font-mono tabular-nums text-amber-700 dark:text-amber-400 font-bold">
                        {s.droughtUrgencyIndex.toFixed(1)}
                      </td>

                      <td className="py-2 px-2.5 text-right">
                        <span
                          className={`px-2 py-0.5 rounded-md font-mono tabular-nums font-extrabold border ${getSuitabilityBadgeClass(
                            s.suitabilityClass
                          )}`}
                        >
                          {s.compositePriorityScore.toFixed(1)}
                        </span>
                      </td>

                      <td className="py-2 px-2.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-bold ${getStructureTextClass(
                            s.recommendation.type
                          )}`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${getStructureDotClass(
                              s.recommendation.type
                            )}`}
                          />
                          {s.recommendation.type.replace(' (Recharge Well)', '')}
                        </span>
                      </td>

                      <td className="py-1.5 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => focusSiteOnMap(s.id)}
                          className="min-h-[40px] min-w-[40px] lg:min-h-[32px] lg:min-w-[32px] rounded-lg inline-flex items-center justify-center text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors"
                          title={`Buka ${s.id} di Peta Interaktif`}
                          aria-label={`Buka ${s.id} di Peta`}
                        >
                          <MapPin className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Rule-Based Decision Logic Table */}
      <div className={`overflow-hidden ${CARD_SURFACE}`}>
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Tabel Aturan Keputusan (Rule-Based Decision Logic) Jenis Struktur Resapan
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Kombinasi kemiringan lereng, rasio lempung Landsat 8 (SWIR1/SWIR2), kepadatan rekahan
              (Lineament), dan jarak sumber air menentukan jenis struktur MAR secara deterministik.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-100/90 dark:bg-slate-950/60 border-b border-slate-300/85 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                <th className="py-3 px-3 sm:px-4 text-left font-bold">Kode</th>
                <th className="py-3 px-3 sm:px-4 text-left font-bold">Jenis Struktur Resapan</th>
                <th className="py-3 px-3 sm:px-4 text-left font-bold min-w-[140px]">
                  Kemiringan Lereng
                </th>
                <th className="py-3 px-3 sm:px-4 text-left font-bold min-w-[140px]">
                  Lempung (SWIR1/SWIR2)
                </th>
                <th className="py-3 px-3 sm:px-4 text-left font-bold min-w-[130px]">
                  Zona Rekahan (L8)
                </th>
                <th className="py-3 px-3 sm:px-4 text-left font-bold min-w-[150px]">
                  Sumber Air &amp; Limpasan
                </th>
                <th className="py-3 px-3 sm:px-4 text-left font-bold min-w-[200px]">
                  Fungsi Rekayasa
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {DECISION_RULES.map((rule) => {
                return (
                  <tr
                    key={rule.ruleId}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-3 sm:px-4 font-mono tabular-nums font-bold text-slate-700 dark:text-slate-400 whitespace-nowrap">
                      {rule.ruleId}
                    </td>
                    <td
                      className={`py-3 px-3 sm:px-4 font-bold whitespace-nowrap ${getStructureTextClass(
                        rule.structure
                      )}`}
                    >
                      {rule.structure}
                    </td>
                    <td className="py-3 px-3 sm:px-4 text-slate-800 dark:text-slate-300">
                      {rule.slopeCondition}
                    </td>
                    <td className="py-3 px-3 sm:px-4 text-slate-800 dark:text-slate-300">
                      {rule.clayCondition}
                    </td>
                    <td className="py-3 px-3 sm:px-4 text-slate-800 dark:text-slate-300">
                      {rule.lineamentCondition}
                    </td>
                    <td className="py-3 px-3 sm:px-4 text-slate-800 dark:text-slate-300">
                      {rule.waterRunoffCondition}
                    </td>
                    <td className="py-3 px-3 sm:px-4 text-slate-700 dark:text-slate-400 max-w-xs leading-relaxed">
                      {rule.engineeringNote}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
