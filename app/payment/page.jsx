import DonateForm from "@/components/DonateForm";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata = {
  title: "Dukung Kadokun",
  description: "Traktir kopi atau kirim dukungan ke Kadokun via QRIS otomatis.",
  alternates: { canonical: "/payment" }
};

export default function PaymentPage() {
  return (
    <div className="kd-page">
      <SiteHeader />
      <main className="kd-main" style={{ gap: 24 }}>
        <div style={{ maxWidth: 540 }}>
          <span className="kd-tag is-rose" style={{ marginBottom: 10 }}>
            Dukung Kami
          </span>
          <h1
            style={{
              margin: "0 0 8px",
              fontSize: "clamp(30px, 5vw, 42px)",
              fontWeight: 800,
              lineHeight: 1.08
            }}
          >
            Traktir kopi via QRIS
          </h1>
          <p className="muted" style={{ margin: 0 }}>
            Layanan kami gratis untuk dipakai. Kalau bermanfaat, kamu bisa kirim dukungan lewat QRIS di bawah ini.
          </p>
        </div>
        <div style={{ maxWidth: 540 }}>
          <DonateForm />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
