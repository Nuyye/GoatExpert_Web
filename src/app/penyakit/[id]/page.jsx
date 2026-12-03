"use client";

export const dynamic = "force-dynamic";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/supabaseClient";
import {
  RiMicroscopeLine,
  RiQuestionLine,
  RiBookOpenLine,
  RiArrowLeftLine,
} from "react-icons/ri";

export default function DetailPenyakitPage() {
  const params = useParams();
  const id = params?.id;
  const router = useRouter();

  const [penyakit, setPenyakit] = useState(null);
  const [gejalaTerkait, setGejalaTerkait] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fotoUtamaError, setFotoUtamaError] = useState(false);
  const [fotoPenyebabError, setFotoPenyebabError] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setFotoUtamaError(false);
      setFotoPenyebabError(false);
      try {
        const { data: pData, error: pError } = await supabase
          .from("penyakit")
          .select("*")
          .eq("id", id)
          .single();

        if (pError || !pData) throw new Error("Penyakit tidak ditemukan.");
        setPenyakit(pData);

        const { data: gData, error: gError } = await supabase
          .from("basis_pengetahuan")
          .select(`cf_pakar, gejala (kode, nama)`)
          .eq("penyakit_id", id);

        if (gError) throw gError;
        setGejalaTerkait(
          (gData || []).map((item) => ({
            ...item.gejala,
            cf_pakar: item.cf_pakar,
          }))
        );
      } catch (err) {
        console.error("Gagal ambil data detail:", err.message);
        setPenyakit(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="p-5 text-center">
        <div className="spinner-border text-success"></div>
      </div>
    );
  }

  if (!penyakit) {
    return (
      <div className="p-5 text-center">
        <h3 className="text-danger fs-5">Data Tidak Ditemukan!</h3>
        <button
          type="button"
          onClick={() => router.push("/data-penyakit")}
          className="btn btn-warning mt-3 rounded-pill px-4"
        >
          Kembali
        </button>
      </div>
    );
  }

  const tampilFotoUtama = Boolean(penyakit.foto_url) && !fotoUtamaError;
  const tampilFotoPenyebab =
    Boolean(penyakit.foto_penyebab) && !fotoPenyebabError;

  return (
    <div className="container-fluid px-2 px-sm-3 px-md-4 pb-5">
      <button
        type="button"
        onClick={() => router.push("/data-penyakit")}
        className="btn btn-sm btn-light text-muted fw-bold mb-3 mb-md-4 mt-2 d-inline-flex align-items-center gap-2 rounded-pill px-3"
      >
        <RiArrowLeftLine /> Kembali ke Daftar Penyakit
      </button>

      {/* HEADER & FOTO PENYAKIT */}
      <div className="card border-0 shadow-lg rounded-4 overflow-hidden mb-4 mb-md-5">
        <div className="row g-0">
          <div
            className="col-12 col-md-5 position-relative bg-light d-flex align-items-center justify-content-center overflow-hidden"
            style={{ minHeight: "240px" }}
          >
            {tampilFotoUtama ? (
              <img
                src={penyakit.foto_url}
                className="w-100 h-100"
                alt={penyakit.nama}
                style={{
                  objectFit: "cover",
                  minHeight: "240px",
                  maxHeight: "380px",
                  display: "block",
                }}
                onError={() => setFotoUtamaError(true)}
              />
            ) : (
              <div className="p-4 p-sm-5 text-center text-muted">
                <p className="fw-bold mb-1 small">Belum Ada Foto Penyakit</p>
                <small className="d-block">
                  Foto dapat ditambahkan oleh pakar.
                </small>
              </div>
            )}
            <div className="position-absolute top-0 start-0 m-3">
              <span className="badge bg-success shadow-sm px-3 py-2 fw-bold fs-6 rounded-pill">
                {penyakit.kode}
              </span>
            </div>
          </div>

          <div className="col-12 col-md-7">
            <div className="card-body p-3 p-sm-4 p-md-5">
              <h1 className="fw-bold text-dark fs-3 fs-md-1 mb-2 text-break">
                {penyakit.nama}
              </h1>
              <p className="text-muted small mb-4 border-bottom pb-3">
                Informasi lengkap mengenai gejala klinis dan solusi penanganan penyakit kambing.
              </p>

              <div className="bg-light rounded-4 p-3 border">
                <small
                  className="text-uppercase text-muted fw-bold d-block mb-1"
                  style={{ fontSize: "0.7rem" }}
                >
                  KETERANGAN PENYEBAB
                </small>
                <h6 className="fw-bold text-dark mb-0 d-flex align-items-start gap-2 text-break">
                  <RiMicroscopeLine className="text-success flex-shrink-0 mt-1" />
                  <span>{penyakit.penyebab || "Belum dilengkapi oleh pakar."}</span>
                </h6>

                {tampilFotoPenyebab && (
                  <div className="mt-3 rounded-3 overflow-hidden border bg-white">
                    <img
                      src={penyakit.foto_penyebab}
                      alt={`Penyebab ${penyakit.nama}`}
                      className="w-100"
                      style={{
                        maxHeight: "220px",
                        objectFit: "cover",
                        display: "block",
                      }}
                      onError={() => setFotoPenyebabError(true)}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3 g-md-4">
        <div className="col-12 col-md-6">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-3 p-sm-4">
              <h5 className="fw-bold text-success fs-6 fs-md-5 mb-3 d-flex align-items-center gap-2">
                <RiQuestionLine className="flex-shrink-0" />
                <span>GEJALA TERKAIT ({gejalaTerkait.length})</span>
              </h5>
              {gejalaTerkait.length > 0 ? (
                <div className="d-flex flex-wrap gap-2">
                  {gejalaTerkait.map((g, index) => (
                    <div
                      key={index}
                      className="bg-success bg-opacity-10 text-success px-3 py-2 rounded-3 small fw-bold border border-success border-opacity-25 text-wrap text-start"
                    >
                      {g.kode} - {g.nama} (CF Pakar: {g.cf_pakar})
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted small mb-0">
                  Belum ada gejala yang dihubungkan.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-3 p-sm-4">
              <h5 className="fw-bold text-warning fs-6 fs-md-5 mb-3 d-flex align-items-center gap-2">
                <RiBookOpenLine className="flex-shrink-0" />
                <span>SOLUSI PENANGANAN</span>
              </h5>
              <p
                className="text-dark opacity-75 mb-0 small text-break"
                style={{ lineHeight: "1.8", whiteSpace: "pre-line" }}
              >
                {penyakit.solusi
                  ? penyakit.solusi
                  : "Solusi penanganan belum diisi oleh pakar."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}