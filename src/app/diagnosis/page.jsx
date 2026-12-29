"use client";

import React, { useState, useEffect, useRef } from "react";
import { supabase } from "@/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import { hitungCF } from "@/utils/hitungCF";
import FormMasukan from "@/components/FormMasukan";
import {
  RiSearchEyeLine,
  RiCloseLine,
  RiPrinterLine,
  RiCheckDoubleLine,
  RiAlertLine,
  RiStethoscopeLine,
} from "react-icons/ri";
import { GiGoat } from "react-icons/gi";

const SKALA_CF = [
  { nilai: 0, label: "0 - Tidak" },
  { nilai: 0.2, label: "0,2 - Tidak Tahu" },
  { nilai: 0.4, label: "0,4 - Sedikit Yakin / Mungkin" },
  { nilai: 0.6, label: "0,6 - Cukup Yakin / Kemungkinan Besar" },
  { nilai: 0.8, label: "0,8 - Yakin / Hampir Pasti" },
  { nilai: 1, label: "1,0 - Sangat Yakin / Pasti" },
];

export default function DiagnosisPage() {
  const auth = useAuth() || {};
  const user = auth.user || null;
  const profile = auth.profile || null;

  const [gejalaList, setGejalaList] = useState([]);
  const [penyakitList, setPenyakitList] = useState([]);
  const [aturanList, setAturanList] = useState([]);

  const [selectedGejala, setSelectedGejala] = useState([]);
  const [namaPeternak, setNamaPeternak] = useState("");
  const [kodeUnik, setKodeUnik] = useState("");

  const [hasilDiagnosis, setHasilDiagnosis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorValidasi, setErrorValidasi] = useState("");

  const hasilRef = useRef(null);

  useEffect(() => {
    if (profile?.nama_lengkap) {
      setNamaPeternak(profile.nama_lengkap);
    } else if (user?.email) {
      setNamaPeternak(user.email);
    }

    if (profile?.kode_unik) {
      setKodeUnik(profile.kode_unik);
    } else {
      setKodeUnik("-");
    }
  }, [profile, user]);

  useEffect(() => {
    const fetchMasterData = async () => {
      try {
        const [{ data: gData }, { data: pData }, { data: aData }] =
          await Promise.all([
            supabase.from("gejala").select("*").order("nama", { ascending: true }),
            supabase.from("penyakit").select("*").order("kode", { ascending: true }),
            supabase.from("basis_pengetahuan").select("*"),
          ]);

        setGejalaList(gData || []);
        setPenyakitList(pData || []);
        setAturanList(aData || []);
      } catch (err) {
        console.error("Gagal memuat basis pengetahuan:", err.message);
      }
    };
    fetchMasterData();
  }, []);

  const handleToggleGejala = (item) => {
    setErrorValidasi("");
    const sudahAda = selectedGejala.find((g) => g.id === item.id);
    if (sudahAda) {
      setSelectedGejala(selectedGejala.filter((g) => g.id !== item.id));
    } else {
      setSelectedGejala([...selectedGejala, { ...item, cf_user: 0.6 }]);
    }
  };

  const handleUbahCFUser = (id, nilaiBaru) => {
    setSelectedGejala(
      selectedGejala.map((item) =>
        item.id === id ? { ...item, cf_user: parseFloat(nilaiBaru) } : item
      )
    );
  };

  const handleRemoveGejala = (id) => {
    setSelectedGejala(selectedGejala.filter((item) => item.id !== id));
  };

  const prosesDiagnosis = async () => {
    setErrorValidasi("");

    if (selectedGejala.length === 0) {
      setErrorValidasi(
        "Silakan pilih minimal satu gejala terlebih dahulu sebelum memproses diagnosis."
      );
      return;
    }

    setLoading(true);
    setHasilDiagnosis(null);

    try {
      const inputGejala = selectedGejala.map((g) => ({
        gejala_id: g.id,
        cf_user: g.cf_user,
      }));

      const hasil = hitungCF(inputGejala, aturanList, penyakitList);

      const { data: konsultasiBaru, error: errKonsul } = await supabase
        .from("konsultasi")
        .insert([
          {
            user_id: user?.id || null,
            nama_pengguna: namaPeternak.trim() || "Pengguna Umum",
          },
        ])
        .select()
        .single();

      if (!errKonsul && konsultasiBaru) {
        const detailRows = selectedGejala.map((g) => ({
          konsultasi_id: konsultasiBaru.id,
          gejala_id: g.id,
          cf_user: g.cf_user,
        }));
        await supabase.from("detail_konsultasi").insert(detailRows);

        if (hasil.peringkat.length > 0) {
          const nilaiTertinggi = hasil.peringkat[0].cf_akhir;
          const hasilRows = hasil.peringkat.map((p) => ({
            konsultasi_id: konsultasiBaru.id,
            penyakit_id: p.id,
            cf_akhir: p.cf_akhir,
            persentase: p.persentase,
            is_tertinggi: p.cf_akhir === nilaiTertinggi,
          }));
          await supabase.from("hasil_konsultasi").insert(hasilRows);
        }
      }

      setHasilDiagnosis({
        ...hasil,
        tanggal: new Date().toLocaleString("id-ID"),
        gejalaInput: selectedGejala,
      });

      setTimeout(() => {
        hasilRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat memproses diagnosis: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid px-2 px-sm-3 px-md-4 pb-5">
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm 12mm;
          }
          html, body {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body * {
            visibility: hidden;
          }
          .print-area,
          .print-area * {
            visibility: visible;
          }
          .print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            box-shadow: none !important;
            border: 1px solid #d1d5db !important;
            border-radius: 12px !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .no-print,
          button {
            display: none !important;
          }
          .print-area .card-body {
            padding: 14px 18px !important;
          }
          .print-area h3 {
            font-size: 18px !important;
          }
          .print-area .display-4 {
            font-size: 2.2rem !important;
          }
          .print-area p,
          .print-area li,
          .print-area small {
            font-size: 11px !important;
            line-height: 1.45 !important;
          }
          .print-area .list-group-item {
            padding-top: 5px !important;
            padding-bottom: 5px !important;
          }
        }
      `}</style>

      {/* HEADER */}
      <div className="d-flex flex-column justify-content-between align-items-start gap-2 mb-3 mb-md-4 mt-2 no-print">
        <div className="d-inline-flex align-items-center gap-2 bg-white px-3 py-1.5 rounded-pill shadow-sm">
          <GiGoat className="text-success flex-shrink-0" size={18} />
          <span className="fw-bold small text-success text-nowrap">
            CERTAINTY FACTOR
          </span>
        </div>
        <div>
          <h2 className="fw-bold text-dark mb-1 fs-4 fs-md-2">
            Diagnosis Penyakit Kambing
          </h2>
          <p className="text-muted small mb-0">
            Pilih gejala yang diamati pada kambing beserta tingkat keyakinan Anda.
          </p>
        </div>
      </div>

      {/* DISCLAIMER MEDIS */}
      <div className="alert alert-warning bg-warning-subtle border-0 shadow-sm rounded-4 d-flex align-items-start gap-2.5 p-3 mb-3 mb-md-4 no-print">
        <RiAlertLine className="text-dark flex-shrink-0 mt-0.5" size={20} />
        <small className="text-dark lh-base">
          <strong>Catatan:</strong> Sistem ini merupakan alat bantu skrining awal berdasarkan gejala klinis pada kambing dan tidak menggantikan pemeriksaan langsung oleh dokter hewan atau tenaga medis veteriner.
        </small>
      </div>

      {/* BAGIAN 1: FORM INPUT FULL WIDTH */}
      <div className="card border-0 shadow-sm rounded-4 mb-4 no-print">
        <div className="card-body p-3 p-sm-4">
          {/* INFO NAMA & KODE UNIK USER */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-md-8">
              <label className="fw-bold small text-muted mb-1.5 d-block">
                NAMA PENGGUNA (PETERNAK / SISWA / GURU)
              </label>
              <input
                type="text"
                className="form-control bg-light border-0 py-2 px-3 fw-semibold"
                value={namaPeternak}
                readOnly
                disabled
              />
            </div>
            <div className="col-12 col-md-4">
              <label className="fw-bold small text-muted mb-1.5 d-block">
                KODE UNIK AKUN
              </label>
              <input
                type="text"
                className="form-control bg-success bg-opacity-10 text-success border-0 py-2 px-3 fw-bold"
                value={kodeUnik}
                readOnly
                disabled
              />
            </div>
          </div>

          {/* 1. DAFTAR SEMUA GEJALA (GRID 2-3 KOLOM) */}
          <div className="d-flex justify-content-between align-items-center mb-2">
            <label className="fw-bold small text-muted m-0">
              1. PILIH GEJALA YANG DIAMATI ({gejalaList.length} TERSEDIA)
            </label>
            <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-1.5">
              Dipilih: {selectedGejala.length}
            </span>
          </div>

          <div className="row g-2 mb-4">
            {gejalaList.map((g) => {
              const aktif = selectedGejala.some((s) => s.id === g.id);
              return (
                <div key={g.id} className="col-12 col-md-6 col-xl-4">
                  <div
                    onClick={() => handleToggleGejala(g)}
                    className={`p-2.5 rounded-3 border h-100 d-flex align-items-start gap-2 transition ${
                      aktif
                        ? "bg-success bg-opacity-10 border-success"
                        : "bg-light border-light-subtle"
                    }`}
                    style={{ cursor: "pointer" }}
                  >
                    <input
                      type="checkbox"
                      className="form-check-input mt-1 flex-shrink-0 border-success"
                      checked={aktif}
                      onChange={() => {}}
                    />
                    <div className="min-w-0">
                      <span className="badge bg-success me-1.5">{g.kode}</span>
                      <span className="small fw-medium text-dark text-break">
                        {g.nama}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <hr className="my-3 my-sm-4 border-light" />

          {/* 2. TINGKAT KEYAKINAN (CF USER) */}
          <div className="d-flex justify-content-between align-items-center gap-2 mb-2.5">
            <label className="fw-bold small text-muted m-0">
              2. TINGKAT KEYAKINAN / CF USER ({selectedGejala.length} DIPILIH)
            </label>
            {selectedGejala.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedGejala([])}
                className="btn btn-link btn-sm text-danger p-0 text-decoration-none fw-semibold flex-shrink-0"
              >
                Hapus Semua
              </button>
            )}
          </div>

          {selectedGejala.length === 0 ? (
            <div className="p-3 bg-light rounded-3 border text-center">
              <small className="text-muted">
                Belum ada gejala dipilih. Silakan centang minimal 1 gejala pada daftar di atas.
              </small>
            </div>
          ) : (
            <div className="row g-2">
              {selectedGejala.map((item) => (
                <div key={item.id} className="col-12 col-lg-6">
                  <div className="p-2.5 bg-light rounded-3 border d-flex flex-column flex-sm-row justify-content-between align-items-stretch align-items-sm-center gap-2 h-100">
                    <div className="d-flex align-items-start align-items-sm-center gap-2 min-w-0">
                      <span className="badge bg-success flex-shrink-0 mt-0.5 mt-sm-0">
                        {item.kode}
                      </span>
                      <span className="fw-semibold text-dark small text-break">
                        {item.nama}
                      </span>
                    </div>

                    <div className="d-flex align-items-center gap-2 flex-shrink-0">
                      <select
                        className="form-select form-select-sm border-success fw-medium"
                        value={item.cf_user}
                        onChange={(e) => handleUbahCFUser(item.id, e.target.value)}
                      >
                        {SKALA_CF.map((s) => (
                          <option key={s.nilai} value={s.nilai}>
                            {s.label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => handleRemoveGejala(item.id)}
                        className="btn btn-sm btn-outline-danger rounded-circle p-1.5 d-inline-flex align-items-center justify-content-center flex-shrink-0"
                        title="Hapus gejala"
                        aria-label="Hapus gejala"
                      >
                        <RiCloseLine size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-footer bg-white border-0 p-3 p-sm-4 pt-0">
          <button
            type="button"
            onClick={prosesDiagnosis}
            disabled={loading}
            className="btn btn-warning w-100 fw-bold py-3 rounded-pill shadow-sm text-dark d-flex justify-content-center align-items-center gap-2"
          >
            {loading ? (
              <div className="spinner-border spinner-border-sm"></div>
            ) : (
              <RiStethoscopeLine size={20} />
            )}
            <span>
              {loading
                ? "Menghitung Certainty Factor..."
                : "PROSES DIAGNOSIS SEKARANG"}
            </span>
          </button>
        </div>
      </div>

      {/* BAGIAN 2: HASIL DIAGNOSIS (FULL WIDTH DI BAWAH) */}
      <div ref={hasilRef} className="mb-4">
        {hasilDiagnosis && (
          <div className="card border-0 shadow rounded-4 overflow-hidden print-area">
            <div className="d-none d-print-block p-3 border-bottom text-center">
              <h5 className="fw-bold mb-0">
                LAPORAN HASIL DIAGNOSIS PENYAKIT KAMBING
              </h5>
              <small>Sistem Pakar GoatExpert — Certainty Factor</small>
            </div>

            <div
              className={`p-3 p-sm-4 text-white ${
                hasilDiagnosis.status === "Terdiagnosis"
                  ? "bg-success"
                  : "bg-secondary"
              }`}
            >
              <div className="d-flex justify-content-between align-items-start gap-2">
                <div className="min-w-0">
                  <p className="mb-1 opacity-75 small fw-bold">
                    HASIL DIAGNOSIS UTAMA
                  </p>
                  {hasilDiagnosis.status === "Terdiagnosis" ? (
                    hasilDiagnosis.hasilUtama.map((p) => (
                      <h3 key={p.id} className="fw-bold mb-1 fs-4 fs-sm-3 text-break">
                        {p.kode} - {p.nama}
                      </h3>
                    ))
                  ) : (
                    <h3 className="fw-bold mb-0 fs-4 fs-sm-3">
                      Tidak terdiagnosis
                    </h3>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn btn-sm btn-light rounded-pill px-3 fw-bold d-inline-flex align-items-center gap-1 flex-shrink-0 no-print"
                >
                  <RiPrinterLine /> Cetak
                </button>
              </div>
            </div>

            <div className="card-body p-3 p-sm-4 bg-white d-flex flex-column">
              <div className="small text-muted border-bottom pb-2 mb-3 d-flex flex-column flex-sm-row justify-content-between gap-1">
                <span className="text-break">
                  Pengguna: <strong>{namaPeternak || "Umum"}</strong>{" "}
                  <span className="badge bg-success bg-opacity-10 text-success ms-1">
                    {kodeUnik}
                  </span>
                </span>
                <span className="flex-shrink-0">{hasilDiagnosis.tanggal}</span>
              </div>

              {hasilDiagnosis.status === "Terdiagnosis" ? (
                <div className="row g-3">
                  <div className="col-12 col-md-4">
                    <div className="text-center h-100 d-flex flex-column justify-content-center p-3 bg-success bg-opacity-10 rounded-4">
                      <div className="display-4 fw-bold text-success">
                        {hasilDiagnosis.hasilUtama[0].persentase}%
                      </div>
                      <small className="text-muted text-uppercase fw-bold">
                        Nilai Kepastian (Certainty Factor)
                      </small>
                      {hasilDiagnosis.hasilUtama.length > 1 && (
                        <div className="mt-2 badge bg-warning text-dark text-wrap">
                          Terdapat {hasilDiagnosis.hasilUtama.length} penyakit dengan nilai CF tertinggi sama
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-12 col-md-8">
                    <div className="bg-light p-3 p-sm-4 rounded-4 h-100">
                      <h6 className="fw-bold text-success mb-2 d-flex align-items-center gap-2">
                        <RiSearchEyeLine className="flex-shrink-0" /> SOLUSI PENANGANAN:
                      </h6>
                      {hasilDiagnosis.hasilUtama.map((p) => (
                        <div key={p.id} className="mb-2">
                          {hasilDiagnosis.hasilUtama.length > 1 && (
                            <strong className="small d-block text-dark">
                              {p.nama}:
                            </strong>
                          )}
                          <p
                            className="text-dark opacity-75 mb-0 small text-break"
                            style={{ lineHeight: "1.6", whiteSpace: "pre-line" }}
                          >
                            {p.solusi
                              ? p.solusi
                              : "Belum ada catatan solusi penanganan dari pakar untuk penyakit ini."}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {hasilDiagnosis.peringkat.length > 1 && (
                    <div className="col-12 mt-2">
                      <h6 className="fw-bold small text-muted mb-2">
                        PERINGKAT KEMUNGKINAN PENYAKIT LAIN (CF &gt; 0):
                      </h6>
                      <ul className="list-group list-group-flush small">
                        {hasilDiagnosis.peringkat.map((item) => (
                          <li
                            key={item.id}
                            className="list-group-item px-0 py-2 d-flex justify-content-between align-items-center gap-2"
                          >
                            <span className="text-break">
                              <strong>{item.kode}</strong> - {item.nama}
                            </span>
                            <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill flex-shrink-0">
                              {item.persentase}%
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted mb-0 small">
                    Seluruh perhitungan Certainty Factor bernilai <strong>0%</strong> karena gejala yang dipilih tidak memiliki tingkat keyakinan positif atau tidak cocok dengan aturan penyakit.
                  </p>
                </div>
              )}

              <div className="mt-3 pt-3 border-top">
                <small className="fw-bold text-muted d-block mb-2">
                  GEJALA YANG DIAMATI ({hasilDiagnosis.gejalaInput.length}):
                </small>
                <div className="d-flex flex-wrap gap-1">
                  {hasilDiagnosis.gejalaInput.map((g) => (
                    <span
                      key={g.id}
                      className="badge bg-light text-dark border fw-normal text-wrap text-start"
                    >
                      {g.kode} {g.nama} (CF: {g.cf_user})
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setHasilDiagnosis(null);
                  setSelectedGejala([]);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="btn btn-outline-secondary w-100 rounded-pill mt-4 no-print"
              >
                <RiCheckDoubleLine className="me-1" /> Diagnosis Ulang
              </button>
            </div>
          </div>
        )}
      </div>

      {/* BAGIAN 3: FORM SARAN & MASUKAN PENGGUNA */}
      <div className="no-print">
        <FormMasukan defaultNama={namaPeternak} />
      </div>

      {/* POP-UP MODAL PERINGATAN VALIDASI */}
      {errorValidasi && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center p-3 no-print"
          style={{ zIndex: 1060 }}
          onClick={() => setErrorValidasi("")}
        >
          <div
            className="card border-0 shadow-lg rounded-4 text-center p-4"
            style={{ maxWidth: "400px", width: "100%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-danger bg-opacity-10 text-danger rounded-circle p-3 d-inline-flex mx-auto mb-3">
              <RiAlertLine size={36} />
            </div>
            <h5 className="fw-bold text-dark mb-2">Belum Ada Gejala Dipilih</h5>
            <p className="text-muted small mb-4">{errorValidasi}</p>
            <button
              type="button"
              onClick={() => setErrorValidasi("")}
              className="btn btn-danger rounded-pill px-4 py-2 fw-bold w-100"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
