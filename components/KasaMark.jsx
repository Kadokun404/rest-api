import Link from "next/link";

export function KasaLogoSvg({ className = "kasa-brand-svg" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <rect x="9" y="9" width="51" height="51" fill="#111110" />
      <rect
        x="4"
        y="4"
        width="51"
        height="51"
        fill="#D4FF00"
        stroke="#111110"
        strokeWidth="4"
      />
      <polygon points="41,53 53,53 53,41" fill="#1838FF" />
      <line x1="41" y1="53" x2="53" y2="41" stroke="#111110" strokeWidth="2.5" />
      <rect x="44" y="9" width="6" height="6" fill="#FF3B1F" stroke="#111110" strokeWidth="2" />
      <path
        d="M13 15 H22 V27.5 L32 15 H40.5 L28.8 29.8 L41 45 H31.5 L22 32.5 V45 H13 Z"
        fill="#111110"
      />
    </svg>
  );
}

export function KasaSubBar({ section = "KASA" }) {
  return (
    <header className="kasa-subbar">
      <div className="kasa-subbar-inner">
        <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <KasaLogoSvg className="kasa-brand-svg" />
          <span style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
            <strong style={{ fontSize: 15, fontWeight: 800, letterSpacing: "-0.04em" }}>
              KADOKUNN.COM
            </strong>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                fontWeight: 700,
                color: "#5b5952",
                marginTop: 2
              }}
            >
              {section}
            </span>
          </span>
        </Link>
        <Link href="/" className="btn btn-sm">
          ← Terminal QRIS
        </Link>
      </div>
    </header>
  );
}
