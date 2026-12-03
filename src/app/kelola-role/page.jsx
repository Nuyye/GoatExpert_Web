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

  const renderRoleBadge = (role) =>
    role === "pakar" ? (
      <span className="badge bg-danger d-inline-flex align-items-center gap-1">
        <RiShieldCheckLine /> PAKAR
      </span>
    ) : (
      <span className="badge bg-success">PENGGUNA</span>
    );

  if (authLoading || (!user && !authLoading) || (!isPakar && !authLoading)) {
    return (
      <div className="p-4 text-muted">
        Memuat hak akses halaman...
      </div>
    );
  }

  return (
    <div className="container-fluid py-3 py-md-4 px-2 px-sm-3 px-md-4 pb-5">
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1 fs-4 fs-md-3 d-flex align-items-center gap-2">
            <RiUserSettingsLine className="text-success flex-shrink-0" />
            <span>Pengaturan Role Pengguna</span>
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
          className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-2 text-nowrap flex-shrink-0 px-3 py-2"
        >
          <RiRefreshLine className={loadingData ? "spin" : ""} />
          <span>Muat Ulang</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`alert alert-${feedback.type} alert-dismissible fade show small`}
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
          <div className="row g-2 g-md-3 align-items-center justify-content-between mb-3">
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

          {/* TAMPILAN HP (< md): KARTU VERTIKAL */}
          <div className="d-flex flex-column gap-2 d-md-none">
            {loadingData ? (
              <div className="border rounded-4 py-4 px-3 text-center text-muted small">
                Mengambil data pengguna...
              </div>
            ) : filteredProfiles.length === 0 ? (
              <div className="border rounded-4 py-4 px-3 text-center text-muted small">
                Tidak ada data akun yang cocok.
              </div>
            ) : (
              filteredProfiles.map((item, idx) => {
                const isCurrentUser = item.id === user?.id;
                const isRowUpdating = updatingId === item.id;

                return (
                  <div
                    key={item.id}
                    className="card border shadow-none rounded-4 bg-light bg-opacity-50"
                  >
                    <div className="card-body p-3">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                        <div className="fw-bold text-dark text-break">
                          {idx + 1}. {item.nama_lengkap || "-"}
                        </div>
                        {isCurrentUser && (
                          <span className="badge bg-info text-dark rounded-pill flex-shrink-0">
                            Akun Anda
                          </span>
                        )}
                      </div>

                      <div className="text-muted small text-break mb-3">
                        {item.email}
                      </div>

                      <div className="pt-2 border-top d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <div className="d-flex align-items-center gap-2">
                          <span className="small text-secondary fw-semibold">
                            Role:
                          </span>
                          {renderRoleBadge(item.pakar)}
                        </div>

                        <select
                          className="form-select form-select-sm"
                          style={{ width: "135px" }}
                          value={item.pakar || "pengguna"}
                          disabled={isRowUpdating || isCurrentUser}
                          onChange={(e) =>
                            handleRoleChange(item, e.target.value)
                          }
                        >
                          <option value="pengguna">pengguna</option>
                          <option value="pakar">pakar</option>
                        </select>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* TAMPILAN DESKTOP / TABLET (>= md): TABEL */}
          <div className="table-responsive d-none d-md-block">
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
                        <td>{renderRoleBadge(item.pakar)}</td>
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