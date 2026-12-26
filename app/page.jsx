"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { KasaLogoSvg } from "@/components/KasaMark";
import { useToast } from "@/components/Toast";
import { downloadPaidReceipt, downloadQrisPoster } from "@/lib/kasaCanvas";
import { SITE } from "@/lib/site";

const MIN_AMOUNT = 1000;
const MAX_AMOUNT = 10000000;
const TIMEOUT_MS = 5 * 60 * 1000;
const POLL_MS = 3000;
const HISTORY_KEY = "kadokun_kasa_history_v1";

const DENOMINATIONS = [
  { label: "10K", value: 10000 },
  { label: "25K", value: 25000 },
  { label: "50K", value: 50000 },
  { label: "100K", value: 100000 },
  { label: "250K", value: 250000 },
  { label: "500K", value: 500000 }
];

const ADDERS = [
  { label: "+5K", delta: 5000 },
  { label: "+20K", delta: 20000 },
  { label: "+50K", delta: 50000 }
];

const PURPOSE_TAGS = ["Donasi", "Bayar Bot", "Topup", "Jasa", "Lainnya"];

const CHANNELS = [
  { code: "EW-01", name: "GoPay", cat: "E-Wallet" },
  { code: "EW-02", name: "DANA", cat: "E-Wallet" },
  { code: "EW-03", name: "OVO", cat: "E-Wallet" },
  { code: "EW-04", name: "ShopeePay", cat: "E-Wallet" },
  { code: "EW-05", name: "LinkAja", cat: "E-Wallet" },
  { code: "EW-06", name: "AstraPay", cat: "E-Wallet" },
  { code: "BK-01", name: "BCA Mobile / myBCA", cat: "Bank" },
  { code: "BK-02", name: "Livin' by Mandiri", cat: "Bank" },
  { code: "BK-03", name: "BRImo", cat: "Bank" },
  { code: "BK-04", name: "BNI Mobile / wondr", cat: "Bank" },
  { code: "BK-05", name: "SeaBank", cat: "Bank" },
  { code: "BK-06", name: "Bank Jago", cat: "Bank" },
  { code: "BK-07", name: "Permata ME", cat: "Bank" },
  { code: "BK-08", name: "CIMB OCTO Mobile", cat: "Bank" },
  { code: "BK-09", name: "BSI Mobile / BYOND", cat: "Bank" },
  { code: "UN-01", name: "Semua Bank Berlogo QRIS", cat: "Universal" }
];

const PROTOCOL_STEPS = [
  {
    num: "01",
    title: "Tentukan Nominal",
    desc: "Ketik langsung di layar kasir atau gabungkan tombol pecahan cepat. Tanpa daftar akun."
  },
  {
    num: "02",
    title: "Cetak Slip QRIS",
    desc: "Sistem membuat QRIS dinamis khusus untuk nominalmu dengan masa berlaku 5 menit."
  },
  {
    num: "03",
    title: "Scan atau Ambil Galeri",
    desc: "Pindai langsung dari HP lain, atau unduh poster QRIS PNG lalu buka lewat menu galeri di app bayarmu."
  },
  {
    num: "04",
    title: "Lunas & Struk Instan",
    desc: "Mutasi dicek otomatis setiap 3 detik. Begitu masuk, cap LUNAS muncul dan struk PNG siap disimpan."
  }
];

const FAQS = [
  {
    q: "Bagaimana cara bayar kalau buka kadokunn.com dari HP yang sama?",
    a: "Setelah QRIS tercetak, tekan tombol UNDUH QRIS PNG. Buka GoPay, DANA, OVO, atau m-banking kamu, masuk ke menu Scan QR, lalu pilih ikon Galeri di pojok layar untuk memilih gambar QRIS yang barusan diunduh."
  },
  {
    q: "Apakah ada biaya admin tambahan?",
    a: "Nominal yang kamu masukkan adalah nominal persis yang tercetak di QRIS dinamis. Tidak ada biaya tambahan tersembunyi dari sisi kasir Kadokun."
  },
  {
    q: "Berapa batas minimal dan maksimal per transaksi?",
    a: "Minimal Rp 1.000 dan maksimal Rp 10.000.000 per satu slip QRIS dinamis. Untuk transaksi lebih besar, cukup cetak beberapa slip terpisah."
  },
  {
    q: "Sudah transfer tapi status belum berubah LUNAS?",
    a: "Tekan tombol CEK STATUS di slip untuk memaksa pengecekan ulang seketika. Jika sudah lewat 1 menit dan dana terpotong, simpan Ref ID lalu hubungi Telegram Bot atau Email Support di bawah."
  }
];

const TICKER_ITEMS = [
  "QRIS NASIONAL DINAMIS",
  "CEK MUTASI OTOMATIS 3 DETIK",
  "ADMIN RP 0",
  "TANPA LOGIN",
  "GOPAY · DANA · OVO · SHOPEEPAY",
  "BCA · MANDIRI · BRI · BNI · SEABANK · JAGO",
  "STRUK PNG INSTAN",
  "ONLINE 24/7"
];

const BARCODE_WIDTHS = [3, 1, 2, 1, 4, 1, 2, 2, 1, 3, 1, 1, 4, 2, 1, 2, 3, 1, 2, 1, 3, 2, 1, 4, 1, 2, 1, 3];

function formatRp(val) {
  const n = Math.round(Number(val || 0));
  return "Rp " + n.toLocaleString("id-ID");
}

function formatInputDots(digits) {
  if (!digits) return "";
  const num = Number(digits);
  if (!Number.isFinite(num) || num <= 0) return "";
  return num.toLocaleString("id-ID");
}

function getWibClock() {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).format(new Date());
  } catch {
    return "--:--:--";
  }
}

function getWibDate() {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "short",
      year: "numeric"
    }).format(new Date());
  } catch {
    return "2026";
  }
}

function ReceiptBarcode() {
  let x = 0;
  const rects = [];
  BARCODE_WIDTHS.forEach((w, idx) => {
    const px = w * 2.5;
    if (idx % 2 === 0) {
      rects.push(<rect key={idx} x={x} y={0} width={px} height={30} fill="#111110" />);
    }
    x += px + 2;
  });
  return (
    <svg viewBox={`0 0 ${Math.ceil(x)} 30`} width="220" height="28" aria-hidden="true">
      {rects}
    </svg>
  );
}

function QrViewfinderGlyph() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#111110" strokeWidth="2.4" aria-hidden="true">
      <rect x="3" y="3" width="6" height="6" />
      <rect x="15" y="3" width="6" height="6" />
      <rect x="3" y="15" width="6" height="6" />
      <path d="M15 15h2v2h-2zM19 15h2v6h-6v-2h4zM11 3v4M3 11h6M11 11h2v2h-2zM11 17v4" />
    </svg>
  );
}

export default function KadokunKasaPage() {
  const { toast } = useToast();

  // Navigation & UI state
  const [menuOpen, setMenuOpen] = useState(false);
  const [clockWib, setClockWib] = useState("--:--:--");
  const [dateWib, setDateWib] = useState("");
  const [channelFilter, setChannelFilter] = useState("ALL");
  const [openFaq, setOpenFaq] = useState(0);

  // Payment register input state
  const [rawDigits, setRawDigits] = useState("25000");
  const [selectedTag, setSelectedTag] = useState(PURPOSE_TAGS[0]);
  const [note, setNote] = useState("");
  const [inputError, setInputError] = useState("");

  // Transaction lifecycle: "idle" | "creating" | "qr" | "paid" | "error"
  const [phase, setPhase] = useState("idle");
  const [payData, setPayData] = useState(null);
  const [paidResult, setPaidResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [deadline, setDeadline] = useState(0);
  const [msLeft, setMsLeft] = useState(TIMEOUT_MS);
  const [checkingManual, setCheckingManual] = useState(false);
  const [history, setHistory] = useState([]);

  const pollTimer = useRef(null);
  const stopped = useRef(false);
  const slipSectionRef = useRef(null);

  const numericAmount = useMemo(() => {
    const n = Number(rawDigits || 0);
    return Number.isFinite(n) ? Math.round(n) : 0;
  }, [rawDigits]);

  const filteredChannels = useMemo(() => {
    if (channelFilter === "ALL") return CHANNELS;
    return CHANNELS.filter((c) => c.cat === channelFilter);
  }, [channelFilter]);

  // Live Jakarta (WIB) clock + restore session history after hydration
  useEffect(() => {
    setClockWib(getWibClock());
    setDateWib(getWibDate());
    const id = setInterval(() => setClockWib(getWibClock()), 1000);

    try {
      const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      if (Array.isArray(saved)) setHistory(saved.slice(0, 5));
    } catch {
      // Ignore storage errors
    }

    return () => clearInterval(id);
  }, []);

  const persistHistory = useCallback((updater) => {
    setHistory((prev) => {
      const next = (typeof updater === "function" ? updater(prev) : updater).slice(0, 5);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  }, []);

  const stopPolling = useCallback(() => {
    stopped.current = true;
    if (pollTimer.current) {
      clearInterval(pollTimer.current);
      pollTimer.current = null;
    }
  }, []);

  // Countdown tick during active QR phase
  useEffect(() => {
    if (phase !== "qr" || !deadline) return;
    const tick = () => {
      const rem = Math.max(0, deadline - Date.now());
      setMsLeft(rem);
      if (rem <= 0) {
        stopPolling();
        setPhase("error");
        setErrorMsg("Waktu QRIS 5 menit habis. Silakan cetak slip QRIS baru.");
        if (payData?.ref) {
          persistHistory((prev) =>
            prev.map((item) => (item.ref === payData.ref ? { ...item, status: "cancelled" } : item))
          );
        }
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [phase, deadline, stopPolling, payData, persistHistory]);

  const verifyPaymentStatus = useCallback(
    async (targetPay, isManual = false) => {
      if (!targetPay?.ref || stopped.current) return;
      if (isManual) setCheckingManual(true);
      try {
        const q = new URLSearchParams({
          ref: targetPay.ref,
          amount: String(targetPay.amount)
        });
        if (targetPay.created_at) q.set("created_at", String(targetPay.created_at));

        const res = await fetch(`/api/donate/status?${q.toString()}`, { cache: "no-store" });
        const data = await res.json();

        if (stopped.current) return;

        if (res.ok && data?.status === true && data.result?.paid) {
          stopPolling();
          const paidTime = `${getWibClock()} WIB · ${getWibDate()}`;
          setPaidResult({ ...data.result, time: paidTime });
          setPhase("paid");
          toast("Pembayaran LUNAS terverifikasi!", "ok");
          persistHistory((prev) =>
            prev.map((item) => (item.ref === targetPay.ref ? { ...item, status: "paid" } : item))
          );
        } else if (isManual) {
          toast("Belum terdeteksi masuk. Coba beberapa detik lagi.", "");
        }
      } catch {
        if (isManual) toast("Koneksi cek status terganggu, mencoba lagi...", "err");
      } finally {
        if (isManual) setCheckingManual(false);
      }
    },
    [stopPolling, toast, persistHistory]
  );

  // Automatic 3-second polling while waiting for QR scan
  useEffect(() => {
    if (phase !== "qr" || !payData?.ref) return;
    stopped.current = false;
    let attempts = 0;

    const runCheck = () => {
      attempts += 1;
      if (attempts > 120) {
        stopPolling();
        return;
      }
      verifyPaymentStatus(payData, false);
    };

    pollTimer.current = setInterval(runCheck, POLL_MS);
    runCheck();

    return stopPolling;
  }, [phase, payData, stopPolling, verifyPaymentStatus]);

  function handleAmountInputChange(e) {
    const onlyNums = e.target.value.replace(/\D/g, "").slice(0, 8);
    setRawDigits(onlyNums);
    setInputError("");
  }

  function handlePreset(val) {
    setRawDigits(String(val));
    setInputError("");
  }

  function handleAddDelta(delta) {
    const next = Math.min(MAX_AMOUNT, numericAmount + delta);
    setRawDigits(String(next));
    setInputError("");
  }

  async function handleCreatePayment(e) {
    if (e) e.preventDefault();
    if (!Number.isFinite(numericAmount) || numericAmount < MIN_AMOUNT) {
      setInputError("Nominal minimal Rp 1.000 untuk mencetak QRIS.");
      toast("Minimal pembayaran Rp 1.000", "err");
      return;
    }
    if (numericAmount > MAX_AMOUNT) {
      setInputError("Nominal maksimal Rp 10.000.000 per satu slip QRIS.");
      toast("Maksimal Rp 10.000.000 per transaksi", "err");
      return;
    }

    setInputError("");
    setPhase("creating");
    setErrorMsg("");
    stopPolling();

    // On mobile, gently scroll slip into view so user immediately sees printing progress
    if (typeof window !== "undefined" && window.innerWidth < 960) {
      slipSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    try {
      const res = await fetch("/api/donate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ amount: numericAmount })
      });
      const data = await res.json();

      if (!res.ok || data.status !== true || !data.result) {
        throw new Error(data.message || "Gateway tidak mengembalikan kode QRIS.");
      }

      const o = data.result;
      const nextPay = {
        ref: o.ref,
        amount: o.amount || numericAmount,
        qr_string: o.qr_string,
        qr_image: o.qr_image,
        created_at: o.created_at,
        tag: selectedTag,
        note: note.trim()
      };

      setPayData(nextPay);
      setDeadline(Date.now() + TIMEOUT_MS);
      setMsLeft(TIMEOUT_MS);
      setPhase("qr");
      toast("QRIS dinamis siap dipindai!", "ok");

      persistHistory((prev) => [
        {
          ref: nextPay.ref || `KDK-${Date.now().toString().slice(-6)}`,
          amount: nextPay.amount,
          tag: nextPay.tag,
          status: "pending",
          time: getWibClock()
        },
        ...prev.filter((item) => item.ref !== nextPay.ref)
      ]);
    } catch (err) {
      const msg = err.message || "Gagal terhubung ke gateway QRIS.";
      setErrorMsg(msg);
      setPhase("error");
      toast(msg, "err");
    }
  }

  function handleCancelOrReset() {
    const active = payData;
    const wasWaiting = phase === "qr" && active?.ref;
    stopPolling();

    if (wasWaiting) {
      fetch("/api/buy/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref: active.ref, amount: active.amount })
      }).catch(() => {});

      persistHistory((prev) =>
        prev.map((item) => (item.ref === active.ref ? { ...item, status: "cancelled" } : item))
      );
      toast("Transaksi dibatalkan.", "");
    }

    setPhase("idle");
    setPayData(null);
    setPaidResult(null);
    setErrorMsg("");
  }

  function copyValue(text, label) {
    if (!text) return;
    navigator.clipboard?.writeText(String(text));
    toast(`${label} disalin!`, "ok");
  }

  async function handleDownloadQris() {
    const svgEl = document.querySelector("#kasa-qris-svg");
    try {
      const ok = await downloadQrisPoster(payData, svgEl);
      if (ok) toast("Poster QRIS PNG berhasil diunduh!", "ok");
    } catch {
      toast("Gagal mengunduh gambar QRIS.", "err");
    }
  }

  function handleDownloadReceipt() {
    const ok = downloadPaidReceipt(payData, paidResult);
    if (ok) toast("Struk LUNAS PNG berhasil diunduh!", "ok");
  }

  const mm = String(Math.floor(msLeft / 60000)).padStart(2, "0");
  const ss = String(Math.floor((msLeft % 60000) / 1000)).padStart(2, "0");
  const timerPercent = Math.max(0, Math.min(100, (msLeft / TIMEOUT_MS) * 100));
  const isUrgent = msLeft < 60000;

  return (
    <div className="kasa-shell">
      <div className="kasa-paper-grain" aria-hidden="true" />

      {/* ====================================================================
          TOP ARCHITECTURAL LEDGER RAIL
         ==================================================================== */}
      <header className="kasa-rail">
        <div className="kasa-rail-inner">
          <a href="#kasa" className="kasa-brand-cell">
            <KasaLogoSvg className="kasa-brand-svg" />
            <span className="kasa-brand-word">
              <span className="kasa-brand-title">KADOKUNN.COM</span>
              <span className="kasa-brand-sub">KASA-01 // QRIS</span>
            </span>
          </a>

          <div className="kasa-clock-cell" aria-label="Waktu server Indonesia Barat">
            <span className="kasa-live-sq" aria-hidden="true" />
            <span>WIB {clockWib}</span>
          </div>

          <nav className="kasa-nav" aria-label="Navigasi utama">
            <a href="#kasa" className="kasa-nav-link">
              Kasa
            </a>
            <a href="#kanal" className="kasa-nav-link">
              Kanal
            </a>
            <a href="#alur" className="kasa-nav-link">
              Alur
            </a>
            <a href="#kontak" className="kasa-nav-link">
              Kontak
            </a>
            <Link href="/request-feature" className="kasa-nav-link is-utility">
              Req Fitur ↗
            </Link>
          </nav>

          <button
            type="button"
            className="kasa-menu-btn"
            aria-expanded={menuOpen}
            aria-label="Buka menu navigasi"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? "TUTUP ×" : "MENU ≡"}
          </button>
        </div>

        {menuOpen && (
          <div className="kasa-mobile-drawer" onClick={() => setMenuOpen(false)}>
            <a href="#kasa">
              <span>01 / Kasa</span>
              <span>→</span>
            </a>
            <a href="#kanal">
              <span>02 / Kanal</span>
              <span>→</span>
            </a>
            <a href="#alur">
              <span>03 / Alur & FAQ</span>
              <span>→</span>
            </a>
            <a href="#kontak">
              <span>04 / Kontak</span>
              <span>→</span>
            </a>
            <Link href="/request-feature">
              <span>REQUEST FITUR BARU</span>
              <span>↗</span>
            </Link>
          </div>
        )}
      </header>

      {/* ====================================================================
          MAIN POS TERMINAL DESK (#kasa & #bayar)
         ==================================================================== */}
      <main className="kasa-main">
        <span id="bayar" className="sr-only" aria-hidden="true" />

        <section id="kasa" className="kasa-desk" aria-label="Terminal Pembayaran QRIS Kadokun">
          {/* LEFT: INTERACTIVE REGISTER */}
          <div className="kasa-register">
            <div>
              <div className="kasa-kicker">
                <span className="kasa-kicker-blue">◆ STANDARD QRIS NASIONAL · GPN</span>
                <span className="kasa-kicker-code">AUTO-CHECK 3S</span>
              </div>

              <h1 className="kasa-title" style={{ marginTop: 14 }}>
                BAYAR QRIS.
                <br />
                <span className="kasa-title-mark">TANPA RIBET.</span>
              </h1>

              <p className="kasa-lead">
                Masukkan nominal di kasir, slip QRIS dinamis langsung tercetak di sebelah.
                Scan dari GoPay, DANA, OVO, ShopeePay, atau m-banking apa pun — lunas otomatis tanpa kirim bukti manual.
              </p>
            </div>

            <form onSubmit={handleCreatePayment} className="kasa-form" noValidate>
              {/* LCD Amount Display */}
              <div className="kasa-lcd">
                <div className="kasa-lcd-bar">
                  <span>01 // LAYAR NOMINAL (IDR)</span>
                  <span className="kasa-lcd-limit">MIN 1K · MAX 10JT</span>
                </div>
                <div className="kasa-lcd-input-row">
                  <span className="kasa-currency">Rp</span>
                  <input
                    id="kasa-amount"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    className="kasa-amount-input"
                    placeholder="0"
                    value={formatInputDots(rawDigits)}
                    onChange={handleAmountInputChange}
                    disabled={phase === "creating" || phase === "qr"}
                    aria-label="Nominal pembayaran dalam Rupiah"
                  />
                  {rawDigits && phase === "idle" && (
                    <button
                      type="button"
                      className="kasa-clear-key"
                      onClick={() => {
                        setRawDigits("");
                        setInputError("");
                      }}
                      title="Hapus nominal"
                      aria-label="Hapus nominal"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>

              {inputError && (
                <div className="kasa-alert-strip" role="alert">
                  <span>! {inputError}</span>
                  <button
                    type="button"
                    onClick={() => setInputError("")}
                    style={{ background: "none", border: "none", fontWeight: 800 }}
                    aria-label="Tutup peringatan"
                  >
                    ×
                  </button>
                </div>
              )}

              {/* Banknote Presets + Additive Stepper Keys */}
              <div>
                <div className="kasa-label-row">
                  <span>PECAHAN CEPAT</span>
                  <span>TAP UNTUK SET / TAMBAH</span>
                </div>
                <div className="kasa-denoms">
                  {DENOMINATIONS.map((d) => (
                    <button
                      key={d.value}
                      type="button"
                      disabled={phase === "creating" || phase === "qr"}
                      className={`kasa-denom-btn ${numericAmount === d.value ? "is-active" : ""}`}
                      onClick={() => handlePreset(d.value)}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
                <div className="kasa-adders">
                  {ADDERS.map((a) => (
                    <button
                      key={a.delta}
                      type="button"
                      disabled={phase === "creating" || phase === "qr"}
                      className="kasa-adder-btn"
                      onClick={() => handleAddDelta(a.delta)}
                    >
                      {a.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={phase === "creating" || phase === "qr"}
                    className="kasa-adder-btn is-reset"
                    onClick={() => {
                      setRawDigits("");
                      setInputError("");
                    }}
                  >
                    RESET
                  </button>
                </div>
              </div>

              {/* Purpose Stamps & Optional Memo */}
              <div>
                <div className="kasa-label-row">
                  <span>02 // KATEGORI &amp; CATATAN SLIP</span>
                  <span>OPSIONAL</span>
                </div>
                <div className="kasa-tags">
                  {PURPOSE_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      disabled={phase === "creating" || phase === "qr"}
                      className={`kasa-tag-btn ${selectedTag === tag ? "is-active" : ""}`}
                      onClick={() => setSelectedTag(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
                <input
                  id="kasa-note"
                  type="text"
                  className="kasa-memo-input"
                  placeholder="Tulis keterangan singkat (cth: sewa bot, traktir kopi, order...)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  disabled={phase === "creating" || phase === "qr"}
                  maxLength={60}
                />
              </div>

              {/* Submit Action */}
              <button
                type="submit"
                id="kasa-submit-btn"
                className="kasa-cta"
                disabled={phase === "creating" || phase === "qr" || numericAmount < MIN_AMOUNT}
              >
                <span>
                  {phase === "creating"
                    ? "MENCETAK SLIP QRIS..."
                    : phase === "qr"
                      ? "SLIP QRIS SEDANG AKTIF"
                      : `CETAK QRIS · ${formatRp(numericAmount)}`}
                </span>
                <span className="kasa-cta-arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </form>

            {/* Bottom Hardware Spec Strip */}
            <div className="kasa-register-specs">
              <div className="kasa-spec-item">
                <span className="kasa-spec-k">Biaya Kasir</span>
                <span className="kasa-spec-v">Rp 0</span>
              </div>
              <div className="kasa-spec-item">
                <span className="kasa-spec-k">Polling Mutasi</span>
                <span className="kasa-spec-v">Tiap 3 Detik</span>
              </div>
              <div className="kasa-spec-item">
                <span className="kasa-spec-k">Masa QRIS</span>
                <span className="kasa-spec-v">5 Menit</span>
              </div>
            </div>
          </div>

          {/* RIGHT: PHYSICAL THERMAL SLIP BAY */}
          <div className="kasa-slip-bay" ref={slipSectionRef}>
            <div className="kasa-bay-label">
              <span>SLOT CETAK // THERMAL 80MM</span>
              <span>
                {phase === "idle" && "MODE: PRATINJAU"}
                {phase === "creating" && "MODE: MENCETAK..."}
                {phase === "qr" && "MODE: SIAP SCAN"}
                {phase === "paid" && "MODE: TERVERIFIKASI"}
                {phase === "error" && "MODE: TERHENTI"}
              </span>
            </div>

            <div className="kasa-printer-slot" aria-hidden="true">
              <span className="kasa-slot-screw" />
              <span className="kasa-slot-screw" />
            </div>

            <div className="kasa-slip-unit">
              <div className="kasa-slip">
              {/* Slip Header */}
              <div className="kasa-slip-head">
                <div>
                  <div className="kasa-slip-merchant">KADOKUN · GOPAY QRIS</div>
                  <div className="kasa-slip-time">
                    {dateWib ? `${dateWib} · ${clockWib} WIB` : "SIAP TRANSAKSI"}
                  </div>
                </div>
                <span
                  className={`kasa-slip-pill ${
                    phase === "qr"
                      ? "is-live"
                      : phase === "paid"
                        ? "is-paid"
                        : phase === "error"
                          ? "is-err"
                          : ""
                  }`}
                >
                  {phase === "idle" && "PREVIEW"}
                  {phase === "creating" && "CETAK..."}
                  {phase === "qr" && "MENUNGGU"}
                  {phase === "paid" && "LUNAS"}
                  {phase === "error" && "BATAL"}
                </span>
              </div>

              {/* PHASE 1: LIVE INTERACTIVE PREVIEW */}
              {phase === "idle" && (
                <>
                  <div className="kasa-viewfinder">
                    <span className="kasa-vf-corner tl" />
                    <span className="kasa-vf-corner tr" />
                    <span className="kasa-vf-corner bl" />
                    <span className="kasa-vf-corner br" />
                    <div className="kasa-vf-icon">
                      <QrViewfinderGlyph />
                    </div>
                    <p className="kasa-vf-title">Pratinjau Slip Langsung</p>
                    <p className="kasa-vf-sub">
                      Ubah nominal atau catatan di kasir, lalu tekan tombol biru untuk mencetak QRIS dinamis.
                    </p>
                  </div>

                  <div className="kasa-ledger">
                    <div className="kasa-ledger-row">
                      <span className="kasa-ledger-k">Merchant</span>
                      <span className="kasa-ledger-v">KADOKUN</span>
                    </div>
                    <div className="kasa-ledger-row">
                      <span className="kasa-ledger-k">Kategori</span>
                      <span className="kasa-ledger-v">{selectedTag}</span>
                    </div>
                    <div className="kasa-ledger-row">
                      <span className="kasa-ledger-k">Catatan</span>
                      <span className="kasa-ledger-v">{note.trim() || "—"}</span>
                    </div>
                    <div className="kasa-ledger-row">
                      <span className="kasa-ledger-k">Biaya Admin</span>
                      <span className="kasa-ledger-v">Rp 0</span>
                    </div>
                  </div>

                  <div className="kasa-slip-total-box">
                    <span className="kasa-slip-total-lbl">Total Tagihan</span>
                    <span className="kasa-slip-total-val">{formatRp(numericAmount)}</span>
                  </div>

                  <div className="kasa-barcode-wrap">
                    <ReceiptBarcode />
                    <span className="kasa-barcode-caption">KDK-KASA // QRIS NATIONAL STD</span>
                  </div>
                </>
              )}

              {/* PHASE 2: PRINTING / CREATING */}
              {phase === "creating" && (
                <div className="kasa-print-box">
                  <div className="kasa-print-bar" role="progressbar" aria-label="Menyiapkan QRIS">
                    <div className="kasa-print-bar-fill" />
                  </div>
                  <ul className="kasa-print-steps">
                    <li>■ 01. Validasi nominal {formatRp(numericAmount)}</li>
                    <li>■ 02. Request QRIS dinamis ke gateway</li>
                    <li>□ 03. Siapkan slip &amp; aktifkan monitor mutasi</li>
                  </ul>
                </div>
              )}

              {/* PHASE 3: LIVE SCANNABLE QRIS */}
              {phase === "qr" && payData && (
                <>
                  <div className={`kasa-timer-block ${isUrgent ? "is-urgent" : ""}`}>
                    <div className="kasa-timer-row">
                      <span>MENUNGGU PEMBAYARAN</span>
                      <span>
                        {mm}:{ss}
                      </span>
                    </div>
                    <div className="kasa-timer-track">
                      <div className="kasa-timer-fill" style={{ width: `${timerPercent}%` }} />
                    </div>
                  </div>

                  <div className="kasa-qr-frame">
                    <div className="kasa-qr-tag">
                      <span>QRIS DINAMIS</span>
                      <span>BI · GPN</span>
                    </div>
                    {payData.qr_image ? (
                      <img src={payData.qr_image} alt="Kode QRIS Kadokun" className="kasa-qr-img" />
                    ) : (
                      <QRCodeSVG
                        id="kasa-qris-svg"
                        value={payData.qr_string}
                        size={216}
                        level="M"
                        includeMargin={true}
                      />
                    )}
                    <div className="kasa-qr-ref-row">
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                        REF: {payData.ref}
                      </span>
                      <button
                        type="button"
                        className="kasa-mini-copy"
                        onClick={() => copyValue(payData.ref, "Ref ID")}
                      >
                        Salin Ref
                      </button>
                    </div>
                  </div>

                  <div className="kasa-slip-total-box">
                    <div>
                      <span className="kasa-slip-total-lbl" style={{ display: "block" }}>
                        Bayar Tepat
                      </span>
                      <span className="kasa-slip-total-val">{formatRp(payData.amount)}</span>
                    </div>
                    <button
                      type="button"
                      className="kasa-mini-copy"
                      style={{ background: "#fcfbf7", padding: "6px 10px" }}
                      onClick={() => copyValue(String(payData.amount), "Nominal")}
                    >
                      Salin Nominal
                    </button>
                  </div>

                  {payData.note && (
                    <div className="kasa-ledger" style={{ marginBottom: 12 }}>
                      <div className="kasa-ledger-row">
                        <span className="kasa-ledger-k">Catatan</span>
                        <span className="kasa-ledger-v">
                          [{payData.tag}] {payData.note}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="kasa-slip-actions">
                    <button
                      type="button"
                      className="kasa-slip-btn is-cobalt"
                      onClick={handleDownloadQris}
                    >
                      Unduh QRIS PNG
                    </button>
                    <button
                      type="button"
                      className="kasa-slip-btn"
                      disabled={checkingManual}
                      onClick={() => verifyPaymentStatus(payData, true)}
                    >
                      {checkingManual ? "Mengecek..." : "Cek Status"}
                    </button>
                    <button
                      type="button"
                      className="kasa-slip-btn is-danger"
                      onClick={handleCancelOrReset}
                    >
                      Batalkan &amp; Ganti Nominal
                    </button>
                  </div>

                  <p className="kasa-slip-tip">
                    <strong>Tips 1 HP:</strong> Tap <em>Unduh QRIS PNG</em>, buka app e-wallet/bank, lalu pilih gambar dari <strong>Galeri</strong> di menu Scan QR.
                  </p>
                </>
              )}

              {/* PHASE 4: VERIFIED PAID RECEIPT */}
              {phase === "paid" && payData && (
                <>
                  <div className="kasa-stamp-wrap">
                    <span className="kasa-rubber-stamp is-paid">✓ LUNAS</span>
                  </div>

                  <div className="kasa-ledger">
                    <div className="kasa-ledger-row">
                      <span className="kasa-ledger-k">Status</span>
                      <span className="kasa-ledger-v" style={{ color: "#00a859" }}>
                        TERVERIFIKASI
                      </span>
                    </div>
                    <div className="kasa-ledger-row">
                      <span className="kasa-ledger-k">Referensi</span>
                      <span className="kasa-ledger-v">{payData.ref}</span>
                    </div>
                    <div className="kasa-ledger-row">
                      <span className="kasa-ledger-k">Waktu</span>
                      <span className="kasa-ledger-v">{paidResult?.time || `${clockWib} WIB`}</span>
                    </div>
                    <div className="kasa-ledger-row">
                      <span className="kasa-ledger-k">Kategori</span>
                      <span className="kasa-ledger-v">{payData.tag}</span>
                    </div>
                    {payData.note && (
                      <div className="kasa-ledger-row">
                        <span className="kasa-ledger-k">Catatan</span>
                        <span className="kasa-ledger-v">{payData.note}</span>
                      </div>
                    )}
                  </div>

                  <div className="kasa-slip-total-box">
                    <span className="kasa-slip-total-lbl">Diterima</span>
                    <span className="kasa-slip-total-val">{formatRp(payData.amount)}</span>
                  </div>

                  <div className="kasa-slip-actions">
                    <button
                      type="button"
                      className="kasa-slip-btn is-cobalt"
                      onClick={handleDownloadReceipt}
                    >
                      Unduh Struk PNG
                    </button>
                    <button type="button" className="kasa-slip-btn" onClick={handleCancelOrReset}>
                      Transaksi Baru
                    </button>
                  </div>

                  <div className="kasa-barcode-wrap" style={{ marginTop: 12 }}>
                    <ReceiptBarcode />
                    <span className="kasa-barcode-caption">TERIMA KASIH · KADOKUNN.COM</span>
                  </div>
                </>
              )}

              {/* PHASE 5: ERROR / EXPIRED */}
              {phase === "error" && (
                <>
                  <div className="kasa-stamp-wrap">
                    <span className="kasa-rubber-stamp is-err">✕ GAGAL</span>
                  </div>
                  <div className="kasa-err-msg">
                    {errorMsg || "Terjadi kendala saat membuat atau memverifikasi QRIS."}
                  </div>
                  <button
                    type="button"
                    className="kasa-slip-btn is-cobalt"
                    style={{ width: "100%" }}
                    onClick={handleCancelOrReset}
                  >
                    Kembali ke Kasir
                  </button>
                </>
              )}
            </div>

            <div className="kasa-slip-teeth" aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* LOCAL SESSION HISTORY DRAWER (ONLY WHEN NON-EMPTY) */}
        {history.length > 0 && (
          <section className="kasa-history" aria-label="Riwayat slip sesi ini">
            <div className="kasa-history-head">
              <span>RIWAYAT SLIP PERANGKAT INI ({history.length})</span>
              <button
                type="button"
                className="kasa-history-clear"
                onClick={() => {
                  persistHistory([]);
                  toast("Riwayat sesi dibersihkan.", "");
                }}
              >
                Bersihkan
              </button>
            </div>
            <div className="kasa-history-list">
              {history.map((item) => (
                <div key={`${item.ref}-${item.time}`} className="kasa-history-row">
                  <div className="kasa-history-left">
                    <span className={`kasa-hist-status ${item.status}`}>
                      {item.status === "paid"
                        ? "LUNAS"
                        : item.status === "cancelled"
                          ? "BATAL"
                          : "DIPROSES"}
                    </span>
                    <strong>{formatRp(item.amount)}</strong>
                    <span style={{ color: "#5b5952" }}>{item.tag}</span>
                    <span style={{ color: "#5b5952" }}>#{item.ref}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ color: "#5b5952", fontSize: 11.5 }}>{item.time} WIB</span>
                    <button
                      type="button"
                      className="kasa-mini-copy"
                      onClick={() => copyValue(item.ref, "Ref ID")}
                    >
                      Salin Ref
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* ====================================================================
          MECHANICAL MARQUEE TICKER BAND
         ==================================================================== */}
      <div className="kasa-ticker" aria-hidden="true">
        <div className="kasa-ticker-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i}>
              {item}
              <span className="kasa-ticker-sep">■</span>
            </span>
          ))}
        </div>
      </div>

      {/* ====================================================================
          CHANNEL CLEARINGHOUSE MATRIX (#kanal & #metode)
         ==================================================================== */}
      <span id="metode" className="sr-only" aria-hidden="true" />
      <section id="kanal" className="kasa-section">
        <div className="kasa-sec-head">
          <div>
            <span className="kasa-sec-index">01 // KANAL PEMBAYARAN</span>
            <h2 className="kasa-sec-title">Satu QRIS, Semua Aplikasi.</h2>
            <p className="kasa-sec-desc">
              Didukung jaringan QRIS Nasional Bank Indonesia. Pilih filter untuk mengecek e-wallet atau mobile banking kamu.
            </p>
          </div>

          <div className="kasa-filter-tabs" role="tablist" aria-label="Filter kanal pembayaran">
            {[
              { id: "ALL", label: `Semua (${CHANNELS.length})` },
              { id: "E-Wallet", label: `E-Wallet (${CHANNELS.filter((c) => c.cat === "E-Wallet").length})` },
              { id: "Bank", label: `M-Banking (${CHANNELS.filter((c) => c.cat === "Bank").length})` },
              { id: "Universal", label: `Universal (${CHANNELS.filter((c) => c.cat === "Universal").length})` }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={channelFilter === tab.id}
                className={`kasa-tab ${channelFilter === tab.id ? "is-active" : ""}`}
                onClick={() => setChannelFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="kasa-matrix">
          {filteredChannels.map((ch) => (
            <div key={ch.code} className="kasa-matrix-cell">
              <div className="kasa-matrix-top">
                <span className="kasa-matrix-code">{ch.code}</span>
                <span className={`kasa-matrix-cat ${ch.cat === "Bank" ? "bank" : ""}`}>
                  {ch.cat}
                </span>
              </div>
              <div className="kasa-matrix-name">{ch.name}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ====================================================================
          PROTOCOL BLUEPRINT + PRACTICAL FAQ (#alur & #cara)
         ==================================================================== */}
      <span id="cara" className="sr-only" aria-hidden="true" />
      <section id="alur" className="kasa-section">
        <div className="kasa-sec-head">
          <div>
            <span className="kasa-sec-index">02 // PROTOKOL KASIR</span>
            <h2 className="kasa-sec-title">Empat Langkah Sampai Lunas.</h2>
            <p className="kasa-sec-desc">
              Dirancang langsung pakai tanpa halaman login, formulir panjang, atau konfirmasi manual lewat chat.
            </p>
          </div>
        </div>

        <div className="kasa-steps">
          {PROTOCOL_STEPS.map((step) => (
            <article key={step.num} className="kasa-step-card">
              <span className="kasa-step-num">{step.num}</span>
              <h3 className="kasa-step-title">{step.title}</h3>
              <p className="kasa-step-desc">{step.desc}</p>
            </article>
          ))}
        </div>

        <div className="kasa-faq-grid">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className={`kasa-faq-item ${isOpen ? "is-open" : ""}`}>
                <button
                  type="button"
                  className="kasa-faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                >
                  <span>{item.q}</span>
                  <span className="kasa-faq-plus" aria-hidden="true">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && <div className="kasa-faq-body">{item.a}</div>}
              </div>
            );
          })}
        </div>
      </section>

      {/* ====================================================================
          COBALT SUPPORT STAMP BLOCK (#kontak & #bantuan)
         ==================================================================== */}
      <span id="bantuan" className="sr-only" aria-hidden="true" />
      <section id="kontak" className="kasa-section">
        <div className="kasa-support">
          <div>
            <span className="kasa-support-eyebrow">03 // BANTUAN &amp; KONTAK</span>
            <h2 className="kasa-support-title">Butuh Bantuan Transaksi?</h2>
            <p className="kasa-support-sub">
              Sertakan Ref ID atau struk PNG kamu saat menghubungi kami. Punya ide fitur baru untuk ekosistem Kadokun? Kirim lewat halaman Request Fitur.
            </p>
          </div>

          <div className="kasa-support-actions">
            <a
              href={SITE.whatsappChannel}
              target="_blank"
              rel="noopener noreferrer"
              className="kasa-sup-btn is-lime"
            >
              WhatsApp Channel ↗
            </a>
            <a
              href={SITE.telegramBotUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="kasa-sup-btn"
            >
              Telegram Bot ↗
            </a>
            <a href={`mailto:${SITE.supportEmail}`} className="kasa-sup-btn">
              Email Support
            </a>
            <Link href="/request-feature" className="kasa-sup-btn">
              Request Fitur →
            </Link>
          </div>
        </div>
      </section>

      {/* ====================================================================
          STARK ARCHITECTURAL FOOTER
         ==================================================================== */}
      <footer className="kasa-footer">
        <div className="kasa-footer-inner">
          <div>
            <div className="kasa-footer-big">KADOKUNN.COM</div>
            <p className="kasa-footer-meta">
              © 2026 KADOKUN KASA · TERMINAL QRIS OTOMATIS INDONESIA
            </p>
          </div>

          <div className="kasa-footer-links">
            <a href="#kasa">Kasa</a>
            <a href="#kanal">Kanal</a>
            <a href="#alur">Alur</a>
            <a href="#kontak">Kontak</a>
            <Link href="/request-feature">Request Fitur</Link>
            <Link href="/status">Status</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
