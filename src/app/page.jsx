"use client";

import React from "react";
import Link from "next/link";
import { FiArrowRight, FiCheckCircle, FiCpu, FiShield } from "react-icons/fi";
import { GiGoat } from "react-icons/gi";

export default function HomePage() {
  return (
    <div
      className="min-vh-100 d-flex flex-column"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      {/* NAVBAR */}
      <nav
        className="navbar navbar-expand-lg py-3 fixed-top shadow-sm"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(10px)",
        }}
      >
        <div className="container">
          <div className="d-flex align-items-center gap-2">
            <div
              className="bg-success rounded-3 p-2 d-flex align-items-center justify-content-center"
              style={{ width: 40, height: 40 }}
            >
              <GiGoat color="white" size={24} />
            </div>
            <h5 className="mb-0 fw-bold" style={{ color: "#14532d" }}>
              GoatExpert
            </h5>
          </div>
          <div className="d-flex gap-2">
            <Link
              href="/login"
              className="btn rounded-pill px-4 fw-bold"
              style={{ border: "2px solid #14532d", color: "#14532d" }}
            >
              Masuk Akun
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section
        className="flex-grow-1 d-flex align-items-center justify-content-center pt-5 pb-5 text-center px-3"
        style={{
          marginTop: "60px",
          background:
            "linear-gradient(rgba(6, 78, 59, 0.9), rgba(20, 83, 45, 0.95)), url('/bg-kambing.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          color: "white",
          minHeight: "85vh",
          borderBottomRightRadius: "50px",
          borderBottomLeftRadius: "50px",
        }}
      >
        <div className="container">
          <div
            className="mb-4 d-inline-block px-4 py-2 rounded-pill fw-bold small shadow"
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              border: "1px solid rgba(251, 191, 36, 0.5)",
              color: "#fbbf24",
            }}
          >
            SMK Salafiyah Syafi&apos;iyah — Program Keahlian Peternakan Ruminansia
          </div>

          <h1
            className="display-4 fw-bold mb-4"
            style={{ lineHeight: "1.2", textShadow: "0 2px 10px rgba(0,0,0,0.3)" }}
          >
            Sistem Pakar Diagnosis <br />
            <span style={{ color: "#fbbf24" }}>Penyakit Kambing Kacang</span>
          </h1>

          <p
            className="lead mb-5 px-md-5 mx-auto text-white-50"
            style={{ maxWidth: "720px" }}
          >
            Alat bantu diagnosis awal penyakit kambing berbasis gejala klinis menggunakan metode Certainty Factor (CF) untuk mendukung pembelajaran praktik dan pemeliharaan ternak.
          </p>

          <div className="d-flex gap-3 justify-content-center flex-column flex-sm-row">
            <Link
              href="/diagnosis"
              className="btn btn-lg rounded-pill px-5 py-3 fw-bold shadow-lg d-flex align-items-center justify-content-center gap-2"
              style={{
                background: "linear-gradient(45deg, #f59e0b, #fbbf24)",
                color: "#000",
                border: "none",
              }}
            >
              Mulai Diagnosis Sekarang <FiArrowRight />
            </Link>

            <Link
              href="/dashboard"
              className="btn btn-outline-light btn-lg rounded-pill px-5 py-3 fw-bold d-flex align-items-center justify-content-center gap-2"
            >
              Lihat Dashboard
            </Link>
          </div>

          <div className="row mt-5 pt-4 justify-content-center g-4 text-white">
            <div className="col-4 col-md-2 border-end border-white border-opacity-25">
              <h3 className="fw-bold mb-0">9</h3>
              <small className="text-white-50">Jenis Penyakit</small>
            </div>
            <div className="col-4 col-md-2 border-end border-white border-opacity-25">
              <h3 className="fw-bold mb-0">31</h3>
              <small className="text-white-50">Gejala Klinis</small>
            </div>
            <div className="col-4 col-md-2">
              <h3 className="fw-bold mb-0">45</h3>
              <small className="text-white-50">Aturan Pakar</small>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="py-5" style={{ backgroundColor: "#f0fdf4" }}>
        <div className="container py-4">
          <div className="row justify-content-center mb-5">
            <div className="col-md-8 text-center">
              <h6 className="text-success fw-bold text-uppercase">Keunggulan Sistem</h6>
              <h2 className="fw-bold text-dark">Pendukung Pembelajaran Peternakan Ruminansia</h2>
            </div>
          </div>

          <div className="row g-4 text-center">
            <div className="col-md-4">
              <div className="p-5 rounded-4 h-100 border-0 shadow-sm bg-white">
                <div className="bg-success bg-opacity-10 p-3 rounded-circle d-inline-block mb-4">
                  <FiCpu size={32} className="text-success" />
                </div>
                <h4 className="fw-bold text-dark mb-3">Metode Certainty Factor</h4>
                <p className="text-muted mb-0">
                  Menghitung tingkat kepastian diagnosis berdasarkan kombinasi bobot pakar dan tingkat keyakinan pengguna.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="p-5 rounded-4 h-100 border-0 shadow-sm bg-white">
                <div className="bg-warning bg-opacity-10 p-3 rounded-circle d-inline-block mb-4">
                  <FiShield size={32} className="text-warning" />
                </div>
                <h4 className="fw-bold text-dark mb-3">Basis Pengetahuan Terkelola</h4>
                <p className="text-muted mb-0">
                  Guru Peternakan Ruminansia (pakar) dapat memperbarui data penyakit, gejala, nilai CF pakar, dan solusi penanganan secara langsung.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="p-5 rounded-4 h-100 border-0 shadow-sm bg-white">
                <div className="bg-primary bg-opacity-10 p-3 rounded-circle d-inline-block mb-4">
                  <FiCheckCircle size={32} className="text-primary" />
                </div>
                <h4 className="fw-bold text-dark mb-3">Riwayat &amp; Laporan Cetak</h4>
                <p className="text-muted mb-0">
                  Setiap hasil konsultasi tersimpan rapi dan dapat dicetak sebagai dokumentasi praktik siswa maupun guru.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-4 text-center text-secondary small bg-white border-top">
        <div className="container d-flex justify-content-between align-items-center flex-column flex-md-row">
          <p className="mb-0">&copy; 2026 GoatExpert — SMK Salafiyah Syafi&apos;iyah, Pohuwato.</p>
          <p className="mb-0">Alat bantu diagnosis awal, tidak menggantikan tenaga ahli.</p>
        </div>
      </footer>
    </div>
  );
}