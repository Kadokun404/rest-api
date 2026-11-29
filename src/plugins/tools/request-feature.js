import { sendTelegramNotification } from "../../services/telegram-notify.js";

export default {
  name: "Request Feature",
  category: "tools",
  description: "Kirim request fitur baru untuk bot atau web API ke Telegram owner Kadokun",
  method: ["GET", "POST"],
  params: {
    nama: { type: "string", required: true, description: "Nama kamu / pengirim request" },
    nama_fitur: { type: "string", required: true, description: "Nama fitur yang kamu minta" },
    deskripsi: { type: "string", required: true, description: "Deskripsi detail fitur & cara kerja yang diinginkan" },
    kategori: { type: "string", required: false, description: "Kategori fitur (WhatsApp Bot, Rest API, AI, Downloader, dll)" },
    kontak: { type: "string", required: false, description: "Kontak WhatsApp atau Telegram kamu (opsional)" }
  },
  execute: async (params, req) => {
    const nama = String(params.nama || params.name || "").trim();
    const namaFitur = String(params.nama_fitur || params.fitur || params.feature || params.feature_name || "").trim();
    const deskripsi = String(params.deskripsi || params.desc || params.description || params.detail || "").trim();
    const kategori = String(params.kategori || params.category || "General").trim();
    const kontak = String(params.kontak || params.contact || params.telegram || params.wa || "").trim();

    if (!nama || !namaFitur || !deskripsi) {
      throw new Error("Parameter 'nama', 'nama_fitur', dan 'deskripsi' wajib diisi!");
    }

    const ip = req?.headers?.["x-forwarded-for"]?.split(",")[0]?.trim() || req?.socket?.remoteAddress || "-";
    const userAgent = req?.headers?.["user-agent"] || "-";

    const timeStr = new Date().toLocaleString("id-ID", {
      timeZone: "Asia/Makassar",
      dateStyle: "full",
      timeStyle: "medium"
    });

    const telegramMsg =
`🚀 *REQUEST FITUR BARU (KADOKUNN.COM)*

👤 *Nama Pengirim:* ${nama}
💡 *Nama Fitur:* ${namaFitur}
🏷️ *Kategori:* ${kategori}
📱 *Kontak:* ${kontak || "-"}

📝 *Deskripsi & Detail:*
${deskripsi}

⏰ *Waktu:* ${timeStr} WITA
🌐 *IP:* \`${ip}\`
💻 *User-Agent:* \`${userAgent.slice(0, 100)}\``;

    const teleRes = await sendTelegramNotification(telegramMsg);

    return {
      success: true,
      delivered_to_telegram: Boolean(teleRes.ok),
      message: "Request fitur kamu berhasil dikirim langsung ke Telegram Papa Kado! Terima kasih sarannya yaa~",
      data: {
        nama,
        nama_fitur: namaFitur,
        kategori,
        deskripsi,
        kontak: kontak || null,
        sent_at: timeStr + " WITA"
      }
    };
  }
};
