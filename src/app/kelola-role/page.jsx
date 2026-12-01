"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/supabaseClient";
import { RiUserSettingsLine, RiRefreshLine, RiShieldCheckLine } from "react-icons/ri";

export default function KelolaRolePage() {
  const router = useRouter();
  const { user, isPakar, loading: authLoading } = useAuth();

  const [profiles, setProfiles] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState(null);

  const fetchProfiles = useCallback(async () => {
    setLoadingData(true);
    setFeedback(null);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, email, nama_lengkap, pakar, created_at")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProfiles(data || []);
    } catch (err) {
      console.error("Gagal memuat daftar pengguna:", err);
      setFeedback({
        type: "danger",
        message: "Gagal memuat daftar pengguna dari database.",
      });
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!isPakar) {
      router.replace("/dashboard");
      return;
    }
    fetchProfiles();
  }, [authLoading, user, isPakar, router, fetchProfiles]);

  const handleRoleChange = async (targetProfile, newRole) => {
    if (!targetProfile || targetProfile.pakar === newRole) return;

    if (targetProfile.id === user?.id && newRole !== "pakar") {
      setFeedback({
        type: "warning",
        message: "Akun yang sedang aktif tidak bisa diturunkan perannya dari Pakar.",
      });
      return;
    }

    setUpdatingId(targetProfile.id);
    setFeedback(null);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({ pakar: newRole })
        .eq("id", targetProfile.id);

      if (error) throw error;

      setProfiles((prev) =>
        prev.map((item) =>
          item.id === targetProfile.id ? { ...item, pakar: newRole } : item
        )
      );

      setFeedback({
        type: "success",
        message: `Role ${targetProfile.email} berhasil diubah menjadi "${newRole}".`,
      });
    } catch (err) {
      console.error("Gagal mengubah role:", err);
      setFeedback({
        type: "danger",
        message:
          "Gagal mengubah role. Pastikan policy RLS UPDATE pada tabel profiles sudah diaktifkan untuk Pakar.",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredProfiles = profiles.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.nama_lengkap || "").toLowerCase().includes(q) ||
      (item.email || "").toLowerCase().includes(q) ||
      (item.pakar || "").toLowerCase().includes(q)
    );
  });

  if (authLoading || (!user && !authLoading) || (!isPakar && !authLoading)) {
    return (
      <div className="p-4 text-muted">
        Memuat hak akses halaman...
      </div>
    );
  }

  return (
    <div className="container-fluid py-4 px-3 px-md-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1 d-flex align-items-center gap-2">
            <RiUserSettingsLine className="text-success" />
            Pengaturan Role Pengguna
          </h3>
          <p className="text-muted mb-0 small">
            Atur peran akun antara <strong>pengguna</strong> (mode lihat &amp; diagnosis) dan{" "}
            <strong>pakar</strong> (akses penuh kelola data &amp; basis pengetahuan).
          </p>
        </div>

        <button
          type="button"
          onClick={fetchProfiles}
          disabled={loadingData}
          className="btn btn-outline-secondary d-flex align-items-center gap-2"
        >
          <RiRefreshLine className={loadingData ? "spin" : ""} />
          <span>Muat Ulang</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`alert alert-${feedback.type} alert-dismissible fade show`}
          role="alert"
        >
          {feedback.message}
          <button
            type="button"
            className="btn-close"
            onClick={() => setFeedback(null)}
            aria-label="Close"
          />
        </div>
      )}

      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body p-3 p-md-4">
          <div className="row g-3 align-items-center justify-content-between mb-3">
            <div className="col-12 col-md-6">
              <input
                type="text"
                className="form-control"
                placeholder="Cari nama, email, atau role..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="col-12 col-md-auto text-muted small">
              Total akun terdaftar: <strong>{filteredProfiles.length}</strong>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Nama Lengkap</th>
                  <th>Email</th>
                  <th>Status Saat Ini</th>
                  <th style={{ width: "200px" }}>Ubah Role</th>
                </tr>
              </thead>
              <tbody>
                {loadingData ? (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-muted">
                      Mengambil data pengguna...
                    </td>
                  </tr>
                ) : filteredProfiles.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-muted">
                      Tidak ada data akun yang cocok.
                    </td>
                  </tr>
                ) : (
                  filteredProfiles.map((item, idx) => {
                    const isCurrentUser = item.id === user?.id;
                    const isRowUpdating = updatingId === item.id;

                    return (
                      <tr key={item.id}>
                        <td>{idx + 1}</td>
                        <td className="fw-semibold">
                          {item.nama_lengkap || "-"}
                          {isCurrentUser && (
                            <span className="badge bg-info text-dark ms-2">
                              Akun Anda
                            </span>
                          )}
                        </td>
                        <td>{item.email}</td>
                        <td>
                          {item.pakar === "pakar" ? (
                            <span className="badge bg-danger d-inline-flex align-items-center gap-1">
                              <RiShieldCheckLine /> PAKAR
                            </span>
                          ) : (
                            <span className="badge bg-success">PENGGUNA</span>
                          )}
                        </td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            value={item.pakar || "pengguna"}
                            disabled={isRowUpdating || isCurrentUser}
                            onChange={(e) =>
                              handleRoleChange(item, e.target.value)
                            }
                          >
                            <option value="pengguna">pengguna</option>
                            <option value="pakar">pakar</option>
                          </select>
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
    </div>
  );
}