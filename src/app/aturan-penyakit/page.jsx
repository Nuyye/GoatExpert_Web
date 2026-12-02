"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import {
  RiBookReadLine,
  RiAddLine,
  RiCloseLine,
  RiShieldCheckLine,
  RiEditLine,
  RiAlertLine,
} from "react-icons/ri";

const SKALA_CF_PAKAR = [
  { nilai: 0, label: "0 - Tidak" },
  { nilai: 0.2, label: "0,2 - Tidak Tahu" },
  { nilai: 0.4, label: "0,4 - Sedikit Yakin / Mungkin" },
  { nilai: 0.6, label: "0,6 - Cukup Yakin / Kemungkinan Besar" },
  { nilai: 0.8, label: "0,8 - Yakin / Hampir Pasti" },
  { nilai: 1, label: "1,0 - Sangat Yakin / Pasti" },
];

export default function AturanPenyakitPage() {
  const { isPakar } = useAuth();
  const [aturanList, setAturanList] = useState([]);
  const [adaNilaiContoh, setAdaNilaiContoh] = useState(false);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [penyakitOptions, setPenyakitOptions] = useState([]);
  const [gejalaOptions, setGejalaOptions] = useState([]);
  const [form, setForm] = useState({
    penyakit_id: "",
    gejala_id: "",
    cf_pakar: 0.6,
  });

  const fetchAturan = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("basis_pengetahuan")
        .select(`
          id,
          penyakit_id,
          gejala_id,
          cf_pakar,
          is_sample,
          keterangan,
          penyakit (id, kode, nama),
          gejala (id, kode, nama)
        `)
        .order("id", { ascending: true });

      if (error) throw error;

      const hasSample = (data || []).some((r) => r.is_sample);
      setAdaNilaiContoh(hasSample);

      const groupedData = {};
      (data || []).forEach((row) => {
        if (row.penyakit && row.gejala) {
          const pKode = row.penyakit.kode;
          if (!groupedData[pKode]) {
            groupedData[pKode] = {
              penyakit: row.penyakit,
              gejalaList: [],
            };
          }
          groupedData[pKode].gejalaList.push({
            ...row.gejala,
            relasi_id: row.id,
            penyakit_id: row.penyakit_id,
            gejala_id: row.gejala_id,
            cf_pakar: row.cf_pakar,
            is_sample: row.is_sample,
          });
        }
      });

      const sortedGroups = Object.values(groupedData).sort((a, b) =>
        a.penyakit.kode.localeCompare(b.penyakit.kode)
      );
      setAturanList(sortedGroups);
    } catch (err) {
      console.error("Error:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchOptions = async () => {
    const { data: pData } = await supabase
      .from("penyakit")
      .select("id, kode, nama")
      .order("kode");
    const { data: gData } = await supabase
      .from("gejala")
      .select("id, kode, nama")
      .order("kode");
    setPenyakitOptions(pData || []);
    setGejalaOptions(gData || []);
  };

  useEffect(() => {
    fetchAturan();
    fetchOptions();
  }, []);

  const bukaTambah = () => {
    setEditId(null);
    setForm({ penyakit_id: "", gejala_id: "", cf_pakar: 0.6 });
    setShowModal(true);
  };

  const bukaEditCF = (gItem) => {
    setEditId(gItem.relasi_id);
    setForm({
      penyakit_id: gItem.penyakit_id,
      gejala_id: gItem.gejala_id,
      cf_pakar: Number(gItem.cf_pakar),
    });
    setShowModal(true);
  };

  const handleSimpan = async (e) => {
    e.preventDefault();
    if (!isPakar) return alert("Akses ditolak! Khusus Pakar (Admin).");
    if (!form.penyakit_id || !form.gejala_id)
      return alert("Pilih penyakit dan gejala.");

    try {
      if (editId) {
        const { error } = await supabase
          .from("basis_pengetahuan")
          .update({
            cf_pakar: parseFloat(form.cf_pakar),
            is_sample: false,
            keterangan: "Nilai tervalidasi pakar",
          })
          .eq("id", editId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("basis_pengetahuan").insert([
          {
            penyakit_id: parseInt(form.penyakit_id, 10),
            gejala_id: parseInt(form.gejala_id, 10),
            cf_pakar: parseFloat(form.cf_pakar),
            is_sample: false,
            keterangan: "Nilai tervalidasi pakar",
          },
        ]);
        if (error) throw error;
      }

      setShowModal(false);
      setEditId(null);
      fetchAturan();
    } catch (err) {
      alert("Gagal menyimpan aturan: " + err.message);
    }
  };

  const handleHapusRelasi = async (idRelasi) => {
    if (!isPakar) return;
    if (window.confirm("Hapus hubungan gejala ini dari aturan penyakit?")) {
      try {
        const { error } = await supabase
          .from("basis_pengetahuan")
          .delete()
          .eq("id", idRelasi);
        if (error) throw error;
        fetchAturan();
      } catch (err) {
        alert("Gagal hapus: " + err.message);
      }
    }
  };

  return (
    <div className="container-fluid px-2 px-sm-3 px-md-4 pb-5">
      {/* HEADER */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2 mb-3 mb-md-4 mt-2">
        <div>
          <h2 className="fw-bold text-dark mb-1 fs-4 fs-md-2">
            Basis Pengetahuan &amp; Nilai CF Pakar
          </h2>
          <p className="text-muted small mb-0">
            {isPakar
              ? "Kelola relasi penyakit–gejala dan nilai CF pakar (skala 0 – 1)."
              : "Daftar aturan diagnosis dan bobot CF pakar (Mode Lihat)."}
          </p>
        </div>
        <div className="d-inline-flex align-items-center gap-2 bg-white px-3 py-2 rounded-pill shadow-sm align-self-start align-self-sm-auto">
          {isPakar ? (
            <RiShieldCheckLine className="text-danger flex-shrink-0" />
          ) : (
            <RiBookReadLine className="text-success flex-shrink-0" />
          )}
          <span
            className={`fw-bold small text-nowrap ${
              isPakar ? "text-danger" : "text-success"
            }`}
          >
            {isPakar ? "ADMIN PAKAR" : "RULE BASE CF"}
          </span>
        </div>
      </div>

      {/* BANNER PENANDA JIKA MASIH ADA NILAI CONTOH */}
      {adaNilaiContoh && (
        <div className="alert alert-warning border-0 shadow-sm rounded-4 d-flex align-items-start align-items-sm-center gap-3 py-2 py-sm-3 px-3 px-sm-4 mb-4">
          <RiAlertLine className="text-dark flex-shrink-0 mt-1 mt-sm-0" size={22} />
          <div className="small text-dark lh-sm">
            <strong>Perhatian (NILAI CONTOH):</strong> Sebagian nilai{" "}
            <code>cf_pakar</code> saat ini masih menggunakan nilai contoh
            sementara (<code>is_sample = true</code>). Pakar dapat mengubah nilai
            CF langsung melalui tombol edit pada masing-masing gejala tanpa
            mengubah kode program.
          </div>
        </div>
      )}

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="card-header bg-white py-3 px-3 px-sm-4 border-bottom d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2">
          <h6 className="fw-bold m-0 text-dark">
            Daftar 45 Aturan Diagnosis Aktif
          </h6>

          {isPakar && (
            <button
              type="button"
              onClick={bukaTambah}
              className="btn btn-sm btn-success rounded-pill px-3 py-2 fw-bold d-inline-flex align-items-center gap-1"
            >
              <RiAddLine /> Tambah Aturan Baru
            </button>
          )}
        </div>

        <div className="card-body p-2 p-sm-3 p-md-4">
          {loading ? (
            <div className="text-center py-5 text-muted">
              Memuat aturan basis pengetahuan...
            </div>
          ) : aturanList.length === 0 ? (
            <div className="text-center py-5 text-muted">
              Belum ada aturan.
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {aturanList.map((item, index) => (
                <div
                  key={index}
                  className="border rounded-4 p-3 p-sm-4 bg-white shadow-sm"
                >
                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-2 mb-3 border-bottom">
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <span className="badge bg-success bg-opacity-10 text-success px-3 py-2 rounded-pill fw-bold">
                        {item.penyakit.kode}
                      </span>
                      <h6 className="fw-bold text-dark m-0 fs-6">
                        {item.penyakit.nama}
                      </h6>
                    </div>
                    <span className="badge bg-light text-muted border rounded-pill">
                      {item.gejalaList.length} Gejala
                    </span>
                  </div>

                  <div className="d-flex flex-column gap-2">
                    {item.gejalaList.map((g, idx) => (
                      <div
                        key={idx}
                        className="d-flex flex-column flex-sm-row justify-content-between align-items-stretch align-items-sm-center gap-2 bg-light border rounded-3 px-3 py-2"
                      >
                        <div className="d-flex align-items-start align-items-sm-center gap-2">
                          <span className="badge bg-success flex-shrink-0 mt-0.5 mt-sm-0">
                            {g.kode}
                          </span>
                          <span className="small fw-medium text-dark">
                            {g.nama}
                          </span>
                        </div>

                        <div className="d-flex align-items-center justify-content-between justify-content-sm-end gap-2">
                          <div className="d-flex align-items-center gap-1.5">
                            <span className="badge bg-dark text-white rounded-pill">
                              CF: {g.cf_pakar}
                            </span>
                            {g.is_sample && (
                              <span
                                className="badge bg-warning text-dark rounded-pill"
                                title="NILAI CONTOH, ganti dengan nilai pakar"
                              >
                                Contoh
                              </span>
                            )}
                          </div>

                          {isPakar && (
                            <div className="d-flex align-items-center gap-1 ms-sm-1">
                              <button
                                type="button"
                                onClick={() => bukaEditCF(g)}
                                className="btn btn-sm bg-white border text-primary rounded-circle p-1"
                                title="Ubah nilai CF Pakar"
                              >
                                <RiEditLine size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleHapusRelasi(g.relasi_id)}
                                className="btn btn-sm bg-white border text-danger rounded-circle p-1 fw-bold"
                                style={{ lineHeight: 1 }}
                                title="Hapus relasi"
                              >
                                ×
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* MODAL TAMBAH / EDIT CF PAKAR */}
      {isPakar && showModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center p-3"
          style={{ zIndex: 1050 }}
        >
          <div
            className="card border-0 shadow-lg rounded-4"
            style={{ maxWidth: "500px", width: "100%" }}
          >
            <div className="card-header bg-white border-0 p-3 p-sm-4 d-flex justify-content-between align-items-center">
              <h5 className="fw-bold m-0 fs-6 fs-sm-5">
                {editId ? "Ubah Nilai CF Pakar" : "Tambah Aturan Gejala–Penyakit"}
              </h5>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="btn btn-light rounded-circle p-2"
              >
                <RiCloseLine />
              </button>
            </div>
            <div className="card-body p-3 p-sm-4 pt-0">
              <form onSubmit={handleSimpan}>
                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">
                    PENYAKIT
                  </label>
                  <select
                    className="form-select"
                    value={form.penyakit_id}
                    disabled={Boolean(editId)}
                    onChange={(e) =>
                      setForm({ ...form, penyakit_id: e.target.value })
                    }
                    required
                  >
                    <option value="">-- Pilih Penyakit --</option>
                    {penyakitOptions.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.kode} - {p.nama}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">
                    GEJALA
                  </label>
                  <select
                    className="form-select"
                    value={form.gejala_id}
                    disabled={Boolean(editId)}
                    onChange={(e) =>
                      setForm({ ...form, gejala_id: e.target.value })
                    }
                    required
                  >
                    <option value="">-- Pilih Gejala --</option>
                    {gejalaOptions.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.kode} - {g.nama}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-bold text-muted">
                    NILAI CF PAKAR (6 SKALA CERTAINTY FACTOR)
                  </label>
                  <select
                    className="form-select border-success fw-semibold"
                    value={form.cf_pakar}
                    onChange={(e) =>
                      setForm({ ...form, cf_pakar: e.target.value })
                    }
                    required
                  >
                    {SKALA_CF_PAKAR.map((s) => (
                      <option key={s.nilai} value={s.nilai}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn btn-success w-100 rounded-pill py-2 fw-bold"
                >
                  Simpan Nilai CF Pakar
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}