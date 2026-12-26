"use client";

import { useEffect, useState } from "react";

const GUIDE_STOPS = [
  {
    id: "hero",
    label: "Mulai",
    pose: "/mascots/hero.webp",
    text: "Haii! Aku pemandu Kadokun ♪ Yuk turun ke panel bayar!",
    nextId: "bayar",
    nextLabel: "Turun ke Bayar ↓"
  },
  {
    id: "bayar",
    label: "Bayar",
    pose: "/mascots/pay.webp",
    text: "Di sini buat isi nominal & cetak kode QRIS dinamis ya!",
    nextId: "cara",
    nextLabel: "Lanjut ke Cara ↓"
  },
  {
    id: "cara",
    label: "Cara",
    pose: "/mascots/scan.webp",
    text: "Bagian ini jelasin 3 langkah bayar sampai lunas otomatis.",
    nextId: "metode",
    nextLabel: "Lihat Metode ↓"
  },
  {
    id: "metode",
    label: "Metode",
    pose: "/mascots/wallet.webp",
    text: "Daftar e-wallet & m-banking yang bisa dipakai scan QRIS.",
    nextId: "faq",
    nextLabel: "Cek FAQ ↓"
  },
  {
    id: "faq",
    label: "FAQ",
    pose: "/mascots/faq.webp",
    text: "Ada kendala? Klik pertanyaan untuk lihat jawabannya!",
    nextId: "bayar",
    nextLabel: "Naik ke Bayar ↑"
  }
];

export default function MascotGuide({ phase = "idle" }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [hopping, setHopping] = useState(false);
  const [minimized, setMinimized] = useState(true);
  const [facingRight, setFacingRight] = useState(false);
  const [prevIdx, setPrevIdx] = useState(0);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth >= 1480) {
      setMinimized(false);
    }
  }, []);

  // Observe sections as user scrolls so mascot hops down/up like descending stairs
  useEffect(() => {
    const ids = GUIDE_STOPS.map((s) => s.id);
    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!elements.length) return;

    const handleScroll = () => {
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60;
      let bestIdx = 0;
      if (atBottom) {
        bestIdx = ids.length - 1;
      } else {
        const marker = window.innerHeight * 0.36;
        for (let i = 0; i < ids.length; i += 1) {
          const el = document.getElementById(ids[i]);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= marker) {
            bestIdx = i;
          }
        }
      }
      setActiveIdx((curr) => {
        if (curr !== bestIdx) {
          setPrevIdx(curr);
          setFacingRight(bestIdx > curr);
          setHopping(false);
          requestAnimationFrame(() => setHopping(true));
        }
        return bestIdx;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const current = GUIDE_STOPS[activeIdx] || GUIDE_STOPS[0];

  // Dynamic pose & caption when transaction state changes inside Bayar panel
  let poseSrc = current.pose;
  let bubbleText = current.text;
  if (phase === "qr") {
    poseSrc = "/mascots/scan.webp";
    bubbleText = "QRIS sudah jadi! Scan pakai e-wallet atau m-banking ya ♪";
  } else if (phase === "paid") {
    poseSrc = "/mascots/paid.webp";
    bubbleText = "Yeay! Pembayaran berhasil & lunas ♡ Simpan struknya!";
  } else if (phase === "creating") {
    poseSrc = "/mascots/pay.webp";
    bubbleText = "Sebentar ya, lagi nyiapin kode QRIS buat kamu...";
  }

  function jumpToSection(targetId) {
    const el = document.getElementById(targetId);
    if (!el) return;
    setHopping(false);
    requestAnimationFrame(() => setHopping(true));
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (minimized) {
    return (
      <button
        type="button"
        className={`kd-guide-fab ${hopping ? "is-hopping" : ""}`}
        onClick={() => setMinimized(false)}
        aria-label={`Buka panduan ${current.label}`}
      >
        <img src={poseSrc} alt="" />
        <span className="kd-guide-fab-meta">
          <small>
            Tangga {activeIdx + 1}/{GUIDE_STOPS.length}
          </small>
          <strong>{current.label} · Panduan</strong>
        </span>
      </button>
    );
  }

  const stairStepProgress = ((activeIdx + 1) / GUIDE_STOPS.length) * 100;

  return (
    <aside className="kd-guide" aria-label="Pemandu interaktif Kadokun">
      <div className="kd-guide-card">
        <div className="kd-guide-top">
          <span className="kd-guide-step-lbl">
            Tangga {activeIdx + 1}/{GUIDE_STOPS.length} · {current.label}
          </span>
          <button
            type="button"
            className="kd-guide-close"
            onClick={() => setMinimized(true)}
            aria-label="Sembunyikan panduan"
          >
            −
          </button>
        </div>

        <p className="kd-guide-msg" key={`${current.id}-${phase}`}>
          {bubbleText}
        </p>

        {/* Visual stair-step pills so user can click any step */}
        <div className="kd-guide-stairs" role="navigation" aria-label="Loncat ke bagian">
          {GUIDE_STOPS.map((stop, idx) => (
            <button
              key={stop.id}
              type="button"
              className={`kd-stair-dot ${idx === activeIdx ? "is-active" : idx < activeIdx ? "is-passed" : ""}`}
              style={{ marginTop: `${idx * 3}px` }}
              title={stop.label}
              aria-label={`Ke bagian ${stop.label}`}
              onClick={() => jumpToSection(stop.id)}
            />
          ))}
        </div>

        <button
          type="button"
          className="kd-guide-next"
          onClick={() => jumpToSection(current.nextId)}
        >
          {current.nextLabel}
        </button>

        <div className="kd-guide-progress" aria-hidden="true">
          <span style={{ width: `${stairStepProgress}%` }} />
        </div>
      </div>

      <button
        type="button"
        className={`kd-guide-sprite ${hopping ? "is-hopping" : ""} ${facingRight && prevIdx !== activeIdx ? "is-step-down" : ""}`}
        onClick={() => jumpToSection(current.nextId)}
        onAnimationEnd={() => setHopping(false)}
        aria-label={`Klik maskot untuk ${current.nextLabel}`}
      >
        <img src={poseSrc} alt="Pemandu 3D Kadokun" />
        <span className="kd-guide-shadow" aria-hidden="true" />
      </button>
    </aside>
  );
}
