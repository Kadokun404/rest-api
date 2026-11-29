import Link from "next/link";
import CodePlayground from "@/components/CodePlayground";
import HomeStats from "@/components/HomeStats";
import { SITE } from "@/lib/site";

export default function HomePage() {
  return (
    <div className="container fade-in">
      {/* ---------- HERO SECTION (ZELAI / LINEAR DEVELOPER AESTHETIC) ---------- */}
      <section className="hero mistral-hero">
        <div className="mistral-badge-row">
          <span className="mistral-pixel-badge">
            <span className="pixel-square" />
            KADOKUNN DEVELOPER PLATFORM · 55+ ENDPOINTS READY
          </span>
          <span className="mistral-status-pill">
            <span className="status-live-dot" />
            All Systems Operational · 99.9% Uptime
          </span>
        </div>

        <h1 className="mistral-headline">
          Developer First, <br />
          <span className="mistral-flame-text">Every API in One Hub.</span>
        </h1>

        <p className="lead mistral-lead">
          Arashi Api&apos;s menyediakan gateway REST API modern berkecepatan tinggi:
          integrasi multi-model AI cerdas, media &amp; anime scraper terlengkap, downloader tanpa watermark,
          QRIS instan, dan otomasi siap pakai dengan format response JSON konsisten.
        </p>

        <div className="hero-actions">
          <Link href="/endpoints" className="btn btn-primary mistral-btn-primary">
            Jelajahi 55+ Endpoints <span className="arrow-icon">→</span>
          </Link>
          <Link href="/docs" className="btn mistral-btn-secondary">
            Dokumentasi API
          </Link>
          <Link href="/uploader" className="btn mistral-btn-secondary">
            File Uploader
          </Link>
        </div>

        {/* ---------- INTERACTIVE CODE PLAYGROUND ---------- */}
        <div className="hero-playground-wrapper">
          <CodePlayground />
        </div>
      </section>

      {/* ---------- LIVE STATS ---------- */}
      <HomeStats />

      {/* ---------- PLATFORM CAPABILITIES ---------- */}
      <section className="section">
        <div className="section-header-block">
          <span className="sub-badge">
            [ ARCHITECTURE &amp; CAPABILITIES ]
          </span>
          <h2 className="section-heading">Fitur &amp; Keunggulan Arashi API</h2>
          <p className="muted" style={{ margin: "4px 0 0", fontSize: 14 }}>
            Infrastruktur handal yang dirancang khusus untuk developer modern, bot developer, dan aplikasi web performa tinggi.
          </p>
        </div>

        <div className="grid grid-2 mistral-cards-grid">
          <div className="card mistral-card">
            <div className="mistral-card-num">[ 01 ]</div>
            <h3 className="mistral-card-title">Multi-Model AI &amp; Voice Engines</h3>
            <p className="muted mistral-card-desc">
              Akses cepat ke model AI cerdas (Gemini, ChatGPT), natural language processing, Tsundere TTS &amp; Google TTS bersuara jernih, serta image analysis siap pakai.
            </p>
            <div className="mistral-card-footer">
              <Link href="/endpoints?cat=ai" className="mistral-card-link">
                Coba AI endpoints →
              </Link>
            </div>
          </div>

          <div className="card mistral-card">
            <div className="mistral-card-num">[ 02 ]</div>
            <h3 className="mistral-card-title">Media Downloader &amp; Scraper Terlengkap</h3>
            <p className="muted mistral-card-desc">
              Ekstraksi media tanpa watermark dari TikTok, YouTube, Spotify, Instagram, CapCut, dan 10+ platform lain dengan auto-quality selector dan bitrate optimal.
            </p>
            <div className="mistral-card-footer">
              <Link href="/endpoints?cat=downloader" className="mistral-card-link">
                Eksplorasi downloader →
              </Link>
            </div>
          </div>

          <div className="card mistral-card">
            <div className="mistral-card-num">[ 03 ]</div>
            <h3 className="mistral-card-title">Otaku &amp; Anime Ecosystem</h3>
            <p className="muted mistral-card-desc">
              Scraper anime &amp; manga terlengkap: NekoPoi, Hanime, HentaiCity, Rule34, Doujin, dan streaming m3u8 direct URL tanpa ribet terhalang proteksi.
            </p>
            <div className="mistral-card-footer">
              <Link href="/endpoints?cat=anime" className="mistral-card-link">
                Eksplorasi anime scraper →
              </Link>
            </div>
          </div>

          <div className="card mistral-card">
            <div className="mistral-card-num">[ 04 ]</div>
            <h3 className="mistral-card-title">Dynamic QRIS &amp; Sub-80ms Latency</h3>
            <p className="muted mistral-card-desc">
              Generate QRIS dinamis otomatis dengan status callback real-time untuk otomasi deposit bot WhatsApp, toko nokos, dan serverless deployment di Vercel Edge.
            </p>
            <div className="mistral-card-footer">
              <Link href="/payment" className="mistral-card-link">
                Eksplorasi integrasi payment →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- CONTACT SUPPORT BANNER ---------- */}
      <section className="section section-last">
        <div className="card mistral-support-card">
          <div className="mistral-support-content">
            <div className="mistral-support-icon">⚡</div>
            <div>
              <h3 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 700, color: "var(--text)" }}>
                Butuh Bantuan atau Integrasi Khusus?
              </h3>
              <p className="muted" style={{ margin: 0, fontSize: 13.5 }}>
                Hubungi support resmi kami atau request custom endpoint via email:{" "}
                <a href={`mailto:${SITE.supportEmail}`} className="link-underline" style={{ color: "var(--accent)", fontWeight: 600 }}>
                  {SITE.supportEmail}
                </a>
              </p>
            </div>
          </div>
          <a href={`mailto:${SITE.supportEmail}`} className="btn mistral-btn-support">
            Hubungi Support
          </a>
        </div>
      </section>
    </div>
  );
}
