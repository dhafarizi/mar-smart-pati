import React, { useState } from 'react';
import {
  BookOpen,
  Database,
  Satellite,
  Layers,
  Cpu,
  ClipboardCheck,
  ArrowRight,
  ArrowDown,
  AlertTriangle,
  FlaskConical,
  ShieldCheck,
} from 'lucide-react';
import { PARAMETER_METADATA } from '../utils/scoring';

interface WorkflowStage {
  id: number;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  accentClass: string;
  inputs: string[];
  process: string;
  outputs: string[];
}

const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 1,
    title: 'Input Peta Tematik & Citra Landsat 8',
    subtitle: 'Akuisisi 6 Layer Fisik + 3 Parameter Satelit',
    icon: <Database className="w-5 h-5" />,
    accentClass: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400',
    inputs: [
      'Peta Geologi & Hidrogeologi CAT Kudus & Pati-Rembang (ESDM/PATGTL)',
      'Peta Tanah BBSDLP, DEMNAS BIG 8,25 m, Curah Hujan CHIRPS/BMKG, Jaringan Sungai RBI',
      'Citra Landsat 8 OLI/TIRS Collection 2 Level-2 (bebas awan musim kemarau & peralihan)',
    ],
    process:
      'Harmonisasi sistem koordinat proyeksi (WGS 84 / UTM Zone 49S), pemotongan batas administrasi Kabupaten Pati, dan koreksi radiometrik citra satelit.',
    outputs: ['9 Layer Raster/Vektor Terstandarisasi (Resolusi 30 m)'],
  },
  {
    id: 2,
    title: 'Ekstraksi Indeks & Klasifikasi',
    subtitle: 'Skoring Standar (0–100) & Indeks Spektral',
    icon: <Satellite className="w-5 h-5" />,
    accentClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    inputs: [
      'Band 6 (SWIR1) & Band 7 (SWIR2) untuk Clay Mineral Ratio',
      'Band 8 (PAN) & Band 5 (NIR) dengan directional Sobel filter untuk Lineament Density',
      'NDVI, NDBI, tutupan lahan, & slope untuk estimasi Runoff Potential (SCS-CN)',
    ],
    process:
      'Setiap parameter direklasifikasi ke dalam skala kesesuaian terstandardisasi (0–100) berdasarkan literatur hidrogeologi MAR internasional dan karakteristik akuifer Jawa Tengah.',
    outputs: ['9 Peta Skor Kesesuaian Parameter', 'Data Sebaran 85 Desa Kekeringan BPBD (6 Nov 2026)'],
  },
  {
    id: 3,
    title: 'Weighted Overlay & Skoring Urgensi',
    subtitle: 'Integrasi MCDA Fisik (60%) + Kekeringan (40%)',
    icon: <Layers className="w-5 h-5" />,
    accentClass: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
    inputs: [
      'Indeks Kelayakan Fisik MAR (hasil Weighted Linear Combination 9 parameter)',
      'Indeks Urgensi Kekeringan Desa (frekuensi droping BPBD, jumlah desa terdampak/kecamatan)',
    ],
    process:
      'Penggabungan spasial kelayakan hidrogeologi dengan prioritas kebutuhan sosial-kebencanaan sehingga lokasi terpilih layak secara fisik sekaligus tepat sasaran bagi desa paling terdampak.',
    outputs: ['Peta Zonasi Kesesuaian MAR', '18 Titik Kandidat Prioritas Berperingkat'],
  },
  {
    id: 4,
    title: 'Rekomendasi Jenis Struktur Resapan',
    subtitle: 'Rule-Based Decision Logic Berbasis Parameter Fisik',
    icon: <Cpu className="w-5 h-5" />,
    accentClass: 'bg-violet-500/15 text-violet-600 dark:text-violet-400',
    inputs: [
      'Kemiringan Lereng (%), Rasio Lempung SWIR1/SWIR2, Kepadatan Rekahan (km/km²), Koefisien Limpasan, dan Jarak Sumber Air (m)',
    ],
    process:
      'Mesin aturan deterministik (R-01 s.d. R-04) mencocokkan karakteristik fisik lokasi untuk merekomendasikan Infiltration Basin, Sumur Resapan (Recharge Well), Check Dam, atau Embung Resapan.',
    outputs: ['Saran Struktur Resapan Spesifik Lokasi', 'Estimasi Potensi Imbuhan & Rasional Teknis'],
  },
  {
    id: 5,
    title: 'Verifikasi Lapangan (Wajib Pra-Konstruksi)',
    subtitle: 'Validasi Hidrogeologi & Kualitas Air Baku',
    icon: <ClipboardCheck className="w-5 h-5" />,
    accentClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
    inputs: ['Daftar Titik Prioritas Terpilih + Checklist Verifikasi Lapangan'],
    process:
      'Sebelum DED dan konstruksi fisik, tim teknis wajib melaksanakan uji kapasitas infiltrasi (double-ring infiltrometer), survei geolistrik/sumur uji akuifer, serta uji debit & kualitas air baku (TSS, TDS, mikrobiologi).',
    outputs: ['Keputusan Layak Konstruksi (DED)', 'Program Konservasi Air Tanah Daerah Pati'],
  },
];

const StageInspector: React.FC<{ stage: WorkflowStage }> = ({ stage }) => (
  <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in">
    <div>
      <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400 mb-2">
        Masukan (Input)
      </div>
      <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
        {stage.inputs.map((inp) => (
          <li key={inp}>{inp}</li>
        ))}
      </ul>
    </div>
    <div>
      <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-2">
        Proses Pemodelan
      </div>
      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{stage.process}</p>
    </div>
    <div>
      <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-2">
        Keluaran (Output)
      </div>
      <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
        {stage.outputs.map((out) => (
          <li key={out}>{out}</li>
        ))}
      </ul>
    </div>
  </div>
);

export const MethodologyPage: React.FC = () => {
  const [activeStageId, setActiveStageId] = useState<number>(1);
  const activeStage = WORKFLOW_STAGES.find((s) => s.id === activeStageId) ?? WORKFLOW_STAGES[0];

  return (
    <div className="p-4 sm:p-5 lg:p-6 space-y-5 max-w-[1440px] mx-auto animate-fade-in">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-50 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-400 border border-cyan-500/40 dark:border-cyan-500/30 mb-1.5">
          <BookOpen className="w-3 h-3" />
          Dokumentasi Ilmiah &amp; Transparansi Model
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Metodologi Pemodelan, Formula Landsat 8 &amp; Metadata
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
          Kerangka ilmiah MAR-SMART dalam memadukan pemodelan spasial Multi-Criteria Decision
          Analysis (MCDA), penginderaan jauh Landsat 8, dan data kebencanaan BPBD Kabupaten Pati.
        </p>
      </div>

      {/* Interactive Workflow Diagram */}
      <div className="p-4 sm:p-5 rounded-2xl border border-slate-300/85 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-sm dark:shadow-none space-y-5">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Diagram Alir Interaktif Tahapan Pemodelan MAR-SMART
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Ketuk setiap tahapan untuk melihat rincian masukan, proses komputasi, dan keluaran
            teknis.
          </p>
        </div>

        {/* MOBILE & TABLET (< lg): Vertical Flow with Downward Arrows & Inline Inspector */}
        <div className="lg:hidden flex flex-col">
          {WORKFLOW_STAGES.map((stage, idx) => {
            const selected = stage.id === activeStageId;
            return (
              <React.Fragment key={stage.id}>
                <button
                  type="button"
                  onClick={() => setActiveStageId(stage.id)}
                  aria-expanded={selected}
                  className={`w-full min-h-[60px] text-left p-3.5 sm:p-4 rounded-2xl border transition-all flex items-start gap-3 ${
                    selected
                      ? 'bg-slate-900 text-white dark:bg-slate-800 border-cyan-500 shadow-glow'
                      : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-cyan-500/50'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${stage.accentClass}`}
                  >
                    {stage.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs sm:text-sm font-bold leading-snug ${
                          selected ? 'text-white' : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {stage.title}
                      </span>
                      <span className="font-mono tabular-nums text-[10px] font-bold opacity-70 shrink-0">
                        0{stage.id}
                      </span>
                    </div>
                    <div
                      className={`text-[11px] mt-0.5 leading-relaxed ${
                        selected ? 'text-slate-300' : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {stage.subtitle}
                    </div>
                  </div>
                </button>

                {selected && (
                  <div className="mt-2.5">
                    <StageInspector stage={stage} />
                  </div>
                )}

                {idx < WORKFLOW_STAGES.length - 1 && (
                  <div className="py-2 flex justify-center text-cyan-600 dark:text-cyan-400" aria-hidden="true">
                    <ArrowDown className="w-4 h-4" />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* DESKTOP (lg+): Horizontal 5-Column Flow with Right Arrows */}
        <div className="hidden lg:grid lg:grid-cols-5 gap-3">
          {WORKFLOW_STAGES.map((stage, idx) => {
            const selected = stage.id === activeStageId;
            return (
              <div key={stage.id} className="relative flex items-center">
                <button
                  type="button"
                  onClick={() => setActiveStageId(stage.id)}
                  className={`w-full h-full text-left p-4 rounded-2xl border transition-all ${
                    selected
                      ? 'bg-slate-900 text-white dark:bg-slate-800 border-cyan-500 shadow-glow'
                      : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-cyan-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${stage.accentClass}`}
                    >
                      {stage.icon}
                    </div>
                    <span className="font-mono tabular-nums text-[11px] font-bold opacity-65">
                      TAHAP 0{stage.id}
                    </span>
                  </div>
                  <div
                    className={`text-xs font-bold leading-snug ${
                      selected ? 'text-white' : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {stage.title}
                  </div>
                  <div
                    className={`text-[11px] mt-1 leading-relaxed ${
                      selected ? 'text-slate-300' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {stage.subtitle}
                  </div>
                </button>
                {idx < WORKFLOW_STAGES.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-slate-400 absolute -right-3.5 z-10 pointer-events-none" />
                )}
              </div>
            );
          })}
        </div>

        {/* Desktop Active Stage Inspector */}
        <div className="hidden lg:block">
          <StageInspector stage={activeStage} />
        </div>
      </div>

      {/* Mathematical & Remote Sensing Formulas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-300/85 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-sm dark:shadow-none space-y-4">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Formulasi Weighted Overlay &amp; Prioritas Komposit
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
              <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                1. Indeks Kelayakan Fisik MAR (WLC — Weighted Linear Combination)
              </div>
              <div className="font-mono text-cyan-800 dark:text-cyan-300 text-xs bg-white dark:bg-slate-900 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 overflow-x-auto">
                IKF = Σ (wᵢ / 100) × Sᵢ , untuk i = 1..9 dan Σ wᵢ = 100%
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1.5">
                Di mana Sᵢ adalah skor kesesuaian terstandardisasi (0–100) untuk parameter ke-i dan
                wᵢ adalah bobot relatif MCDA.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
              <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                2. Skor Prioritas Komposit Alokasi MAR
              </div>
              <div className="font-mono text-emerald-800 dark:text-emerald-300 text-xs bg-white dark:bg-slate-900 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 overflow-x-auto">
                SPK = α × IKF + (1 − α) × IUK
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1.5">
                Default α = 0,60 (60% Kelayakan Fisik MAR : 40% Indeks Urgensi Kekeringan Desa IUK).
                Nilai α dapat disimulasikan langsung pada modul Simulator MCDA.
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-slate-300/85 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-sm dark:shadow-none space-y-4">
          <div className="flex items-center gap-2">
            <Satellite className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Ekstraksi 3 Parameter Kunci dari Citra Landsat 8 OLI/TIRS
            </h3>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="font-bold text-slate-900 dark:text-white">
                  A. Kandungan Lempung Permukaan (Clay Mineral Ratio)
                </span>
                <span className="font-mono text-[11px] text-amber-700 dark:text-amber-400">
                  Band 6 / Band 7
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Rasio reflektansi <code>SWIR1 (1,57–1,65 µm) / SWIR2 (2,11–2,29 µm)</code> mendeteksi
                absorpsi gugus hidroksil (Al–OH) pada mineral lempung. Nilai rasio sedang–tinggi (&ge;
                1,35) hingga tinggi (&ge; 1,50) mengindikasikan tanah berlempung dengan infiltrasi
                permukaan lambat sehingga mengarahkan tipe Embung Resapan atau Sumur Resapan dalam.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="font-bold text-slate-900 dark:text-white">
                  B. Zona Rekahan Batuan (Lineament Density)
                </span>
                <span className="font-mono text-[11px] text-rose-600 dark:text-rose-400">
                  B8 PAN + B5 NIR
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Deteksi kelurusan struktur geologi menggunakan filter direksional (0°, 45°, 90°,
                135°) dan kerapatan panjang kelurusan per satuan luas (<code>ΣL / A</code>,
                km/km²). Kepadatan tinggi mencerminkan porositas sekunder yang ideal untuk injeksi
                akuifer tertekan/rekahan.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="font-bold text-slate-900 dark:text-white">
                  C. Potensi Limpasan Hujan (Runoff Potential)
                </span>
                <span className="font-mono text-[11px] text-violet-700 dark:text-violet-400">
                  NDVI / NDBI + SCS-CN
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Kombinasi indeks vegetasi <code>NDVI = (B5−B4)/(B5+B4)</code>, indeks lahan terbangun
                <code> NDBI = (B6−B5)/(B6+B5)</code>, tekstur tanah, dan kemiringan lereng dalam
                model Curve Number (SCS-CN) untuk memetakan volume limpasan musim hujan yang dapat
                dipanen.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Metadata Table of All 9 Parameters */}
      <div className="rounded-2xl border border-slate-300/85 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-sm dark:shadow-none overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Katalog Metadata 9 Parameter Spasial MAR-SMART
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Sumber data rujukan, satuan pengukuran, dan peran masing-masing parameter dalam model
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-100/90 dark:bg-slate-950/60 border-b border-slate-300/85 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                <th className="py-3 px-3 sm:px-4 text-left font-bold">No</th>
                <th className="py-3 px-3 sm:px-4 text-left font-bold min-w-[200px]">
                  Parameter Spasial
                </th>
                <th className="py-3 px-3 sm:px-4 text-left font-bold">Kategori</th>
                <th className="py-3 px-3 sm:px-4 text-left font-bold min-w-[160px]">
                  Sumber Data / Band
                </th>
                <th className="py-3 px-3 sm:px-4 text-left font-bold">Satuan / Indikator</th>
                <th className="py-3 px-3 sm:px-4 text-right font-bold">Bobot Default</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {PARAMETER_METADATA.map((meta, idx) => (
                <tr key={meta.key} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-3 sm:px-4 font-mono tabular-nums text-slate-500">
                    {idx + 1}
                  </td>
                  <td className="py-3 px-3 sm:px-4">
                    <div className="font-bold text-slate-900 dark:text-white">{meta.label}</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 max-w-md">
                      {meta.description}
                    </div>
                  </td>
                  <td className="py-3 px-3 sm:px-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        meta.category === 'Landsat 8 OLI/TIRS'
                          ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-400 border border-emerald-500/30'
                          : 'bg-cyan-50 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-400 border border-cyan-500/30'
                      }`}
                    >
                      {meta.category}
                    </span>
                  </td>
                  <td className="py-3 px-3 sm:px-4 text-slate-700 dark:text-slate-300">
                    {meta.source}
                  </td>
                  <td className="py-3 px-3 sm:px-4 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                    {meta.unit}
                  </td>
                  <td className="py-3 px-3 sm:px-4 text-right font-mono tabular-nums font-bold text-cyan-700 dark:text-cyan-400">
                    {meta.defaultWeight}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official Team Note & Mandatory Field Verification Disclaimer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 sm:p-5 rounded-2xl border border-amber-500/45 bg-amber-50 dark:bg-amber-500/10 space-y-2">
          <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-bold text-sm">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Batasan Sistem &amp; Kewajiban Verifikasi Lapangan
          </div>
          <p className="text-xs text-amber-950/90 dark:text-amber-100/90 leading-relaxed">
            MAR-SMART dirancang sebagai <strong>dasar perencanaan konservasi air tanah daerah</strong>{' '}
            untuk mempercepat penyaringan lokasi prioritas imbuhan air tanah di Kabupaten Pati.
            Implementasi konstruksi fisik di lapangan tetap wajib didahului oleh{' '}
            <strong>verifikasi lapangan menyeluruh</strong>, meliputi: (1) uji kapasitas infiltrasi
            tanah setempat, (2) survei geofisika/bor guna memastikan geometri &amp; kondisi akuifer,
            serta (3) analisis kuantitas debit musiman dan kualitas air baku sesuai baku mutu.
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-slate-300/85 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-sm dark:shadow-none space-y-2">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
            <ShieldCheck className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
            Catatan Tim Penyusun &amp; Integrasi Data Operasional
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Purwarupa ini dibangun dengan arsitektur data modular (<code>src/data/</code> &amp;{' '}
            <code>src/services/</code>) menggunakan datum spasial <strong>WGS 84 (EPSG:4326)</strong>.
            Data simulasi Kabupaten Pati (85 desa terdampak pada 11 kecamatan, CAT Kudus &amp; CAT
            Pati-Rembang) dapat langsung disubstitusi dengan hasil ekspor GeoJSON dari{' '}
            <strong>QGIS / Google Earth Engine (GEE)</strong> atau dihubungkan ke API{' '}
            <strong>Python FastAPI + PostGIS</strong> untuk operasional dinas.
          </p>
        </div>
      </div>
    </div>
  );
};
