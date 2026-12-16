"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import { useToastContext } from "@/context/ToastContext";
import { RiChatQuoteLine, RiSendPlaneFill } from "react-icons/ri";

export default function FormMasukan({ defaultNama = "" }) {
  const { user, profile } = useAuth() || {};
  const { showToast } = useToastContext();

  const [namaPengirim, setNamaPengirim] = useState(defaultNama);
  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (defaultNama) {
      setNamaPengirim(defaultNama);
    } else if (profile?.nama_lengkap) {
      setNamaPengirim(profile.nama_lengkap);
    } else if (user?.email) {
      setNamaPengirim(user.email);
    }
  }, [defaultNama, profile, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!namaPengirim.trim() || !pesan.trim()) return;

    setLoading(true);
    try {
      const { error } = await supabase.from("masukan").insert([
        {
          nama_pengirim: namaPengirim.trim(),
          pesan: pesan.trim(),
          status: "Baru",
        },
      ]);

      if (error) throw error;

      showToast("Terima kasih! Masukan Anda berhasil dikirim ke Pakar.", "success");
      setPesan("");
    } catch (err) {
      showToast("Gagal mengirim masukan: " + err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 mt-4 no-print">
      <div className="card-body p-3 p-sm-4">
        <div className="d-flex align-items-center gap-2 mb-2">
          <div className="bg-success bg-opacity-10 text-success p-2 rounded-3 d-inline-flex">
            <RiChatQuoteLine size={20} />
          </div>
          <div>
            <h6 className="fw-bold text-dark mb-0">Kirim Masukan & Gejala Baru</h6>
            <small className="text-muted">
              Punya saran sistem atau menemukan gejala baru pada kambing? Sampaikan ke pakar.
            </small>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-3">
          <div className="mb-3">
            <label className="fw-bold small text-muted mb-1 d-block">
              NAMA PENGIRIM (SISWA / GURU / PETERNAK)
            </label>
            <input
              type="text"
              required
              className="form-control bg-light border-0 py-2 px-3"
              placeholder="Contoh: Ahmad (Siswa Kelas XI)"
              value={namaPengirim}
              onChange={(e) => setNamaPengirim(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="fw-bold small text-muted mb-1 d-block">
              PESAN / SARAN MASUKAN
            </label>
            <textarea
              required
              rows={3}
              className="form-control bg-light border-0 py-2 px-3"
              placeholder="Tuliskan keluhan gejala baru yang belum terdaftar atau saran pengembangan aplikasi..."
              value={pesan}
              onChange={(e) => setPesan(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-success rounded-pill px-4 py-2 fw-bold small d-inline-flex align-items-center gap-2"
          >
            {loading ? (
              <span className="spinner-border spinner-border-sm" />
            ) : (
              <RiSendPlaneFill size={16} />
            )}
            <span>{loading ? "Mengirim..." : "Kirim Masukan"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}