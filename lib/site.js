export const SITE = {
  name: "Kadokun Kasa",
  brand: "KADOKUNN.COM",
  creator: "Kadokun",
  url: "https://kadokunn.com",
  supportEmail: "admin@kadokunn.com",
  whatsappChannel: "https://whatsapp.com/channel/0029Vb9RLRs8PgsHbmafzM1e",
  telegramBotUrl: "https://t.me/kaelynapibot",
  telegramBot: "kaelynapibot",
  description:
    "Terminal pembayaran QRIS dinamis kadokunn.com. Cetak QRIS sekali klik, scan lewat GoPay, DANA, OVO, ShopeePay, atau m-banking apa pun — verifikasi otomatis tiap 3 detik plus struk PNG instan."
};

export const NAV_LINKS = [
  { href: "#kasa", label: "Kasa" },
  { href: "#kanal", label: "Kanal" },
  { href: "#alur", label: "Alur" },
  { href: "#kontak", label: "Kontak" }
];

export const MENU_LINKS = [
  ...NAV_LINKS,
  { href: "/request-feature", label: "Request Fitur" }
];

export const APIKEY_STORAGE = "kaelyn_apikey";
export const THEME_STORAGE = "kadokun_kasa_theme";
