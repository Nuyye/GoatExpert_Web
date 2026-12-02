"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import { hitungCF } from "@/utils/hitungCF";
import {
  RiSearchEyeLine,
  RiCloseLine,
  RiAddLine,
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
  const { user, profile } = useAuth();

  // Master Data dari Supabase
  const [gejalaList, setGejalaList] = useState([]);
  const [penyakitList, setPenyakitList] = useState([]);
  const [aturanList, setAturanList] = useState([]);

  // Input Pengguna: [{ id, kode, nama, cf_user }]
  const [selectedGejala, setSelectedGejala] = useState([]);
  const [namaPeternak, setNamaPeternak] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Hasil & Status Proses
  const [hasilDiagnosis, setHasilDiagnosis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorValidasi, setErrorValidasi] = useState("");

  useEffect(() => {
    if (profile?.nama_lengkap) {
      setNamaPeternak(profile.nama_lengkap);
    } else if (user?.email) {
      setNamaPeternak(user.email);
    }
  }, [profile, user]);

  // 1. Load Master Gejala, Penyakit, dan Basis Pengetahuan
  useEffect(() => {
    const fetchMasterData = async () => {
      try {
        const [{ data: gData }, { data: pData }, { data: aData }] =
          await Promise.all([
            supabase.from("gejala").select("*").order("kode", { ascending: true }),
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

  // 2. Tambah Gejala ke Daftar Pilihan (Default CF User = 0.6)
  const handleSelectGejala = (item) => {
    setErrorValidasi("");
    const sudahAda = selectedGejala.find((g) => g.id === item.id);
    if (!sudahAda) {
      setSelectedGejala([...selectedGejala, { ...item, cf_user: 0.6 }]);
    }
    setSearchTerm("");
  };

  // 3. Ubah Nilai Skala CF User pada Gejala Terpilih
  const handleUbahCFUser = (id, nilaiBaru) => {
    setSelectedGejala(
      selectedGejala.map((item) =>
        item.id === id ? { ...item, cf_user: parseFloat(nilaiBaru) } : item
      )
    );
  };

  // 4. Hapus Gejala Terpilih
  const handleRemoveGejala = (id) => {
    setSelectedGejala(selectedGejala.filter((item) => item.id !== id));
  };

  // 5. Eksekusi Perhitungan Certainty Factor & Simpan Riwayat
  const prosesDiagnosis = async () => {
    setErrorValidasi("");

    if (selectedGejala.length === 0) {
      setErrorValidasi(
        "Pilih minimal satu gejala terlebih dahulu sebelum memproses diagnosis."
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
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat memproses diagnosis: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredGejala = gejalaList.filter(
    (item) =>
      !selectedGejala.some((sel) => sel.id === item.id) &&
      (item.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.kode.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="container-fluid px-2 px-sm-3 px-md-4 pb-5">
      {/* CSS KHUSUS CETAK LAPORAN */}
      <style>{`
        @media print {
          .no-print, nav, aside, .sidebar-container, button {
            display: none !important;
          }
          .main-content-area {
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
          }
          .print-area {
            box-shadow: none !important;
            border: 1px solid #ccc !important;
            width: 100% !important;
          }
        }
      `}</style>

      {/* HEADER */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2 mb-3 mb-md-4 mt-2 no-print">
        <div>
          <h2 className="fw-bold text-dark mb-1 fs-4 fs-md-2">
            Diagnosis Penyakit Kambing
          </h2>
          <p className="text-muted small mb-0">
            Pilih gejala yang diamati pada kambing Kacang beserta tingkat keyakinan Anda.
          </p>
        </div>
        <div className="d-inline-flex align-items-center gap-2 bg-white px-3 py-2 rounded-pill shadow-sm align-self-start align-self-sm-auto">
          <GiGoat className="text-success flex-shrink-0" size={20} />
          <span className="fw-bold small text-success text-nowrap">
            CERTAINTY FACTOR
          </span>
        </div>
      </div>

      {/* DISCLAIMER MEDIS */}
      <div className="alert alert-light border shadow-sm rounded-4 d-flex align-items-start align-items-sm-center gap-3 py-2 py-sm-3 px-3 px-sm-4 mb-4 no-print">
        <RiAlertLine className="text-warning flex-shrink-0 mt-1 mt-sm-0" size={22} />
        <small className="text-muted lh-sm">
          <strong>Catatan:</strong> Sistem ini merupakan alat bantu diagnosis awal berdasarkan gejala klinis pada kambing Kacang di SMK Salafiyah Syafi&apos;iyah dan tidak menggantikan pemeriksaan tenaga ahli / dokter hewan.
        </small>
      </div>

      <div className="row g-3 g-lg-4">
        {/* KOLOM KIRI: INPUT GEJALA & SKALA CF USER */}
        <div className="col-12 col-lg-7 no-print">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-3 p-sm-4">
              <div className="mb-3">
                <label className="fw-bold small text-muted mb-1 d-block">
                  NAMA PENGGUNA (SISWA / GURU)
                </label>
                <input
                  type="text"
                  className="form-control bg-light border-0 py-2"
                  placeholder="Masukkan nama Anda..."
                  value={namaPeternak}
                  onChange={(e) => setNamaPeternak(e.target.value)}
                />
              </div>

              <label className="fw-bold small text-muted mb-2 d-block">
                1. CARI ATAU PILIH GEJALA ({gejalaList.length} GEJALA TERSEDIA)
              </label>

              {/* INPUT SEARCH + DROPDOWN */}
              <div className="position-relative mb-3">
                <input
                  type="text"
                  className="form-control bg-light border-0 py-2 px-3"
                  placeholder="Ketik kode atau nama gejala (misal: G01, perut, diare, mata)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <div
                    className="position-absolute start-0 end-0 bg-white shadow-lg rounded-3 mt-1 overflow-auto border"
                    style={{ zIndex: 30, maxHeight: "240px" }}
                  >
                    {filteredGejala.length > 0 ? (
                      filteredGejala.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => handleSelectGejala(item)}
                          className="p-2 p-sm-3 border-bottom d-flex justify-content-between align-items-center gap-2"
                          style={{ cursor: "pointer" }}
                        >
                          <div className="d-flex align-items-start align-items-sm-center gap-2 flex-wrap">
                            <span className="badge bg-success bg-opacity-10 text-success flex-shrink-0">
                              {item.kode}
                            </span>
                            <span className="fw-medium text-dark small">
                              {item.nama}
                            </span>
                          </div>
                          <RiAddLine className="text-success flex-shrink-0" size={18} />
                        </div>
                      ))
                    ) : (
                      <div className="p-3 text-center text-muted small">
                        Gejala tidak ditemukan atau sudah dipilih.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* DAFTAR CEPAT PILIH GEJALA */}
              <details className="mb-3">
                <summary
                  className="small text-success fw-bold"
                  style={{ cursor: "pointer" }}
                >
                  Lihat Semua Daftar {gejalaList.length || 31} Gejala (Klik untuk memilih langsung)
                </summary>
                <div
                  className="mt-2 p-2 bg-light rounded-3 overflow-auto d-flex flex-wrap gap-1.5 gap-sm-2"
                  style={{ maxHeight: "180px" }}
                >
                  {gejalaList.map((g) => {
                    const aktif = selectedGejala.some((s) => s.id === g.id);
                    return (
                      <button
                        key={g.id}
                        type="button"
                        disabled={aktif}
                        onClick={() => handleSelectGejala(g)}
                        className={`btn btn-sm rounded-pill text-start ${
                          aktif ? "btn-secondary opacity-50" : "btn-outline-success"
                        }`}
                      >
                        {g.kode} - {g.nama}
                      </button>
                    );
                  })}
                </div>
              </details>

              <hr className="my-3 my-sm-4 border-light" />

              {/* LIST GEJALA TERPILIH + PILIHAN SKALA CF USER */}
              <div className="d-flex justify-content-between align-items-center mb-3">
                <label className="fw-bold small text-muted m-0">
                  2. TENTUKAN TINGKAT KEYAKINAN GEJALA ({selectedGejala.length} DIPILIH)
                </label>
                {selectedGejala.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedGejala([])}
                    className="btn btn-link btn-sm text-danger p-0 text-decoration-none fw-semibold"
                  >
                    Hapus Semua
                  </button>
                )}
              </div>

              {errorValidasi && (
                <div className="alert alert-danger py-2 small rounded-3">
                  {errorValidasi}
                </div>
              )}

              {selectedGejala.length === 0 ? (
                <div className="text-center w-100 py-4 px-3 bg-light rounded-3 border">
                  <small className="text-muted">
                    Belum ada gejala dipilih. Cari atau pilih gejala di atas terlebih dahulu.
                  </small>
                </div>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {selectedGejala.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 p-sm-3 bg-light rounded-3 border d-flex flex-column flex-md-row justify-content-between align-items-stretch align-items-md-center gap-2"
                    >
                      <div className="d-flex align-items-center gap-2">
                        <span className="badge bg-success flex-shrink-0">
                          {item.kode}
                        </span>
                        <span className="fw-semibold text-dark small">
                          {item.nama}
                        </span>
                      </div>

                      <div className="d-flex align-items-center gap-2">
                        <select
                          className="form-select form-select-sm border-success fw-medium w-100"
                          style={{ minWidth: "185px" }}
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
                          className="btn btn-sm btn-outline-danger rounded-circle p-1.5 flex-shrink-0"
                          title="Hapus gejala"
                        >
                          <RiCloseLine size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card-footer bg-white border-0 p-3 p-sm-4 pt-0 pt-sm-0">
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
        </div>

        {/* KOLOM KANAN: HASIL DIAGNOSIS & LAPORAN CETAK */}
        <div className="col-12 col-lg-5">
          {hasilDiagnosis ? (
            <div className="card border-0 shadow rounded-4 overflow-hidden h-100 print-area">
              <div className="d-none d-print-block p-4 border-bottom text-center">
                <h5 className="fw-bold mb-0">LAPORAN HASIL DIAGNOSIS PENYAKIT KAMBING</h5>
                <small>
                  Program Keahlian Peternakan Ruminansia — SMK Salafiyah Syafi&apos;iyah, Pohuwato
                </small>
              </div>

              <div
                className={`p-3 p-sm-4 text-white ${
                  hasilDiagnosis.status === "Terdiagnosis" ? "bg-success" : "bg-secondary"
                }`}
              >
                <div className="d-flex justify-content-between align-items-start gap-2">
                  <div>
                    <p className="mb-1 opacity-75 small fw-bold">HASIL DIAGNOSIS UTAMA</p>
                    {hasilDiagnosis.status === "Terdiagnosis" ? (
                      hasilDiagnosis.hasilUtama.map((p) => (
                        <h3 key={p.id} className="fw-bold mb-1 fs-4 fs-sm-3">
                          {p.kode} - {p.nama}
                        </h3>
                      ))
                    ) : (
                      <h3 className="fw-bold mb-0 fs-4 fs-sm-3">Tidak terdiagnosis</h3>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="btn btn-sm btn-light rounded-pill px-3 fw-bold d-flex align-items-center gap-1 flex-shrink-0 no-print"
                  >
                    <RiPrinterLine /> Cetak
                  </button>
                </div>
              </div>

              <div className="card-body p-3 p-sm-4 bg-white d-flex flex-column">
                <div className="small text-muted border-bottom pb-2 mb-3 d-flex flex-column flex-sm-row justify-content-between gap-1">
                  <span>
                    Pengguna: <strong>{namaPeternak || "Umum"}</strong>
                  </span>
                  <span>{hasilDiagnosis.tanggal}</span>
                </div>

                {hasilDiagnosis.status === "Terdiagnosis" ? (
                  <>
                    <div className="text-center my-2 p-3 bg-success bg-opacity-10 rounded-4">
                      <div className="display-5 fw-bold text-success">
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

                    <div className="bg-light p-3 rounded-4 mt-3">
                      <h6 className="fw-bold text-success mb-2 d-flex align-items-center gap-2 small">
                        <RiSearchEyeLine /> SOLUSI PENANGANAN:
                      </h6>
                      {hasilDiagnosis.hasilUtama.map((p) => (
                        <div key={p.id} className="mb-2">
                          {hasilDiagnosis.hasilUtama.length > 1 && (
                            <strong className="small d-block text-dark">{p.nama}:</strong>
                          )}
                          <p
                            className="text-dark opacity-75 mb-0 small"
                            style={{ lineHeight: "1.6", whiteSpace: "pre-line" }}
                          >
                            {p.solusi
                              ? p.solusi
                              : "Belum ada catatan solusi penanganan dari pakar untuk penyakit ini."}
                          </p>
                        </div>
                      ))}
                    </div>

                    {hasilDiagnosis.peringkat.length > 1 && (
                      <div className="mt-3">
                        <h6 className="fw-bold small text-muted mb-2">
                          PERINGKAT KEMUNGKINAN PENYAKIT LAIN (CF &gt; 0):
                        </h6>
                        <ul className="list-group list-group-flush small">
                          {hasilDiagnosis.peringkat.map((item) => (
                            <li
                              key={item.id}
                              className="list-group-item px-0 py-2 d-flex justify-content-between align-items-center gap-2"
                            >
                              <span>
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
                  </>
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
                  <div className="d-flex flex-wrap gap-1.5">
                    {hasilDiagnosis.gejalaInput.map((g) => (
                      <span key={g.id} className="badge bg-light text-dark border fw-normal text-wrap text-start">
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
                    setSearchTerm("");
                  }}
                  className="btn btn-outline-secondary w-100 rounded-pill mt-4 no-print"
                >
                  <RiCheckDoubleLine className="me-1" /> Diagnosis Ulang
                </button>
              </div>
            </div>
          ) : (
            <div className="card border-0 shadow-sm rounded-4 h-100 bg-light d-flex align-items-center justify-content-center p-4 p-sm-5 text-center">
              <div>
                <GiGoat size={56} className="text-secondary opacity-50 mb-3" />
                <h5 className="fw-bold text-secondary fs-6 fs-sm-5">
                  Menunggu Input Gejala
                </h5>
                <p className="small text-muted mb-3">
                  Pilih minimal 1 gejala di sebelah kiri, tentukan skala keyakinan, lalu klik tombol proses.
                </p>
                <span className="badge bg-white text-success border rounded-pill px-3 py-2 small">
                  {selectedGejala.length} Gejala Siap Diproses
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}