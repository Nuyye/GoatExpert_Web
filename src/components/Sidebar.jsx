"use client";

import React, { useState } from "react";
import { ConfirmModal } from "./ConfirmModal";
import { useToastContext } from "../context/ToastContext";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { GiGoat } from "react-icons/gi";
import {
  RiDashboardLine,
  RiVirusLine,
  RiSearchEyeLine,
  RiBookOpenLine,
  RiListCheck2,
  RiHistoryLine,
  RiInformationLine,
  RiExternalLinkLine,
  RiLockPasswordLine,
  RiUserSettingsLine,
  RiChatQuoteLine,
  RiLogoutBoxRLine,
  RiLoginBoxLine,
  RiCloseLine,
} from "react-icons/ri";

const KAMPUS_URL = "https://unipo.ac.id"; // Ganti jika ingin mengarah ke URL/portal spesifik

const Sidebar = ({ isOpen, closeSidebar }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isPakar, logout } = useAuth();
  const [openConfirm, setOpenConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { showToast } = useToastContext();

  const handleOpenLogoutModal = () => {
    setOpenConfirm(true);
  };

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      setOpenConfirm(false);
      closeSidebar();
      showToast("Anda telah keluar dari akun.", "info");
      router.push("/login");
    } catch (err) {
      showToast("Gagal keluar dari akun. Coba lagi.", "error");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const isActive = (path) =>
    pathname === path
      ? "bg-warning text-dark fw-bold shadow-sm"
      : "text-white-50 hover-text-white";

  return (
    <>
      <div
        className={`d-flex flex-column flex-shrink-0 p-3 text-white fixed-top sidebar-container ${
          isOpen ? "show" : ""
        }`}
        style={{
          width: "280px",
          height: "100vh",
          backgroundColor: "#1e3a2a",
          borderRight: "1px solid #ffffff10",
          transition: "transform 0.3s ease",
          zIndex: 1040,
        }}
      >
        {/* HEADER LOGO */}
        <div className="d-flex align-items-center justify-content-between mb-3 mt-2 px-2">
          <Link
            href="/dashboard"
            className="d-flex align-items-center text-white text-decoration-none gap-3"
            onClick={closeSidebar}
          >
            <div
              className="bg-white p-2 rounded-3 d-flex align-items-center justify-content-center"
              style={{ width: 40, height: 40 }}
            >
              <GiGoat className="text-success" size={24} />
            </div>
            <div style={{ lineHeight: "1.2" }}>
              <span className="fs-5 fw-bold tracking-wide d-block">GoatExpert</span>
              <span
                className={`badge ${
                  isPakar ? "bg-danger" : user ? "bg-success" : "bg-secondary"
                } text-white`}
                style={{ fontSize: "9px", letterSpacing: "1px" }}
              >
                {isPakar ? "PAKAR (ADMIN)" : user ? "PENGGUNA" : "MODE TAMU"}
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={closeSidebar}
            className="btn btn-link text-white-50 d-md-none p-0"
            aria-label="Tutup menu navigasi"
          >
            <RiCloseLine size={24} />
          </button>
        </div>

        <hr className="border-secondary opacity-25 my-3" />

        {/* MENU NAVIGASI */}
        <ul className="nav nav-pills flex-column mb-auto gap-1 overflow-y-auto pe-1">
          <li className="nav-item">
            <Link
              href="/dashboard"
              onClick={closeSidebar}
              className={`nav-link d-flex align-items-center gap-3 ${isActive("/dashboard")}`}
            >
              <RiDashboardLine size={20} /> Dashboard
            </Link>
          </li>
          <li>
            <Link
              href="/diagnosis"
              onClick={closeSidebar}
              className={`nav-link d-flex align-items-center gap-3 ${isActive("/diagnosis")}`}
            >
              <RiSearchEyeLine size={20} /> Mulai Diagnosis
            </Link>
          </li>
          <li>
            <Link
              href="/data-penyakit"
              onClick={closeSidebar}
              className={`nav-link d-flex align-items-center gap-3 ${isActive("/data-penyakit")}`}
            >
              <RiVirusLine size={20} /> Data Penyakit
            </Link>
          </li>
          <li>
            <Link
              href="/data-gejala"
              onClick={closeSidebar}
              className={`nav-link d-flex align-items-center gap-3 ${isActive("/data-gejala")}`}
            >
              <RiListCheck2 size={20} /> Data Gejala
            </Link>
          </li>
          <li>
            <Link
              href="/aturan-penyakit"
              onClick={closeSidebar}
              className={`nav-link d-flex align-items-center gap-3 ${isActive("/aturan-penyakit")}`}
            >
              <RiBookOpenLine size={20} /> Basis Pengetahuan
            </Link>
          </li>
          <li>
            <Link
              href="/riwayat"
              onClick={closeSidebar}
              className={`nav-link d-flex align-items-center gap-3 ${isActive("/riwayat")}`}
            >
              <RiHistoryLine size={20} /> Riwayat Konsultasi
            </Link>
          </li>
          <li>
            <Link
              href="/info-kambing"
              onClick={closeSidebar}
              className={`nav-link d-flex align-items-center gap-3 ${isActive("/info-kambing")}`}
            >
              <RiInformationLine size={20} /> Info & Jenis Kambing
            </Link>
          </li>
          {user && (
            <li>
              <Link
                href="/pengaturan"
                onClick={closeSidebar}
                className={`nav-link d-flex align-items-center gap-3 ${isActive("/pengaturan")}`}
              >
                <RiLockPasswordLine size={20} /> Pengaturan Sandi
              </Link>
            </li>
          )}
          {isPakar && (
            <>
              <li>
                <Link
                  href="/data-masukan"
                  onClick={closeSidebar}
                  className={`nav-link d-flex align-items-center gap-3 ${isActive("/data-masukan")}`}
                >
                  <RiChatQuoteLine size={20} /> Data Masukan
                </Link>
              </li>
              <li>
                <Link
                  href="/kelola-role"
                  onClick={closeSidebar}
                  className={`nav-link d-flex align-items-center gap-3 ${isActive("/kelola-role")}`}
                >
                  <RiUserSettingsLine size={20} /> Pengaturan Role
                </Link>
              </li>
            </>
          )}
        </ul>

        <hr className="border-secondary opacity-25 my-2" />

        {/* LINK KAMPUS & TOMBOL LOGIN / LOGOUT */}
        <div className="mt-auto d-flex flex-column gap-2">
          <a
            href={KAMPUS_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeSidebar}
            className="btn btn-sm btn-outline-light border-opacity-25 text-start d-flex align-items-center justify-content-between px-3 py-2 rounded-3"
          >
            <span>Website Kampus</span>
            <RiExternalLinkLine size={16} />
          </a>

          {user ? (
            <button
              type="button"
              onClick={handleOpenLogoutModal}
              className="btn btn-danger w-100 text-start d-flex align-items-center gap-3 px-3 py-2 rounded-3"
            >
              <RiLogoutBoxRLine size={20} />
              <strong>Keluar Akun</strong>
            </button>
          ) : (
            <Link
              href="/login"
              onClick={closeSidebar}
              className="btn btn-warning text-dark w-100 text-start d-flex align-items-center gap-3 px-3 py-2 rounded-3 fw-bold"
            >
              <RiLoginBoxLine size={20} />
              <span>Masuk Pakar / Siswa</span>
            </Link>
          )}
        </div>
      </div>

      <ConfirmModal
        open={openConfirm}
        title="Keluar dari Akun"
        message="Keluar dari akun Anda?"
        confirmText="Ya, Keluar"
        cancelText="Batal"
        loading={isLoggingOut}
        onCancel={() => setOpenConfirm(false)}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
};

export default Sidebar;