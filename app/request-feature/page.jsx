import RequestFeatureForm from "@/components/RequestFeatureForm";
import { KasaSubBar } from "@/components/KasaMark";

export const metadata = {
  title: "Request Fitur",
  description:
    "Kirim ide dan request fitur baru untuk bot WhatsApp Arashi atau REST API kadokunn.com. Langsung terkirim ke Telegram Kadokun.",
  alternates: { canonical: "/request-feature" }
};

export default function RequestFeaturePage() {
  return (
    <div className="kasa-shell">
      <div className="kasa-paper-grain" aria-hidden="true" />
      <KasaSubBar section="DISPATCH // REQUEST FITUR" />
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
            TELEGRAM DIRECT DISPATCH
          </span>
          <h1 style={{ fontWeight: 800, letterSpacing: "-0.04em" }}>Request Fitur Baru</h1>
          <p>
            Punya ide fitur untuk bot WhatsApp atau ekosistem kadokunn.com? Tulis detailnya di formulir ini — langsung masuk instan ke Telegram Kadokun.
          </p>
        </div>
        <section className="section section-last" style={{ maxWidth: 680 }}>
          <RequestFeatureForm />
        </section>
      </main>
    </div>
  );
}
