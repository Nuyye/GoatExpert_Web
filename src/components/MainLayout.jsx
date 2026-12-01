"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { RiMenuLine } from "react-icons/ri";
import Sidebar from "./Sidebar";
import Topbar from "./TopBar";

const MainLayout = ({ children }) => {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Halaman publik tanpa Sidebar & Topbar
  const isPublicPage =
    pathname === "/" || pathname === "/login" || pathname === "/register";

  if (isPublicPage) {
    return <>{children}</>;
  }

  return (
    <div style={{ backgroundColor: "#f8fafc", minHeight: "100vh" }}>
      {/* 1. SIDEBAR */}
      <Sidebar
        isOpen={isSidebarOpen}
        closeSidebar={() => setIsSidebarOpen(false)}
      />

      {/* OVERLAY HITAM MOBILE */}
      <div
        className={`sidebar-overlay ${isSidebarOpen ? "show" : ""}`}
        onClick={() => setIsSidebarOpen(false)}
      ></div>

      {/* 2. AREA KONTEN UTAMA */}
      <main className="main-content-area">
        {/* TOMBOL HAMBURGER MOBILE */}
        <div
          className="d-md-none p-3 pb-0 d-flex align-items-center justify-content-between position-relative"
          style={{ zIndex: 1020 }}
        >
          <h5 className="fw-bold text-success m-0">GoatExpert</h5>
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="btn btn-light shadow-sm text-success border"
            style={{ cursor: "pointer" }}
          >
            <RiMenuLine size={24} />
          </button>
        </div>

        {/* TOPBAR */}
        <div className="mb-3">
          <Topbar />
        </div>

        {/* KONTEN HALAMAN */}
        <div className="mt-3 mt-md-0">{children}</div>
      </main>
    </div>
  );
};

export default MainLayout;