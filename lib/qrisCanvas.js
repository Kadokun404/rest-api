// Smooth rounded Canvas PNG generators for QRIS poster & LUNAS receipt

function formatRp(val) {
  return "Rp " + Math.round(Number(val || 0)).toLocaleString("id-ID");
}

function nowWib() {
  try {
    return (
      new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).format(new Date()) + " WIB"
    );
  } catch {
    return new Date().toLocaleString("id-ID");
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function loadImg(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function saveDataUrl(url, filename) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function downloadQrisPng(payData, svgEl) {
  if (!payData) return false;
  let qrImg;
  if (payData.qr_image) {
    qrImg = await loadImg(payData.qr_image);
  } else if (svgEl) {
    const xml = new XMLSerializer().serializeToString(svgEl);
    qrImg = await loadImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml));
  } else {
    return false;
  }

  let avatarImg = null;
  try {
    avatarImg = await loadImg("/mascots/avatar-bust.jpg");
  } catch {
    // Optional avatar
  }

  const W = 720;
  const H = 920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Warm soft dot paper
  ctx.fillStyle = "#FAF8F6";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#DDD6D0";
  for (let y = 24; y < H; y += 28) {
    for (let x = 24; x < W; x += 28) {
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Main rounded card with offset pop shadow
  ctx.fillStyle = "#191615";
  roundRect(ctx, 42, 42, W - 72, H - 72, 32);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  roundRect(ctx, 32, 32, W - 72, H - 72, 32);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#191615";
  ctx.stroke();

  // Header brand
  if (avatarImg) {
    ctx.save();
    roundRect(ctx, 64, 62, 62, 62, 16);
    ctx.clip();
    ctx.drawImage(avatarImg, 64, 62, 62, 62);
    ctx.restore();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#191615";
    roundRect(ctx, 64, 62, 62, 62, 16);
    ctx.stroke();
  }

  ctx.fillStyle = "#191615";
  ctx.font = "800 32px system-ui, -apple-system, sans-serif";
  ctx.fillText("Kadokun · QRIS", avatarImg ? 142 : 64, 96);
  ctx.fillStyle = "#6F6762";
  ctx.font = "600 18px system-ui, -apple-system, sans-serif";
  ctx.fillText("kadokunn.com · GoPay / DANA / OVO / Bank", avatarImg ? 142 : 64, 124);

  // Soft blush QR wrapper
  const qrSize = 440;
  const qrX = (W - qrSize) / 2;
  const qrY = 166;
  ctx.fillStyle = "#191615";
  roundRect(ctx, qrX + 6, qrY + 6, qrSize, qrSize, 26);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  roundRect(ctx, qrX, qrY, qrSize, qrSize, 26);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#191615";
  ctx.stroke();

  ctx.drawImage(qrImg, qrX + 26, qrY + 26, qrSize - 52, qrSize - 52);

  // Rounded amount pill
  ctx.fillStyle = "#F9EBEF";
  roundRect(ctx, 68, 646, W - 144, 110, 22);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#191615";
  ctx.stroke();

  ctx.fillStyle = "#6F6762";
  ctx.font = "700 18px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("NOMINAL PEMBAYARAN", W / 2 - 4, 686);
  ctx.fillStyle = "#191615";
  ctx.font = "800 44px monospace";
  ctx.fillText(formatRp(payData.amount), W / 2 - 4, 736);

  ctx.fillStyle = "#6F6762";
  ctx.font = "600 16px monospace";
  ctx.fillText(`REF: ${payData.ref || "-"} · ${nowWib()}`, W / 2 - 4, 804);
  if (payData.note) {
    ctx.fillStyle = "#B8657A";
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillText(`“${payData.note.slice(0, 42)}”`, W / 2 - 4, 838);
  }
  ctx.textAlign = "left";

  saveDataUrl(canvas.toDataURL("image/png"), `QRIS-Kadokun-${payData.amount}.png`);
  return true;
}

export async function downloadReceiptPng(payData, paidResult) {
  if (!payData) return false;

  let avatarImg = null;
  try {
    avatarImg = await loadImg("/mascots/paid.png");
  } catch {
    // Optional avatar
  }

  const W = 680;
  const H = 820;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#FAF8F6";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#DDD6D0";
  for (let y = 24; y < H; y += 28) {
    for (let x = 24; x < W; x += 28) {
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = "#191615";
  roundRect(ctx, 44, 44, W - 76, H - 76, 32);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  roundRect(ctx, 32, 32, W - 76, H - 76, 32);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#191615";
  ctx.stroke();

  if (avatarImg) {
    ctx.save();
    roundRect(ctx, W / 2 - 54, 70, 96, 96, 26);
    ctx.clip();
    ctx.drawImage(avatarImg, W / 2 - 54, 70, 96, 96);
    ctx.restore();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = "#191615";
    roundRect(ctx, W / 2 - 54, 70, 96, 96, 26);
    ctx.stroke();
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#E9F6EF";
  roundRect(ctx, W / 2 - 110, 192, 208, 44, 22);
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = "#191615";
  ctx.stroke();
  ctx.fillStyle = "#1F7A4C";
  ctx.font = "800 20px monospace";
  ctx.fillText("✓ LUNAS", W / 2 - 6, 221);

  ctx.fillStyle = "#191615";
  ctx.font = "800 32px system-ui, sans-serif";
  ctx.fillText("Pembayaran Berhasil", W / 2 - 6, 282);
  ctx.fillStyle = "#6F6762";
  ctx.font = "600 18px system-ui, sans-serif";
  ctx.fillText("Terima kasih sudah bertransaksi di kadokunn.com", W / 2 - 6, 314);

  // Summary box
  ctx.fillStyle = "#F6F2EF";
  roundRect(ctx, 68, 352, W - 148, 284, 20);
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = "#191615";
  ctx.stroke();

  const rows = [
    ["Merchant", "Kadokun (GoPay QRIS)"],
    ["Referensi", String(payData.ref || "-")],
    ["Waktu", paidResult?.time || nowWib()],
    ["Kategori", payData.tag || "Pembayaran"]
  ];
  if (payData.note) rows.push(["Catatan", payData.note.slice(0, 32)]);

  let y = 404;
  for (const [k, v] of rows) {
    ctx.textAlign = "left";
    ctx.fillStyle = "#6F6762";
    ctx.font = "700 18px system-ui, sans-serif";
    ctx.fillText(k, 96, y);
    ctx.textAlign = "right";
    ctx.fillStyle = "#191615";
    ctx.font = "700 18px monospace";
    ctx.fillText(v, W - 108, y);
    y += 42;
  }

  // Total pill
  ctx.fillStyle = "#F9EBEF";
  roundRect(ctx, 68, 656, W - 148, 86, 20);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#191615";
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#191615";
  ctx.font = "700 20px system-ui, sans-serif";
  ctx.fillText("Total Diterima", 96, 706);
  ctx.textAlign = "right";
  ctx.font = "800 32px monospace";
  ctx.fillText(formatRp(payData.amount), W - 108, 709);

  saveDataUrl(canvas.toDataURL("image/png"), `Struk-Kadokun-${payData.ref || payData.amount}.png`);
  return true;
}
