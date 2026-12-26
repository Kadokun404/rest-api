"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import MascotGuide from "@/components/MascotGuide";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { useToast } from "@/components/Toast";
import { downloadQrisPng, downloadReceiptPng } from "@/lib/qrisCanvas";

const MIN_AMOUNT = 1000;
const MAX_AMOUNT = 10000000;
const TIMEOUT_MS = 5 * 60 * 1000;
const POLL_MS = 3000;
const HISTORY_KEY = "kadokun_qris_history_v2";

const PRESETS = [
  { label: "10rb", value: 10000 },
  { label: "25rb", value: 25000 },
  { label: "50rb", value: 50000 },
  { label: "100rb", value: 100000 },
  { label: "250rb", value: 250000 },
  { label: "500rb", value: 500000 }
];

const CATEGORIES = ["Donasi", "Bayar Bot", "Topup", "Jasa", "Lainnya"];

const MASCOT_QUOTES = [
  "Haii! Aku pemandu QRIS kamu ♪",
  "Scroll pelan-pelan, aku ikut turun~",
  "Semua e-wallet & bank bisa di sini ♡",
  "Klik aku buat lompat!"
];

const STEPS = [
  {
    num: "01",
    title: "Pilih nominal",
    desc: "Ketik jumlah yang ingin dibayar atau tekan nominal cepat. Tanpa login atau daftar akun."
  },
  {
    num: "02",
    title: "Scan kode QRIS",
    desc: "Kode QRIS dinamis langsung muncul. Bisa scan langsung atau unduh PNG untuk dipilih dari galeri."
  },
  {
    num: "03",
    title: "Lunas otomatis",
    desc: "Status dicek otomatis setiap 3 detik. Begitu masuk, tanda lunas dan struk PNG langsung tersedia."
  }
];

const CHANNELS = [
  { name: "GoPay", cat: "E-Wallet" },
  { name: "DANA", cat: "E-Wallet" },
  { name: "OVO", cat: "E-Wallet" },
  { name: "ShopeePay", cat: "E-Wallet" },
  { name: "LinkAja", cat: "E-Wallet" },
  { name: "AstraPay", cat: "E-Wallet" },
  { name: "BCA Mobile / myBCA", cat: "Bank" },
  { name: "Livin' by Mandiri", cat: "Bank" },
  { name: "BRImo", cat: "Bank" },
  { name: "BNI Mobile / wondr", cat: "Bank" },
  { name: "SeaBank", cat: "Bank" },
  { name: "Bank Jago", cat: "Bank" },
  { name: "Permata ME", cat: "Bank" },
  { name: "CIMB OCTO", cat: "Bank" },
  { name: "BSI / BYOND", cat: "Bank" },
  { name: "Semua QRIS Bank", cat: "Universal" }
];

const FAQS = [
  {
    num: "01",
    q: "Bagaimana cara bayar kalau buka dari HP yang sama?",
    a: "Setelah QRIS dibuat, tekan tombol Unduh QRIS PNG. Buka GoPay, DANA, OVO, atau m-banking kamu, masuk ke menu Scan QR, lalu pilih gambar QRIS dari Galeri."
  },
  {
    num: "02",
    q: "Apakah ada biaya admin tambahan?",
    a: "Tidak ada. Nominal yang tercetak pada kode QRIS sesuai persis dengan nominal yang kamu masukkan."
  },
  {
    num: "03",
    q: "Berapa nominal minimal dan maksimal?",
    a: "Minimal Rp 1.000 dan maksimal Rp 10.000.000 untuk setiap satu transaksi QRIS dinamis."
  },
  {
    num: "04",
    q: "Sudah transfer tapi status belum berubah lunas?",
    a: "Tekan tombol Cek status untuk memeriksa ulang langsung. Jika saldo sudah terpotong lebih dari 1 menit, simpan Ref ID lalu hubungi kami lewat Telegram atau Email di bawah."
  }
];

function formatRp(val) {
  return "Rp " + Math.round(Number(val || 0)).toLocaleString("id-ID");
}

function formatDots(digits) {
  if (!digits) return "";
  const n = Number(digits);
  return Number.isFinite(n) && n > 0 ? n.toLocaleString("id-ID") : "";
}

function getWibTime() {
  try {
    return (
      new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).format(new Date()) + " WIB"
    );
  } catch {
    return "";
  }
}

export default function KadokunPaymentPage() {
  const { toast } = useToast();

  // Interactive 3D hero mascot state
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [hopping, setHopping] = useState(false);
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0 });

  // Form state
  const [rawDigits, setRawDigits] = useState("25000");
  const [showNote, setShowNote] = useState(false);
  const [selectedCat, setSelectedCat] = useState(CATEGORIES[0]);
  const [note, setNote] = useState("");
  const [inputError, setInputError] = useState("");

  // Transaction state: "idle" | "creating" | "qr" | "paid" | "error"
  const [phase, setPhase] = useState("idle");
  const [payData, setPayData] = useState(null);
  const [paidResult, setPaidResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [deadline, setDeadline] = useState(0);
  const [msLeft, setMsLeft] = useState(TIMEOUT_MS);
  const [checking, setChecking] = useState(false);

  // Sections state
  const [channelTab, setChannelTab] = useState("ALL");
  const [openFaq, setOpenFaq] = useState(0);
  const [history, setHistory] = useState([]);

  const pollRef = useRef(null);
  const stoppedRef = useRef(false);

  const numericAmount = useMemo(() => {
    const n = Number(rawDigits || 0);
    return Number.isFinite(n) ? Math.round(n) : 0;
  }, [rawDigits]);

  const filteredChannels = useMemo(() => {
    if (channelTab === "ALL") return CHANNELS;
    return CHANNELS.filter((c) => c.cat === channelTab);
  }, [channelTab]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      if (Array.isArray(saved)) setHistory(saved.slice(0, 5));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const saveHistory = useCallback((updater) => {
    setHistory((prev) => {
      const next = (typeof updater === "function" ? updater(prev) : updater).slice(0, 5);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const stopPolling = useCallback(() => {
    stoppedRef.current = true;
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (phase !== "qr" || !deadline) return;
    const tick = () => {
      const rem = Math.max(0, deadline - Date.now());
      setMsLeft(rem);
      if (rem <= 0) {
        stopPolling();
        setPhase("error");
        setErrorMsg("Waktu pembayaran 5 menit sudah habis. Silakan buat kode QRIS baru.");
        if (payData?.ref) {
          saveHistory((prev) =>
            prev.map((x) => (x.ref === payData.ref ? { ...x, status: "cancelled" } : x))
          );
        }
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [phase, deadline, stopPolling, payData, saveHistory]);

  const checkStatus = useCallback(
    async (target, manual = false) => {
      if (!target?.ref || stoppedRef.current) return;
      if (manual) setChecking(true);
      try {
        const q = new URLSearchParams({
          ref: target.ref,
          amount: String(target.amount)
        });
        if (target.created_at) q.set("created_at", String(target.created_at));
        const res = await fetch(`/api/donate/status?${q.toString()}`, { cache: "no-store" });
        const data = await res.json();
        if (stoppedRef.current) return;

        if (res.ok && data?.status === true && data.result?.paid) {
          stopPolling();
          setPaidResult({ ...data.result, time: getWibTime() || "Baru saja" });
          setPhase("paid");
          setQuoteIdx(2);
          toast("Pembayaran berhasil terverifikasi!", "ok");
          saveHistory((prev) =>
            prev.map((x) => (x.ref === target.ref ? { ...x, status: "paid" } : x))
          );
        } else if (manual) {
          toast("Pembayaran belum terdeteksi masuk.", "");
        }
      } catch {
        if (manual) toast("Gagal mengecek status, coba lagi sebentar.", "err");
      } finally {
        if (manual) setChecking(false);
      }
    },
    [stopPolling, toast, saveHistory]
  );

  useEffect(() => {
    if (phase !== "qr" || !payData?.ref) return;
    stoppedRef.current = false;
    let tries = 0;

    const run = () => {
      tries += 1;
      if (tries > 120) {
        stopPolling();
        return;
      }
      checkStatus(payData, false);
    };

    pollRef.current = setInterval(run, POLL_MS);
    run();
    return stopPolling;
  }, [phase, payData, stopPolling, checkStatus]);

  function handleMascotTap() {
    setQuoteIdx((i) => (i + 1) % MASCOT_QUOTES.length);
    setHopping(false);
    requestAnimationFrame(() => setHopping(true));
  }

  function handleHeroPointerMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroTilt({ rx: -(py * 12), ry: px * 14 });
  }

  function handleHeroPointerLeave() {
    setHeroTilt({ rx: 0, ry: 0 });
  }

  async function handleSubmit(e) {
    if (e) e.preventDefault();
    if (!Number.isFinite(numericAmount) || numericAmount < MIN_AMOUNT) {
      setInputError("Nominal minimal Rp 1.000 yaa.");
      return;
    }
    if (numericAmount > MAX_AMOUNT) {
      setInputError("Nominal maksimal Rp 10.000.000 per transaksi.");
      return;
    }

    setInputError("");
    setErrorMsg("");
    setPhase("creating");
    stopPolling();

    try {
      const res = await fetch("/api/donate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ amount: numericAmount })
      });
      const data = await res.json();

      if (!res.ok || data.status !== true || !data.result) {
        throw new Error(data.message || "Gagal membuat kode QRIS.");
      }

      const o = data.result;
      const next = {
        ref: o.ref,
        amount: o.amount || numericAmount,
        qr_string: o.qr_string,
        qr_image: o.qr_image,
        created_at: o.created_at,
        tag: selectedCat,
        note: note.trim()
      };

      setPayData(next);
      setDeadline(Date.now() + TIMEOUT_MS);
      setMsLeft(TIMEOUT_MS);
      setPhase("qr");
      toast("Kode QRIS siap di-scan!", "ok");

      saveHistory((prev) => [
        {
          ref: next.ref || `KDK-${Date.now().toString().slice(-6)}`,
          amount: next.amount,
          tag: next.tag,
          status: "pending",
          time: getWibTime()
        },
        ...prev.filter((x) => x.ref !== next.ref)
      ]);
    } catch (err) {
      const msg = err.message || "Terjadi kesalahan saat menyiapkan QRIS.";
      setErrorMsg(msg);
      setPhase("error");
      toast(msg, "err");
    }
  }

  function handleReset() {
    const active = payData;
    const wasActive = phase === "qr" && active?.ref;
    stopPolling();

    if (wasActive) {
      fetch("/api/buy/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref: active.ref, amount: active.amount })
      }).catch(() => {});

      saveHistory((prev) =>
        prev.map((x) => (x.ref === active.ref ? { ...x, status: "cancelled" } : x))
      );
    }

    setPhase("idle");
    setPayData(null);
    setPaidResult(null);
    setErrorMsg("");
  }

  function handleCopy(text, label) {
    if (!text) return;
    navigator.clipboard?.writeText(String(text));
    toast(`${label} tersalin!`, "ok");
  }

  async function handleDownloadQr() {
    const svgEl = document.querySelector("#kd-qris-svg");
    try {
      const ok = await downloadQrisPng(payData, svgEl);
      if (ok) toast("Gambar QRIS berhasil diunduh!", "ok");
    } catch {
      toast("Gagal mengunduh gambar QRIS.", "err");
    }
  }

  async function handleDownloadReceipt() {
    const ok = await downloadReceiptPng(payData, paidResult);
    if (ok) toast("Struk pembayaran berhasil diunduh!", "ok");
  }

  const mm = String(Math.floor(msLeft / 60000)).padStart(2, "0");
  const ss = String(Math.floor((msLeft % 60000) / 1000)).padStart(2, "0");
  const isUrgent = msLeft < 60000;

  return (
    <div className="kd-page">
      <SiteHeader />

      <main className="kd-main">
        {/* ================= STEP 01: HERO (Pose: hero.webp - waving & walking) ================= */}
        <section id="hero" className="kd-hero" style={{ scrollMarginTop: 84 }}>
          <div className="kd-hero-copy">
            <span className="kd-stair-connector">
              <i /> Mulai di sini
            </span>
            <h1 className="kd-hero-title">
              Bayar lewat QRIS,
              <br />
              <span className="is-accent">sekali scan.</span>
            </h1>
            <p className="kd-hero-sub">
              Masukkan nominal, buat kode QRIS dinamis, lalu scan pakai GoPay, DANA, OVO, ShopeePay, atau m-banking apa pun. Status terverifikasi otomatis.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 4 }}>
              <a href="#bayar" className="btn btn-primary">
                Mulai bayar ↓
              </a>
              <a href="#cara" className="btn">
                Lihat cara bayar
              </a>
            </div>
          </div>

          <div className="kd-hero-stage">
            <div className="kd-mascot-bubble" key={quoteIdx}>
              {phase === "paid" ? "Yeay, pembayaran lunas! ♡" : MASCOT_QUOTES[quoteIdx]}
            </div>
            <button
              type="button"
              className={`kd-hero-3d-btn ${hopping ? "is-hopping" : ""}`}
              onClick={handleMascotTap}
              onMouseMove={handleHeroPointerMove}
              onMouseLeave={handleHeroPointerLeave}
              onAnimationEnd={() => setHopping(false)}
              style={{
                transform: `rotateX(${heroTilt.rx}deg) rotateY(${heroTilt.ry}deg)`
              }}
              aria-label="Sapa maskot 3D Kadokun"
            >
              <img
                src="/mascots/hero.webp"
                alt="Maskot 3D Kadokun menyapa"
                className="kd-hero-3d-img"
              />
              <span className="kd-floor-shadow" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* ================= STEP 02: CHECKOUT PANEL (Pose: pay.webp - sitting pointing down) ================= */}
        <div className="kd-checkout-perch">
          {phase === "idle" && (
            <div className="kd-perch-pay" aria-hidden="true">
              <span className="kd-perch-bubble">Isi nominal di bawah ya!</span>
              <img src="/mascots/pay.webp" alt="" />
            </div>
          )}

          <section id="bayar" className="kd-panel kd-checkout" aria-label="Formulir Pembayaran QRIS">
            {phase === "idle" && (
              <form onSubmit={handleSubmit} noValidate>
                <div className="kd-field-label">
                  <label htmlFor="kd-amount-input">Nominal pembayaran</label>
                  <span className="kd-tag is-mono is-rose">QRIS Dinamis</span>
                </div>

                <div className="kd-input-row">
                  <div className="kd-amount-shell">
                    <span className="kd-amount-prefix">Rp</span>
                    <input
                      id="kd-amount-input"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      className="kd-amount-input"
                      placeholder="25.000"
                      value={formatDots(rawDigits)}
                      onChange={(e) => {
                        setRawDigits(e.target.value.replace(/\D/g, "").slice(0, 8));
                        setInputError("");
                      }}
                    />
                    {rawDigits && (
                      <button
                        type="button"
                        className="kd-clear-btn"
                        onClick={() => {
                          setRawDigits("");
                          setInputError("");
                        }}
                        aria-label="Hapus nominal"
                      >
                        ×
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    id="kd-submit-btn"
                    className="kd-submit-btn"
                    disabled={numericAmount < MIN_AMOUNT}
                  >
                    Buat kode QRIS →
                  </button>
                </div>

                {inputError && (
                  <div className="kd-error-inline" role="alert">
                    {inputError}
                  </div>
                )}

                <div className="kd-presets">
                  {PRESETS.map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      className={`kd-preset ${numericAmount === p.value ? "is-active" : ""}`}
                      onClick={() => {
                        setRawDigits(String(p.value));
                        setInputError("");
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <div className="kd-meta-row">
                  <p className="kd-helper">
                    Min. Rp 1.000 · Maks. Rp 10.000.000 · Tanpa biaya admin.
                  </p>
                  <button
                    type="button"
                    className="kd-note-toggle"
                    onClick={() => setShowNote((v) => !v)}
                  >
                    {showNote ? "Sembunyikan catatan" : "+ Tambah catatan (opsional)"}
                  </button>
                </div>

                {showNote && (
                  <div className="kd-note-drawer">
                    <div className="kd-mini-tags">
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          className={`kd-mini-tag ${selectedCat === cat ? "is-active" : ""}`}
                          onClick={() => setSelectedCat(cat)}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                    <input
                      id="kd-note-input"
                      type="text"
                      className="input"
                      placeholder="Contoh: donasi kopi, bayar bot, atau topup..."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      maxLength={60}
                    />
                  </div>
                )}
              </form>
            )}

            {phase === "creating" && (
              <div className="kd-loading">
                <div className="kd-spinner" />
                <h3>Menyiapkan kode QRIS...</h3>
                <p>Membuat QRIS dinamis khusus untuk {formatRp(numericAmount)}.</p>
              </div>
            )}

            {phase === "qr" && payData && (
              <div className="kd-qr-layout">
                <div className="kd-qr-box">
                  {payData.qr_image ? (
                    <img src={payData.qr_image} alt="Kode QRIS Kadokun" />
                  ) : (
                    <QRCodeSVG
                      id="kd-qris-svg"
                      value={payData.qr_string}
                      size={224}
                      level="M"
                      includeMargin={true}
                    />
                  )}
                  <span className="kd-qr-merchant">KADOKUN · GOPAY QRIS</span>
                </div>

                <div className="kd-qr-side">
                  <div className={`kd-status-chip ${isUrgent ? "is-urgent" : ""}`}>
                    <span className="kd-pulse-dot" />
                    <span>
                      Menunggu pembayaran · {mm}:{ss}
                    </span>
                  </div>

                  <div className="kd-amount-summary">
                    <div>
                      <span className="kd-amount-summary-lbl">Total yang dibayar</span>
                      <span className="kd-amount-summary-val">{formatRp(payData.amount)}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => handleCopy(String(payData.amount), "Nominal")}
                    >
                      Salin nominal
                    </button>
                  </div>

                  <div className="kd-ref-row">
                    <span>Ref: {payData.ref}</span>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => handleCopy(payData.ref, "Ref ID")}
                    >
                      Salin Ref
                    </button>
                  </div>

                  {payData.note && (
                    <p className="kd-helper">
                      Catatan ({payData.tag}): <strong>{payData.note}</strong>
                    </p>
                  )}

                  <div className="kd-qr-actions">
                    <button type="button" className="btn btn-primary" onClick={handleDownloadQr}>
                      Unduh QRIS PNG
                    </button>
                    <button
                      type="button"
                      className="btn"
                      disabled={checking}
                      onClick={() => checkStatus(payData, true)}
                    >
                      {checking ? "Mengecek..." : "Cek status"}
                    </button>
                    <button type="button" className="btn btn-danger" onClick={handleReset}>
                      Ganti nominal
                    </button>
                  </div>

                  <p className="kd-tip">
                    <strong>Pakai 1 HP?</strong> Unduh QRIS PNG, buka GoPay / DANA / OVO / m-banking, lalu pilih gambarnya lewat ikon Galeri di menu Scan QR.
                  </p>
                </div>
              </div>
            )}

            {phase === "paid" && payData && (
              <div className="kd-paid">
                <img
                  src="/mascots/paid.webp"
                  alt="Kadokun merayakan pembayaran lunas"
                  className="kd-paid-3d"
                />
                <span className="kd-paid-badge">✓ LUNAS</span>
                <h3>Pembayaran Berhasil!</h3>

                <div className="kd-receipt-list">
                  <div className="kd-receipt-row">
                    <span>Total diterima</span>
                    <strong>{formatRp(payData.amount)}</strong>
                  </div>
                  <div className="kd-receipt-row">
                    <span>Referensi</span>
                    <strong>{payData.ref}</strong>
                  </div>
                  <div className="kd-receipt-row">
                    <span>Waktu</span>
                    <strong>{paidResult?.time || "Baru saja"}</strong>
                  </div>
                  <div className="kd-receipt-row">
                    <span>Kategori</span>
                    <strong>{payData.tag}</strong>
                  </div>
                  {payData.note && (
                    <div className="kd-receipt-row">
                      <span>Catatan</span>
                      <strong>{payData.note}</strong>
                    </div>
                  )}
                </div>

                <div className="kd-qr-actions" style={{ justifyContent: "center" }}>
                  <button type="button" className="btn btn-primary" onClick={handleDownloadReceipt}>
                    Unduh struk PNG
                  </button>
                  <button type="button" className="btn" onClick={handleReset}>
                    Buat pembayaran baru
                  </button>
                </div>
              </div>
            )}

            {phase === "error" && (
              <div className="kd-loading">
                <img
                  src="/mascots/faq.webp"
                  alt=""
                  style={{ width: 96, height: 96, objectFit: "contain" }}
                />
                <h3>Oops, ada kendala</h3>
                <p>{errorMsg || "Gagal memproses QRIS. Silakan coba lagi."}</p>
                <button type="button" className="btn btn-primary" onClick={handleReset}>
                  Coba lagi
                </button>
              </div>
            )}
          </section>
        </div>

        {/* Session history */}
        {history.length > 0 && (
          <section className="kd-panel kd-history" aria-label="Riwayat transaksi perangkat ini">
            <div className="kd-history-head">
              <span>Riwayat sesi ({history.length})</span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  saveHistory([]);
                  toast("Riwayat dibersihkan.", "");
                }}
              >
                Bersihkan
              </button>
            </div>
            {history.map((item) => (
              <div key={`${item.ref}-${item.time}`} className="kd-history-row">
                <div style={{ display: "flex", alignItems: "center", gap: 9, flexWrap: "wrap" }}>
                  <span className={`kd-pill-state ${item.status}`}>
                    {item.status === "paid"
                      ? "LUNAS"
                      : item.status === "cancelled"
                        ? "BATAL"
                        : "MENUNGGU"}
                  </span>
                  <strong>{formatRp(item.amount)}</strong>
                  <span className="muted">{item.tag}</span>
                  <span className="muted mono-sm">#{item.ref}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => handleCopy(item.ref, "Ref ID")}
                >
                  Salin Ref
                </button>
              </div>
            ))}
          </section>
        )}

        {/* ================= STEP 03: CARA BAYAR (Pose: scan.webp - scanning phone) ================= */}
        <section id="cara" className="kd-section">
          <div className="kd-sec-head">
            <div className="kd-sec-title-group">
              <span className="kd-tag is-solid">Cara bayar</span>
              <h2 className="kd-sec-title">Tiga langkah, tanpa ribet.</h2>
            </div>
            <img
              src="/mascots/scan.webp"
              alt="Maskot 3D memindai QRIS"
              className="kd-sec-mascot-3d"
            />
          </div>

          <div className="kd-steps">
            {STEPS.map((s) => (
              <article key={s.num} className="kd-panel kd-step">
                <span className="kd-tag is-mono is-rose">{s.num}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ================= STEP 04: METODE (Pose: wallet.webp - presenting payment cards) ================= */}
        <section id="metode" className="kd-section">
          <div className="kd-sec-head">
            <div className="kd-sec-title-group">
              <span className="kd-tag is-rose">Metode</span>
              <h2 className="kd-sec-title">Bisa bayar pakai apa saja.</h2>
            </div>
            <img
              src="/mascots/wallet.webp"
              alt="Maskot 3D membawa kartu pembayaran"
              className="kd-sec-mascot-3d"
            />
          </div>

          <div className="kd-tabs" role="tablist" aria-label="Filter metode pembayaran">
            {[
              { id: "ALL", label: "Semua" },
              { id: "E-Wallet", label: "E-Wallet" },
              { id: "Bank", label: "M-Banking" }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={channelTab === t.id}
                className={`kd-tab ${channelTab === t.id ? "is-active" : ""}`}
                onClick={() => setChannelTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="kd-panel kd-channels">
            {filteredChannels.map((ch) => (
              <div key={ch.name} className="kd-channel-chip">
                <span>{ch.name}</span>
                <span className="kd-channel-cat">{ch.cat}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ================= STEP 05: FAQ (Pose: faq.webp - curious thinking ?) ================= */}
        <section id="faq" className="kd-section">
          <div className="kd-sec-head">
            <div className="kd-sec-title-group">
              <span className="kd-tag is-solid">FAQ</span>
              <h2 className="kd-sec-title">Pertanyaan umum</h2>
            </div>
            <img
              src="/mascots/faq.webp"
              alt="Maskot 3D bertanya"
              className="kd-sec-mascot-3d"
            />
          </div>

          <div className="kd-faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.num}
                  className={`kd-panel kd-faq-item ${isOpen ? "is-open" : ""}`}
                >
                  <button
                    type="button"
                    className="kd-faq-btn"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span className={`kd-tag is-mono ${isOpen ? "is-solid" : ""}`}>
                      {item.num}
                    </span>
                    <span className="kd-faq-q">{item.q}</span>
                    <span className="kd-faq-toggle" aria-hidden="true">
                      +
                    </span>
                  </button>
                  {isOpen && <div className="kd-faq-body">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <MascotGuide phase={phase} />
      <SiteFooter />
    </div>
  );
}
