'use client';

import React, { useEffect } from 'react';

const TOAST_STYLES = {
  success: {
    wrapper: 'border-emerald-500/30 bg-white text-slate-800',
    badge: 'bg-emerald-100 text-emerald-700',
    label: 'Berhasil',
  },
  error: {
    wrapper: 'border-rose-500/30 bg-white text-slate-800',
    badge: 'bg-rose-100 text-rose-700',
    label: 'Gagal',
  },
  warning: {
    wrapper: 'border-amber-500/30 bg-white text-slate-800',
    badge: 'bg-amber-100 text-amber-700',
    label: 'Perhatian',
  },
  info: {
    wrapper: 'border-sky-500/30 bg-white text-slate-800',
    badge: 'bg-sky-100 text-sky-700',
    label: 'Info',
  },
};

function SingleToast({ item, onRemove }) {
  const type = item.type || 'info';
  const duration = item.duration || 3200;
  const style = TOAST_STYLES[type] || TOAST_STYLES.info;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onRemove(item.id);
    }, duration);

    return () => window.clearTimeout(timer);
  }, [item.id, duration, onRemove]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-auto flex w-full max-w-sm items-center justify-between gap-3 rounded-xl border px-4 py-3 shadow-lg transition-all ${style.wrapper}`}
    >
      <div className="flex items-center gap-2.5 text-left">
        <span
          className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${style.badge}`}
        >
          {style.label}
        </span>
        <p className="text-sm leading-snug text-slate-700">{item.message}</p>
      </div>

      <button
        type="button"
        onClick={() => onRemove(item.id)}
        aria-label="Tutup notifikasi"
        className="shrink-0 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
      >
        x
      </button>
    </div>
  );
}

export function ToastContainer({ toasts, onRemove }) {
  if (!Array.isArray(toasts) || toasts.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:items-end sm:px-0">
      {toasts.map((toast) => (
        <SingleToast key={toast.id} item={toast} onRemove={onRemove} />
      ))}
    </div>
  );
}