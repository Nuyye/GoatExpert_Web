"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  RiInformationLine,
  RiExternalLinkLine,
  RiSparklingLine,
  RiShieldCheckLine,
} from "react-icons/ri";

const KAMPUS_URL = "https://unipo.ac.id"; // Ganti dengan URL resmi kampus jika perlu

const FAKTA_KAMING = [
  {
    judul: "Sudut Pandang Luas (~320°–340°)",
    deskripsi:
      "Pupil mata kambing berbentuk horizontal sehingga punya jangkauan penglihatan lebar untuk mendeteksi pergerakan di sekitar kandang.",
    gambar: "/images/fakta-kambing/mata-kambing.jpg",
    alt: "Close-up mata horizontal kambing dengan sudut pandang luas",
  },
  {
    judul: "Pemilih Pakan yang Cermat (Browser)",
    deskripsi:
      "Berbeda dengan domba yang cenderung merumput rata, kambing lebih suka memilih pucuk daun, ranting muda, dan hijauan segar.",
    gambar: "/images/fakta-kambing/pakan-kambing.jpg",
    alt: "Kambing memakan hijauan segar dan pucuk daun",
  },
  {
    judul: "Sensitif terhadap Lembap & Angin Kencang",
    deskripsi:
      "Kandang yang kering, berventilasi baik, dan bebas genangan kotoran sangat membantu menekan risiko gangguan pencernaan maupun pernapasan.",
    gambar: "/images/fakta-kambing/kandang-kambing.jpg",
    alt: "Suasana kandang kambing yang bersih dan berventilasi baik",
  },
  {
    judul: "Hewan Sosial & Komunikatif",
    deskripsi:
      "Kambing punya hierarki kelompok dan pola komunikasi vokal maupun gestur—perubahan perilaku mendadak sering jadi sinyal awal kurang sehat.",
    gambar: "/images/fakta-kambing/kelompok-kambing.jpg",
    alt: "Sekelompok kambing berinteraksi di area peternakan",
  },
];

const JENIS_KAMING = [
  {
    nama: "Kambing Kacang",
    tipe: "Ras Lokal • Fokus Utama Sistem",
    ciri: "Tubuh relatif ringkas, telinga tegak, adaptif dengan iklim tropis dan pakan lokal. Sering menjadi acuan observasi gejala klinis.",
    catatan: "Unggul dalam daya tahan lingkungan dan reproduksi.",
    gambar: "/images/jenis-kambing/kambing-kacang.jpg",
    alt: "Foto Kambing Kacang ras lokal",
  },
  {
    nama: "Kambing Etawa / PE",
    tipe: "Dwiguna (Susu & Daging)",
    ciri: "Postur lebih besar dibanding Kambing Kacang, profil muka agak cembung, dan telinga panjang menggantung ke bawah.",
    catatan: "Banyak dikembangkan untuk produksi susu dan pembesaran.",
    gambar: "/images/jenis-kambing/kambing-etawa.jpg",
    alt: "Foto Kambing Etawa atau Peranakan Etawa",
  },
  {
    nama: "Kambing Boer",
    tipe: "Pedaging",
    ciri: "Berasal dari Afrika Selatan, badan lebar dan berotot padat, umumnya berbulu putih dengan kepala cokelat kemerahan.",
    catatan: "Dikenal punya laju pertumbuhan bobot yang tinggi.",
    gambar: "/images/jenis-kambing/kambing-boer.jpg",
    alt: "Foto Kambing Boer tipe pedaging",
  },
  {
    nama: "Kambing Jawa Randu",
    tipe: "Persilangan Lokal",
    ciri: "Hasil persilangan Kambing Kacang dengan Kambing Etawa, ukuran menengah dengan telinga agak panjang dan fleksibel.",
    catatan: "Populer di peternakan rakyat karena cukup adaptif.",
    gambar: "/images/jenis-kambing/kambing-jawa-randu.jpg",
    alt: "Foto Kambing Jawa Randu persilangan lokal",
  },
];

function MediaCard({ item, titleElement: TitleTag = "h3", titleClass = "h6" }) {
  const [imgGagal, setImgGagal] = useState(false);

  return (
    <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden">
      <div
        className="w-100 bg-success-subtle bg-opacity-25 d-flex align-items-center justify-content-center"
        style={{ aspectRatio: "16 / 9", overflow: "hidden" }}
      >
        {!imgGagal && item.gambar ? (
          <img
            src={item.gambar}
            alt={item.alt || item.nama || item.judul}
            loading="lazy"
            className="w-100 h-100 d-block"
            style={{ objectFit: "cover" }}
            onError={() => setImgGagal(true)}
          />
        ) : (
          <div className="text-center p-3 text-success-emphasis">
            <div className="small fw-semibold">Ilustrasi / Foto Kambing</div>
            <div className="text-secondary" style={{ fontSize: "12px" }}>
              {item.alt || item.nama || item.judul}
            </div>
          </div>
        )}
      </div>

      <div className="card-body p-3 p-md-4 d-flex flex-column justify-content-between">
        <div>
          {item.tipe ? (
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
              <TitleTag className={`${titleClass} fw-bold text-dark mb-0`}>
                {item.nama}
              </TitleTag>
              <span className="badge text-bg-light border text-secondary rounded-pill">
                {item.tipe}
              </span>
            </div>
          ) : (
            <TitleTag className={`${titleClass} fw-bold text-dark mb-2`}>
              {item.judul}
            </TitleTag>
          )}
          <p className="text-secondary small mb-2">
            {item.deskripsi || item.ciri}
          </p>
        </div>

        {item.catatan && (
          <div className="pt-2 border-top small fw-medium text-success">
            {item.catatan}
          </div>
        )}
      </div>
    </div>
  );
}

export default function InfoKambingPage() {
  const [tabAktif, setTabAktif] = useState("semua");

  return (
    <div className="container-fluid px-0">
      {/* HEADER */}
      <div className="mb-4">
        <span className="badge text-bg-success-subtle text-success border border-success-subtle rounded-pill px-3 py-2 mb-2 d-inline-flex align-items-center gap-1">
          <RiInformationLine /> Pusat Edukasi &amp; Informasi Sistem
        </span>
        <h1 className="h3 fw-bold text-dark mb-1">
          Fakta Kambing, Jenis Ras &amp; Tentang GoatExpert
        </h1>
        <p className="text-secondary mb-0">
          Ringkasan pengetahuan dasar seputar kambing, profil aplikasi sistem pakar, serta tautan resmi kampus.
        </p>
      </div>

      {/* FILTER TAB */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {[
          { id: "semua", label: "Semua Bagian" },
          { id: "fakta", label: "Fakta Kambing" },
          { id: "jenis", label: "Jenis-Jenis Kambing" },
          { id: "aplikasi", label: "Tentang Aplikasi & Kampus" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setTabAktif(tab.id)}
            className={`btn btn-sm rounded-pill px-3 py-2 fw-semibold ${
              tabAktif === tab.id ? "btn-success" : "btn-outline-secondary bg-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* FAKTA TENTANG KAMBING */}
      {(tabAktif === "semua" || tabAktif === "fakta") && (
        <section className="mb-4">
          <h2 className="h5 fw-bold text-dark mb-3 d-flex align-items-center gap-2">
            <RiSparklingLine className="text-success" /> Fakta Singkat tentang Kambing
          </h2>
          <div className="row g-3">
            {FAKTA_KAMING.map((item) => (
              <div key={item.judul} className="col-12 col-md-6">
                <MediaCard item={item} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* JENIS-JENIS KAMBING */}
      {(tabAktif === "semua" || tabAktif === "jenis") && (
        <section className="mb-4">
          <h2 className="h5 fw-bold text-dark mb-3">Jenis-Jenis Kambing Umum</h2>
          <div className="row g-3">
            {JENIS_KAMING.map((ras) => (
              <div key={ras.nama} className="col-12 col-md-6">
                <MediaCard item={ras} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TENTANG APLIKASI & LINK KAMPUS */}
      {(tabAktif === "semua" || tabAktif === "aplikasi") && (
        <section className="mb-4">
          <div className="row g-3">
            <div className="col-12 col-lg-7">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-3 p-md-4">
                  <h2 className="h5 fw-bold text-dark mb-2 d-flex align-items-center gap-2">
                    <RiShieldCheckLine className="text-success" /> Tentang Aplikasi GoatExpert
                  </h2>
                  <p className="text-secondary small mb-2">
                    <strong>GoatExpert</strong> adalah sistem pakar berbasis web untuk membantu skrining awal gejala klinis penyakit kambing menggunakan pendekatan <strong>Certainty Factor (CF)</strong>, dilengkapi pengelolaan data penyakit, gejala, dan basis pengetahuan aturan pakar.
                  </p>
                  <p className="text-secondary small mb-3">
                    Hasil perhitungan sistem bersifat informatif dan edukatif—untuk penanganan medis lanjutan, tetap utamakan pemeriksaan langsung oleh dokter hewan atau tenaga medis veteriner.
                  </p>
                  <div className="d-flex flex-wrap gap-2">
                    <Link href="/diagnosis" className="btn btn-warning fw-semibold rounded-3 px-3 py-2">
                      Mulai Diagnosis
                    </Link>
                    <Link href="/aturan-penyakit" className="btn btn-outline-success fw-semibold rounded-3 px-3 py-2">
                      Lihat Basis Pengetahuan
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-5">
              <div className="card border-0 shadow-sm rounded-4 h-100 bg-success-subtle bg-opacity-50">
                <div className="card-body p-3 p-md-4 d-flex flex-column justify-content-between">
                  <div>
                    <span className="badge text-bg-success rounded-pill mb-2">
                      Tautan Institusi
                    </span>
                    <h2 className="h5 fw-bold text-dark mb-2">Portal &amp; Website Kampus</h2>
                    <p className="text-secondary small mb-3">
                      Kunjungi situs resmi kampus untuk informasi akademik, program studi, dan kegiatan kemahasiswaan.
                    </p>
                  </div>
                  <div>
                    <a
                      href={KAMPUS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-success w-100 fw-semibold rounded-3 py-2 d-inline-flex align-items-center justify-content-center gap-2"
                    >
                      Buka Website Kampus <RiExternalLinkLine />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}