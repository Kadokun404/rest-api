// Client-side Canvas PNG generators for scannable Neobrutalist QRIS posters & verified receipts

function formatRp(val) {
  return "Rp " + Math.round(Number(val || 0)).toLocaleString("id-ID");
}

function formatWibNow() {
  try {
    return (
      new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }).format(new Date()) + " WIB"
    );
  } catch {
    return new Date().toLocaleString("id-ID");
  }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function triggerDownload(dataUrl, filename) {
  const a = document.createElement("a");
  a.download = filename;
  a.href = dataUrl;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function downloadQrisPoster(payData, svgElement) {
  if (!payData) return false;

  let qrImg;
  if (payData.qr_image) {
    qrImg = await loadImage(payData.qr_image);
  } else if (svgElement) {
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const encoded = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgData);
    qrImg = await loadImage(encoded);
  } else {
    return false;
  }

  const W = 720;
  const H = 960;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Archival paper stock
  ctx.fillStyle = "#F3EFE6";
  ctx.fillRect(0, 0, W, H);

  // Outer heavy carbon frame
  ctx.fillStyle = "#111110";
  ctx.fillRect(28, 28, W - 44, H - 44);
  ctx.fillStyle = "#FCFBF7";
  ctx.fillRect(18, 18, W - 44, H - 44);
  ctx.strokeStyle = "#111110";
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, W - 44, H - 44);

  // Top acid chartreuse header band
  ctx.fillStyle = "#D4FF00";
  ctx.fillRect(21, 21, W - 50, 92);
  ctx.beginPath();
  ctx.moveTo(18, 113);
  ctx.lineTo(W - 26, 113);
  ctx.lineWidth = 5;
  ctx.stroke();

  // Brand title
  ctx.fillStyle = "#111110";
  ctx.font = "800 32px system-ui, -apple-system, sans-serif";
  ctx.fillText("KADOKUNN.COM", 48, 76);

  // QRIS pill right
  ctx.fillStyle = "#111110";
  ctx.fillRect(W - 246, 44, 194, 46);
  ctx.fillStyle = "#D4FF00";
  ctx.font = "700 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText("QRIS DINAMIS", W - 149, 74);
  ctx.textAlign = "left";

  // Merchant sub-bar
  ctx.fillStyle = "#1838FF";
  ctx.font = "700 18px monospace";
  ctx.fillText("MERCHANT: KADOKUN (GOPAY QRIS)", 48, 156);
  ctx.fillStyle = "#5B5952";
  ctx.font = "600 15px monospace";
  ctx.fillText("SCAN PAKAI GOPAY / DANA / OVO / SHOPEEPAY / M-BANKING", 48, 184);

  // Crisp pure white QR container (generous quiet zone for 100% scanner accuracy)
  const qrBoxSize = 440;
  const qrBoxX = Math.round((W - qrBoxSize) / 2);
  const qrBoxY = 212;
  ctx.fillStyle = "#111110";
  ctx.fillRect(qrBoxX + 10, qrBoxY + 10, qrBoxSize, qrBoxSize);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize);
  ctx.strokeStyle = "#111110";
  ctx.lineWidth = 6;
  ctx.strokeRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize);

  const qrPad = 28;
  ctx.drawImage(qrImg, qrBoxX + qrPad, qrBoxY + qrPad, qrBoxSize - qrPad * 2, qrBoxSize - qrPad * 2);

  // Amount highlight box
  const amtY = 688;
  ctx.fillStyle = "#D4FF00";
  ctx.fillRect(48, amtY, W - 104, 96);
  ctx.strokeStyle = "#111110";
  ctx.lineWidth = 5;
  ctx.strokeRect(48, amtY, W - 104, 96);

  ctx.fillStyle = "#111110";
  ctx.font = "700 16px monospace";
  ctx.fillText("TOTAL BAYAR EXACT", 72, amtY + 34);
  ctx.font = "800 42px monospace";
  ctx.fillText(formatRp(payData.amount), 72, amtY + 80);

  // Metadata footer
  ctx.fillStyle = "#111110";
  ctx.font = "700 16px monospace";
  ctx.fillText(`REF: ${payData.ref || "-"}`, 48, 826);
  if (payData.note) {
    ctx.fillStyle = "#3A3832";
    ctx.font = "600 15px monospace";
    ctx.fillText(`CATATAN: ${payData.note.slice(0, 44)}`, 48, 856);
  }
  ctx.fillStyle = "#5B5952";
  ctx.font = "600 14px monospace";
  ctx.fillText(`DICETAK: ${formatWibNow()} · VERIFIKASI OTOMATIS`, 48, 896);

  triggerDownload(canvas.toDataURL("image/png"), `QRIS-KADOKUN-${payData.amount}.png`);
  return true;
}

export function downloadPaidReceipt(payData, paidResult) {
  if (!payData) return false;

  const W = 680;
  const H = 860;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#F3EFE6";
  ctx.fillRect(0, 0, W, H);

  // Shadow & slip card
  ctx.fillStyle = "#111110";
  ctx.fillRect(36, 36, W - 60, H - 60);
  ctx.fillStyle = "#FCFBF7";
  ctx.fillRect(24, 24, W - 60, H - 60);
  ctx.strokeStyle = "#111110";
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, W - 60, H - 60);

  // Header
  ctx.fillStyle = "#111110";
  ctx.fillRect(27, 27, W - 66, 96);
  ctx.fillStyle = "#D4FF00";
  ctx.font = "800 32px system-ui, -apple-system, sans-serif";
  ctx.fillText("KADOKUN KASA", 56, 80);
  ctx.fillStyle = "#FCFBF7";
  ctx.font = "700 15px monospace";
  ctx.fillText("STRUK PEMBAYARAN QRIS RESMI · kadokunn.com", 56, 108);

  // Green LUNAS stamp
  ctx.save();
  ctx.translate(W / 2, 206);
  ctx.rotate(-0.08);
  ctx.fillStyle = "#111110";
  ctx.fillRect(-156, -34, 320, 74);
  ctx.fillStyle = "#00A859";
  ctx.fillRect(-162, -40, 320, 74);
  ctx.strokeStyle = "#111110";
  ctx.lineWidth = 5;
  ctx.strokeRect(-162, -40, 320, 74);
  ctx.fillStyle = "#FCFBF7";
  ctx.font = "800 30px monospace";
  ctx.textAlign = "center";
  ctx.fillText("✓ LUNAS / PAID", -2, 8);
  ctx.restore();
  ctx.textAlign = "left";

  // Dashed divider
  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = "#111110";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(54, 290);
  ctx.lineTo(W - 66, 290);
  ctx.stroke();
  ctx.setLineDash([]);

  // Ledger lines
  const rows = [
    ["STATUS", "TERVERIFIKASI OTOMATIS"],
    ["MERCHANT", "KADOKUN (GOPAY QRIS)"],
    ["METODE", "QRIS NASIONAL"],
    ["REFERENSI ID", String(payData.ref || "-")],
    ["WAKTU BAYAR", paidResult?.time || formatWibNow()],
    ["KATEGORI", payData.tag || "Pembayaran"],
    ["BIAYA ADMIN", "Rp 0"]
  ];
  if (payData.note) {
    rows.push(["CATATAN", payData.note.slice(0, 34)]);
  }

  let y = 336;
  for (const [k, v] of rows) {
    ctx.fillStyle = "#5B5952";
    ctx.font = "700 16px monospace";
    ctx.fillText(k, 56, y);
    ctx.fillStyle = "#111110";
    ctx.font = "700 16px monospace";
    ctx.textAlign = "right";
    ctx.fillText(v, W - 68, y);
    ctx.textAlign = "left";
    y += 40;
  }

  // Total box
  const totalY = Math.max(y + 12, 650);
  ctx.fillStyle = "#D4FF00";
  ctx.fillRect(54, totalY, W - 120, 92);
  ctx.strokeStyle = "#111110";
  ctx.lineWidth = 5;
  ctx.strokeRect(54, totalY, W - 120, 92);

  ctx.fillStyle = "#111110";
  ctx.font = "700 17px monospace";
  ctx.fillText("TOTAL DITERIMA", 76, totalY + 54);
  ctx.textAlign = "right";
  ctx.font = "800 34px monospace";
  ctx.fillText(formatRp(payData.amount), W - 86, totalY + 58);
  ctx.textAlign = "left";

  // Footer note
  ctx.fillStyle = "#5B5952";
  ctx.font = "600 14px monospace";
  ctx.textAlign = "center";
  ctx.fillText("TERIMA KASIH · SIMPAN STRUK INI SEBAGAI BUKTI BAYAR", W / 2 - 6, H - 56);
  ctx.textAlign = "left";

  triggerDownload(canvas.toDataURL("image/png"), `STRUK-LUNAS-KADOKUN-${payData.ref || payData.amount}.png`);
  return true;
}
