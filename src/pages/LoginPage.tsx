import React, { useState } from 'react';
import {
  Droplets,
  Layers,
  ShieldCheck,
  Microscope,
  Presentation,
  ArrowRight,
  Lock,
  Mail,
  Sun,
  Moon,
  MapPin,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types/mar';

export const LoginPage: React.FC = () => {
  const { loginAsRole, theme, toggleTheme, addToast } = useApp();
  const [email, setEmail] = useState('perencana@bappeda.patikab.go.id');
  const [password, setPassword] = useState('••••••••••••');
  const [selectedRole, setSelectedRole] = useState<UserRole>('planner');

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      addToast({
        type: 'warning',
        title: 'Lengkapi kredensial',
        description: 'Masukkan email dan kata sandi, atau gunakan Akses Cepat Demo 1-Klik.',
      });
      return;
    }
    loginAsRole(selectedRole, email);
  };

  return (
    <div className="min-h-[100dvh] w-full overflow-x-hidden flex flex-col lg:flex-row bg-slate-100 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Left Panel (Desktop lg+ only): Thematic Topographic & Aquifer Visual of Kabupaten Pati */}
      <div className="hidden lg:flex relative lg:w-[55%] xl:w-[58%] overflow-hidden bg-[#070D1A] text-white p-8 xl:p-12 flex-col justify-between lg:min-h-[100dvh]">
        {/* Background Atmospheric Gradients */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-cyan-500/20 blur-3xl" />
          <div className="absolute bottom-0 right-0 w-[440px] h-[440px] rounded-full bg-emerald-500/15 blur-3xl" />
          <div className="absolute inset-0 opacity-[0.12] mar-dot-grid" />
        </div>

        {/* Custom Thematic SVG Map Visual: CAT Kudus, CAT Pati-Rembang & Topographic Contours */}
        <svg
          className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
          viewBox="0 0 900 760"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
        >
          <path
            d="M-40 520 C 120 480, 210 560, 380 510 C 560 460, 690 540, 940 470"
            stroke="#06B6D4"
            strokeOpacity="0.22"
            strokeWidth="1.5"
          />
          <path
            d="M-40 565 C 140 525, 250 610, 420 555 C 600 500, 720 575, 940 515"
            stroke="#06B6D4"
            strokeOpacity="0.18"
            strokeWidth="1.2"
          />
          <path
            d="M-40 610 C 180 575, 290 645, 470 595 C 650 545, 760 620, 940 560"
            stroke="#10B981"
            strokeOpacity="0.2"
            strokeWidth="1.2"
          />
          <path
            d="M-40 240 C 170 290, 310 180, 500 220 C 690 260, 790 190, 940 240"
            stroke="#38BDF8"
            strokeOpacity="0.15"
            strokeWidth="1.2"
          />

          <path
            d="M115 390 L265 340 L375 365 L395 480 L345 585 L180 615 L105 535 Z"
            fill="url(#catKudusGrad)"
            stroke="#22D3EE"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          <path
            d="M375 365 L405 225 L575 235 L735 280 L760 445 L675 565 L485 595 L395 480 Z"
            fill="url(#catPatiGrad)"
            stroke="#10B981"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />

          <path
            d="M210 535 C 295 485, 365 445, 440 400 C 515 355, 555 315, 600 242"
            stroke="#38BDF8"
            strokeWidth="3"
            strokeLinecap="round"
            strokeOpacity="0.7"
          />
          <path
            d="M310 560 L375 445 M510 540 L485 375 M640 475 L545 335"
            stroke="#38BDF8"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeOpacity="0.45"
          />

          {[
            { cx: 215, cy: 525, c: '#10B981', label: 'MAR-PT-01' },
            { cx: 318, cy: 485, c: '#06B6D4', label: 'MAR-PT-02' },
            { cx: 525, cy: 365, c: '#06B6D4', label: 'MAR-PT-06' },
            { cx: 655, cy: 395, c: '#10B981', label: 'MAR-PT-05' },
            { cx: 590, cy: 495, c: '#8B5CF6', label: 'MAR-PT-04' },
            { cx: 458, cy: 472, c: '#F59E0B', label: 'MAR-PT-07' },
          ].map((node) => (
            <g key={node.label}>
              <circle cx={node.cx} cy={node.cy} r="14" fill={node.c} fillOpacity="0.16" />
              <circle cx={node.cx} cy={node.cy} r="5.5" fill={node.c} stroke="#070D1A" strokeWidth="2" />
            </g>
          ))}

          <text x="168" y="458" fill="#67E8F9" fontSize="12" fontWeight="600" letterSpacing="1.5" opacity="0.75">
            CAT KUDUS
          </text>
          <text x="515" y="318" fill="#6EE7B7" fontSize="12" fontWeight="600" letterSpacing="1.5" opacity="0.75">
            CAT PATI–REMBANG
          </text>

          <defs>
            <linearGradient id="catKudusGrad" x1="105" y1="340" x2="395" y2="615" gradientUnits="userSpaceOnUse">
              <stop stopColor="#06B6D4" stopOpacity="0.18" />
              <stop offset="1" stopColor="#0891B2" stopOpacity="0.04" />
            </linearGradient>
            <linearGradient id="catPatiGrad" x1="375" y1="225" x2="760" y2="595" gradientUnits="userSpaceOnUse">
              <stop stopColor="#10B981" stopOpacity="0.16" />
              <stop offset="1" stopColor="#3B82F6" stopOpacity="0.05" />
            </linearGradient>
          </defs>
        </svg>

        {/* Top Brand Header */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-500 flex items-center justify-center shadow-glow">
              <Droplets className="w-6 h-6 text-slate-950 stroke-[2.4]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight text-white">MAR-SMART</span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-semibold uppercase rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  v1.0 Pati
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Managed Aquifer Recharge — Spatial Modeling &amp; Allocation
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-700/80 text-xs text-slate-300 backdrop-blur">
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            Kabupaten Pati, Jawa Tengah
          </div>
        </div>

        {/* Center Hero Copy */}
        <div className="relative z-10 my-6 xl:my-10 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-medium mb-3.5">
            <Layers className="w-3.5 h-3.5" />
            Integrasi 9 Parameter Fisik &amp; Citra Landsat 8 OLI/TIRS
          </div>
          <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight text-white">
            Sistem Pendukung Keputusan Geospasial untuk{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">
              Imbuhan Air Tanah
            </span>{' '}
            Kabupaten Pati
          </h1>
          <p className="mt-3.5 text-sm sm:text-[15px] text-slate-300 leading-relaxed">
            Memetakan kelayakan fisik <span className="italic">Managed Aquifer Recharge</span>{' '}
            (MAR) dengan <span className="italic">Weighted Overlay</span> dan menyandingkannya
            dengan urgensi kekeringan desa guna merekomendasikan lokasi &amp; struktur resapan
            terbaik sejak musim hujan.
          </p>

          <div className="mt-6 xl:mt-8 grid grid-cols-3 gap-4">
            <div className="kpi-card p-4 rounded-2xl bg-slate-900/75 border border-slate-700/70 backdrop-blur-md">
              <div className="text-3xl font-extrabold font-mono tabular-nums text-amber-400">85</div>
              <div className="text-xs font-semibold text-slate-200 mt-0.5">Desa Terdampak</div>
              <div className="text-[10px] text-slate-400 mt-0.5">BPBD 6 Nov 2026</div>
            </div>
            <div className="kpi-card p-4 rounded-2xl bg-slate-900/75 border border-slate-700/70 backdrop-blur-md">
              <div className="text-3xl font-extrabold font-mono tabular-nums text-cyan-400">11</div>
              <div className="text-xs font-semibold text-slate-200 mt-0.5">Kecamatan Rawan</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Jaken s.d. Wedarijaksa</div>
            </div>
            <div className="kpi-card p-4 rounded-2xl bg-slate-900/75 border border-slate-700/70 backdrop-blur-md">
              <div className="text-3xl font-extrabold font-mono tabular-nums text-emerald-400">2</div>
              <div className="text-xs font-semibold text-slate-200 mt-0.5">Zona CAT Utama</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Kudus &amp; Pati-Rembang</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-900/75 border border-slate-700/70 backdrop-blur text-[11px] text-slate-300">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-slate-100">Catatan Perencanaan:</strong> MAR-SMART merupakan
            instrumen dasar perencanaan konservasi air tanah daerah. Implementasi konstruksi fisik
            tetap wajib melalui <strong>verifikasi lapangan</strong> (uji infiltrasi, survei kondisi
            akuifer, serta kuantitas &amp; kualitas sumber air baku).
          </p>
        </div>
      </div>

      {/* Right / Single Centered Column (HP & Tablet <lg + Desktop lg+) */}
      <div className="flex-1 flex flex-col justify-between p-4 sm:p-6 lg:p-8 xl:p-12 bg-slate-100 dark:bg-[#0B1120]">
        {/* Top Utility Row (Desktop only; on Mobile/Tablet integrated into banner) */}
        <div className="hidden lg:flex justify-end">
          <button
            type="button"
            onClick={toggleTheme}
            className="min-h-[36px] inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-300 hover:border-cyan-500/60 transition-colors shadow-sm dark:shadow-none"
            title="Ubah Tema Gelap / Terang"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                Mode Terang
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-cyan-700" />
                Mode Gelap
              </>
            )}
          </button>
        </div>

        <div className="w-full max-w-md mx-auto my-auto py-2 sm:py-4">
          {/* Compact MAR-SMART Summary Banner for Mobile & Tablet (< lg) */}
          <div className="lg:hidden mb-4 p-4 rounded-2xl bg-[#070D1A] text-white border border-slate-800 shadow-lg relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-cyan-500/20 blur-2xl pointer-events-none" />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-500 flex items-center justify-center shrink-0 shadow-glow">
                  <Droplets className="w-5 h-5 text-slate-950 stroke-[2.4]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-base font-extrabold tracking-tight text-white">
                      MAR-SMART
                    </span>
                    <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                      Pati
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 truncate">
                    SPK Geospasial Imbuhan Air Tanah
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                className="min-h-[40px] min-w-[40px] px-2.5 rounded-xl bg-slate-900/90 border border-slate-700 text-slate-200 inline-flex items-center justify-center gap-1.5 text-xs font-semibold shrink-0"
                title="Ubah Tema Gelap / Terang"
                aria-label="Ubah Tema Gelap / Terang"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-cyan-400" />
                )}
              </button>
            </div>

            <p className="relative z-10 mt-2.5 text-xs text-slate-300 leading-relaxed">
              Pemodelan <span className="text-cyan-300 font-semibold">9 parameter fisik &amp; Landsat 8</span>{' '}
              untuk alokasi titik resapan air tanah di Kabupaten Pati.
            </p>

            <div className="relative z-10 mt-3 pt-2.5 border-t border-slate-800 grid grid-cols-3 gap-2 text-center font-mono tabular-nums">
              <div>
                <span className="text-sm font-extrabold text-amber-400">85</span>
                <span className="block font-sans text-[10px] text-slate-400">Desa Kering</span>
              </div>
              <div>
                <span className="text-sm font-extrabold text-cyan-400">11</span>
                <span className="block font-sans text-[10px] text-slate-400">Kecamatan</span>
              </div>
              <div>
                <span className="text-sm font-extrabold text-emerald-400">2 CAT</span>
                <span className="block font-sans text-[10px] text-slate-400">Zona Akuifer</span>
              </div>
            </div>
          </div>

          {/* Login Card Wrapper on Mobile/Tablet */}
          <div className="p-4 sm:p-6 lg:p-0 rounded-2xl lg:rounded-none bg-white lg:bg-transparent dark:bg-slate-900/75 lg:dark:bg-transparent border border-slate-300/85 lg:border-0 dark:border-slate-800 shadow-sm lg:shadow-none">
            <div className="mb-4 sm:mb-5">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                Masuk ke Ruang Kerja SPK
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                Pilih <strong>Akses Cepat Demo (1-Klik)</strong> atau masuk dengan akun instansi.
              </p>
            </div>

            {/* 1-Click Demo Access Cards — immediately visible without scrolling */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                  Akses Cepat Demo (1-Klik)
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  RBAC Lokal
                </span>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => loginAsRole('planner')}
                  className="w-full min-h-[56px] group text-left p-3 sm:p-3.5 rounded-xl border border-slate-300/85 dark:border-slate-700/80 bg-slate-50/70 lg:bg-white dark:bg-slate-900/90 hover:border-cyan-500 dark:hover:border-cyan-400 hover:shadow-glow transition-all flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                      Perencana Daerah (BPBD / Bappeda)
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                      Akses penuh • Ubah bobot • Ekspor • Verifikasi
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => loginAsRole('researcher')}
                  className="w-full min-h-[56px] group text-left p-3 sm:p-3.5 rounded-xl border border-slate-300/85 dark:border-slate-700/80 bg-slate-50/70 lg:bg-white dark:bg-slate-900/90 hover:border-emerald-500 dark:hover:border-emerald-400 transition-all flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <Microscope className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                      Peneliti / Hidrogeolog
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                      Inspeksi Landsat 8 • Simulasi MCDA • GeoJSON QGIS
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => loginAsRole('guest')}
                  className="w-full min-h-[56px] group text-left p-3 sm:p-3.5 rounded-xl border border-slate-300/85 dark:border-slate-700/80 bg-slate-50/70 lg:bg-white dark:bg-slate-900/90 hover:border-amber-500 dark:hover:border-amber-400 transition-all flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                    <Presentation className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                      Mode Tamu / Juri Presentasi
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                      Eksplorasi seluruh modul tanpa mengetik kredensial
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>
              </div>
            </div>

            <div className="relative flex items-center my-4 sm:my-5">
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              <span className="px-3 text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Atau Kredensial Instansi
              </span>
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
            </div>

            <form onSubmit={handleManualLogin} className="space-y-3.5">
              <div>
                <label
                  htmlFor="login-role"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Peran Akses
                </label>
                <select
                  id="login-role"
                  title="Peran Akses"
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                  className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                >
                  <option value="planner">Perencana Daerah (BPBD / Bappeda Pati)</option>
                  <option value="researcher">Peneliti / Hidrogeolog</option>
                  <option value="guest">Mode Tamu / Juri Presentasi</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Email Instansi
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-email"
                    type="email"
                    title="Email Instansi"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@patikab.go.id"
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password"
                    type="password"
                    title="Kata Sandi"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-glow transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
              >
                Masuk ke Sistem MAR-SMART
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="text-center text-[11px] text-slate-500 dark:text-slate-400 pt-3">
          Purwarupa SPK Geospasial MAR-SMART • Kabupaten Pati, Jawa Tengah • WGS 84 (EPSG:4326)
        </div>
      </div>
    </div>
  );
};
