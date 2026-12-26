import RequestFeatureForm from "@/components/RequestFeatureForm";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata = {
  title: "Request Fitur",
  description:
    "Kirim ide dan request fitur baru untuk bot WhatsApp Arashi atau REST API kadokunn.com. Langsung terkirim ke Telegram Kadokun.",
  alternates: { canonical: "/request-feature" }
};

export default function RequestFeaturePage() {
  return (
    <div className="kd-page">
      <SiteHeader />
      <main className="kd-main" style={{ gap: 24 }}>
        <div style={{ maxWidth: 680 }}>
          <span className="kd-tag is-rose" style={{ marginBottom: 10 }}>
            Request Fitur
          </span>
          <h1
            style={{
              margin: "0 0 8px",
              fontSize: "clamp(30px, 5vw, 42px)",
              fontWeight: 800,
              lineHeight: 1.08
            }}
          >
            Punya ide fitur baru?
          </h1>
          <p className="muted" style={{ margin: 0 }}>
            Kirim saran atau ide fitur untuk bot WhatsApp atau kadokunn.com — langsung diteruskan otomatis ke Telegram Kadokun.
          </p>
        </div>
        <div style={{ maxWidth: 680 }}>
          <RequestFeatureForm />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
