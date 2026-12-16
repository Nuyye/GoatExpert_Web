"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import { useToastContext } from "@/context/ToastContext";
import { ConfirmModal } from "@/components/ConfirmModal";
import {
  RiChatQuoteLine,
  RiCheckLine,
  RiDeleteBinLine,
  RiRefreshLine,
  RiShieldUserLine,
} from "react-icons/ri";

export default function DataMasukanPage() {
  const { isPakar, loading: authLoading } = useAuth() || {};
  const { showToast } = useToastContext();

  const [masukanList, setMasukanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchMasukan = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("masukan")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setMasukanList(data || []);
    } catch (err) {
      showToast("Gagal memuat data masukan: " + err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMasukan();
  }, []);

  const handleTandaiSelesai = async (id) => {
    try {
      const { error } = await supabase
        .from("masukan")
        .update({ status: "Ditindaklanjuti" })
        .eq("id", id);

      if (error) throw error;
      showToast("Status masukan diperbarui menjadi Ditindaklanjuti.", "success");
      fetchMasukan();
    } catch (err) {
      showToast("Gagal memperbarui status: " + err.message, "error");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      const { error } = await supabase.from("masukan").delete().eq("id", deleteId);
      if (error) throw error;

      showToast("Data masukan berhasil dihapus.", "info");
      setDeleteId(null);
      fetchMasukan();
    } catch (err) {
      showToast("Gagal menghapus masukan: " + err.message, "error");
    } finally {
      setIsDeleting(false);
    }
  };

  if (!authLoading && !isPakar) {
    return (
      <div className="container-fluid px-3 py-5 text-center">
        <div className="card border-0 shadow-sm rounded-4 p-5 mx-auto" style={{ maxWidth: 480 }}>
          <RiShieldUserLine size={48} className="text-danger mx-auto mb-3" />
          <h5 className="fw-bold text-dark">Akses Dibatasi</h5>
          <p className="text-muted small mb-0">
            Halaman Data Masukan hanya dapat diakses oleh akun dengan peran <strong>Pakar</strong>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid px-2 px-sm-3 px-md-4 pb-5">
      {/* HEADER */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 mb-4 mt-2">
        <div>
          <div className="d-inline-flex align-items-center gap-2 bg-white px-3 py-1 rounded-pill shadow-sm mb-2">
            <RiChatQuoteLine className="text-success" size={16} />
            <span className="fw-bold small text-success">UMPAN BALIK PENGGUNA</span>
          </div>
          <h2 className="fw-bold text-dark mb-1 fs-4 fs-md-2">Data Masukan & Saran</h2>
          <p className="text-muted small mb-0">
            Kelola saran sistem dan laporan gejala baru dari siswa, guru, maupun peternak.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchMasukan}
          className="btn btn-outline-success rounded-pill px-3 py-2 small fw-bold d-inline-flex align-items-center gap-2 bg-white"
        >
          <RiRefreshLine size={16} /> Muat Ulang
        </button>
      </div>

      {/* TABEL DATA MASUKAN */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="card-body p-0">
          {loading ? (
            <div className="p-5 text-center">
              <div className="spinner-border text-success" role="status" />
              <p className="text-muted small mt-2 mb-0">Memuat data masukan...</p>
            </div>
          ) : masukanList.length === 0 ? (
            <div className="p-5 text-center">
              <RiChatQuoteLine size={42} className="text-secondary opacity-50 mb-2" />
              <h6 className="fw-bold text-secondary">Belum Ada Masukan</h6>
              <p className="text-muted small mb-0">
                Belum ada saran atau laporan gejala baru yang dikirim pengguna.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="bg-light border-bottom">
                  <tr className="small text-muted text-uppercase">
                    <th className="py-3 ps-4">No</th>
                    <th className="py-3">Tanggal</th>
                    <th className="py-3">Pengirim</th>
                    <th className="py-3">Isi Masukan</th>
                    <th className="py-3">Status</th>
                    <th className="py-3 pe-4 text-end">Aksi</th>
                  </tr>
                </thead>
                <tbody className="small">
                  {masukanList.map((item, idx) => {
                    const sudahSelesai = item.status === "Ditindaklanjuti";
                    return (
                      <tr key={item.id}>
                        <td className="ps-4 fw-bold text-muted">{idx + 1}</td>
                        <td className="text-nowrap text-muted">
                          {new Date(item.created_at).toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className="fw-bold text-dark">{item.nama_pengirim}</td>
                        <td style={{ maxWidth: "380px", whiteSpace: "pre-line" }}>
                          {item.pesan}
                        </td>
                        <td>
                          <span
                            className={`badge rounded-pill px-3 py-1.5 ${
                              sudahSelesai
                                ? "bg-success bg-opacity-10 text-success"
                                : "bg-warning bg-opacity-25 text-dark"
                            }`}
                          >
                            {item.status || "Baru"}
                          </span>
                        </td>
                        <td className="pe-4 text-end text-nowrap">
                          <div className="d-inline-flex gap-2">
                            {!sudahSelesai && (
                              <button
                                type="button"
                                onClick={() => handleTandaiSelesai(item.id)}
                                className="btn btn-sm btn-success rounded-pill px-3 d-inline-flex align-items-center gap-1"
                                title="Tandai sudah ditindaklanjuti"
                              >
                                <RiCheckLine size={15} /> Selesai
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setDeleteId(item.id)}
                              className="btn btn-sm btn-outline-danger rounded-circle p-1.5 d-inline-flex align-items-center justify-content-center"
                              title="Hapus masukan"
                            >
                              <RiDeleteBinLine size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Hapus Masukan"
        message="Apakah Anda yakin ingin menghapus pesan masukan ini?"
        confirmText="Ya, Hapus"
        cancelText="Batal"
        loading={isDeleting}
        onCancel={() => setDeleteId(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}