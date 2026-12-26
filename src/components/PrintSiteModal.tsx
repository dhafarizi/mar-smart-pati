import React, { useEffect } from 'react';
import { X, Printer, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useScenarioStatus } from '../hooks/useScenarioStatus';
import { PARAMETER_METADATA } from '../utils/scoring';

export const PrintSiteModal: React.FC = () => {
  const { printSiteId, setPrintSiteId, sites, verifications, weights, physicalRatio } = useApp();
  const scenario = useScenarioStatus();

  useEffect(() => {
    if (!printSiteId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPrintSiteId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [printSiteId, setPrintSiteId]);

  if (!printSiteId) return null;
  const site = sites.find((s) => s.id === printSiteId);
  if (!site) return null;

  const verification = verifications[site.id] ?? site.defaultVerification;
  const verifyCount = [
    verification.infiltrationTest,
    verification.aquiferSurvey,
    verification.waterQualityQuantityTest,
  ].filter(Boolean).length;

  const printDate = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div
      className="fixed inset-0 z-[2100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in print-reset-layout"
      onClick={(e) => {
        if (e.target === e.currentTarget) setPrintSiteId(null);
      }}
    >
      <div className="w-full max-w-3xl max-h-[92dvh] sm:max-h-[90dvh] flex flex-col rounded-t-2xl sm:rounded-2xl border-t sm:border border-slate-300 dark:border-slate-700 bg-white text-slate-900 shadow-2xl overflow-hidden max-sm:animate-slide-in-up sm:animate-scale-in print-reset-layout">
        {/* Top Action Bar (hidden on print) */}
        <div className="no-print px-4 sm:px-5 py-3 bg-slate-100 border-b border-slate-300 flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <span className="text-xs font-bold text-slate-800 truncate block">
              Pratinjau Cetak — {site.id} ({site.village})
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[40px] lg:min-h-[34px] px-3 sm:px-3.5 py-1.5 rounded-xl lg:rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5 shrink-0" />
              <span>Cetak / PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setPrintSiteId(null)}
              className="min-h-[40px] min-w-[40px] lg:min-h-[34px] lg:min-w-[34px] rounded-xl lg:rounded-lg inline-flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors"
              title="Tutup pratinjau cetak (Esc)"
              aria-label="Tutup pratinjau cetak"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Technical Sheet */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-4 text-slate-900 print-reset-layout print-sheet print-page-portrait">
          {/* Official Document Header */}
          <div className="border-b-2 border-slate-900 print-ink pb-3.5 flex items-start justify-between gap-4 print-avoid-break">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-600 print-muted">
                LEMBAR RINGKASAN TEKNIS • SPK GEOSPASIAL MAR-SMART KABUPATEN PATI
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5 leading-snug">
                {site.id} — {site.name}
              </h1>
              <p className="text-xs text-slate-700 mt-1">
                Desa <strong>{site.village}</strong>, Kecamatan <strong>{site.district}</strong>,
                Kabupaten Pati, Jawa Tengah • <strong>{site.catZone}</strong>
              </p>
              <p className="text-[11px] font-mono tabular-nums text-slate-600 print-muted mt-0.5">
                Koordinat: {site.lat.toFixed(5)}° LS, {site.lng.toFixed(5)}° BT (Datum WGS 84 / EPSG:4326)
              </p>
            </div>
            <div className="text-right shrink-0 font-mono tabular-nums">
              <div className="text-xs font-extrabold px-2.5 py-1 rounded border-2 border-slate-900 bg-slate-900 text-white print-invert inline-block">
                PERINGKAT #{site.rank} / {sites.length}
              </div>
              <div className="text-[10px] text-slate-600 print-muted mt-1">
                Dok: DOC-{site.id}
              </div>
              <div className="text-[10px] text-slate-600 print-muted">
                Skenario: {scenario.label} ({physicalRatio}:{100 - physicalRatio})
              </div>
              <div className="text-[10px] text-slate-600 print-muted">Tanggal: {printDate}</div>
            </div>
          </div>

          {/* 3 Main Quantitative Score Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-3 print-avoid-break">
            <div className="p-3 rounded-lg border border-slate-400 print-fill">
              <div className="text-[10px] uppercase font-bold text-slate-600 print-muted">
                1. Indeks Kelayakan Fisik ({physicalRatio}%)
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums mt-0.5 text-slate-900">
                {site.physicalSuitabilityIndex.toFixed(1)}{' '}
                <span className="text-xs font-semibold text-slate-500">/ 100</span>
              </div>
              <div className="text-xs font-bold text-slate-800 mt-0.5">
                Kelas: {site.physicalSuitabilityClass}
              </div>
            </div>

            <div className="p-3 rounded-lg border border-slate-400 print-fill">
              <div className="text-[10px] uppercase font-bold text-slate-600 print-muted">
                2. Indeks Urgensi Kekeringan ({100 - physicalRatio}%)
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums mt-0.5 text-slate-900">
                {site.droughtUrgencyIndex.toFixed(1)}{' '}
                <span className="text-xs font-semibold text-slate-500">/ 100</span>
              </div>
              <div className="text-xs text-slate-700 mt-0.5">Acuan BPBD 6 Nov 2026</div>
            </div>

            <div className="p-3 rounded-lg border-2 border-slate-900 print-ink bg-slate-50 print-fill">
              <div className="text-[10px] uppercase font-bold text-slate-700">
                3. Skor Prioritas Komposit
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 mt-0.5">
                {site.compositePriorityScore.toFixed(1)}{' '}
                <span className="text-xs font-semibold text-slate-500">/ 100</span>
              </div>
              <div className="text-xs font-bold text-slate-900 mt-0.5">
                {site.suitabilityClass} •{' '}
                <span className="font-mono tabular-nums">
                  {site.metrics.estimatedRechargeM3Year.toLocaleString('id-ID')} m³/thn
                </span>
              </div>
            </div>
          </div>

          {/* Structure Recommendation Block */}
          <div className="p-3.5 rounded-lg border border-slate-400 bg-slate-50/80 print-fill print-avoid-break">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600 print-muted">
                Rekomendasi Struktur Konservasi &amp; Imbuhan Buatan
              </div>
              <span className="font-mono tabular-nums text-[10px] font-bold px-2 py-0.5 rounded border border-slate-400">
                Aturan Keputusan {site.recommendation.ruleId}
              </span>
            </div>
            <div className="text-base font-extrabold text-slate-900 mt-0.5">
              {site.recommendation.type}
            </div>
            <p className="text-xs text-slate-800 mt-1 leading-relaxed">
              <strong>Alasan Teknis:</strong> {site.recommendation.technicalRationale}
            </p>
            <div className="mt-2 pt-2 border-t border-slate-300 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-700">
              <div>
                <strong>Estimasi Unit &amp; Biaya Indikatif:</strong>{' '}
                {site.recommendation.estimatedUnitCostLabel}
              </div>
              <div>
                <strong>Faktor Kunci:</strong> {site.recommendation.keyDrivers.join(' • ')}
              </div>
            </div>
            <p className="text-[11px] text-slate-700 mt-1.5">
              <strong>Operasi &amp; Pemeliharaan:</strong> {site.recommendation.maintenanceNote}
            </p>
          </div>

          {/* Two-Column Technical Tables */}
          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-4 text-xs print-avoid-break">
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                A. Karakteristik Biofisik &amp; Sumber Air
              </h3>
              <table className="w-full border border-slate-400">
                <tbody>
                  <tr>
                    <td className="p-1.5 bg-slate-100 print-fill font-semibold border border-slate-400 w-32">
                      Litologi
                    </td>
                    <td className="p-1.5 border border-slate-400">{site.metrics.lithology}</td>
                  </tr>
                  <tr>
                    <td className="p-1.5 bg-slate-100 print-fill font-semibold border border-slate-400">
                      Akuifer
                    </td>
                    <td className="p-1.5 border border-slate-400">
                      {site.metrics.aquiferProductivity}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-1.5 bg-slate-100 print-fill font-semibold border border-slate-400">
                      Jenis Tanah
                    </td>
                    <td className="p-1.5 border border-slate-400">{site.metrics.soilType}</td>
                  </tr>
                  <tr>
                    <td className="p-1.5 bg-slate-100 print-fill font-semibold border border-slate-400">
                      Lereng &amp; Hujan
                    </td>
                    <td className="p-1.5 border border-slate-400 font-mono tabular-nums">
                      {site.metrics.slopePercent.toFixed(1)}% •{' '}
                      {site.metrics.rainfallMmYear.toLocaleString('id-ID')} mm/thn
                    </td>
                  </tr>
                  <tr>
                    <td className="p-1.5 bg-slate-100 print-fill font-semibold border border-slate-400">
                      Sumber Air
                    </td>
                    <td className="p-1.5 border border-slate-400">
                      {site.metrics.nearestWaterSource} (
                      <span className="font-mono tabular-nums font-semibold">
                        {site.metrics.distanceToWaterMeters.toLocaleString('id-ID')} m
                      </span>
                      )
                    </td>
                  </tr>
                  <tr>
                    <td className="p-1.5 bg-slate-100 print-fill font-semibold border border-slate-400">
                      Indeks Landsat 8
                    </td>
                    <td className="p-1.5 border border-slate-400 font-mono tabular-nums text-[11px]">
                      Rekahan {site.metrics.lineamentKmPerKm2.toFixed(2)} km/km² • Lempung{' '}
                      {site.metrics.clayMineralRatioValue.toFixed(2)} • C={site.metrics.runoffCoefficient}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-1.5 bg-slate-100 print-fill font-semibold border border-slate-400">
                      Cakupan Layanan
                    </td>
                    <td className="p-1.5 border border-slate-400 font-mono tabular-nums">
                      ±{site.metrics.villagesServed} desa terdampak sekitar
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                B. Rincian Skor &amp; Bobot 9 Parameter
              </h3>
              <table className="w-full border border-slate-400">
                <thead>
                  <tr className="bg-slate-100 print-fill">
                    <th className="px-2 py-1 border border-slate-400 text-left">Parameter</th>
                    <th className="px-2 py-1 border border-slate-400 text-right">Bobot</th>
                    <th className="px-2 py-1 border border-slate-400 text-right">Skor</th>
                  </tr>
                </thead>
                <tbody>
                  {PARAMETER_METADATA.map((m) => (
                    <tr key={m.key}>
                      <td className="px-2 py-1 border border-slate-400">
                        {m.shortLabel}{' '}
                        <span className="text-[10px] text-slate-500 print-muted">
                          ({m.category === 'Landsat 8 OLI/TIRS' ? 'L8' : 'Fisik'})
                        </span>
                      </td>
                      <td className="px-2 py-1 border border-slate-400 font-mono tabular-nums text-right">
                        {weights[m.key]}%
                      </td>
                      <td className="px-2 py-1 border border-slate-400 font-mono tabular-nums font-bold text-right">
                        {site.parameterScores[m.key]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mandatory Field Verification Box */}
          <div className="p-3.5 rounded-lg border-2 border-slate-900 print-ink bg-amber-50/70 print-fill text-xs print-avoid-break">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="font-extrabold text-slate-900 flex items-center gap-1.5 uppercase tracking-wide text-[11px]">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                Status &amp; Prasyarat Wajib Verifikasi Lapangan ({verifyCount}/3 Terpenuhi)
              </div>
              {(verification.updatedBy || verification.updatedAt) && (
                <span className="font-mono tabular-nums text-[10px] text-slate-600 print-muted">
                  Update: {verification.updatedBy ?? '-'} ({verification.updatedAt ?? '-'})
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2 font-medium">
              {(
                [
                  ['Uji Kapasitas Infiltrasi Tanah', verification.infiltrationTest],
                  ['Survei Geometri & Kondisi Akuifer', verification.aquiferSurvey],
                  ['Uji Kuantitas & Kualitas Air Baku', verification.waterQualityQuantityTest],
                ] as const
              ).map(([label, checked]) => (
                <div
                  key={label}
                  className="p-2 rounded border border-slate-400 bg-white flex items-center gap-2"
                >
                  <span className="font-mono font-extrabold text-xs">
                    {checked ? '[✓]' : '[ ]'}
                  </span>
                  <span className="text-[11px] leading-tight">{label}</span>
                </div>
              ))}
            </div>

            <p className="text-[10.5px] text-slate-800 leading-relaxed">
              <strong>Pernyataan Batasan Teknis:</strong> Lembar ringkasan ini dihasilkan oleh
              MAR-SMART sebagai instrumen penyaringan awal konservasi air tanah daerah Kabupaten
              Pati. Penyusunan DED dan pelaksanaan konstruksi fisik wajib didahului ketiga uji
              verifikasi lapangan di atas oleh tenaga ahli hidrogeologi berwenang.
            </p>
          </div>

          {/* Print Signature Block */}
          <div className="hidden print-only pt-3 border-t border-slate-400 text-[8.5pt] print-avoid-break">
            <div className="grid grid-cols-2 gap-8">
              <div>
                <div className="font-semibold">Catatan Konteks Kekeringan Desa:</div>
                <p className="print-muted mt-0.5">{site.droughtNotes}</p>
              </div>
              <div className="text-center">
                <div className="print-muted">Mengetahui / Tim Verifikasi Lapangan,</div>
                <div className="h-11 border-b border-slate-600 mt-2 max-w-[220px] mx-auto" />
                <div className="text-[7.5pt] print-muted mt-0.5">
                  Pejabat Perencana / Hidrogeolog • Tanggal Survei
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
