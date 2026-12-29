"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import { RiHistoryLine, RiPrinterLine, RiEyeLine, RiCloseLine } from "react-icons/ri";

export default function RiwayatKonsultasiPage() {
  const { user, isPakar } = useAuth();
  const [riwayatList, setRiwayatList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailAktif, setDetailAktif] = useState(null);

  useEffect(() => {
    const fetchRiwayat = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from("konsultasi")
          .select(`
            id,
            nama_pengguna,
            tanggal_konsultasi,
            user_id,
            detail_konsultasi:detail_konsultasi!detail_konsultasi_konsultasi_id_fkey (
              cf_user,
              gejala:gejala!detail_konsultasi_gejala_id_fkey (kode, nama)
            ),
            hasil_konsultasi:hasil_konsultasi!hasil_konsultasi_konsultasi_id_fkey (
              cf_akhir,
              persentase,
              is_tertinggi,
              penyakit:penyakit!hasil_konsultasi_penyakit_id_fkey (kode, nama, solusi)
            )
          `)
          .order("id", { ascending: false });

        if (!isPakar && user?.id) {
          query = query.eq("user_id", user.id);
        }

        const [{ data, error }, { data: profilesData }] = await Promise.all([
          query,
          supabase.from("profiles").select("id, kode_unik"),
        ]);

        if (error) throw error;

        const kodeUnikMap = {};
        (profilesData || []).forEach((p) => {
          kodeUnikMap[p.id] = p.kode_unik;
        });

        const formattedData = (data || []).map((row) => ({
          ...row,
          kode_unik: row.user_id ? kodeUnikMap[row.user_id] || null : null,
        }));

        setRiwayatList(formattedData);
      } catch (err) {
        console.error("Gagal memuat riwayat:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRiwayat();
  }, [user, isPakar]);

  const handlePrintDetail = (row) => {
    setDetailAktif(row);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const renderBadgeDiagnosis = (utama) => {
    if (!utama || utama.length === 0) {
      return (
        <span className="badge bg-secondary text-wrap text-start">
          Tidak terdiagnosis
        </span>
      );
    }

    return (
      <div className="d-flex flex-wrap gap-1">
        {utama.map((u, i) => (
          <span
            key={i}
            className="badge bg-success text-wrap text-start lh-sm py-1.5 px-2"
          >
            {u.penyakit?.kode} - {u.penyakit?.nama}
          </span>
        ))}
      </div>
    );
  };

  const renderIsiLaporan = (item) => {
    if (!item) return null;

    const daftarHasil = [...(item.hasil_konsultasi || [])].sort(
      (a, b) => b.cf_akhir - a.cf_akhir
    );
    const utamaList = daftarHasil.filter((h) => h.is_tertinggi);

    return (
      <div>
        <div className="mb-3 small text-muted">
          <div>
            <strong>Pengguna:</strong> {item.nama_pengguna || "Pengguna Umum"}{" "}
            {item.kode_unik && (
              <span className="badge bg-success bg-opacity-10 text-success ms-1">
                {item.kode_unik}
              </span>
            )}
          </div>
          <div>
            <strong>Tanggal Konsultasi:</strong>{" "}
            {new Date(item.tanggal_konsultasi).toLocaleString("id-ID")}
          </div>
        </div>

        <h6 className="fw-bold small text-muted">GEJALA YANG DIPILIH:</h6>
        <ul className="list-group mb-3 small">
          {item.detail_konsultasi?.map((d, idx) => (
            <li
              key={idx}
              className="list-group-item d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-1.5"
            >
              <span className="text-break">
                <strong>{d.gejala?.kode}</strong> - {d.gejala?.nama}
              </span>
              <span className="badge bg-light text-dark border flex-shrink-0">
                CF User: {d.cf_user}
              </span>
            </li>
          ))}
        </ul>

        <h6 className="fw-bold small text-muted">
          PERINGKAT HASIL PERHITUNGAN CF:
        </h6>
        {daftarHasil.length > 0 ? (
          <ul className="list-group mb-3 small">
            {daftarHasil.map((h, idx) => (
              <li
                key={idx}
                className={`list-group-item d-flex justify-content-between align-items-center gap-2 ${
                  h.is_tertinggi ? "list-group-item-success fw-bold" : ""
                }`}
              >
                <span className="text-break">
                  {h.penyakit?.kode} - {h.penyakit?.nama}
                </span>
                <span className="flex-shrink-0">{h.persentase}%</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="small text-muted">
            Tidak terdiagnosis (semua CF = 0).
          </p>
        )}

        {utamaList.length > 0 && (
          <div className="mb-2">
            <h6 className="fw-bold small text-muted">
              PENANGANAN AWAL / SOLUSI (DIAGNOSIS UTAMA):
            </h6>
            {utamaList.map((u, idx) => (
              <div
                key={idx}
                className="p-3 rounded-3 bg-light border small mb-2"
                style={{ whiteSpace: "pre-line" }}
              >
                <div className="fw-bold text-dark mb-1">
                  {u.penyakit?.kode} - {u.penyakit?.nama} ({u.persentase}%)
                </div>
                <div className="text-secondary">
                  {u.penyakit?.solusi || "Belum ada catatan solusi tersimpan."}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="container-fluid px-2 px-sm-3 px-md-4 pb-5">
      {/* KONTEN LAYAR NORMAL (DISEMBUNYIKAN SAAT PRINT) */}
      <div className="no-print">
        {/* HEADER */}
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2 mb-3 mb-md-4 mt-2">
          <div>
            <h2 className="fw-bold text-dark mb-1 fs-4 fs-md-2">
              Riwayat Konsultasi
            </h2>
            <p className="text-muted small mb-0">
              Catatan hasil diagnosis penyakit kambing menggunakan Certainty Factor.
            </p>
          </div>
          <div className="d-flex align-items-center gap-2 bg-white px-3 py-2 rounded-pill shadow-sm flex-shrink-0">
            <RiHistoryLine className="text-success" size={20} />
            <span className="fw-bold small text-success text-nowrap">
              {riwayatList.length} CATATAN
            </span>
          </div>
        </div>

        {/* TAMPILAN HP (< md): KARTU RINGKAS */}
        <div className="d-flex flex-column gap-2 d-md-none">
          {loading ? (
            <div className="card border-0 shadow-sm rounded-4 p-4 text-center text-muted small">
              Memuat riwayat konsultasi...
            </div>
          ) : riwayatList.length === 0 ? (
            <div className="card border-0 shadow-sm rounded-4 p-4 text-center text-muted small">
              Belum ada riwayat konsultasi tersimpan.
            </div>
          ) : (
            riwayatList.map((row) => {
              const utama =
                row.hasil_konsultasi?.filter((h) => h.is_tertinggi) || [];
              const persentaseUtama =
                utama.length > 0 ? `${utama[0].persentase}%` : "0%";

              return (
                <div key={row.id} className="card border-0 shadow-sm rounded-4">
                  <div className="card-body p-3">
                    <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                      <span className="text-muted" style={{ fontSize: "12px" }}>
                        {new Date(row.tanggal_konsultasi).toLocaleString("id-ID")}
                      </span>
                      <span className="fw-bold text-success small flex-shrink-0">
                        CF: {persentaseUtama}
                      </span>
                    </div>

                    <div className="fw-bold text-dark mb-2 text-break">
                      {row.nama_pengguna || "Pengguna Umum"}{" "}
                      {row.kode_unik && (
                        <span className="badge bg-success bg-opacity-10 text-success ms-1 fw-semibold">
                          {row.kode_unik}
                        </span>
                      )}
                    </div>

                    <div className="mb-3">{renderBadgeDiagnosis(utama)}</div>

                    <button
                      type="button"
                      onClick={() => setDetailAktif(row)}
                      className="btn btn-sm btn-outline-success rounded-pill w-100 fw-bold d-inline-flex align-items-center justify-content-center gap-1"
                    >
                      <RiEyeLine /> Lihat Detail
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* TAMPILAN DESKTOP / TABLET (>= md): TABEL */}
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden d-none d-md-block">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="py-3 ps-4 text-secondary small fw-bold">
                      TANGGAL
                    </th>
                    <th className="py-3 text-secondary small fw-bold">
                      PENGGUNA
                    </th>
                    <th className="py-3 text-secondary small fw-bold">
                      HASIL DIAGNOSIS UTAMA
                    </th>
                    <th className="py-3 text-secondary small fw-bold">
                      NILAI CF
                    </th>
                    <th className="py-3 pe-4 text-center text-secondary small fw-bold">
                      AKSI
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="text-center py-5">
                        Memuat riwayat konsultasi...
                      </td>
                    </tr>
                  ) : riwayatList.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-5 text-muted">
                        Belum ada riwayat konsultasi tersimpan.
                      </td>
                    </tr>
                  ) : (
                    riwayatList.map((row) => {
                      const utama =
                        row.hasil_konsultasi?.filter((h) => h.is_tertinggi) ||
                        [];
                      return (
                        <tr key={row.id}>
                          <td className="ps-4 small text-muted text-nowrap">
                            {new Date(row.tanggal_konsultasi).toLocaleString(
                              "id-ID"
                            )}
                          </td>
                          <td className="fw-semibold text-dark">
                            {row.nama_pengguna || "Pengguna Umum"}{" "}
                            {row.kode_unik && (
                              <span className="badge bg-success bg-opacity-10 text-success ms-1 fw-semibold">
                                {row.kode_unik}
                              </span>
                            )}
                          </td>
                          <td>{renderBadgeDiagnosis(utama)}</td>
                          <td className="fw-bold text-success text-nowrap">
                            {utama.length > 0 ? `${utama[0].persentase}%` : "0%"}
                          </td>
                          <td className="text-center pe-4">
                            <button
                              type="button"
                              onClick={() => setDetailAktif(row)}
                              className="btn btn-sm btn-outline-success rounded-pill px-3 fw-bold text-nowrap"
                            >
                              <RiEyeLine className="me-1" /> Detail
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* MODAL DETAIL RIWAYAT */}
        {detailAktif && (
          <div
            className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center p-2 p-sm-3"
            style={{ zIndex: 1050 }}
          >
            <div
              className="card border-0 shadow-lg rounded-4 overflow-hidden"
              style={{ maxWidth: "600px", width: "100%" }}
            >
              <div className="card-header bg-success text-white p-3 p-sm-4 d-flex justify-content-between align-items-center gap-2">
                <div className="min-w-0">
                  <h5 className="fw-bold mb-0 fs-6 fs-sm-5">
                    Detail Hasil Konsultasi
                  </h5>
                  <small className="opacity-75 d-block text-truncate">
                    {new Date(detailAktif.tanggal_konsultasi).toLocaleString(
                      "id-ID"
                    )}
                  </small>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailAktif(null)}
                  className="btn btn-light btn-sm rounded-circle p-2 flex-shrink-0"
                  aria-label="Tutup modal detail"
                >
                  <RiCloseLine />
                </button>
              </div>
              <div
                className="card-body p-3 p-sm-4"
                style={{ maxHeight: "75vh", overflowY: "auto" }}
              >
                {renderIsiLaporan(detailAktif)}

                <div className="d-flex flex-column flex-sm-row justify-content-end gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => handlePrintDetail(detailAktif)}
                    className="btn btn-outline-success rounded-pill px-4 fw-bold"
                  >
                    <RiPrinterLine className="me-1" /> Cetak
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailAktif(null)}
                    className="btn btn-secondary rounded-pill px-4"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* TEMPLATE KHUSUS CETAK (MUNCUL SAAT PRINT) */}
      <div className="d-none d-print-block print-report">
        <div className="border-bottom pb-2 mb-3">
          <h4 className="fw-bold mb-0">LAPORAN HASIL DIAGNOSIS — GOATEXPERT</h4>
          <small className="text-muted">
            Sistem Pakar Diagnosis Penyakit Kambing (Metode Certainty Factor)
          </small>
        </div>

        {detailAktif ? (
          renderIsiLaporan(detailAktif)
        ) : (
          <p className="small text-muted">
            Silakan buka detail konsultasi terlebih dahulu sebelum mencetak laporan.
          </p>
        )}

        <div className="border-top pt-2 mt-4 small text-muted">
          Catatan: Hasil perhitungan Certainty Factor merupakan skrining awal berbasis aturan pakar dan bukan pengganti pemeriksaan dokter hewan.
        </div>
      </div>
    </div>
  );
}
