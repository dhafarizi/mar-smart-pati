import React, { useEffect, useRef, useState } from 'react';
import { X, Trash2, GitCompare, MapPin, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  PARAMETER_METADATA,
  getStructureTextClass,
  getSuitabilityBadgeClass,
} from '../utils/scoring';

export const ComparisonModal: React.FC = () => {
  const {
    comparisonOpen,
    setComparisonOpen,
    comparisonIds,
    sites,
    toggleComparisonSite,
    clearComparison,
    focusSiteOnMap,
    verifications,
  } = useApp();

  const [activeIdx, setActiveIdx] = useState(0);
  const snapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!comparisonOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setComparisonOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [comparisonOpen, setComparisonOpen]);

  const comparedSites = comparisonIds
    .map((id) => sites.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  useEffect(() => {
    if (activeIdx >= comparedSites.length) {
      setActiveIdx(Math.max(0, comparedSites.length - 1));
    }
  }, [comparedSites.length, activeIdx]);

  if (!comparisonOpen) return null;

  const scrollToCard = (idx: number) => {
    setActiveIdx(idx);
    const container = snapContainerRef.current;
    const card = container?.children[idx] as HTMLElement | undefined;
    card?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };

  const handleSnapScroll = () => {
    const container = snapContainerRef.current;
    if (!container || container.children.length === 0) return;
    const center = container.scrollLeft + container.clientWidth / 2;
    let closest = 0;
    let bestDist = Infinity;
    Array.from(container.children).forEach((el, idx) => {
      const htmlEl = el as HTMLElement;
      const elCenter = htmlEl.offsetLeft + htmlEl.offsetWidth / 2;
      const dist = Math.abs(center - elCenter);
      if (dist < bestDist) {
        bestDist = dist;
        closest = idx;
      }
    });
    if (closest !== activeIdx) setActiveIdx(closest);
  };

  return (
    <div
      className="no-print fixed inset-0 z-[2000] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) setComparisonOpen(false);
      }}
    >
      <div className="w-full max-w-5xl max-h-[92dvh] sm:max-h-[88dvh] flex flex-col rounded-t-2xl sm:rounded-2xl border-t sm:border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] shadow-2xl overflow-hidden max-sm:animate-slide-in-up sm:animate-scale-in">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-cyan-50 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border border-cyan-500/30 flex items-center justify-center shrink-0">
              <GitCompare className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                Perbandingan Titik MAR
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 tabular-nums truncate">
                {comparedSites.length}/3 kandidat lokasi • Skor real-time MCDA
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {comparedSites.length > 0 && (
              <button
                type="button"
                onClick={clearComparison}
                className="min-h-[40px] lg:min-h-[34px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10 inline-flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                <span className="hidden sm:inline">Bersihkan</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setComparisonOpen(false)}
              className="min-h-[40px] min-w-[40px] lg:min-h-[34px] lg:min-w-[34px] rounded-xl inline-flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Tutup perbandingan (Esc)"
              aria-label="Tutup perbandingan"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {comparedSites.length === 0 ? (
            <div className="py-14 text-center text-slate-600 dark:text-slate-400">
              <GitCompare className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm font-semibold">
                Belum ada titik MAR yang dipilih untuk dibandingkan.
              </p>
              <p className="text-xs mt-1">
                Ketuk marker pada Peta Interaktif lalu pilih tombol &ldquo;Bandingkan&rdquo;.
              </p>
            </div>
          ) : (
            <>
              {/* ========== SMARTPHONE (< md): Pill Tabs + Horizontal Snap Cards ========== */}
              <div className="md:hidden space-y-3">
                {comparedSites.length > 1 && (
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                      {comparedSites.map((s, idx) => {
                        const active = idx === activeIdx;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => scrollToCard(idx)}
                            className={`min-h-[40px] px-3 rounded-xl text-xs font-mono tabular-nums font-bold border shrink-0 transition-colors ${
                              active
                                ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                            }`}
                          >
                            #{s.rank} {s.id.replace('MAR-PT-', 'PT-')}
                          </button>
                        );
                      })}
                    </div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 shrink-0">
                      Geser →
                    </span>
                  </div>
                )}

                <div
                  ref={snapContainerRef}
                  onScroll={handleSnapScroll}
                  className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-1 px-1"
                >
                  {comparedSites.map((s) => {
                    const v = verifications[s.id] ?? s.defaultVerification;
                    const count = [
                      v.infiltrationTest,
                      v.aquiferSurvey,
                      v.waterQualityQuantityTest,
                    ].filter(Boolean).length;

                    return (
                      <div
                        key={s.id}
                        className={`snap-center shrink-0 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/80 p-4 space-y-3 ${
                          comparedSites.length > 1 ? 'w-[86vw] max-w-[340px]' : 'w-full'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded font-mono tabular-nums text-[11px] font-bold bg-cyan-50 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-300 border border-cyan-500/35">
                                {s.id}
                              </span>
                              <span className="text-xs font-mono tabular-nums font-extrabold text-slate-700 dark:text-slate-300">
                                Peringkat #{s.rank}
                              </span>
                            </div>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1 leading-snug">
                              {s.name}
                            </h3>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400">
                              Desa {s.village}, Kec. {s.district} • {s.catZone}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleComparisonSite(s.id)}
                            className="min-h-[40px] min-w-[40px] rounded-xl inline-flex items-center justify-center text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0"
                            title="Hapus dari perbandingan"
                            aria-label={`Hapus ${s.id} dari perbandingan`}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        {/* 3-Score Row */}
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-cyan-500/35">
                            <div className="text-[9px] font-bold uppercase text-slate-500 dark:text-slate-400">
                              Komposit
                            </div>
                            <div className="text-base font-extrabold font-mono tabular-nums text-cyan-700 dark:text-cyan-300">
                              {s.compositePriorityScore.toFixed(1)}
                            </div>
                            <div className="text-[9px] font-semibold text-slate-600 dark:text-slate-400 truncate">
                              {s.suitabilityClass}
                            </div>
                          </div>
                          <div className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            <div className="text-[9px] font-bold uppercase text-slate-500 dark:text-slate-400">
                              Fisik
                            </div>
                            <div className="text-base font-extrabold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                              {s.physicalSuitabilityIndex.toFixed(1)}
                            </div>
                            <div className="text-[9px] text-slate-500 dark:text-slate-400 truncate">
                              {s.physicalSuitabilityClass}
                            </div>
                          </div>
                          <div className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            <div className="text-[9px] font-bold uppercase text-slate-500 dark:text-slate-400">
                              Urgensi
                            </div>
                            <div className="text-base font-extrabold font-mono tabular-nums text-amber-700 dark:text-amber-400">
                              {s.droughtUrgencyIndex.toFixed(1)}
                            </div>
                            <div className="text-[9px] text-slate-500 dark:text-slate-400">BPBD</div>
                          </div>
                        </div>

                        {/* Structure & Key Metrics */}
                        <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
                          <div className={`font-extrabold ${getStructureTextClass(s.recommendation.type)}`}>
                            {s.recommendation.type}
                          </div>
                          <div className="text-[10px] text-slate-600 dark:text-slate-400">
                            Aturan {s.recommendation.ruleId} • {s.recommendation.estimatedUnitCostLabel}
                          </div>
                          <div className="pt-1.5 border-t border-slate-100 dark:border-slate-700/70 grid grid-cols-2 gap-2 text-[11px]">
                            <div>
                              <span className="text-slate-500 dark:text-slate-400 block text-[10px]">
                                Potensi Imbuhan
                              </span>
                              <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                                {s.metrics.estimatedRechargeM3Year.toLocaleString('id-ID')} m³
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 dark:text-slate-400 block text-[10px]">
                                Jarak Sumber Air
                              </span>
                              <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                                {s.metrics.distanceToWaterMeters.toLocaleString('id-ID')} m
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between pt-1 text-[11px]">
                            <span className="text-slate-500 dark:text-slate-400">Verifikasi Lapangan</span>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono tabular-nums font-bold border ${
                                count === 3
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-400'
                                  : 'bg-amber-50 text-amber-800 border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300'
                              }`}
                            >
                              {count}/3 Selesai
                            </span>
                          </div>
                        </div>

                        {/* 9 Parameters */}
                        <div className="space-y-1.5">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Skor 9 Parameter (0–100)
                          </div>
                          {PARAMETER_METADATA.map((meta) => {
                            const val = s.parameterScores[meta.key];
                            return (
                              <div key={meta.key} className="flex items-center gap-2 text-[11px]">
                                <span className="w-24 truncate text-slate-700 dark:text-slate-300">
                                  {meta.shortLabel}
                                </span>
                                <svg
                                  className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
                                  viewBox="0 0 100 6"
                                  preserveAspectRatio="none"
                                  aria-hidden="true"
                                >
                                  <rect
                                    x={0}
                                    y={0}
                                    width={val}
                                    height={6}
                                    rx={3}
                                    className="fill-cyan-600 dark:fill-cyan-500"
                                  />
                                </svg>
                                <span className="font-mono tabular-nums font-bold w-6 text-right text-slate-900 dark:text-slate-100">
                                  {val}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setComparisonOpen(false);
                            focusSiteOnMap(s.id);
                          }}
                          className="w-full min-h-[42px] rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-800 dark:text-cyan-300 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          Fokus di Peta Interaktif
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ========== TABLET & DESKTOP (md+): Side-by-Side Table ========== */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-300 dark:border-slate-800">
                      <th className="py-3 px-3 text-left font-bold text-slate-700 dark:text-slate-300 w-52">
                        Atribut / Parameter
                      </th>
                      {comparedSites.map((s) => (
                        <th key={s.id} className="py-3 px-4 text-left align-top min-w-[210px]">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="px-1.5 py-0.5 rounded font-mono tabular-nums text-[10px] font-bold bg-cyan-50 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-300 border border-cyan-500/35">
                                  {s.id}
                                </span>
                                <span className="text-[11px] font-mono tabular-nums font-bold text-slate-500 dark:text-slate-400">
                                  #{s.rank}
                                </span>
                              </div>
                              <div className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                                {s.name}
                              </div>
                              <div className="text-[11px] font-normal text-slate-600 dark:text-slate-400">
                                Desa {s.village}, Kec. {s.district}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleComparisonSite(s.id)}
                              className="min-h-[34px] min-w-[34px] rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors"
                              title="Hapus dari perbandingan"
                              aria-label={`Hapus ${s.id} dari perbandingan`}
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setComparisonOpen(false);
                              focusSiteOnMap(s.id);
                            }}
                            className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-700 dark:text-cyan-400 hover:underline"
                          >
                            <MapPin className="w-3 h-3" />
                            Fokus di Peta
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                    <tr className="bg-slate-50 dark:bg-slate-900/60">
                      <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-200">
                        Skor Prioritas Komposit
                      </td>
                      {comparedSites.map((s) => (
                        <td key={s.id} className="py-2.5 px-4">
                          <span className="font-mono tabular-nums text-base font-extrabold text-cyan-700 dark:text-cyan-400">
                            {s.compositePriorityScore.toFixed(1)} / 100
                          </span>{' '}
                          <span
                            className={`ml-1 px-1.5 py-0.5 rounded text-[10px] font-bold border ${getSuitabilityBadgeClass(
                              s.suitabilityClass
                            )}`}
                          >
                            {s.suitabilityClass}
                          </span>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-700 dark:text-slate-300">
                        Indeks Kelayakan Fisik
                      </td>
                      {comparedSites.map((s) => (
                        <td key={s.id} className="py-2.5 px-4">
                          <span className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                            {s.physicalSuitabilityIndex.toFixed(1)}
                          </span>{' '}
                          <span
                            className={`ml-1 px-1.5 py-0.5 rounded text-[10px] font-bold border ${getSuitabilityBadgeClass(
                              s.physicalSuitabilityClass
                            )}`}
                          >
                            {s.physicalSuitabilityClass}
                          </span>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-700 dark:text-slate-300">
                        Indeks Urgensi Kekeringan
                      </td>
                      {comparedSites.map((s) => (
                        <td
                          key={s.id}
                          className="py-2.5 px-4 font-mono tabular-nums font-bold text-amber-700 dark:text-amber-400"
                        >
                          {s.droughtUrgencyIndex.toFixed(1)} / 100
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-700 dark:text-slate-300">
                        Zona CAT
                      </td>
                      {comparedSites.map((s) => (
                        <td
                          key={s.id}
                          className="py-2.5 px-4 font-semibold text-slate-800 dark:text-slate-200"
                        >
                          {s.catZone}
                        </td>
                      ))}
                    </tr>
                    <tr className="bg-slate-50 dark:bg-slate-900/60">
                      <td className="py-2.5 px-3 font-semibold text-slate-700 dark:text-slate-300">
                        Rekomendasi Struktur MAR
                      </td>
                      {comparedSites.map((s) => (
                        <td key={s.id} className="py-2.5 px-4">
                          <span className={`font-bold ${getStructureTextClass(s.recommendation.type)}`}>
                            {s.recommendation.type}
                          </span>
                          <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-0.5">
                            Aturan {s.recommendation.ruleId} • {s.recommendation.estimatedUnitCostLabel}
                          </div>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-700 dark:text-slate-300">
                        Estimasi Potensi Imbuhan
                      </td>
                      {comparedSites.map((s) => (
                        <td
                          key={s.id}
                          className="py-2.5 px-4 font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100"
                        >
                          {s.metrics.estimatedRechargeM3Year.toLocaleString('id-ID')} m³/thn
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-700 dark:text-slate-300">
                        Jarak Sumber Air Terdekat
                      </td>
                      {comparedSites.map((s) => (
                        <td key={s.id} className="py-2.5 px-4">
                          <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100">
                            {s.metrics.distanceToWaterMeters.toLocaleString('id-ID')} m
                          </span>
                          <div className="text-[10px] text-slate-600 dark:text-slate-400">
                            {s.metrics.nearestWaterSource}
                          </div>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-700 dark:text-slate-300">
                        Lereng / Lempung / Rekahan
                      </td>
                      {comparedSites.map((s) => (
                        <td
                          key={s.id}
                          className="py-2.5 px-4 font-mono tabular-nums text-[11px] text-slate-800 dark:text-slate-200"
                        >
                          {s.metrics.slopePercent.toFixed(1)}% |{' '}
                          {s.metrics.clayMineralRatioValue.toFixed(2)} |{' '}
                          {s.metrics.lineamentKmPerKm2.toFixed(2)} km/km²
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-700 dark:text-slate-300">
                        Status Verifikasi Lapangan
                      </td>
                      {comparedSites.map((s) => {
                        const v = verifications[s.id] ?? s.defaultVerification;
                        const count = [
                          v.infiltrationTest,
                          v.aquiferSurvey,
                          v.waterQualityQuantityTest,
                        ].filter(Boolean).length;
                        return (
                          <td key={s.id} className="py-2.5 px-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono tabular-nums font-bold border ${
                                count === 3
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-400'
                                  : 'bg-amber-50 text-amber-800 border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300'
                              }`}
                            >
                              {count === 3 ? (
                                <CheckCircle2 className="w-3 h-3" />
                              ) : (
                                <AlertTriangle className="w-3 h-3" />
                              )}
                              {count}/3 Uji Selesai
                            </span>
                          </td>
                        );
                      })}
                    </tr>

                    {PARAMETER_METADATA.map((meta) => (
                      <tr key={meta.key}>
                        <td className="py-2 px-3 text-slate-700 dark:text-slate-400">
                          {meta.shortLabel}{' '}
                          <span className="text-[10px] text-slate-500 dark:text-slate-400">
                            ({meta.category === 'Landsat 8 OLI/TIRS' ? 'L8' : 'Fisik'})
                          </span>
                        </td>
                        {comparedSites.map((s) => {
                          const val = s.parameterScores[meta.key];
                          return (
                            <td key={s.id} className="py-2 px-4">
                              <div className="flex items-center gap-2">
                                <svg
                                  className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
                                  viewBox="0 0 100 6"
                                  preserveAspectRatio="none"
                                  aria-hidden="true"
                                >
                                  <rect
                                    x={0}
                                    y={0}
                                    width={val}
                                    height={6}
                                    rx={3}
                                    className="fill-cyan-600 dark:fill-cyan-500"
                                  />
                                </svg>
                                <span className="font-mono tabular-nums text-[11px] font-bold w-7 text-right text-slate-900 dark:text-slate-100">
                                  {val}
                                </span>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
