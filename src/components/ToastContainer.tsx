import React from 'react';
import { CheckCircle2, Info, AlertTriangle, AlertCircle, X } from 'lucide-react';
import { useEditor } from '../context/EditorContext';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useEditor();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-16 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none select-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        const isWarning = toast.type === 'warning';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-2.5 p-3 bg-white/95 dark:bg-[#1c1c1e]/95 backdrop-blur-md rounded-xl border border-neutral-200/80 dark:border-neutral-800 shadow-xl shadow-black/5 dark:shadow-black/40 ring-1 ring-black/5 animate-in fade-in slide-in-from-top-2 duration-200"
          >
            {isSuccess && <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />}
            {isError && <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />}
            {isWarning && <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />}
            {!isSuccess && !isError && !isWarning && <Info className="w-4 h-4 text-[#0071e3] shrink-0 mt-0.5" />}

            <div className="flex-1 pr-1">
              <h4 className="text-xs font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                {toast.title}
              </h4>
              {toast.description && (
                <p className="text-[11px] text-[#86868b] mt-0.5 leading-snug">
                  {toast.description}
                </p>
              )}
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-white p-0.5 rounded transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
