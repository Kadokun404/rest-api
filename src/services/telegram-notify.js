import https from "node:https";

const DEFAULT_BOT_TOKEN = "8421324039:AAHAW-MYtziRK2-OMaTMLYGW4Qf5f_k0k64";
const DEFAULT_OWNER_ID = "8392606809";

/**
 * Kirim pesan notifikasi ke Telegram Owner
 * @param {string} text
 * @returns {Promise<{ok: boolean, [key: string]: any}>}
 */
export async function sendTelegramNotification(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN || DEFAULT_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_OWNER_ID || DEFAULT_OWNER_ID;

  const payload = JSON.stringify({
    chat_id: chatId,
    text,
    parse_mode: "Markdown"
  });

  return new Promise((resolve) => {
    const req = https.request(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        family: 4,
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(payload)
        },
        timeout: 10000
      },
      (res) => {
        let body = "";
        res.on("data", (chunk) => (body += chunk));
        res.on("end", () => {
          try {
            const parsed = JSON.parse(body);
            if (parsed.ok) {
              return resolve(parsed);
            }
            // Fallback plain text jika markdown gagal parse
            const plainPayload = JSON.stringify({
              chat_id: chatId,
              text: text.replace(/[*_`]/g, "")
            });
            const retryReq = https.request(
              `https://api.telegram.org/bot${token}/sendMessage`,
              {
                method: "POST",
                family: 4,
                headers: {
                  "Content-Type": "application/json",
                  "Content-Length": Buffer.byteLength(plainPayload)
                },
                timeout: 10000
              },
              (retryRes) => {
                let retryBody = "";
                retryRes.on("data", (c) => (retryBody += c));
                retryRes.on("end", () => {
                  try {
                    resolve(JSON.parse(retryBody));
                  } catch {
                    resolve({ ok: false });
                  }
                });
              }
            );
            retryReq.on("error", () => resolve({ ok: false }));
            retryReq.write(plainPayload);
            retryReq.end();
          } catch (e) {
            resolve({ ok: false, error: e.message });
          }
        });
      }
    );

    req.on("error", (err) => {
      console.error("[telegram-notify error]", err.message);
      resolve({ ok: false, error: err.message });
    });

    req.on("timeout", () => {
      req.destroy();
      resolve({ ok: false, error: "timeout" });
    });

    req.write(payload);
    req.end();
  });
}
