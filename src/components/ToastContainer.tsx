import React from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="no-print fixed bottom-[72px] md:bottom-4 left-3 right-3 sm:left-auto sm:right-4 z-[9999] flex flex-col gap-2.5 sm:max-w-sm sm:w-full pointer-events-none">
      {toasts.map((toast) => {
        const iconMap = {
          success: <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />,
          info: <Info className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />,
          warning: <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />,
          error: <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />,
        };
        const borderMap = {
          success: 'border-emerald-500/50 dark:border-emerald-500/40',
          info: 'border-cyan-500/50 dark:border-cyan-500/40',
          warning: 'border-amber-500/50 dark:border-amber-500/40',
          error: 'border-red-500/50 dark:border-red-500/40',
        };

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-fade-in flex items-start gap-3 p-3.5 rounded-xl border ${borderMap[toast.type]} bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-xl`}
          >
            {iconMap[toast.type]}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                {toast.title}
              </p>
              {toast.description && (
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="min-h-[36px] min-w-[36px] -mr-1 -mt-1 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors shrink-0"
              aria-label="Tutup notifikasi"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
