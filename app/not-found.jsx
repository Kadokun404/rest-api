import Link from "next/link";
import { KasaSubBar } from "@/components/KasaMark";

export default function NotFound() {
  return (
    <div className="kasa-shell">
      <div className="kasa-paper-grain" aria-hidden="true" />
      <KasaSubBar section="ERROR // 404" />
      <main className="container" style={{ padding: "56px var(--gutter) 80px" }}>
        <div
          className="card"
          style={{
            maxWidth: 620,
            margin: "0 auto",
            padding: "36px 28px",
            boxShadow: "8px 8px 0 #111110"
          }}
        >
          <span
            style={{
              display: "inline-block",
              padding: "4px 10px",
              border: "2.5px solid #111110",
              background: "#ff3b1f",
              color: "#fcfbf7",
              fontFamily: "var(--font-mono)",
              fontSize: 12,
              fontWeight: 700,
              marginBottom: 14
            }}
          >
            ERR-404 // SLIP TIDAK DITEMUKAN
          </span>
          <h1
            style={{
              margin: "0 0 12px",
              fontSize: "clamp(42px, 9vw, 68px)",
              fontWeight: 800,
              letterSpacing: "-0.05em",
              lineHeight: 0.95
            }}
          >
            HALAMAN KOSONG.
          </h1>
          <p className="muted" style={{ margin: "0 0 24px", fontSize: 15 }}>
            Alamat yang kamu buka tidak tersedia di <strong>kadokunn.com</strong>. Kembali ke terminal kasir QRIS utama.
          </p>
          <div className="row">
            <Link href="/" className="btn btn-primary">
              ← Ke Terminal QRIS
            </Link>
            <Link href="/request-feature" className="btn">
              Request Fitur
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
