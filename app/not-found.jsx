import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export default function NotFound() {
  return (
    <div className="kd-page">
      <SiteHeader />
      <main className="kd-main" style={{ justifyContent: "center" }}>
        <div
          className="kd-panel"
          style={{
            maxWidth: 520,
            margin: "24px auto",
            padding: "36px 28px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14
          }}
        >
          <img
            src="/mascots/faq.webp"
            alt="Kadokun bingung"
            style={{
              width: 132,
              height: 132,
              objectFit: "contain",
              filter: "drop-shadow(0 12px 16px rgba(25,22,21,0.2))"
            }}
          />
          <span className="kd-tag is-mono is-rose">404</span>
          <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800 }}>Halaman tidak ditemukan</h1>
          <p className="muted" style={{ margin: 0 }}>
            Alamat yang kamu buka tidak tersedia di kadokunn.com.
          </p>
          <Link href="/" className="btn btn-primary" style={{ marginTop: 4 }}>
            Kembali ke beranda
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
