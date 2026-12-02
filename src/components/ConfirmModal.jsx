'use client';

import React from 'react';

export function ConfirmModal({
  open,
  title = 'Konfirmasi',
  message,
  confirmText = 'Keluar',
  cancelText = 'Batal',
  onConfirm,
  onCancel,
  loading = false,
}) {
  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={loading ? undefined : onCancel}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1060,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        backgroundColor: 'rgba(2, 6, 23, 0.6)',
        backdropFilter: 'blur(2px)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '384px',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          backgroundColor: '#ffffff',
          color: '#0f172a',
          padding: '20px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        }}
      >
        <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#0f172a' }}>
          {title}
        </h3>
        <p style={{ marginTop: '8px', marginBottom: 0, fontSize: '14px', lineHeight: 1.5, color: '#475569' }}>
          {message}
        </p>

        <div
          style={{
            marginTop: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '10px',
          }}
        >
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="btn btn-light border rounded-3 px-3 py-2 fw-medium"
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="btn btn-danger rounded-3 px-3 py-2 fw-semibold"
          >
            {loading ? 'Memproses...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error("Gagal sign out dari Supabase:", err);
    } finally {
      localStorage.removeItem("GOAT_ADMIN");
      setUser(null);
      setProfile(null);
    }
  };