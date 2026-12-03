"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import { GiGoat } from "react-icons/gi";
import {
  RiVirusLine,
  RiListCheck2,
  RiBookOpenLine,
  RiHistoryLine,
  RiSearchEyeLine,
  RiArrowRightLine,
  RiInformationLine,
  RiShieldCheckLine,
  RiSparklingLine,
} from "react-icons/ri";

export default function DashboardPage() {
  const { profile, user, isPakar } = useAuth();
  const [stats, setStats] = useState({
    penyakit: 0,
    gejala: 0,
    aturan: 0,
    konsultasi: 0,
  });
  const [recentKonsultasi, setRecentKonsultasi] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [
          { count: pCount },
          { count: gCount },
          { count: aCount },
          { count: kCount },
          { data: kList },
        ] = await Promise.all([
          supabase.from("penyakit").select("*", { count: "exact", head: true }),
          supabase.from("gejala").select("*", { count: "exact", head: true }),
          supabase
            .from("basis_pengetahuan")
            .select("*", { count: "exact", head: true }),
          supabase
            .from("konsultasi")
            .select("*", { count: "exact", head: true }),
          supabase
            .from("konsultasi")
            .select(`
              id,
              nama_pengguna,
              tanggal_konsultasi,
              hasil_konsultasi (
                persentase,
                is_tertinggi,
                penyakit (kode, nama)
              )
            `)
            .order("id", { ascending: false })
            .limit(4),
        ]);

        setStats({
          penyakit: pCount || 0,
          gejala: gCount || 0,
          aturan: aCount || 0,
          konsultasi: kCount || 0,
        });
        setRecentKonsultasi(kList || []);
      } catch (err) {
        console.error("Gagal memuat data dashboard:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="container-fluid px-2 px-sm-3 px-md-4 pb-5">
      {/* BANNER SELAMAT DATANG */}
      <div
        className="card border-0 shadow-sm rounded-4 text-white mb-4 overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #14532d 0%, #064e3b 100%)",
        }}
      >
        <div className="card-body p-4 p-md-5 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-4">
          <div>
            <span className="badge bg-warning text-dark fw-bold mb-2 px-3 py-1 rounded-pill">
              {isPakar ? "Mode Pakar / Admin" : "Portal Pengguna"}
            </span>
            <h2 className="fw-bold mb-2 fs-3 fs-md-2">
              Selamat Datang,{" "}
              {profile?.nama_lengkap || user?.email || "Peternak"}!
            </h2>
            <p className="text-white-50 mb-0" style={{ maxWidth: "600px" }}>
              Sistem Pakar Diagnosis Penyakit Kambing menggunakan metode
              Certainty Factor untuk membantu identifikasi awal gejala dan
              edukasi penanganan ternak.
            </p>
          </div>
          <div className="d-flex flex-column flex-sm-row gap-2 flex-shrink-0">
            <Link
              href="/panduan"
              className="btn btn-outline-light btn-lg rounded-pill px-4 py-3 fw-bold d-inline-flex align-items-center justify-content-center gap-2"
            >
              <RiBookOpenLine size={20} /> Tata Cara Pakai
            </Link>
            <Link
              href="/diagnosis"
              className="btn btn-warning btn-lg rounded-pill px-4 py-3 fw-bold text-dark shadow d-inline-flex align-items-center justify-content-center gap-2"
            >
              <RiSearchEyeLine size={20} /> Mulai Diagnosis <RiArrowRightLine />
            </Link>
          </div>
        </div>
      </div>

      {/* KARTU STATISTIK */}
      <div className="row g-3 g-md-4 mb-4">
        <div className="col-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-3 p-md-4 d-flex align-items-center gap-3">
              <div className="bg-success bg-opacity-10 text-success p-3 rounded-4 flex-shrink-0">
                <RiVirusLine size={26} />
              </div>
              <div>
                <small
                  className="text-muted fw-bold d-block"
                  style={{ fontSize: "0.72rem" }}
                >
                  DATA PENYAKIT
                </small>
                <h3 className="fw-bold text-dark mb-0">
                  {loading ? "..." : stats.penyakit}
                </h3>
              </div>
            </div>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-3 p-md-4 d-flex align-items-center gap-3">
              <div className="bg-warning bg-opacity-10 text-warning p-3 rounded-4 flex-shrink-0">
                <RiListCheck2 size={26} />
              </div>
              <div>
                <small
                  className="text-muted fw-bold d-block"
                  style={{ fontSize: "0.72rem" }}
                >
                  DATA GEJALA
                </small>
                <h3 className="fw-bold text-dark mb-0">
                  {loading ? "..." : stats.gejala}
                </h3>
              </div>
            </div>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-3 p-md-4 d-flex align-items-center gap-3">
              <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-4 flex-shrink-0">
                <RiBookOpenLine size={26} />
              </div>
              <div>
                <small
                  className="text-muted fw-bold d-block"
                  style={{ fontSize: "0.72rem" }}
                >
                  ATURAN CF
                </small>
                <h3 className="fw-bold text-dark mb-0">
                  {loading ? "..." : stats.aturan}
                </h3>
              </div>
            </div>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-3 p-md-4 d-flex align-items-center gap-3">
              <div className="bg-info bg-opacity-10 text-info p-3 rounded-4 flex-shrink-0">
                <RiHistoryLine size={26} />
              </div>
              <div>
                <small
                  className="text-muted fw-bold d-block"
                  style={{ fontSize: "0.72rem" }}
                >
                  KONSULTASI
                </small>
                <h3 className="fw-bold text-dark mb-0">
                  {loading ? "..." : stats.konsultasi}
                </h3>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* NAVIGASI CEPAT */}
      <div className="card border-0 shadow-sm rounded-4 mb-4">
        <div className="card-body p-4">
          <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
            <GiGoat className="text-success" size={20} /> Menu Utama Sistem
          </h6>
          <div className="row g-3">
            <div className="col-md-4">
              <Link
                href="/diagnosis"
                className="btn btn-outline-success w-100 p-3 rounded-4 text-start fw-bold"
              >
                1. Konsultasi &amp; Diagnosis CF →
              </Link>
            </div>
            <div className="col-md-4">
              <Link
                href="/aturan-penyakit"
                className="btn btn-outline-dark w-100 p-3 rounded-4 text-start fw-bold"
              >
                2. Lihat Basis Pengetahuan (
                {loading ? "..." : `${stats.aturan} Aturan`}) →
              </Link>
            </div>
            <div className="col-md-4">
              <Link
                href="/riwayat"
                className="btn btn-outline-primary w-100 p-3 rounded-4 text-start fw-bold"
              >
                3. Riwayat &amp; Cetak Laporan →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* KONSULTASI TERBARU & PANDUAN SINGKAT */}
      <div className="row g-3 g-md-4 mb-4">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                  <RiHistoryLine className="text-info" size={19} /> Konsultasi
                  Terbaru
                </h6>
                <Link
                  href="/riwayat"
                  className="small fw-bold text-decoration-none text-success"
                >
                  Lihat semua →
                </Link>
              </div>

              {loading ? (
                <p className="text-muted small mb-0">Memuat riwayat...</p>
              ) : recentKonsultasi.length > 0 ? (
                <div className="d-flex flex-column gap-2">
                  {recentKonsultasi.map((item) => {
                    const utama = item.hasil_konsultasi?.find(
                      (h) => h.is_tertinggi
                    );

                    return (
                      <div
                        key={item.id}
                        className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center gap-2"
                      >
                        <div className="min-w-0">
                          <div className="fw-bold text-dark small text-truncate">
                            {item.nama_pengguna || `Sesi Konsultasi #${item.id}`}
                          </div>
                          <small className="text-muted d-block">
                            {item.tanggal_konsultasi
                              ? new Date(
                                  item.tanggal_konsultasi
                                ).toLocaleString("id-ID", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : "Tercatat di sistem"}
                            {utama?.penyakit && (
                              <span className="text-success fw-semibold">
                                {" "}
                                • {utama.penyakit.kode} - {utama.penyakit.nama} (
                                {utama.persentase}%)
                              </span>
                            )}
                          </small>
                        </div>
                        <Link
                          href="/riwayat"
                          className="btn btn-sm btn-outline-secondary rounded-pill px-3 flex-shrink-0"
                        >
                          Detail
                        </Link>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 rounded-3 bg-light border text-center text-muted small">
                  Belum ada riwayat konsultasi tercatat. Mulai diagnosis pertama
                  untuk melihat rekapnya di sini.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4 d-flex flex-column justify-content-between">
              <div>
                <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                  <RiSparklingLine className="text-warning" size={19} /> Alur
                  Penggunaan Cepat
                </h6>
                <ol className="ps-3 mb-0 small text-muted d-flex flex-column gap-2">
                  <li>
                    <strong className="text-dark">Pilih Gejala Klinis:</strong>{" "}
                    Tandai gejala yang diamati pada ternak beserta tingkat
                    keyakinannya.
                  </li>
                  <li>
                    <strong className="text-dark">Tinjau Nilai CF:</strong>{" "}
                    Sistem menghitung tingkat kepastian berdasarkan bobot pakar
                    dan input pengguna.
                  </li>
                  <li>
                    <strong className="text-dark">Terapkan Penanganan Awal:</strong>{" "}
                    Gunakan panduan solusi awal dan segera hubungi dokter hewan
                    jika ada tanda darurat.
                  </li>
                </ol>
              </div>
              <div className="pt-3">
                <Link
                  href="/panduan"
                  className="btn btn-sm btn-outline-success rounded-pill px-3 fw-bold d-inline-flex align-items-center gap-1"
                >
                  Baca Panduan &amp; Penjelasan Keyakinan User →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TENTANG KAMI & CATATAN EDUKASI */}
      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body p-4 p-md-5">
          <div className="row g-4 align-items-center">
            <div className="col-lg-8">
              <span className="badge bg-success bg-opacity-10 text-success fw-bold px-3 py-1 rounded-pill mb-2 d-inline-flex align-items-center gap-1">
                <RiInformationLine /> TENTANG KAMI
              </span>
              <h5 className="fw-bold text-dark mb-2">Tentang GoatExpert</h5>
              <p className="text-muted small mb-3" style={{ lineHeight: "1.75" }}>
                <strong>GoatExpert</strong> adalah aplikasi sistem pakar berbasis
                web yang dirancang untuk membantu peternak, pelajar, dan
                pengelola ternak mengenali kemungkinan penyakit pada kambing
                secara cepat menggunakan pendekatan{" "}
                <em>Certainty Factor</em> (CF), sekaligus menyediakan informasi
                gejala, penyebab umum, dan langkah penanganan awal yang
                terstruktur.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link
                  href="/data-penyakit"
                  className="btn btn-sm btn-success rounded-pill px-3 fw-bold"
                >
                  Jelajahi Data Penyakit
                </Link>
                <Link
                  href="/info-kambing"
                  className="btn btn-sm btn-outline-success rounded-pill px-3 fw-bold"
                >
                  Info &amp; Jenis Kambing
                </Link>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="p-3 p-md-4 rounded-4 bg-warning bg-opacity-10 border border-warning border-opacity-25">
                <div className="fw-bold text-dark small mb-1 d-flex align-items-center gap-2">
                  <RiShieldCheckLine className="text-warning" size={18} />
                  Catatan Penting
                </div>
                <p className="text-muted small mb-0" style={{ lineHeight: "1.65" }}>
                  Nilai Certainty Factor merupakan tingkat keyakinan sistem
                  berdasarkan aturan dan gejala yang dimasukkan, bukan
                  pengganti pemeriksaan langsung oleh dokter hewan.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}