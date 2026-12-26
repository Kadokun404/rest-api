import { Bricolage_Grotesque, IBM_Plex_Mono } from "next/font/google";
import "@/styles/globals.css";
import "@/styles/kasa.css";
import { ToastProvider } from "@/components/Toast";
import { SITE } from "@/lib/site";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap"
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-mono",
  display: "swap"
});

const TITLE = "Kadokun Kasa — Terminal QRIS Instan";

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: TITLE, template: "%s · Kadokun Kasa" },
  description: SITE.description,
  keywords: [
    "Kadokun Kasa",
    "Bayar QRIS",
    "QRIS Dinamis",
    "QRIS GoPay",
    "QRIS DANA",
    "QRIS OVO",
    "QRIS ShopeePay",
    "kadokunn.com"
  ],
  authors: [{ name: SITE.creator, url: SITE.url }],
  creator: SITE.creator,
  alternates: { canonical: "/" },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg?v=2", type: "image/svg+xml" },
      { url: "/favicon.ico?v=2", sizes: "any" },
      { url: "/favicon-32x32.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png?v=2", sizes: "16x16", type: "image/png" }
    ],
    shortcut: ["/favicon.ico?v=2"],
    apple: [{ url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" }]
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Kadokun Kasa · kadokunn.com",
    title: TITLE,
    description:
      "Cetak QRIS dinamis instan. Scan pakai GoPay, DANA, OVO, ShopeePay, atau m-banking apa pun — verifikasi otomatis 3 detik & struk PNG siap unduh.",
    url: SITE.url,
    images: [
      {
        url: "/og-image.png?v=2",
        width: 1200,
        height: 630,
        alt: "Kadokun Kasa — Bayar QRIS Instan Tanpa Ribet"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description:
      "Cetak QRIS dinamis instan. Scan pakai GoPay, DANA, OVO, ShopeePay, atau m-banking apa pun — terverifikasi otomatis.",
    images: ["/og-image.png?v=2"]
  }
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F3EFE6",
  colorScheme: "light"
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${bricolage.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
