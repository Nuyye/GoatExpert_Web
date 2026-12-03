"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import {
  RiListCheck2,
  RiAddLine,
  RiEditLine,
  RiDeleteBinLine,
  RiShieldCheckLine,
  RiCloseLine,
} from "react-icons/ri";

export default function DataGejalaPage() {
  const { isPakar } = useAuth();
  const [gejalaList, setGejalaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [idEdit, setIdEdit] = useState(null);
  const [form, setForm] = useState({ kode: "", nama: "" });

  const fetchGejala = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("gejala")
        .select("*")
        .order("kode", { ascending: true });
      if (error) throw error;
      setGejalaList(data || []);
    } catch (err) {
      alert("Gagal memuat gejala: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGejala();
  }, []);

  const bukaTambah = () => {
    setIdEdit(null);
    setForm({ kode: "", nama: "" });
    setShowModal(true);
  };

  const bukaEdit = (item) => {
    setIdEdit(item.id);
    setForm({ kode: item.kode, nama: item.nama });
    setShowModal(true);
  };

  const simpanGejala = async (e) => {
    e.preventDefault();
    if (!isPakar) return alert("Akses ditolak! Khusus Pakar.");

    try {
      if (idEdit) {
        const { error } = await supabase
          .from("gejala")
          .update({ kode: form.kode.trim(), nama: form.nama.trim() })
          .eq("id", idEdit);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("gejala")
          .insert([{ kode: form.kode.trim(), nama: form.nama.trim() }]);
        if (error) throw error;
      }
      setShowModal(false);
      fetchGejala();
    } catch (err) {
      alert("Gagal menyimpan gejala: " + err.message);
    }
  };

  const hapusGejala = async (id) => {
    if (!isPakar) return;
    if (window.confirm("Yakin ingin menghapus gejala ini?")) {
      try {
        const { error } = await supabase.from("gejala").delete().eq("id", id);
        if (error) throw error;
        fetchGejala();
      } catch (err) {
        alert("Gagal menghapus gejala: " + err.message);
      }
    }
  };

  return (
    <div className="container-fluid px-2 px-sm-3 px-md-4 pb-5">
      {/* HEADER HALAMAN */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2 mb-3 mb-md-4 mt-2">
        <div>
          <h2 className="fw-bold text-dark mb-1 fs-4 fs-md-2">
            Data Gejala Kambing
          </h2>
          <p className="text-muted small mb-0">
            {isPakar
              ? "Kelola kode dan deskripsi gejala klinis kambing Kacang."
              : "Daftar gejala klinis yang digunakan dalam diagnosis."}
          </p>
        </div>
        <div className="d-inline-flex align-items-center gap-2 bg-white px-3 py-2 rounded-pill shadow-sm flex-shrink-0">
          {isPakar ? (
            <RiShieldCheckLine className="text-danger flex-shrink-0" />
          ) : (
            <RiListCheck2 className="text-success flex-shrink-0" />
          )}
          <span
            className={`fw-bold small text-nowrap ${
              isPakar ? "text-danger" : "text-success"
            }`}
          >
            {gejalaList.length} GEJALA
          </span>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="card-header bg-white py-3 px-3 px-sm-4 border-bottom d-flex flex-column flex-sm-row justify-content-between align-items-stretch align-items-sm-center gap-2">
          <h6 className="fw-bold m-0 text-dark">Daftar Gejala Terdaftar</h6>
          {isPakar && (
            <button
              type="button"
              onClick={bukaTambah}
              className="btn btn-sm btn-warning text-dark rounded-pill px-3 py-2 fw-bold d-inline-flex align-items-center justify-content-center gap-1 text-nowrap flex-shrink-0"
            >
              <RiAddLine size={16} /> Tambah Gejala
            </button>
          )}
        </div>

        <div className="card-body p-3 p-md-0">
          {/* TAMPILAN HP (< md): KARTU RINGKAS */}
          <div className="d-flex flex-column gap-2 d-md-none">
            {loading ? (
              <div className="border rounded-4 p-4 text-center text-muted small">
                Memuat data gejala...
              </div>
            ) : gejalaList.length === 0 ? (
              <div className="border rounded-4 p-4 text-center text-muted small">
                Belum ada data gejala.
              </div>
            ) : (
              gejalaList.map((item) => (
                <div
                  key={item.id}
                  className="border rounded-3 bg-light bg-opacity-50 p-3 d-flex justify-content-between align-items-center gap-2"
                >
                  <div className="d-flex align-items-center gap-2.5 min-w-0">
                    <span className="badge bg-success bg-opacity-10 text-success px-2.5 py-1.5 rounded-pill fw-bold flex-shrink-0">
                      {item.kode}
                    </span>
                    <span className="fw-medium text-dark small text-break">
                      {item.nama}
                    </span>
                  </div>

                  {isPakar && (
                    <div className="d-flex align-items-center gap-1.5 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => bukaEdit(item)}
                        className="btn btn-sm bg-white border text-primary rounded-circle p-2 d-inline-flex align-items-center justify-content-center"
                        title="Edit gejala"
                        aria-label="Edit gejala"
                      >
                        <RiEditLine size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => hapusGejala(item.id)}
                        className="btn btn-sm bg-white border text-danger rounded-circle p-2 d-inline-flex align-items-center justify-content-center"
                        title="Hapus gejala"
                        aria-label="Hapus gejala"
                      >
                        <RiDeleteBinLine size={15} />
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* TAMPILAN DESKTOP / TABLET (>= md): TABEL */}
          <div className="table-responsive d-none d-md-block">
            <table className="table table-hover align-middle mb-0">
              <thead className="bg-light">
                <tr>
                  <th
                    className="py-3 ps-4 text-secondary small fw-bold"
                    style={{ width: "120px" }}
                  >
                    KODE
                  </th>
                  <th className="py-3 text-secondary small fw-bold">
                    NAMA GEJALA
                  </th>
                  {isPakar && (
                    <th
                      className="py-3 pe-4 text-center text-secondary small fw-bold"
                      style={{ width: "140px" }}
                    >
                      AKSI
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={isPakar ? 3 : 2} className="text-center py-5">
                      Memuat data gejala...
                    </td>
                  </tr>
                ) : gejalaList.length === 0 ? (
                  <tr>
                    <td
                      colSpan={isPakar ? 3 : 2}
                      className="text-center py-5 text-muted"
                    >
                      Belum ada data gejala.
                    </td>
                  </tr>
                ) : (
                  gejalaList.map((item) => (
                    <tr key={item.id}>
                      <td className="ps-4">
                        <span className="badge bg-success bg-opacity-10 text-success px-3 py-2 rounded-pill">
                          {item.kode}
                        </span>
                      </td>
                      <td className="fw-medium text-dark">{item.nama}</td>
                      {isPakar && (
                        <td className="text-center pe-4 text-nowrap">
                          <button
                            type="button"
                            onClick={() => bukaEdit(item)}
                            className="btn btn-sm btn-light text-primary me-2 rounded-circle p-2"
                            title="Edit gejala"
                          >
                            <RiEditLine size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => hapusGejala(item.id)}
                            className="btn btn-sm btn-light text-danger rounded-circle p-2"
                            title="Hapus gejala"
                          >
                            <RiDeleteBinLine size={16} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL TAMBAH / EDIT GEJALA */}
      {isPakar && showModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center p-3"
          style={{ zIndex: 1050 }}
        >
          <div
            className="card border-0 shadow-lg rounded-4"
            style={{ maxWidth: "460px", width: "100%" }}
          >
            <div className="card-header bg-white border-0 p-3 p-sm-4 d-flex justify-content-between align-items-center">
              <h5 className="fw-bold m-0 fs-6 fs-sm-5">
                {idEdit ? "Edit Gejala" : "Tambah Gejala Baru"}
              </h5>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="btn btn-light rounded-circle p-2"
                aria-label="Tutup modal gejala"
              >
                <RiCloseLine />
              </button>
            </div>
            <div className="card-body p-3 p-sm-4 pt-0">
              <form onSubmit={simpanGejala}>
                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">
                    KODE GEJALA
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Contoh: G32"
                    value={form.kode}
                    onChange={(e) => setForm({ ...form, kode: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label small fw-bold text-muted">
                    NAMA GEJALA
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Deskripsi gejala klinis..."
                    value={form.nama}
                    onChange={(e) => setForm({ ...form, nama: e.target.value })}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-success w-100 rounded-pill py-2 fw-bold"
                >
                  Simpan Gejala
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}