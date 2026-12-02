"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { RiMenuLine } from "react-icons/ri";
import Sidebar from "./Sidebar";

export default function AppShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  const hideSidebar =
    pathname === "/" || pathname === "/login" || pathname === "/register";

  if (hideSidebar) {
    return <main className="min-vh-100">{children}</main>;
  }

  return (
    <div className="min-vh-100 d-flex flex-column">
      {/* TOPBAR MOBILE */}
      <header
        className="d-md-none d-flex align-items-center justify-content-between px-3 py-2 bg-white border-bottom sticky-top"
        style={{ zIndex: 1030 }}
      >
        <span className="fw-bold text-success">GoatExpert</span>
        <button
          type="button"
          onClick={() => setSidebarOpen((prev) => !prev)}
          className="btn btn-light border rounded-3 p-2 d-inline-flex align-items-center"
          aria-label="Buka menu navigasi"
        >
          <RiMenuLine size={20} />
        </button>
      </header>

      {/* BACKDROP MOBILE SAAT SIDEBAR TERBUKA */}
      {sidebarOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-md-none"
          style={{ zIndex: 1035 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar
        isOpen={sidebarOpen}
        closeSidebar={() => setSidebarOpen(false)}
      />

      <main className="main-content-area flex-grow-1 p-2 p-sm-3 p-md-4">
        {children}
      </main>
    </div>
  );
}