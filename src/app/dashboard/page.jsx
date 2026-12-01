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
} from "react-icons/ri";

export default function DashboardPage() {
  const { profile, user, isPakar } = useAuth();
  const [stats, setStats] = useState({
    penyakit: 0,
    gejala: 0,
    aturan: 0,
    konsultasi: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [
          { count: pCount },
          { count: gCount },
          { count: aCount },
          { count: kCount },
        ] = await Promise.all([
          supabase.from("penyakit").select("*", { count: "exact", head: true }),
          supabase.from("gejala").select("*", { count: "exact", head: true }),
          supabase
            .from("basis_pengetahuan")
            .select("*", { count: "exact", head: true }),
          supabase
            .from("konsultasi")
            .select("*", { count: "exact", head: true }),
        ]);

        setStats({
          penyakit: pCount || 0,
          gejala: gCount || 0,
          aturan: aCount || 0,
          konsultasi: kCount || 0,
        });
      } catch (err) {
        console.error("Gagal memuat statistik:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="container-fluid pb-5">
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
            <h2 className="fw-bold mb-2">
              Selamat Datang, {profile?.nama_lengkap || user?.email || "Peternak"}!
            </h2>
            <p className="text-white-50 mb-0" style={{ maxWidth: "600px" }}>
              Sistem Pakar Diagnosis Penyakit Kambing Kacang menggunakan metode Certainty Factor pada Program Keahlian Peternakan Ruminansia SMK Salafiyah Syafi&apos;iyah.
            </p>
          </div>
          <Link
            href="/diagnosis"
            className="btn btn-warning btn-lg rounded-pill px-4 py-3 fw-bold text-dark shadow d-flex align-items-center gap-2 flex-shrink-0"
          >
            <RiSearchEyeLine size={20} /> Mulai Diagnosis <RiArrowRightLine />
          </Link>
        </div>
      </div>

      {/* KARTU STATISTIK */}
      <div className="row g-4 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4 d-flex align-items-center gap-3">
              <div className="bg-success bg-opacity-10 text-success p-3 rounded-4">
                <RiVirusLine size={28} />
              </div>
              <div>
                <small className="text-muted fw-bold d-block">DATA PENYAKIT</small>
                <h3 className="fw-bold text-dark mb-0">
                  {loading ? "..." : stats.penyakit}
                </h3>
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4 d-flex align-items-center gap-3">
              <div className="bg-warning bg-opacity-10 text-warning p-3 rounded-4">
                <RiListCheck2 size={28} />
              </div>
              <div>
                <small className="text-muted fw-bold d-block">DATA GEJALA</small>
                <h3 className="fw-bold text-dark mb-0">
                  {loading ? "..." : stats.gejala}
                </h3>
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4 d-flex align-items-center gap-3">
              <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-4">
                <RiBookOpenLine size={28} />
              </div>
              <div>
                <small className="text-muted fw-bold d-block">ATURAN CF</small>
                <h3 className="fw-bold text-dark mb-0">
                  {loading ? "..." : stats.aturan}
                </h3>
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4 d-flex align-items-center gap-3">
              <div className="bg-info bg-opacity-10 text-info p-3 rounded-4">
                <RiHistoryLine size={28} />
              </div>
              <div>
                <small className="text-muted fw-bold d-block">KONSULTASI</small>
                <h3 className="fw-bold text-dark mb-0">
                  {loading ? "..." : stats.konsultasi}
                </h3>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* NAVIGASI CEPAT */}
      <div className="card border-0 shadow-sm rounded-4">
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
                2. Lihat Basis Pengetahuan (45 Aturan) →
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
    </div>
  );
}