import { Baloo_2, Nunito, JetBrains_Mono } from "next/font/google";
import "@/styles/globals.css";
import "@/styles/kadokun.css";
import { ToastProvider } from "@/components/Toast";
import { SITE, THEME_STORAGE } from "@/lib/site";

const baloo = Baloo_2({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap"
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-body",
  display: "swap"
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-mono-code",
  display: "swap"
});

const TITLE = "Kadokun — Bayar lewat QRIS";

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: TITLE, template: "%s · Kadokun" },
  description: SITE.description,
  keywords: [
    "Kadokun",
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
      { url: "/favicon.svg?v=3", type: "image/svg+xml" },
      { url: "/favicon.ico?v=3", sizes: "any" },
      { url: "/favicon-32x32.png?v=3", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png?v=3", sizes: "16x16", type: "image/png" }
    ],
    shortcut: ["/favicon.ico?v=3"],
    apple: [{ url: "/apple-touch-icon.png?v=3", sizes: "180x180", type: "image/png" }]
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Kadokun · kadokunn.com",
    title: TITLE,
    description:
      "Bayar lewat QRIS sekali scan. GoPay, DANA, OVO, ShopeePay, atau m-banking apa pun — terverifikasi otomatis & struk PNG siap simpan.",
    url: SITE.url,
    images: [
      {
        url: "/og-image.png?v=3",
        width: 1200,
        height: 630,
        alt: "Kadokun — Bayar lewat QRIS, sekali scan."
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description:
      "Bayar lewat QRIS sekali scan. GoPay, DANA, OVO, ShopeePay, atau m-banking apa pun — terverifikasi otomatis.",
    images: ["/og-image.png?v=3"]
  }
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#12100f" }
  ]
};

// Prevent flash of wrong theme before React hydration
const themeBootScript = `(function(){try{var s=localStorage.getItem(${JSON.stringify(THEME_STORAGE)});var d=s?s==='dark':window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;if(d){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}else{document.documentElement.classList.remove('dark');document.documentElement.style.colorScheme='light';}}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${baloo.variable} ${nunito.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
