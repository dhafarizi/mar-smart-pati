import React, { useMemo, useState } from 'react';
import {
  Search,
  Download,
  FileJson,
  Printer,
  MapPin,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  AlertTriangle,
  GitCompare,
  Table2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useScenarioStatus } from '../hooks/useScenarioStatus';
import { marDataService } from '../services/marDataService';
import { CatZone, MarStructureType, SuitabilityClass } from '../types/mar';
import {
  getStructureDotClass,
  getStructureTextClass,
  getSuitabilityBadgeClass,
} from '../utils/scoring';

type SortField =
  | 'rank'
  | 'id'
  | 'district'
  | 'physicalSuitabilityIndex'
  | 'droughtUrgencyIndex'
  | 'compositePriorityScore'
  | 'estimatedRechargeM3Year'
  | 'distanceToWaterMeters';

export const PriorityTablePage: React.FC = () => {
  const {
    user,
    sites,
    verifications,
    focusSiteOnMap,
    comparisonIds,
    toggleComparisonSite,
    setPrintSiteId,
    physicalRatio,
    addToast,
  } = useApp();
  const scenario = useScenarioStatus();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'ALL' | CatZone>('ALL');
  const [classFilter, setClassFilter] = useState<'ALL' | SuitabilityClass>('ALL');
  const [structFilter, setStructFilter] = useState<'ALL' | MarStructureType>('ALL');
  const [sortField, setSortField] = useState<SortField>('rank');
  const [sortAsc, setSortAsc] = useState(true);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(
        field === 'rank' ||
          field === 'id' ||
          field === 'district' ||
          field === 'distanceToWaterMeters'
      );
    }
  };

  const handleMobileSortChange = (val: string) => {
    const [f, dir] = val.split(':') as [SortField, 'asc' | 'desc'];
    setSortField(f);
    setSortAsc(dir === 'asc');
  };

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = sites.filter((s) => {
      if (catFilter !== 'ALL' && s.catZone !== catFilter) return false;
      if (classFilter !== 'ALL' && s.suitabilityClass !== classFilter) return false;
      if (structFilter !== 'ALL' && s.recommendation.type !== structFilter) return false;
      if (q) {
        const text = `${s.id} ${s.name} ${s.village} ${s.district} ${s.recommendation.type}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'rank':
          cmp = a.rank - b.rank;
          break;
        case 'id':
          cmp = a.id.localeCompare(b.id);
          break;
        case 'district':
          cmp = a.district.localeCompare(b.district);
          break;
        case 'physicalSuitabilityIndex':
          cmp = a.physicalSuitabilityIndex - b.physicalSuitabilityIndex;
          break;
        case 'droughtUrgencyIndex':
          cmp = a.droughtUrgencyIndex - b.droughtUrgencyIndex;
          break;
        case 'compositePriorityScore':
          cmp = a.compositePriorityScore - b.compositePriorityScore;
          break;
        case 'estimatedRechargeM3Year':
          cmp = a.metrics.estimatedRechargeM3Year - b.metrics.estimatedRechargeM3Year;
          break;
        case 'distanceToWaterMeters':
          cmp = a.metrics.distanceToWaterMeters - b.metrics.distanceToWaterMeters;
          break;
      }
      return sortAsc ? cmp : -cmp;
    });

    return list;
  }, [sites, search, catFilter, classFilter, structFilter, sortField, sortAsc]);

  const reportSummary = useMemo(() => {
    const totalRecharge = filteredAndSorted.reduce(
      (sum, s) => sum + s.metrics.estimatedRechargeM3Year,
      0
    );
    const avgScore =
      filteredAndSorted.length > 0
        ? (
            filteredAndSorted.reduce((sum, s) => sum + s.compositePriorityScore, 0) /
            filteredAndSorted.length
          ).toFixed(1)
        : '0.0';
    const sangatSesuai = filteredAndSorted.filter(
      (s) => s.suitabilityClass === 'Sangat Sesuai'
    ).length;
    const sesuai = filteredAndSorted.filter((s) => s.suitabilityClass === 'Sesuai').length;
    const cukup = filteredAndSorted.filter((s) => s.suitabilityClass === 'Cukup Sesuai').length;
    return { totalRecharge, avgScore, sangatSesuai, sesuai, cukup };
  }, [filteredAndSorted]);

  const handleExportCsv = () => {
    if (user && !user.permissions.canExportData) {
      addToast({
        type: 'warning',
        title: 'Akses ekspor dibatasi',
        description: 'Peran Anda tidak memiliki izin untuk mengekspor data.',
      });
      return;
    }
    marDataService.exportSitesToCsv(filteredAndSorted, verifications);
    addToast({
      type: 'success',
      title: 'File CSV berhasil diunduh',
      description: `${filteredAndSorted.length} lokasi rekomendasi MAR diekspor ke format tabel CSV.`,
    });
  };

  const handleExportGeoJson = () => {
    if (user && !user.permissions.canExportData) {
      addToast({
        type: 'warning',
        title: 'Akses ekspor dibatasi',
        description: 'Peran Anda tidak memiliki izin untuk mengekspor data GeoJSON.',
      });
      return;
    }
    marDataService.exportSitesToGeoJson(filteredAndSorted, verifications);
    addToast({
      type: 'success',
      title: 'File GeoJSON (WGS 84) berhasil diunduh',
      description: `${filteredAndSorted.length} fitur titik [lng, lat] RFC 7946 siap dibuka di QGIS.`,
    });
  };

  const handlePrintReport = () => {
    window.print();
  };

  const hasActiveFilter =
    search.trim() !== '' || catFilter !== 'ALL' || classFilter !== 'ALL' || structFilter !== 'ALL';

  const clearFilters = () => {
    setSearch('');
    setCatFilter('ALL');
    setClassFilter('ALL');
    setStructFilter('ALL');
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3 h-3 opacity-45 shrink-0" />;
    }
    return sortAsc ? (
      <ArrowUp className="w-3 h-3 text-cyan-600 dark:text-cyan-400 shrink-0" />
    ) : (
      <ArrowDown className="w-3 h-3 text-cyan-600 dark:text-cyan-400 shrink-0" />
    );
  };

  const printDateLabel = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="p-4 sm:p-5 lg:p-6 space-y-4 max-w-[1440px] mx-auto animate-fade-in print-reset-layout print-sheet">
      {/* Official Print Header (Only visible when printing) */}
      <div className="hidden print-only border-b-2 print-ink pb-3 mb-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[9pt] font-bold uppercase tracking-widest print-muted">
              PEMERINTAH KABUPATEN PATI • SISTEM PENDUKUNG KEPUTUSAN GEOSPASIAL MAR-SMART
            </div>
            <h1 className="text-[14pt] font-extrabold mt-0.5 leading-snug">
              Laporan Teknis Prioritas Lokasi Imbuhan Air Tanah (Managed Aquifer Recharge)
            </h1>
            <p className="text-[8.5pt] print-muted mt-0.5">
              Referensi Kekeringan: BPBD Kabupaten Pati (6 November 2026 — 85 Desa pada 11 Kecamatan)
              • Datum Spasial: WGS 84 (EPSG:4326)
            </p>
          </div>
          <div className="text-right shrink-0 font-mono tabular-nums text-[8.5pt]">
            <div className="px-2 py-0.5 border print-ink font-bold inline-block">
              DOKUMEN: LAP-MAR-PATI
            </div>
            <div className="mt-1 print-muted">Dicetak: {printDateLabel}</div>
            <div className="print-muted">
              Skenario: {scenario.label} ({physicalRatio}:{100 - physicalRatio})
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2.5 mt-3 pt-2.5 border-t border-slate-400 text-[8.5pt]">
          <div className="p-2 border border-slate-400 print-fill">
            <div className="uppercase font-bold text-[7.5pt] print-muted">Lokasi Tercetak</div>
            <div className="font-mono tabular-nums font-extrabold text-[11pt]">
              {filteredAndSorted.length} / {sites.length} Titik
            </div>
          </div>
          <div className="p-2 border border-slate-400 print-fill">
            <div className="uppercase font-bold text-[7.5pt] print-muted">Distribusi Kelas</div>
            <div className="font-mono tabular-nums font-bold text-[9.5pt]">
              SS: {reportSummary.sangatSesuai} • S: {reportSummary.sesuai} • CS:{' '}
              {reportSummary.cukup}
            </div>
          </div>
          <div className="p-2 border border-slate-400 print-fill">
            <div className="uppercase font-bold text-[7.5pt] print-muted">
              Rata-Rata Skor Komposit
            </div>
            <div className="font-mono tabular-nums font-extrabold text-[11pt]">
              {reportSummary.avgScore} / 100
            </div>
          </div>
          <div className="p-2 border border-slate-400 print-fill">
            <div className="uppercase font-bold text-[7.5pt] print-muted">Total Potensi Imbuhan</div>
            <div className="font-mono tabular-nums font-extrabold text-[11pt]">
              {reportSummary.totalRecharge.toLocaleString('id-ID')} m³/thn
            </div>
          </div>
        </div>
      </div>

      {/* Screen Header & Export Actions */}
      <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-50 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-400 border border-cyan-500/40 dark:border-cyan-500/30 mb-1.5">
            <Table2 className="w-3 h-3" />
            Daftar Peringkat &amp; Interoperabilitas GIS
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Tabel Prioritas Lokasi MAR &amp; Ekspor Data
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Urutkan, saring, dan ekspor seluruh rekomendasi ke format CSV, GeoJSON valid (QGIS),
            atau cetak lembar laporan teknis.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-cyan-500 inline-flex items-center justify-center gap-1.5 transition-all shadow-sm dark:shadow-none"
          >
            <Download className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
            <span>Unduh CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportGeoJson}
            className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold border border-emerald-500/45 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/80 dark:hover:bg-emerald-500/20 inline-flex items-center justify-center gap-1.5 transition-all"
          >
            <FileJson className="w-3.5 h-3.5 shrink-0" />
            <span>GeoJSON (QGIS)</span>
          </button>
          <button
            type="button"
            onClick={handlePrintReport}
            className="col-span-2 sm:col-span-1 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 shadow-sm inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98]"
          >
            <Printer className="w-3.5 h-3.5 shrink-0" />
            <span>Cetak Laporan Ringkas</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="no-print p-3 rounded-2xl border border-slate-300/85 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-sm dark:shadow-none space-y-2.5 sm:space-y-0 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
        <div className="relative flex-1 sm:min-w-[210px]">
          <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            title="Cari lokasi pada tabel prioritas"
            aria-label="Cari lokasi pada tabel prioritas"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode titik, nama lokasi, desa, kecamatan..."
            className="w-full min-h-[40px] pl-9 pr-9 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-300/80 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              title="Hapus pencarian"
              aria-label="Hapus pencarian"
              className="min-h-[40px] min-w-[40px] absolute right-0 top-1/2 -translate-y-1/2 inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:contents gap-2">
          <select
            title="Filter Zona CAT"
            aria-label="Filter Zona CAT"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as 'ALL' | CatZone)}
            className="min-h-[40px] px-2.5 py-2 rounded-xl text-xs font-medium bg-slate-50 dark:bg-slate-800/80 border border-slate-300/80 dark:border-slate-700 text-slate-800 dark:text-slate-200"
          >
            <option value="ALL">Semua Zona CAT</option>
            <option value="CAT Kudus">CAT Kudus</option>
            <option value="CAT Pati-Rembang">CAT Pati-Rembang</option>
          </select>

          <select
            title="Filter Kelas Kelayakan"
            aria-label="Filter Kelas Kelayakan"
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value as 'ALL' | SuitabilityClass)}
            className="min-h-[40px] px-2.5 py-2 rounded-xl text-xs font-medium bg-slate-50 dark:bg-slate-800/80 border border-slate-300/80 dark:border-slate-700 text-slate-800 dark:text-slate-200"
          >
            <option value="ALL">Semua Kelas</option>
            <option value="Sangat Sesuai">Sangat Sesuai</option>
            <option value="Sesuai">Sesuai</option>
            <option value="Cukup Sesuai">Cukup Sesuai</option>
          </select>

          <select
            title="Filter Jenis Struktur"
            aria-label="Filter Jenis Struktur"
            value={structFilter}
            onChange={(e) => setStructFilter(e.target.value as 'ALL' | MarStructureType)}
            className="col-span-2 sm:col-span-1 min-h-[40px] px-2.5 py-2 rounded-xl text-xs font-medium bg-slate-50 dark:bg-slate-800/80 border border-slate-300/80 dark:border-slate-700 text-slate-800 dark:text-slate-200"
          >
            <option value="ALL">Semua Struktur</option>
            <option value="Infiltration Basin">Infiltration Basin</option>
            <option value="Sumur Resapan (Recharge Well)">Sumur Resapan (Recharge Well)</option>
            <option value="Check Dam">Check Dam</option>
            <option value="Embung Resapan">Embung Resapan</option>
          </select>
        </div>

        {/* Mobile Sort Selector (< sm) + Row Count */}
        <div className="flex items-center justify-between sm:justify-end gap-2">
          <select
            title="Urutkan daftar lokasi"
            aria-label="Urutkan daftar lokasi"
            value={`${sortField}:${sortAsc ? 'asc' : 'desc'}`}
            onChange={(e) => handleMobileSortChange(e.target.value)}
            className="sm:hidden flex-1 min-h-[40px] px-2.5 py-2 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-300/80 dark:border-slate-700 text-slate-800 dark:text-slate-200"
          >
            <option value="rank:asc">Urut: Peringkat Terbaik</option>
            <option value="compositePriorityScore:desc">Urut: Skor Total Tertinggi</option>
            <option value="physicalSuitabilityIndex:desc">Urut: Kelayakan Fisik Tertinggi</option>
            <option value="droughtUrgencyIndex:desc">Urut: Urgensi Kekeringan Tertinggi</option>
            <option value="estimatedRechargeM3Year:desc">Urut: Imbuhan Terbesar</option>
            <option value="distanceToWaterMeters:asc">Urut: Sumber Air Terdekat</option>
          </select>

          <span className="min-h-[40px] lg:min-h-0 inline-flex items-center px-2.5 py-1.5 rounded-xl text-[11px] font-mono tabular-nums font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shrink-0">
            {filteredAndSorted.length}/{sites.length} baris
          </span>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={clearFilters}
              className="min-h-[40px] lg:min-h-0 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 transition-colors shrink-0"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filteredAndSorted.length === 0 ? (
        <div className="rounded-2xl border border-slate-300/85 dark:border-slate-800 bg-white dark:bg-slate-900/80 py-16 text-center px-4">
          <Table2 className="w-10 h-10 mx-auto text-slate-400 opacity-50 mb-3" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Tidak ada lokasi yang sesuai dengan filter pencarian.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-3 min-h-[40px] px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold"
          >
            Reset Semua Filter
          </button>
        </div>
      ) : (
        <>
          {/* ========== SMARTPHONE (< 640px): Card List View (no horizontal table scroll) ========== */}
          <div className="no-print sm:hidden space-y-3">
            {filteredAndSorted.map((s) => {
              const v = verifications[s.id] ?? s.defaultVerification;
              const doneCount = [
                v.infiltrationTest,
                v.aquiferSurvey,
                v.waterQualityQuantityTest,
              ].filter(Boolean).length;
              const isCompared = comparisonIds.includes(s.id);

              return (
                <article
                  key={s.id}
                  className="p-4 rounded-2xl border border-slate-300/85 dark:border-slate-800 bg-white dark:bg-slate-900/85 shadow-sm dark:shadow-none space-y-3"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-md font-mono tabular-nums text-xs font-extrabold bg-slate-900 text-white dark:bg-slate-800 dark:text-cyan-300">
                          #{s.rank}
                        </span>
                        <span className="font-mono tabular-nums text-xs font-bold text-cyan-700 dark:text-cyan-400">
                          {s.id}
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                          {s.catZone}
                        </span>
                      </div>
                      <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        {s.name}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Desa {s.village}, Kec. {s.district}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-lg font-mono tabular-nums text-sm font-extrabold border ${getSuitabilityBadgeClass(
                          s.suitabilityClass
                        )}`}
                      >
                        {s.compositePriorityScore.toFixed(1)}
                      </span>
                      <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                        {s.suitabilityClass}
                      </div>
                    </div>
                  </div>

                  {/* Structure Recommendation Badge */}
                  <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/70 flex items-center justify-between gap-2">
                    <div
                      className={`inline-flex items-center gap-2 text-xs font-bold min-w-0 ${getStructureTextClass(
                        s.recommendation.type
                      )}`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${getStructureDotClass(
                          s.recommendation.type
                        )}`}
                      />
                      <span className="truncate">{s.recommendation.type}</span>
                    </div>
                    <span className="font-mono tabular-nums text-[10px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                      {s.recommendation.ruleId}
                    </span>
                  </div>

                  {/* Compact Key Metrics */}
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Fisik</div>
                      <div className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                        {s.physicalSuitabilityIndex.toFixed(1)}
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Imbuhan</div>
                      <div className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                        {Math.round(s.metrics.estimatedRechargeM3Year / 1000)} rb m³
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        Verifikasi
                      </div>
                      <div
                        className={`font-mono tabular-nums font-bold ${
                          doneCount === 3
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {doneCount}/3 Uji
                      </div>
                    </div>
                  </div>

                  {/* Touch Action Buttons (>= 42px height) */}
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => focusSiteOnMap(s.id)}
                      className="flex-1 min-h-[42px] px-3 rounded-xl bg-cyan-50 dark:bg-cyan-500/15 hover:bg-cyan-100 dark:hover:bg-cyan-500/25 text-cyan-800 dark:text-cyan-200 border border-cyan-500/40 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MapPin className="w-4 h-4 shrink-0" />
                      Lihat di Peta
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleComparisonSite(s.id)}
                      className={`min-h-[42px] min-w-[42px] rounded-xl border inline-flex items-center justify-center transition-colors ${
                        isCompared
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                          : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                      title="Bandingkan titik ini"
                      aria-label={`Bandingkan ${s.id}`}
                    >
                      <GitCompare className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrintSiteId(s.id)}
                      className="min-h-[42px] min-w-[42px] rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 inline-flex items-center justify-center transition-colors"
                      title="Cetak ringkasan lokasi"
                      aria-label={`Cetak ringkasan ${s.id}`}
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* ========== TABLET, DESKTOP & PRINT (sm+): Full Table with Sticky First Column ========== */}
          <div className="hidden sm:block print-only rounded-2xl border border-slate-300/85 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-sm dark:shadow-none overflow-hidden print-reset-layout">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-100/95 dark:bg-slate-950/90 border-b border-slate-300/85 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                    {/* Sticky First Column: Rank + Kode & Nama Lokasi */}
                    <th className="sticky left-0 z-10 bg-slate-100 dark:bg-slate-950 border-r border-slate-200/80 dark:border-slate-800 py-2.5 px-3 text-left font-bold whitespace-nowrap min-w-[210px]">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleSort('rank')}
                          className={`inline-flex items-center gap-1 hover:text-cyan-600 dark:hover:text-cyan-400 ${
                            sortField === 'rank' ? 'text-cyan-700 dark:text-cyan-300' : ''
                          }`}
                          title="Urutkan berdasarkan Peringkat"
                        >
                          <span>#</span>
                          <span className="no-print">{renderSortIcon('rank')}</span>
                        </button>
                        <span className="text-slate-300 dark:text-slate-700">|</span>
                        <button
                          type="button"
                          onClick={() => toggleSort('id')}
                          className={`inline-flex items-center gap-1 hover:text-cyan-600 dark:hover:text-cyan-400 ${
                            sortField === 'id' ? 'text-cyan-700 dark:text-cyan-300' : ''
                          }`}
                          title="Urutkan berdasarkan Kode Lokasi"
                        >
                          <span>Kode &amp; Nama Lokasi</span>
                          <span className="no-print">{renderSortIcon('id')}</span>
                        </button>
                      </div>
                    </th>

                    {(
                      [
                        { key: 'district', label: 'Kecamatan / CAT', align: 'left' },
                        { key: 'physicalSuitabilityIndex', label: 'Fisik', align: 'right' },
                        { key: 'droughtUrgencyIndex', label: 'Urgensi', align: 'right' },
                        { key: 'compositePriorityScore', label: 'Skor Total', align: 'right' },
                      ] as const
                    ).map((col) => {
                      const active = sortField === col.key;
                      return (
                        <th
                          key={col.key}
                          onClick={() => toggleSort(col.key)}
                          className={`py-2.5 px-2.5 xl:px-3 font-bold cursor-pointer select-none hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors whitespace-nowrap ${
                            col.align === 'right' ? 'text-right' : 'text-left'
                          } ${active ? 'text-cyan-700 dark:text-cyan-300' : ''}`}
                        >
                          <span className="inline-flex items-center gap-1">
                            {col.label}
                            <span className="no-print">{renderSortIcon(col.key)}</span>
                          </span>
                        </th>
                      );
                    })}
                    <th className="py-2.5 px-2.5 xl:px-3 text-left font-bold whitespace-nowrap">
                      Struktur MAR
                    </th>
                    <th
                      onClick={() => toggleSort('estimatedRechargeM3Year')}
                      className={`py-2.5 px-2.5 xl:px-3 text-right font-bold cursor-pointer select-none hover:text-cyan-600 dark:hover:text-cyan-400 whitespace-nowrap ${
                        sortField === 'estimatedRechargeM3Year'
                          ? 'text-cyan-700 dark:text-cyan-300'
                          : ''
                      }`}
                      title="Estimasi Imbuhan (m³/tahun)"
                    >
                      <span className="inline-flex items-center gap-1">
                        Imbuhan
                        <span className="hidden xl:inline font-normal text-[10px] opacity-75">
                          (m³/thn)
                        </span>
                        <span className="no-print">{renderSortIcon('estimatedRechargeM3Year')}</span>
                      </span>
                    </th>
                    <th
                      onClick={() => toggleSort('distanceToWaterMeters')}
                      className={`py-2.5 px-2.5 xl:px-3 text-right font-bold cursor-pointer select-none hover:text-cyan-600 dark:hover:text-cyan-400 whitespace-nowrap ${
                        sortField === 'distanceToWaterMeters'
                          ? 'text-cyan-700 dark:text-cyan-300'
                          : ''
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        Jarak Air
                        <span className="no-print">{renderSortIcon('distanceToWaterMeters')}</span>
                      </span>
                    </th>
                    <th className="py-2.5 px-2 xl:px-2.5 text-center font-bold whitespace-nowrap">
                      Verif.
                    </th>
                    <th className="no-print py-2.5 px-2.5 xl:px-3 text-right font-bold whitespace-nowrap">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                  {filteredAndSorted.map((s) => {
                    const v = verifications[s.id] ?? s.defaultVerification;
                    const doneCount = [
                      v.infiltrationTest,
                      v.aquiferSurvey,
                      v.waterQualityQuantityTest,
                    ].filter(Boolean).length;
                    const isCompared = comparisonIds.includes(s.id);
                    const shortStruct = s.recommendation.type.replace(' (Recharge Well)', '');

                    return (
                      <tr
                        key={s.id}
                        className="group hover:bg-slate-50/90 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        {/* Sticky First Column */}
                        <td className="sticky left-0 z-10 bg-white group-hover:bg-slate-50 dark:bg-[#0F172A] dark:group-hover:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 py-2.5 px-3 min-w-[210px]">
                          <div className="flex items-start gap-2">
                            <span className="mt-0.5 px-1.5 py-0.5 rounded font-mono tabular-nums text-[11px] font-extrabold bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white shrink-0">
                              #{s.rank}
                            </span>
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 dark:text-white leading-snug">
                                <span className="font-mono tabular-nums text-cyan-700 dark:text-cyan-400 mr-1.5">
                                  {s.id}
                                </span>
                                {s.name}
                              </div>
                              <div className="text-[11px] text-slate-600 dark:text-slate-400">
                                Desa {s.village} •{' '}
                                <span className="font-mono tabular-nums text-[10px]">
                                  {s.lat.toFixed(4)}°, {s.lng.toFixed(4)}°
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-2.5 px-2.5 xl:px-3 whitespace-nowrap">
                          <div className="font-semibold text-slate-900 dark:text-slate-200">
                            {s.district}
                          </div>
                          <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                            {s.catZone}
                          </div>
                        </td>
                        <td className="py-2.5 px-2.5 xl:px-3 text-right whitespace-nowrap">
                          <div className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                            {s.physicalSuitabilityIndex.toFixed(1)}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            {s.physicalSuitabilityClass}
                          </div>
                        </td>
                        <td className="py-2.5 px-2.5 xl:px-3 text-right font-mono tabular-nums font-bold text-amber-700 dark:text-amber-400 whitespace-nowrap">
                          {s.droughtUrgencyIndex.toFixed(1)}
                        </td>
                        <td className="py-2.5 px-2.5 xl:px-3 text-right whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-md font-mono tabular-nums font-extrabold border ${getSuitabilityBadgeClass(
                              s.suitabilityClass
                            )}`}
                          >
                            {s.compositePriorityScore.toFixed(1)}
                          </span>
                          <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                            {s.suitabilityClass}
                          </div>
                        </td>
                        <td
                          className="py-2.5 px-2.5 xl:px-3 whitespace-nowrap"
                          title={s.recommendation.type}
                        >
                          <div
                            className={`inline-flex items-center gap-1.5 font-bold ${getStructureTextClass(
                              s.recommendation.type
                            )}`}
                          >
                            <span
                              className={`no-print w-2 h-2 rounded-full shrink-0 ${getStructureDotClass(
                                s.recommendation.type
                              )}`}
                            />
                            <span>{shortStruct}</span>
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                            Aturan {s.recommendation.ruleId}
                          </div>
                        </td>
                        <td className="py-2.5 px-2.5 xl:px-3 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-200 whitespace-nowrap">
                          {s.metrics.estimatedRechargeM3Year.toLocaleString('id-ID')}
                        </td>
                        <td className="py-2.5 px-2.5 xl:px-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-300 whitespace-nowrap">
                          {s.metrics.distanceToWaterMeters.toLocaleString('id-ID')} m
                        </td>
                        <td className="py-2.5 px-2 xl:px-2.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono tabular-nums font-bold border ${
                              doneCount === 3
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-400'
                                : 'bg-amber-50 text-amber-800 border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300'
                            }`}
                          >
                            {doneCount === 3 ? (
                              <CheckCircle2 className="w-3 h-3 no-print" />
                            ) : (
                              <AlertTriangle className="w-3 h-3 no-print" />
                            )}
                            {doneCount}/3
                          </span>
                        </td>
                        <td className="no-print py-2 px-2.5 xl:px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => focusSiteOnMap(s.id)}
                              className="min-h-[38px] lg:min-h-[30px] px-2.5 py-1 rounded-lg bg-cyan-50 dark:bg-cyan-500/15 hover:bg-cyan-100 dark:hover:bg-cyan-500/25 text-cyan-800 dark:text-cyan-300 border border-cyan-500/35 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                              title={`Lihat ${s.id} di Peta Interaktif`}
                            >
                              <MapPin className="w-3 h-3" />
                              <span>Peta</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleComparisonSite(s.id)}
                              className={`min-h-[38px] min-w-[38px] lg:min-h-[30px] lg:min-w-[30px] rounded-lg border inline-flex items-center justify-center transition-colors ${
                                isCompared
                                  ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 hover:border-cyan-500/50'
                              }`}
                              title="Bandingkan titik ini"
                              aria-label={`Bandingkan ${s.id}`}
                            >
                              <GitCompare className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPrintSiteId(s.id)}
                              className="min-h-[38px] min-w-[38px] lg:min-h-[30px] lg:min-w-[30px] rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 hover:border-cyan-500/50 inline-flex items-center justify-center transition-colors"
                              title="Cetak lembar ringkasan teknis lokasi"
                              aria-label={`Cetak ringkasan ${s.id}`}
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Print & Screen Disclaimer */}
      <div className="p-4 rounded-xl border border-amber-500/45 bg-amber-50 dark:bg-amber-500/10 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2.5 print-avoid-break">
        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 no-print" />
        <p className="leading-relaxed">
          <strong>Disclaimer Teknis Perencanaan:</strong> Seluruh titik rekomendasi dalam tabel ini
          merupakan keluaran pemodelan geospasial MAR-SMART sebagai dasar perencanaan konservasi air
          tanah daerah Kabupaten Pati. Konstruksi fisik wajib didahului verifikasi lapangan
          menyeluruh (uji kapasitas infiltrasi, survei kondisi &amp; geometri akuifer, serta uji
          kuantitas dan kualitas sumber air baku).
        </p>
      </div>

      {/* Official Print Sign-off Footer */}
      <div className="hidden print-only pt-3 mt-3 border-t border-slate-400 text-[8.5pt] print-avoid-break">
        <div className="flex items-end justify-between gap-6">
          <div className="print-muted max-w-xl">
            Dihasilkan secara otomatis oleh Sistem Pendukung Keputusan Geospasial{' '}
            <strong>MAR-SMART v1.0</strong> • Integrasi 6 Peta Tematik Fisik, 3 Indeks Citra Satelit
            Landsat 8 OLI/TIRS, dan Data Kekeringan BPBD Kabupaten Pati.
          </div>
          <div className="text-center min-w-[200px]">
            <div className="print-muted">Diverifikasi oleh Tim Teknis Hidrogeologi,</div>
            <div className="h-10 border-b border-slate-500 mt-2" />
            <div className="text-[7.5pt] print-muted mt-0.5">Nama / NIP / Instansi</div>
          </div>
        </div>
      </div>
    </div>
  );
};
