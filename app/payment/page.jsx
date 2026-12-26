import DonateForm from "@/components/DonateForm";
import { KasaSubBar } from "@/components/KasaMark";

export const metadata = {
  title: "Dukung Kadokun",
  description: "Traktir kopi atau kirim dukungan ke Kadokun via QRIS otomatis.",
  alternates: { canonical: "/payment" }
};

export default function PaymentPage() {
  return (
    <div className="kasa-shell">
      <div className="kasa-paper-grain" aria-hidden="true" />
      <KasaSubBar section="DUKUNGAN // QRIS" />
      <main className="container fade-in" style={{ paddingBottom: 64 }}>
        <div className="page-head" style={{ paddingTop: 24 }}>
          <span
            style={{
              display: "inline-block",
              padding: "3px 10px",
              background: "#d4ff00",
              border: "2.5px solid #111110",
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.06em",
              marginBottom: 10
            }}
          >
            TRAKTIR KOPI · QRIS OTOMATIS
          </span>
          <h1 style={{ fontWeight: 800, letterSpacing: "-0.04em" }}>Dukung Kadokun</h1>
          <p>
            Layanan kami dibuat gratis untuk dipakai. Kalau bermanfaat, kamu bisa kirim dukungan lewat QRIS di bawah ini.
          </p>
        </div>
        <section className="section section-last" style={{ maxWidth: 540 }}>
          <DonateForm />
        </section>
      </main>
    </div>
  );
}
