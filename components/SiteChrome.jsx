"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SITE, THEME_STORAGE } from "@/lib/site";

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export function SiteHeader({ showNav = true }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleTheme() {
    const nextDark = !isDark;
    setIsDark(nextDark);
    const root = document.documentElement;
    if (nextDark) {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
    }
    try {
      localStorage.setItem(THEME_STORAGE, nextDark ? "dark" : "light");
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <header className="kd-header">
      <div className="kd-header-inner">
        <Link href="/" className="kd-brand">
          <img
            src="/mascots/avatar-bust.webp"
            alt="Kadokun"
            className="kd-brand-avatar"
          />
          <span>Kadokun</span>
        </Link>

        <div className="kd-header-right">
          {showNav && (
            <nav className="kd-nav" aria-label="Navigasi utama">
              <Link href="/#bayar">Bayar</Link>
              <Link href="/#cara">Cara</Link>
              <Link href="/#faq">FAQ</Link>
              <Link href="/request-feature">Request Fitur</Link>
            </nav>
          )}

          <button
            type="button"
            className="kd-theme-btn"
            onClick={toggleTheme}
            aria-label={isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
            <span>{isDark ? "Light" : "Dark"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="kd-footer">
      <div className="kd-footer-inner">
        <p className="kd-footer-copy">
          © 2026 Kadokun · kadokunn.com · Pembayaran QRIS otomatis.
        </p>
        <div className="kd-footer-links">
          <a href={SITE.whatsappChannel} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
          <a href={SITE.telegramBotUrl} target="_blank" rel="noopener noreferrer">
            Telegram
          </a>
          <a href={`mailto:${SITE.supportEmail}`}>Email</a>
          <Link href="/request-feature">Request Fitur</Link>
        </div>
      </div>
    </footer>
  );
}
