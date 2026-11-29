import RequestFeatureForm from "@/components/RequestFeatureForm";

export const metadata = {
  title: "Request Feature",
  description: "Kirim ide dan request fitur baru untuk bot WhatsApp Arashi atau Rest API kadokunn.com. Langsung terkirim ke Telegram Kadokun.",
  alternates: { canonical: "/request-feature" }
};

export default function RequestFeaturePage() {
  return (
    <div className="container fade-in">
      <div className="page-head">
        <h1>Request Feature</h1>
        <p>
          Punya ide fitur baru untuk bot WhatsApp atau web REST API Kadokun? Kirimkan request dan saran fitur kamu di sini, langsung terkirim secara instan via bot Telegram ke Papa Kado!
        </p>
      </div>
      <section className="section section-last" style={{ maxWidth: 640 }}>
        <RequestFeatureForm />
      </section>
    </div>
  );
}
