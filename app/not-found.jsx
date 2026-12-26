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
            src="/mascot-avatar.jpg"
            alt="Kadokun bingung"
            style={{
              width: 84,
              height: 84,
              borderRadius: 22,
              border: "2.5px solid var(--border)",
              boxShadow: "3px 3px 0 var(--shadow-color)",
              objectFit: "cover"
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
