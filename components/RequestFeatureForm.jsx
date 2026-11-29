"use client";

import { useState } from "react";
import { useToast } from "./Toast";
import CodeBlock from "./CodeBlock";

const KATEGORI_OPTIONS = [
  "WhatsApp Bot (Arashi)",
  "Rest API (kadokunn.com)",
  "AI & Machine Learning",
  "Media & Downloader",
  "Tools & Converter",
  "Sticker & Image Maker",
  "Game & Hiburan",
  "Lainnya"
];

export default function RequestFeatureForm() {
  const { toast } = useToast();
  const [nama, setNama] = useState("");
  const [namaFitur, setNamaFitur] = useState("");
  const [kategori, setKategori] = useState(KATEGORI_OPTIONS[0]);
  const [deskripsi, setDeskripsi] = useState("");
  const [kontak, setKontak] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!nama.trim()) {
      toast("Nama pengirim wajib diisi yaa!", "err");
      return;
    }
    if (!namaFitur.trim()) {
      toast("Nama fitur wajib diisi yaa!", "err");
      return;
    }
    if (!deskripsi.trim()) {
      toast("Deskripsi fitur wajib diisi yaa!", "err");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/request-feature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: nama.trim(),
          nama_fitur: namaFitur.trim(),
          kategori,
          deskripsi: deskripsi.trim(),
          kontak: kontak.trim()
        })
      });

      const data = await res.json();
      if (res.ok && (data.status === true || data.success === true)) {
        toast("Request fitur berhasil terkirim ke Telegram!", "ok");
        setSentSuccess({
          nama: nama.trim(),
          namaFitur: namaFitur.trim(),
          kategori,
          deskripsi: deskripsi.trim(),
          sentAt: new Date().toLocaleTimeString("id-ID")
        });
        setNamaFitur("");
        setDeskripsi("");
      } else {
        toast(data.message || data.error || "Gagal mengirim request fitur", "err");
      }
    } catch (err) {
      toast("Terjadi kesalahan koneksi: " + err.message, "err");
    } finally {
      setLoading(false);
    }
  }

  const apiSnippet = `curl -X POST "https://kadokunn.com/api/request-feature" \\
  -H "Content-Type: application/json" \\
  -d '{
    "nama": "Piann",
    "nama_fitur": "Spotify 320kbps",
    "kategori": "Downloader",
    "deskripsi": "Fitur download lagu spotify kualitas audio tinggi dengan metadata cover lengkap",
    "kontak": "@arqshi"
  }'`;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div className="card card-pad" style={{ background: "var(--surface)", border: "1px solid var(--border-strong)" }}>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label htmlFor="req-nama" className="muted" style={{ fontSize: 13, display: "block", marginBottom: 6 }}>
              Nama Kamu <span style={{ color: "var(--accent)" }}>*</span>
            </label>
            <input
              id="req-nama"
              type="text"
              className="input"
              placeholder="Contoh: Kado / Anon / piannshyt"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="grid grid-2" style={{ gap: 12 }}>
            <div>
              <label htmlFor="req-fitur" className="muted" style={{ fontSize: 13, display: "block", marginBottom: 6 }}>
                Nama Fitur <span style={{ color: "var(--accent)" }}>*</span>
              </label>
              <input
                id="req-fitur"
                type="text"
                className="input"
                placeholder="Contoh: Qwen 2.5 Coder / TT Slide"
                value={namaFitur}
                onChange={(e) => setNamaFitur(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div>
              <label htmlFor="req-kategori" className="muted" style={{ fontSize: 13, display: "block", marginBottom: 6 }}>
                Kategori
              </label>
              <select
                id="req-kategori"
                className="input"
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                disabled={loading}
                style={{ cursor: "pointer" }}
              >
                {KATEGORI_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="req-kontak" className="muted" style={{ fontSize: 13, display: "block", marginBottom: 6 }}>
              Kontak Kamu <span style={{ fontSize: 12, opacity: 0.7 }}>(WhatsApp / Telegram - opsional)</span>
            </label>
            <input
              id="req-kontak"
              type="text"
              className="input"
              placeholder="Contoh: @username_tele atau 0812xxxx"
              value={kontak}
              onChange={(e) => setKontak(e.target.value)}
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="req-deskripsi" className="muted" style={{ fontSize: 13, display: "block", marginBottom: 6 }}>
              Deskripsi & Cara Kerja Fitur <span style={{ color: "var(--accent)" }}>*</span>
            </label>
            <textarea
              id="req-deskripsi"
              className="input"
              rows={4}
              placeholder="Jelaskan fitur yang kamu inginkan, bagaimana cara pakainya, contoh input/output, atau cantumkan link referensi API/web bila ada..."
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              disabled={loading}
              style={{ resize: "vertical", minHeight: 96, lineHeight: 1.5 }}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={loading}
            style={{ marginTop: 4, height: 44, fontSize: 14.5, fontWeight: 600 }}
          >
            {loading ? "Mengirim ke Telegram..." : "Kirim Request Fitur 🚀"}
          </button>
        </form>

        <div style={{ marginTop: 16, padding: "12px 14px", background: "var(--surface-2)", borderRadius: "var(--radius-sm)", fontSize: 12.5, color: "var(--muted)", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 18 }}>✈️</span>
          <span>Setiap pesan yang dikirimkan akan langsung diteruskan secara otomatis ke Telegram Owner Kadokun.</span>
        </div>
      </div>

      {sentSuccess && (
        <div className="card card-pad fade-in" style={{ background: "rgba(34, 197, 94, 0.08)", border: "1px solid rgba(34, 197, 94, 0.3)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--ok)", fontWeight: 600, marginBottom: 8 }}>
            <span>✅</span>
            <span>Request Fitur Berhasil Terkirim!</span>
          </div>
          <p style={{ fontSize: 13, color: "var(--text-2)", margin: "0 0 8px" }}>
            Terima kasih <strong>{sentSuccess.nama}</strong>! Request fitur <strong>&quot;{sentSuccess.namaFitur}&quot;</strong> ({sentSuccess.kategori}) sudah diterima oleh Papa Kado di Telegram pada pukul {sentSuccess.sentAt}.
          </p>
        </div>
      )}

      <div style={{ marginTop: 8 }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8, color: "var(--text)" }}>Dokumentasi Endpoint API</h3>
        <p className="muted" style={{ fontSize: 13, marginBottom: 12 }}>
          Kamu juga bisa mengirim request fitur secara programmatic lewat REST API endpoint <code className="inline-code">POST /api/request-feature</code> atau <code className="inline-code">GET /tools/request-feature</code>:
        </p>
        <CodeBlock code={apiSnippet} lang="bash" />
      </div>
    </div>
  );
}
