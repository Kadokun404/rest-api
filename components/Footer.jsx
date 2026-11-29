export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="payment-footer" id="bantuan">
      <div className="container">
        <div className="footer-top-row">
          <div className="footer-brand-wrap">
            <a href="#bayar" className="brand" style={{ marginBottom: 6 }}>
              <span className="brand-mark">K</span>
              <span className="brand-title">Kadokun</span>
            </a>
            <p className="muted" style={{ margin: "4px 0 0", fontSize: 13.5, maxWidth: 360 }}>
              Sistem pembayaran QRIS otomatis terintegrasi. Dukung GoPay, DANA, OVO, ShopeePay, dan seluruh m-banking di Indonesia.
            </p>
          </div>

          <div className="footer-contacts">
            <span className="footer-group-title">Kontak &amp; Bantuan</span>
            <div className="footer-contact-links">
              <a href="/request-feature" className="contact-pill">
                💡 Request Fitur
              </a>
              <a href="https://t.me/kaelynapibot" target="_blank" rel="noopener noreferrer" className="contact-pill">
                Telegram: @kaelynapibot
              </a>
              <a href="mailto:admin@kadokunn.com" className="contact-pill">
                Email: admin@kadokunn.com
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom-bar">
          <p className="muted" style={{ margin: 0, fontSize: 12.5 }}>
            © {year} Kadokun · <span style={{ color: "var(--accent)" }}>kadokunn.com</span> · Semua hak dilindungi.
          </p>
          <div className="footer-badges">
            <span className="footer-secure-tag">🔒 256-bit SSL Secure</span>
            <span className="footer-secure-tag">⚡ Bank Indonesia QRIS</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
