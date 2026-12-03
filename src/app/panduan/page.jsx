"use client";

import React from "react";
import Link from "next/link";
import {
  RiArrowLeftLine,
  RiSearchEyeLine,
  RiCheckDoubleLine,
  RiQuestionAnswerLine,
  RiStethoscopeLine,
  RiShieldCheckLine,
  RiLightbulbFlashLine,
  RiBookOpenLine,
} from "react-icons/ri";

export default function PanduanPenggunaanPage() {
  const skalaKeyakinan = [
    {
      label: "Tidak Yakin / Ragu-ragu",
      nilai: "0,2 – 0,4",
      warna: "secondary",
      contoh:
        "Kambing tampak agak lesu, tapi Anda belum yakin apakah itu karena sakit atau hanya kelelahan/kepanasan.",
    },
    {
      label: "Cukup Yakin",
      nilai: "0,6",
      warna: "info",
      contoh:
        "Gejala terlihat cukup jelas saat diamati, misalnya nafsu makan turun sejak pagi.",
    },
    {
      label: "Yakin",
      nilai: "0,8",
      warna: "warning",
      contoh:
        "Gejala sangat jelas dan mudah dikenali, misalnya perut sisi kiri tampak membesar atau kambing sering batuk.",
    },
    {
      label: "Sangat Yakin / Pasti",
      nilai: "1,0",
      warna: "success",
      contoh:
        "Gejala benar-benar nyata dan tidak diragukan lagi, misalnya muncul keropeng tebal di mulut atau kotoran cair terus-menerus.",
    },
  ];

  return (
    <div className="container-fluid px-2 px-sm-3 px-md-4 pb-5">
      {/* TOMBOL KEMBALI */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-2 mb-3 mb-md-4">
        <Link
          href="/dashboard"
          className="btn btn-sm btn-light text-muted fw-bold d-inline-flex align-items-center gap-2 rounded-pill px-3"
        >
          <RiArrowLeftLine /> Kembali ke Dashboard
        </Link>
        <Link
          href="/diagnosis"
          className="btn btn-sm btn-success fw-bold d-inline-flex align-items-center gap-2 rounded-pill px-3"
        >
          <RiSearchEyeLine /> Langsung Mulai Diagnosis
        </Link>
      </div>

      {/* HEADER PANDUAN */}
      <div
        className="card border-0 shadow-sm rounded-4 text-white mb-4 overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #14532d 0%, #064e3b 100%)",
        }}
      >
        <div className="card-body p-4 p-md-5">
          <span className="badge bg-warning text-dark fw-bold mb-2 px-3 py-1 rounded-pill">
            PANDUAN PENGGUNA
          </span>
          <h1 className="fw-bold fs-3 fs-md-2 mb-2">
            Tata Cara Menggunakan Sistem Pakar GoatExpert
          </h1>
          <p className="text-white-50 mb-0" style={{ maxWidth: "720px" }}>
            Panduan lengkap langkah demi langkah melakukan konsultasi penyakit
            kambing, memahami cara memilih Tingkat Keyakinan User, serta membaca
            hasil persentase Certainty Factor.
          </p>
        </div>
      </div>

      {/* 4 LANGKAH UTAMA */}
      <div className="row g-3 g-md-4 mb-4">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4">
              <div className="d-flex align-items-center gap-3 mb-3">
                <span className="badge bg-success rounded-circle p-3 fs-6 fw-bold">
                  1
                </span>
                <h5 className="fw-bold text-dark mb-0 fs-6 fs-md-5">
                  Siapkan Data &amp; Amati Kondisi Kambing
                </h5>
              </div>
              <p className="text-muted small mb-0" style={{ lineHeight: "1.75" }}>
                Buka menu <strong>Mulai Diagnosis</strong>. Masukkan identitas
                singkat konsultasi (seperti nama peternak/pemilik dan keterangan
                kambing bila diminta). Sebelum memilih gejala, amati kondisi
                fisik kambing secara menyeluruh mulai dari nafsu makan, perilaku,
                kulit/bulu, mata, kuku, pernapasan, hingga bentuk kotoran.
              </p>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4">
              <div className="d-flex align-items-center gap-3 mb-3">
                <span className="badge bg-success rounded-circle p-3 fs-6 fw-bold">
                  2
                </span>
                <h5 className="fw-bold text-dark mb-0 fs-6 fs-md-5">
                  Pilih Gejala yang Benar-Benar Terlihat
                </h5>
              </div>
              <p className="text-muted small mb-0" style={{ lineHeight: "1.75" }}>
                Centang atau pilih hanya gejala yang memang tampak pada kambing.
                Gejala yang <strong>tidak muncul</strong> tidak perlu dipilih.
                Usahakan memilih minimal 2–3 gejala yang paling jelas agar hasil
                analisis sistem lebih akurat dan tidak bias ke satu gejala umum
                saja.
              </p>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4">
              <div className="d-flex align-items-center gap-3 mb-3">
                <span className="badge bg-success rounded-circle p-3 fs-6 fw-bold">
                  3
                </span>
                <h5 className="fw-bold text-dark mb-0 fs-6 fs-md-5">
                  Tentukan Tingkat Keyakinan User
                </h5>
              </div>
              <p className="text-muted small mb-0" style={{ lineHeight: "1.75" }}>
                Untuk setiap gejala yang dipilih, tentukan seberapa yakin Anda
                melihat gejala tersebut di lapangan. Jangan khawatir salah—pilih
                saja opsi yang paling menggambarkan pengamatan Anda (penjelasan
                detail tiap pilihan ada di bagian bawah halaman ini).
              </p>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4">
              <div className="d-flex align-items-center gap-3 mb-3">
                <span className="badge bg-success rounded-circle p-3 fs-6 fw-bold">
                  4
                </span>
                <h5 className="fw-bold text-dark mb-0 fs-6 fs-md-5">
                  Baca Hasil CF &amp; Terapkan Penanganan Awal
                </h5>
              </div>
              <p className="text-muted small mb-0" style={{ lineHeight: "1.75" }}>
                Klik tombol proses/diagnosis untuk melihat penyakit dengan
                nilai <strong>Certainty Factor (CF) tertinggi</strong> beserta
                kemungkinan penyakit lainnya. Ikuti panduan{" "}
                <strong>Penanganan Awal</strong> dan segera hubungi dokter
                hewan jika muncul tanda darurat.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* PENJELASAN KHUSUS TINGKAT KEYAKINAN USER */}
      <div className="card border-0 shadow-sm rounded-4 mb-4">
        <div className="card-body p-4 p-md-5">
          <div className="d-flex align-items-start gap-3 mb-3">
            <div className="bg-warning bg-opacity-10 text-warning p-3 rounded-4 flex-shrink-0">
              <RiQuestionAnswerLine size={26} />
            </div>
            <div>
              <h4 className="fw-bold text-dark fs-5 fs-md-4 mb-1">
                Apa Itu &ldquo;Tingkat Keyakinan User&rdquo;?
              </h4>
              <p className="text-muted small mb-0" style={{ lineHeight: "1.75" }}>
                <strong>Tingkat Keyakinan User</strong> adalah ukuran seberapa
                yakin Anda sebagai pengamat bahwa suatu gejala benar-benar
                terjadi pada kambing. Di lapangan, kadang gejala terlihat sangat
                jelas, tapi kadang masih samar. Nilai ini digabungkan dengan
                bobot penilaian dokter hewan (<em>CF Pakar</em>) untuk
                menghitung hasil akhir diagnosis.
              </p>
            </div>
          </div>

          <div className="row g-3 mt-2">
            {skalaKeyakinan.map((item, idx) => (
              <div key={idx} className="col-md-6">
                <div className="p-3 rounded-4 bg-light border h-100">
                  <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                    <span className="fw-bold text-dark small">{item.label}</span>
                    <span
                      className={`badge bg-${item.warna} bg-opacity-10 text-${item.warna} border border-${item.warna} border-opacity-25 rounded-pill px-3`}
                    >
                      Bobot: {item.nilai}
                    </span>
                  </div>
                  <p className="text-muted small mb-0" style={{ lineHeight: "1.65" }}>
                    <strong>Contoh kondisi:</strong> {item.contoh}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="alert alert-success border-0 rounded-4 mt-4 mb-0 d-flex align-items-start gap-3">
            <RiLightbulbFlashLine
              size={22}
              className="text-success flex-shrink-0 mt-1"
            />
            <div className="small">
              <strong>Tips Praktis:</strong> Jika Anda ragu antara dua tingkat
              keyakinan, pilih nilai yang lebih rendah terlebih dahulu (misalnya{" "}
              <em>Cukup Yakin</em> daripada <em>Sangat Yakin</em>) agar sistem
              tidak memberikan skor terlalu tinggi pada gejala yang belum pasti.
            </div>
          </div>
        </div>
      </div>

      {/* CARA MEMBACA HASIL & BATASAN MEDIS */}
      <div className="row g-3 g-md-4">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4">
              <h5 className="fw-bold text-dark fs-6 fs-md-5 mb-3 d-flex align-items-center gap-2">
                <RiCheckDoubleLine className="text-success" size={20} /> Cara
                Membaca Persentase Hasil Diagnosis
              </h5>
              <ul
                className="text-muted small mb-0 d-flex flex-column gap-2 ps-3"
                style={{ lineHeight: "1.7" }}
              >
                <li>
                  <strong className="text-dark">
                    Nilai CF Tertinggi = Dugaan Utama:
                  </strong>{" "}
                  Penyakit dengan persentase paling besar adalah yang paling
                  cocok dengan kombinasi gejala yang Anda masukkan.
                </li>
                <li>
                  <strong className="text-dark">
                    Kemungkinan Lain Tetap Perlu Diperhatikan:
                  </strong>{" "}
                  Beberapa penyakit kambing memiliki gejala mirip (seperti
                  nafsu makan turun atau lemas). Jika muncul beberapa penyakit
                  dengan nilai berdekatan, bandingkan detail gejalanya di menu{" "}
                  <Link href="/data-penyakit" className="text-success fw-bold">
                    Data Penyakit
                  </Link>
                  .
                </li>
                <li>
                  <strong className="text-dark">
                    Riwayat Tersimpan Otomatis:
                  </strong>{" "}
                  Hasil konsultasi dapat dilihat kembali atau dicetak melalui
                  menu{" "}
                  <Link href="/riwayat" className="text-success fw-bold">
                    Riwayat Konsultasi
                  </Link>{" "}
                  sebagai bahan laporan ke dokter hewan.
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 h-100 bg-warning bg-opacity-10 border border-warning border-opacity-25">
            <div className="card-body p-4 d-flex flex-column justify-content-between">
              <div>
                <h5 className="fw-bold text-dark fs-6 fs-md-5 mb-2 d-flex align-items-center gap-2">
                  <RiShieldCheckLine className="text-warning" size={20} />{" "}
                  Batasan Sistem &amp; Kapan ke Dokter Hewan
                </h5>
                <p
                  className="text-muted small mb-3"
                  style={{ lineHeight: "1.7" }}
                >
                  Persentase Certainty Factor adalah{" "}
                  <strong>tingkat keyakinan sistem pakar</strong> berdasarkan
                  aturan yang diinput, bukan diagnosis laboratorium atau pengganti
                  pemeriksaan dokter hewan.
                </p>
                <p
                  className="text-dark small fw-semibold mb-3"
                  style={{ lineHeight: "1.65" }}
                >
                  Segera hubungi dokter hewan bila kambing mengalami kembung
                  cepat membesar, sesak napas berat, tidak mampu berdiri, diare
                  berdarah/dehidrasi parah, atau luka mata keruh.
                </p>
              </div>
              <Link
                href="/diagnosis"
                className="btn btn-success rounded-pill fw-bold w-100 d-inline-flex align-items-center justify-content-center gap-2"
              >
                <RiStethoscopeLine size={18} /> Mulai Konsultasi Sekarang
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}