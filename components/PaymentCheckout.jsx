"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useToast } from "./Toast";
import { postJSON, getJSON } from "@/lib/api";
import { fmtRp } from "@/lib/format";
import { CopyIcon, CheckIcon } from "./Icons";

const PRESETS = [10000, 25000, 50000, 100000, 250000, 500000];
const TIMEOUT_MS = 5 * 60 * 1000; // 5 menit
const POLL_INTERVAL = 3500; // 3.5 detik

export default function PaymentCheckout() {
  const { toast } = useToast();
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [payData, setPayData] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | qr | paid | expired | error
  const [errorMsg, setErrorMsg] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const [copied, setCopied] = useState(false);
  const [paidResult, setPaidResult] = useState(null);

  const pollTimer = useRef(null);
  const countTimer = useRef(null);
  const stopped = useRef(false);

  const stopAll = useCallback(() => {
    stopped.current = true;
    if (pollTimer.current) clearInterval(pollTimer.current);
    if (countTimer.current) clearInterval(countTimer.current);
  }, []);

  // Countdown timer
  useEffect(() => {
    if (status !== "qr" || !payData?.deadline) return;

    countTimer.current = setInterval(() => {
      const remaining = Math.max(0, payData.deadline - Date.now());
      setTimeLeft(remaining);
      if (remaining <= 0) {
        stopAll();
        setStatus("expired");
      }
    }, 1000);

    return () => clearInterval(countTimer.current);
  }, [status, payData, stopAll]);

  // Polling payment status
  useEffect(() => {
    if (status !== "qr" || !payData?.ref) return;
    stopped.current = false;

    const checkStatus = async () => {
      if (stopped.current) return;
      try {
        const url = `/api/donate/status?ref=${encodeURIComponent(payData.ref)}&amount=${encodeURIComponent(payData.amount)}${payData.created_at ? "&created_at=" + encodeURIComponent(payData.created_at) : ""}`;
        const { ok, data } = await getJSON(url);
        if (stopped.current) return;

        if (ok && data?.status === true && data.result?.paid) {
          stopAll();
          setPaidResult(data.result);
          setStatus("paid");
          toast("Pembayaran berhasil dikonfirmasi!", "ok");
        }
      } catch {
        // Polling silent retry
      }
    };

    pollTimer.current = setInterval(checkStatus, POLL_INTERVAL);
    checkStatus();

    return stopAll;
  }, [status, payData, stopAll, toast]);

  // Handle submit create QRIS
  async function handleCreate(e) {
    if (e) e.preventDefault();
    const num = Math.round(Number(amount || 0));

    if (!Number.isFinite(num) || num < 1000) {
      toast("Nominal minimal adalah Rp 1.000", "err");
      return;
    }
    if (num > 10000000) {
      toast("Nominal maksimal adalah Rp 10.000.000", "err");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const res = await postJSON("/api/donate", { amount: num, note });
      if (!res.ok || res.data?.status !== true || !res.data?.result) {
        setErrorMsg(res.data?.message || "Gagal membuat kode pembayaran QRIS");
        setStatus("error");
        toast(res.data?.message || "Gagal membuat QRIS", "err");
        setLoading(false);
        return;
      }

      const o = res.data.result;
      const deadline = Date.now() + TIMEOUT_MS;

      setPayData({
        ref: o.ref,
        amount: o.amount || num,
        qr_string: o.qr_string,
        qr_image: o.qr_image,
        created_at: o.created_at,
        deadline,
        note
      });

      setTimeLeft(TIMEOUT_MS);
      setStatus("qr");
    } catch (err) {
      setErrorMsg(err.message || "Terjadi kesalahan koneksi server");
      setStatus("error");
    } finally {
      setLoading(false);
    }
  }

  // Handle reset
  function handleReset() {
    stopAll();
    setPayData(null);
    setStatus("idle");
    setAmount("");
    setNote("");
    setPaidResult(null);
  }

  // Copy nominal
  async function handleCopyAmount() {
    if (!payData?.amount) return;
    try {
      await navigator.clipboard.writeText(String(payData.amount));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast("Nominal disalin ke clipboard", "ok");
    } catch {
      // fallback
    }
  }

  // Format timer mm:ss
  const formatTimer = (ms) => {
    const totalSec = Math.floor(ms / 1000);
    const m = String(Math.floor(totalSec / 60)).padStart(2, "0");
    const s = String(totalSec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="checkout-card" id="bayar">
      <div className="checkout-card-header">
        <div className="checkout-badge-row">
          <span className="qris-pill">
            <span className="qris-pill-dot" />
            QRIS Dinamis Otomatis
          </span>
          <span className="checkout-secure-badge">
            ⚡ Terverifikasi Real-Time
          </span>
        </div>
        <h2 className="checkout-title">
          {status === "paid" ? "Pembayaran Sukses" : "Bayar dengan QRIS"}
        </h2>
        <p className="checkout-subtitle">
          {status === "paid"
            ? "Terima kasih! Transaksi kamu telah berhasil dikonfirmasi secara otomatis."
            : "Didukung GoPay, DANA, OVO, ShopeePay, LinkAja, dan seluruh m-banking."}
        </p>
      </div>

      <div className="checkout-card-body">
        {/* ── STATE 1: FORM INPUT NOMINAL ── */}
        {status === "idle" && (
          <form onSubmit={handleCreate} className="payment-form">
            <div className="form-group">
              <label htmlFor="nominal-input" className="form-label">
                <span>Nominal Pembayaran</span>
                <span className="form-label-hint">Min. Rp 1.000</span>
              </label>
              <div className="nominal-input-wrap">
                <span className="nominal-prefix">Rp</span>
                <input
                  id="nominal-input"
                  type="number"
                  inputMode="numeric"
                  min="1000"
                  max="10000000"
                  step="100"
                  placeholder="0"
                  className="nominal-input"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  autoFocus
                  required
                />
              </div>
            </div>

            {/* Quick Amount Presets */}
            <div className="preset-grid">
              {PRESETS.map((val) => (
                <button
                  key={val}
                  type="button"
                  className={`preset-btn ${Number(amount) === val ? "active" : ""}`}
                  onClick={() => setAmount(String(val))}
                >
                  {val >= 1000000 ? `${val / 1000000} Juta` : `${val / 1000}rb`}
                </button>
              ))}
            </div>

            {/* Catatan / Nama Opsional */}
            <div className="form-group" style={{ marginTop: 14 }}>
              <label htmlFor="note-input" className="form-label">
                <span>Nama Pengirim / Catatan</span>
                <span className="form-label-hint">Opsional</span>
              </label>
              <input
                id="note-input"
                type="text"
                placeholder="Contoh: Donasi Kado / Beli Pulsa"
                className="text-input"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={80}
              />
            </div>

            {/* Summary preview */}
            <div className="checkout-summary-box">
              <div className="summary-row">
                <span className="muted">Total Tagihan</span>
                <span className="summary-total">
                  {amount && Number(amount) >= 1000 ? fmtRp(Number(amount)) : "Rp 0"}
                </span>
              </div>
              <div className="summary-row">
                <span className="muted">Biaya Layanan</span>
                <span className="summary-free">GRATIS (Rp 0)</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="btn btn-primary btn-block btn-lg checkout-submit-btn"
              disabled={loading || !amount || Number(amount) < 1000}
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  <span>Membuat Kode QRIS...</span>
                </>
              ) : (
                <>
                  <span>Buat Kode Pembayaran</span>
                  <span className="arrow-icon">→</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* ── STATE 2: TAMPILAN QRIS DINAMIS ── */}
        {status === "qr" && payData && (
          <div className="qr-active-view">
            {/* Status Live Notification */}
            <div className="qr-status-pill">
              <span className="status-pulse-dot" />
              <span>Menunggu Pembayaran</span>
              <span className="qr-countdown-badge">
                ⏱ {formatTimer(timeLeft)}
              </span>
            </div>

            {/* QR Box Container */}
            <div className="qr-display-box">
              <div className="qr-code-wrapper">
                {payData.qr_image ? (
                  <img
                    src={payData.qr_image}
                    alt="Kode QRIS"
                    className="qr-native-img"
                  />
                ) : payData.qr_string ? (
                  <QRCodeSVG
                    value={payData.qr_string}
                    size={240}
                    level="M"
                    includeMargin={true}
                  />
                ) : (
                  <p className="muted">Kode QR tidak dapat dimuat</p>
                )}
              </div>

              <div className="qr-merchant-info">
                <span className="qr-merchant-tag">NMID / MERCHANT</span>
                <span className="qr-merchant-name">KADOKUN · GOPAY QRIS</span>
              </div>
            </div>

            {/* Nominal Section */}
            <div className="qr-amount-box">
              <span className="muted" style={{ fontSize: 13 }}>Jumlah yang Harus Dibayar</span>
              <div className="qr-amount-value">
                <span>{fmtRp(payData.amount)}</span>
                <button
                  type="button"
                  className="icon-copy-btn"
                  onClick={handleCopyAmount}
                  title="Salin nominal"
                >
                  {copied ? <CheckIcon /> : <CopyIcon />}
                </button>
              </div>
              <p className="qr-amount-note">
                Bayar sesuai nominal di atas agar transaksi otomatis terverifikasi.
              </p>
            </div>

            {/* Actions */}
            <div className="qr-action-row">
              <button
                type="button"
                className="btn btn-secondary btn-block"
                onClick={handleReset}
              >
                Batalkan Transaksi
              </button>
            </div>
          </div>
        )}

        {/* ── STATE 3: PEMBAYARAN BERHASIL (PAID) ── */}
        {status === "paid" && (
          <div className="paid-success-view">
            <div className="paid-icon-wrap">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="paid-icon"
              >
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </div>

            <h3 className="paid-title">Pembayaran Berhasil!</h3>
            <p className="muted" style={{ margin: "4px 0 20px", fontSize: 14 }}>
              Dana telah diterima dan diverifikasi oleh sistem.
            </p>

            {/* Struk Card */}
            <div className="receipt-box">
              <div className="receipt-header-row">
                <span className="receipt-title-tag">BUKTI PEMBAYARAN</span>
                <span className="receipt-status-paid">LUNAS</span>
              </div>

              <div className="receipt-row">
                <span className="muted">Nominal</span>
                <span className="receipt-val-bold">{fmtRp(payData?.amount || 0)}</span>
              </div>
              <div className="receipt-row">
                <span className="muted">Metode</span>
                <span>QRIS Dinamis</span>
              </div>
              {payData?.ref && (
                <div className="receipt-row">
                  <span className="muted">ID Referensi</span>
                  <span className="mono" style={{ fontSize: 12 }}>{payData.ref}</span>
                </div>
              )}
              <div className="receipt-row">
                <span className="muted">Waktu</span>
                <span style={{ fontSize: 13 }}>
                  {new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}
                </span>
              </div>
              {payData?.note && (
                <div className="receipt-row">
                  <span className="muted">Catatan</span>
                  <span>{payData.note}</span>
                </div>
              )}
            </div>

            <button
              type="button"
              className="btn btn-primary btn-block btn-lg"
              onClick={handleReset}
              style={{ marginTop: 20 }}
            >
              Lakukan Pembayaran Lain
            </button>
          </div>
        )}

        {/* ── STATE 4: EXPIRED ── */}
        {status === "expired" && (
          <div className="expired-view">
            <div className="expired-icon">⏱</div>
            <h3>Waktu Pembayaran Habis</h3>
            <p className="muted" style={{ margin: "6px 0 20px", fontSize: 14 }}>
              Kode QRIS telah kedaluwarsa setelah 5 menit. Silakan buat kode pembayaran baru.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={handleReset}
            >
              Buat Kode Baru
            </button>
          </div>
        )}

        {/* ── STATE 5: ERROR ── */}
        {status === "error" && (
          <div className="error-view">
            <div className="error-icon">✕</div>
            <h3>Gagal Membuat Pembayaran</h3>
            <p className="muted" style={{ margin: "6px 0 20px", fontSize: 14 }}>
              {errorMsg || "Terjadi kendala pada gateway QRIS. Silakan coba beberapa saat lagi."}
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-block"
              onClick={handleReset}
            >
              Coba Lagi
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
