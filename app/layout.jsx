import { Inter, JetBrains_Mono } from "next/font/google";
import "@/styles/globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ToastProvider } from "@/components/Toast";
import { SITE, THEME_STORAGE } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

const TITLE = "Bayar QRIS · Kadokun";

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: TITLE, template: "%s · Kadokun" },
  description: SITE.description,
  keywords: ["Bayar QRIS", "QRIS GoPay", "QRIS DANA", "QRIS OVO", "QRIS ShopeePay", "Kadokun Payment", "kadokunn.com"],
  authors: [{ name: SITE.creator }],
  alternates: { canonical: "/" },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon2.png", type: "image/png" }
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }]
  },
  openGraph: {
    type: "website",
    siteName: "Kadokun Payment",
    title: TITLE,
    description: "Bayar lewat QRIS sekali scan. GoPay, DANA, OVO, ShopeePay, atau m-banking apa pun. Terkonfirmasi otomatis.",
    url: SITE.url,
    images: [{ url: "/og-image.jpg", width: 1600, height: 899, alt: TITLE }]
  },
  twitter: { 
    card: "summary_large_image", 
    title: TITLE, 
    description: "Bayar lewat QRIS sekali scan. GoPay, DANA, OVO, ShopeePay, atau m-banking apa pun. Terkonfirmasi otomatis.", 
    images: ["/og-image.jpg"] 
  }
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark"
};

const themeScript = `(function(){try{var s=localStorage.getItem(${JSON.stringify(THEME_STORAGE)});var d=s?s==='dark':true;var r=document.documentElement;if(d)r.classList.add('dark');r.style.colorScheme='dark';var m=document.createElement('meta');m.name='theme-color';m.content='#09090b';document.head.appendChild(m);}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${inter.variable} ${mono.variable} dark`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
