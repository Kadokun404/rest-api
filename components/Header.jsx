"use client";
import { useState, useEffect } from "react";
import { MenuIcon, CloseIcon } from "./Icons";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  // Close menu on hash change / click
  useEffect(() => {
    const handleHash = () => setMenuOpen(false);
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a href="#bayar" className="brand" aria-label="Kadokun - Bayar QRIS">
          <span className="brand-mark">K</span>
          <span className="brand-title">Kadokun</span>
        </a>

        <nav className="nav" aria-label="Navigasi utama">
          <a href="/#bayar">Bayar</a>
          <a href="/#metode">Metode</a>
          <a href="/#cara">Cara</a>
          <a href="/request-feature">Request Fitur</a>
          <a href="/#bantuan">Bantuan</a>
        </nav>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="nav-mobile"
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div id="nav-mobile" className="nav-mobile">
          <a href="/#bayar" onClick={() => setMenuOpen(false)}>Bayar</a>
          <a href="/#metode" onClick={() => setMenuOpen(false)}>Metode</a>
          <a href="/#cara" onClick={() => setMenuOpen(false)}>Cara</a>
          <a href="/request-feature" onClick={() => setMenuOpen(false)}>Request Fitur</a>
          <a href="/#bantuan" onClick={() => setMenuOpen(false)}>Bantuan</a>
        </div>
      )}
    </header>
  );
}
