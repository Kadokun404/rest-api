"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

const PRESETS = [
  { label: "10rb", value: 10000 },
  { label: "25rb", value: 25000 },
  { label: "50rb", value: 50000 },
  { label: "100rb", value: 100000 },
  { label: "250rb", value: 250000 },
  { label: "500rb", value: 500000 }
];

const METODE_LIST = [
  { name: "GoPay", cat: "E-Wallet" },
  { name: "DANA", cat: "E-Wallet" },
  { name: "OVO", cat: "E-Wallet" },
  { name: "ShopeePay", cat: "E-Wallet" },
  { name: "LinkAja", cat: "E-Wallet" },
  { name: "AstraPay", cat: "E-Wallet" },
  { name: "BCA Mobile", cat: "Bank" },
  { name: "Livin by Mandiri", cat: "Bank" },
  { name: "BRImo", cat: "Bank" },
  { name: "BNI Mobile", cat: "Bank" },
  { name: "SeaBank", cat: "Bank" },
  { name: "Bank Jago", cat: "Bank" },
  { name: "Permata ME", cat: "Bank" },
  { name: "CIMB OCTO", cat: "Bank" },
  { name: "Semua QRIS Bank", cat: "Universal" }
];

const CARA_STEPS = [
  {
    num: "1",
    title: "Masukkan nominal",
    desc: "Ketik nominal yang ingin kamu bayar, atau pilih dari tombol nominal cepat yang tersedia."
  },
  {
    num: "2",
    title: "Buat kode QRIS",
    desc: "Klik tombol buat kode pembayaran. QRIS dinamis khusus transaksi kamu akan langsung dibuat."
  },
  {
    num: "3",
    title: "Pindai / Scan QR",
    desc: "Buka aplikasi GoPay, DANA, OVO, ShopeePay, atau m-banking apa pun di HP-mu lalu scan QR tersebut."
  },
  {
    num: "4",
    title: "Selesai & Otomatis",
    desc: "Setelah transfer berhasil, status pembayaran akan terverifikasi otomatis dalam 2-5 detik."
  }
];

const TIMEOUT_MS = 5 * 60 * 1000;
const POLL_MS = 3000;

function formatRp(val) {
  const n = Math.round(Number(val || 0));
  return "Rp " + n.toLocaleString("id-ID");
}

function Countdown({ deadline, onExpire }) {
  const [left, setLeft] = useState(() => Math.max(0, deadline - Date.now()));
  useEffect(() => {
    const id = setInterval(() => {
      const rem = Math.max(0, deadline - Date.now());
      setLeft(rem);
      if (rem <= 0) {
        clearInterval(id);
        onExpire?.();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [deadline, onExpire]);

  const m = String(Math.floor(left / 60000)).padStart(2, "0");
  const s = String(Math.floor((left % 60000) / 1000)).padStart(2, "0");
  return <span>{m}:{s}</span>;
}

export default function WebPaymentPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [showNote, setShowNote] = useState(false);
  
  // Payment states: "idle" | "creating" | "qr" | "paid" | "error"
  const [phase, setPhase] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [payData, setPayData] = useState(null);
  const [paidResult, setPaidResult] = useState(null);
  const [deadline, setDeadline] = useState(0);
  const [copied, setCopied] = useState(false);

  const pollTimer = useRef(null);
  const stopped = useRef(false);

  const stopPolling = useCallback(() => {
    stopped.current = true;
    if (pollTimer.current) clearInterval(pollTimer.current);
  }, []);

  async function handleCreatePayment(e) {
    if (e) e.preventDefault();
    const num = Math.round(Number(amount || 0));
    if (!Number.isFinite(num) || num < 1000) {
      alert("Nominal pembayaran minimal Rp 1.000");
      return;
    }

    setPhase("creating");
    setErrorMsg("");
    stopPolling();

    try {
      const res = await fetch("/api/donate", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ amount: num })
      });
      const data = await res.json();

      if (!res.ok || data.status !== true || !data.result) {
        throw new Error(data.message || "Gagal membuat kode QRIS");
      }

      const o = data.result;
      setPayData({
        ref: o.ref,
        amount: o.amount || num,
        qr_string: o.qr_string,
        qr_image: o.qr_image,
        created_at: o.created_at,
        note: note.trim()
      });
      setDeadline(Date.now() + TIMEOUT_MS);
      setPhase("qr");
    } catch (err) {
      setErrorMsg(err.message || "Terjadi kesalahan saat memproses QRIS");
      setPhase("error");
    }
  }

  // Polling pembayaran tiap 3 detik
  useEffect(() => {
    if (phase !== "qr" || !payData?.ref) return;

    stopped.current = false;
    let attempts = 0;

    const checkStatus = async () => {
      if (stopped.current) return;
      attempts += 1;

      try {
        const q = new URLSearchParams({
          ref: payData.ref,
          amount: String(payData.amount)
        });
        if (payData.created_at) q.set("created_at", String(payData.created_at));

        const res = await fetch(`/api/donate/status?${q.toString()}`);
        const data = await res.json();

        if (stopped.current) return;

        if (res.ok && data?.status === true && data.result?.paid) {
          stopPolling();
          setPaidResult({
            ...data.result,
            time: new Date().toLocaleTimeString("id-ID")
          });
          setPhase("paid");
        } else if (attempts > 120) {
          stopPolling();
        }
      } catch (_) {
        // Abaikan error jaringan sementara
      }
    };

    pollTimer.current = setInterval(checkStatus, POLL_MS);
    checkStatus();

    return stopPolling;
  }, [phase, payData, stopPolling]);

  function handleReset() {
    stopPolling();
    setPhase("idle");
    setPayData(null);
    setPaidResult(null);
    setErrorMsg("");
  }

  function handleCopyAmount() {
    if (!payData?.amount) return;
    navigator.clipboard?.writeText(String(payData.amount));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownloadQr() {
    const svgEl = document.querySelector("#qris-svg-element");
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      canvas.width = 600;
      canvas.height = 600;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 600, 600);
      ctx.drawImage(img, 40, 40, 520, 520);
      const a = document.createElement("a");
      a.download = `QRIS-KADOKUN-${payData.amount}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  }

  return (
    <div className="pay-shell">
      {/* ---------- TOPBAR ---------- */}
      <header className="pay-topbar">
        <div className="pay-topbar-inner">
          <a href="#bayar" className="pay-brand">
            <span className="pay-brand-mark">K</span>
            <span className="pay-brand-text">Kadokun</span>
          </a>

          <nav className="pay-nav" aria-label="Navigasi utama">
            <a href="#bayar">Bayar</a>
            <a href="#metode">Metode</a>
            <a href="#cara">Cara</a>
            <a href="#bantuan">Bantuan</a>
          </nav>

          <button
            type="button"
            className="pay-nav-toggle"
            aria-expanded={menuOpen}
            aria-label="Buka navigasi"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {menuOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="6" x2="20" y2="6" />
                  <line x1="4" y1="18" x2="20" y2="18" />
                </>
              )}
            </svg>
          </button>
        </div>

        {menuOpen && (
          <div className="pay-nav-mobile" onClick={() => setMenuOpen(false)}>
            <a href="#bayar">Bayar</a>
            <a href="#metode">Metode</a>
            <a href="#cara">Cara</a>
            <a href="#bantuan">Bantuan</a>
          </div>
        )}
      </header>

      <main className="pay-wrap">
        {/* ---------- HERO SECTION ---------- */}
        <section className="pay-hero">
          <div className="pay-hero-copy">
            <h1 className="pay-hero-title">
              Bayar lewat QRIS, <br />
              <span className="pay-accent-glow">sekali scan.</span>
            </h1>
            <p className="pay-hero-lead">
              Masukkan nominal, buat kode, lalu scan pakai GoPay, DANA, OVO, ShopeePay, atau m-banking apa pun. Status pembayaran terkonfirmasi otomatis.
            </p>
            <div className="pay-hero-actions">
              <a href="#bayar" className="pay-btn pay-btn-primary">Mulai bayar</a>
              <a href="#cara" className="pay-btn pay-btn-secondary">Lihat cara bayar</a>
            </div>
          </div>

          <div className="pay-hero-visual" aria-hidden="true">
            <div className="pay-receipt">
              <div className="pay-receipt-head">
                <span className="pay-receipt-brand">Kadokun Payment</span>
                <span className="pay-receipt-meta">QRIS</span>
              </div>
              <div className="pay-receipt-perf" />
              <div className="pay-receipt-lines">
                <span /><span /><span />
              </div>
              <div className="pay-receipt-total">
                <span>Total</span>
                <b>Rp</b>
              </div>
              <div className="pay-receipt-stamp">PAID</div>
            </div>
          </div>
        </section>

        {/* ---------- CHECKOUT SECTION (#bayar) ---------- */}
        <section id="bayar" className="pay-checkout-section">
          <div className="pay-card">
            <div className="pay-card-head">
              <div className="pay-card-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="5" height="5" x="3" y="3" rx="1" />
                  <rect width="5" height="5" x="16" y="3" rx="1" />
                  <rect width="5" height="5" x="3" y="16" rx="1" />
                  <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
                  <path d="M21 21v.01" />
                  <path d="M12 7v3a2 2 0 0 1-2 2H7" />
                  <path d="M3 12h.01" />
                  <path d="M12 3h.01" />
                  <path d="M12 16v.01" />
                  <path d="M16 12h1" />
                  <path d="M21 12v.01" />
                  <path d="M12 21v-1" />
                </svg>
              </div>
              <div>
                <h2 className="pay-card-title">Bayar dengan QRIS</h2>
                <p className="pay-card-subtitle">Didukung GoPay, DANA, OVO, ShopeePay, dan m-banking apa pun.</p>
              </div>
            </div>

            {/* FASE IDLE / FORM INPUT */}
            {phase === "idle" && (
              <form onSubmit={handleCreatePayment} className="pay-form">
                <div className="pay-field">
                  <div className="pay-field-head">
                    <span className="pay-step-badge">1</span>
                    <label htmlFor="amount-input" className="pay-label">Masukkan nominal</label>
                  </div>
                  <p className="pay-field-desc">Ketik jumlah yang ingin kamu bayar (min. Rp 1.000).</p>

                  <div className="pay-input-wrap">
                    <span className="pay-input-prefix">Rp</span>
                    <input
                      id="amount-input"
                      type="number"
                      inputMode="numeric"
                      min="1000"
                      max="10000000"
                      className="pay-amount-input"
                      placeholder="0"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                    />
                  </div>

                  <div className="pay-presets-grid">
                    {PRESETS.map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        className={`pay-preset-btn ${Number(amount) === p.value ? "active" : ""}`}
                        onClick={() => setAmount(String(p.value))}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pay-extra-block">
                  {!showNote ? (
                    <button
                      type="button"
                      className="pay-link-toggle"
                      onClick={() => setShowNote(true)}
                    >
                      + Tambah rincian item / catatan (opsional)
                    </button>
                  ) : (
                    <div className="pay-note-wrap">
                      <label htmlFor="note-input" className="pay-sublabel">Catatan / Rincian:</label>
                      <input
                        id="note-input"
                        type="text"
                        className="pay-text-input"
                        placeholder="Contoh: Donasi, bayar bot, atau topup"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        maxLength={60}
                      />
                    </div>
                  )}
                </div>

                <div className="pay-summary-row">
                  <span className="pay-summary-label">Total bayar</span>
                  <span className="pay-summary-val">{formatRp(amount)}</span>
                </div>

                <button
                  type="submit"
                  className="pay-btn pay-btn-primary pay-btn-block"
                  disabled={!amount || Number(amount) < 1000}
                >
                  Buat kode pembayaran
                </button>
              </form>
            )}

            {/* FASE CREATING (LOADING) */}
            {phase === "creating" && (
              <div className="pay-loading-box">
                <div className="pay-spinner" />
                <p className="pay-loading-text">Sedang menyiapkan QRIS dinamis...</p>
                <span className="pay-loading-sub">Menghubungkan ke gateway Bank Indonesia / GoPay</span>
              </div>
            )}

            {/* FASE QR DISPLAY */}
            {phase === "qr" && payData && (
              <div className="pay-qr-display">
                <div className="pay-status-pill">
                  <span className="pay-status-dot-pulse" />
                  <span>Menunggu pembayaran · Sisa waktu <Countdown deadline={deadline} onExpire={() => { stopPolling(); setPhase("error"); setErrorMsg("Waktu pembayaran telah habis. Silakan buat kode baru."); }} /></span>
                </div>

                <div className="pay-qr-card">
                  <div className="pay-qr-code-wrapper">
                    {payData.qr_image ? (
                      <img src={payData.qr_image} alt="QRIS" className="pay-qr-img" />
                    ) : (
                      <QRCodeSVG
                        id="qris-svg-element"
                        value={payData.qr_string}
                        size={220}
                        level="M"
                        includeMargin={true}
                      />
                    )}
                  </div>
                  <p className="pay-qr-merchant">MERCHANT: KADOKUN (GOPAY QRIS)</p>
                  <p className="pay-qr-ref">REF: {payData.ref}</p>
                </div>

                <div className="pay-qr-info">
                  <div className="pay-amount-box">
                    <span className="pay-amount-tag">Jumlah yang harus dibayar:</span>
                    <div className="pay-amount-row">
                      <span className="pay-amount-num">{formatRp(payData.amount)}</span>
                      <button
                        type="button"
                        className="pay-copy-btn"
                        onClick={handleCopyAmount}
                      >
                        {copied ? "Tersalin!" : "Salin"}
                      </button>
                    </div>
                    {payData.note && (
                      <p className="pay-note-preview">Catatan: &ldquo;{payData.note}&rdquo;</p>
                    )}
                  </div>

                  <div className="pay-instruction-box">
                    <p className="pay-instruction-head">Petunjuk Pembayaran:</p>
                    <ol className="pay-instruction-list">
                      <li>Buka aplikasi <b>GoPay, DANA, OVO, ShopeePay, BCA</b>, atau m-banking apa saja.</li>
                      <li>Pilih menu <b>Scan / Pindai QR</b>.</li>
                      <li>Arahkan kamera ke kode QR di atas atau unduh gambarnya.</li>
                      <li>Halaman ini akan <b>otomatis terkonfirmasi</b> saat transaksi sukses.</li>
                    </ol>
                  </div>

                  <div className="pay-qr-actions">
                    <button
                      type="button"
                      className="pay-btn pay-btn-secondary"
                      onClick={handleDownloadQr}
                    >
                      Unduh QRIS
                    </button>
                    <button
                      type="button"
                      className="pay-btn pay-btn-danger"
                      onClick={handleReset}
                    >
                      Batal / Ganti Nominal
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* FASE PAID (SUCCESS) */}
            {phase === "paid" && (
              <div className="pay-success-box">
                <div className="pay-success-check">✓</div>
                <h3 className="pay-success-title">Pembayaran Berhasil!</h3>
                <p className="pay-success-sub">Terima kasih, transaksi kamu telah berhasil diverifikasi oleh sistem.</p>

                <div className="pay-success-receipt">
                  <div className="pay-receipt-row">
                    <span>Status</span>
                    <span className="pay-badge-paid">LUNAS</span>
                  </div>
                  <div className="pay-receipt-row">
                    <span>Nominal</span>
                    <b>{formatRp(payData?.amount)}</b>
                  </div>
                  <div className="pay-receipt-row">
                    <span>Referensi ID</span>
                    <span className="pay-mono">{payData?.ref}</span>
                  </div>
                  <div className="pay-receipt-row">
                    <span>Waktu</span>
                    <span>{paidResult?.time || "Baru saja"}</span>
                  </div>
                  {payData?.note && (
                    <div className="pay-receipt-row">
                      <span>Catatan</span>
                      <span>{payData.note}</span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="pay-btn pay-btn-primary pay-btn-block"
                  onClick={handleReset}
                >
                  Buat Pembayaran Baru
                </button>
              </div>
            )}

            {/* FASE ERROR */}
            {phase === "error" && (
              <div className="pay-error-box">
                <p className="pay-error-text">{errorMsg || "Terjadi kesalahan sistem"}</p>
                <button
                  type="button"
                  className="pay-btn pay-btn-secondary"
                  onClick={handleReset}
                >
                  Coba Lagi
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ---------- FACTS / VALUE PROPOSITIONS ---------- */}
        <section className="pay-facts-section">
          <div className="pay-facts-grid">
            <div className="pay-fact-card">
              <span className="pay-fact-num">01</span>
              <h3 className="pay-fact-title">QRIS Universal</h3>
              <p className="pay-fact-desc">Satu kode untuk semua aplikasi pembayaran e-wallet dan m-banking di Indonesia.</p>
            </div>
            <div className="pay-fact-card">
              <span className="pay-fact-num">02</span>
              <h3 className="pay-fact-title">Otomatis 24/7</h3>
              <p className="pay-fact-desc">Status pembayaran dicek real-time tiap 3 detik tanpa perlu kirim bukti transfer manual.</p>
            </div>
            <div className="pay-fact-card">
              <span className="pay-fact-num">03</span>
              <h3 className="pay-fact-title">Tanpa Akun</h3>
              <p className="pay-fact-desc">Tidak perlu registrasi rumit, cukup scan langsung dari aplikasi yang sudah kamu pakai.</p>
            </div>
            <div className="pay-fact-card">
              <span className="pay-fact-num">04</span>
              <h3 className="pay-fact-title">Aman &amp; Instan</h3>
              <p className="pay-fact-desc">Terhubung langsung ke gateway Bank Indonesia dan GoPay dengan enkripsi resmi.</p>
            </div>
          </div>
        </section>

        {/* ---------- METODE PEMBAYARAN (#metode) ---------- */}
        <section id="metode" className="pay-section">
          <div className="pay-section-head">
            <h2 className="pay-section-title">Bisa bayar pakai apa saja</h2>
            <p className="pay-section-sub">Pilih aplikasi yang kamu punya di smartphone, lalu pindai kodenya.</p>
          </div>

          <div className="pay-metode-grid">
            {METODE_LIST.map((m) => (
              <div key={m.name} className="pay-metode-item">
                <span className="pay-metode-badge">{m.cat}</span>
                <span className="pay-metode-name">{m.name}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- CARA PEMBAYARAN (#cara) ---------- */}
        <section id="cara" className="pay-section">
          <div className="pay-section-head">
            <h2 className="pay-section-title">Cara pembayaran</h2>
            <p className="pay-section-sub">Empat langkah mudah dari nominal sampai lunas.</p>
          </div>

          <div className="pay-cara-grid">
            {CARA_STEPS.map((s) => (
              <div key={s.num} className="pay-cara-card">
                <span className="pay-cara-num">[{s.num}]</span>
                <h3 className="pay-cara-title">{s.title}</h3>
                <p className="pay-cara-desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- BANTUAN & KONTAK (#bantuan) ---------- */}
        <section id="bantuan" className="pay-section pay-section-last">
          <div className="pay-bantuan-card">
            <div className="pay-bantuan-left">
              <span className="pay-bantuan-mark">K</span>
              <div>
                <h3 className="pay-bantuan-title">Kadokun Payment</h3>
                <p className="pay-bantuan-sub">Pembayaran QRIS instan, status otomatis, dan bantuan 24 jam.</p>
              </div>
            </div>

            <div className="pay-bantuan-actions">
              <a
                href="https://whatsapp.com/channel/0029Vb9RLRs8PgsHbmafzM1e"
                target="_blank"
                rel="noopener noreferrer"
                className="pay-btn pay-btn-secondary"
              >
                WhatsApp Channel
              </a>
              <a
                href="https://t.me/kaelynapibot"
                target="_blank"
                rel="noopener noreferrer"
                className="pay-btn pay-btn-secondary"
              >
                Telegram Bot
              </a>
              <a
                href="mailto:admin@kadokunn.com"
                className="pay-btn pay-btn-primary"
              >
                Email Support
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* ---------- FOOTER ---------- */}
      <footer className="pay-footer">
        <div className="pay-footer-inner">
          <p className="pay-footer-copy">© 2026 Kadokun · kadokunn.com · Platform Pembayaran QRIS Otomatis</p>
          <div className="pay-footer-links">
            <a href="#bayar">Bayar</a>
            <a href="#metode">Metode</a>
            <a href="#cara">Cara</a>
            <a href="#bantuan">Bantuan</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
