window.WeddingApp = window.WeddingApp || {};

window.WeddingApp.QRRenderer = (function () {
  const { QREncoder } = window.WeddingApp;

  function drawToCanvas(canvas, text, options = {}) {
    const sizePx = options.sizePx || 240;
    const quiet = options.quiet ?? 4;
    const fg = options.fg || "#1D211D";
    const bg = options.bg || "#FFFFFF";

    const qr = QREncoder.encode(text);
    const totalModules = qr.size + quiet * 2;
    const scale = Math.max(2, Math.floor(sizePx / totalModules));
    const exactSize = totalModules * scale;

    canvas.width = exactSize;
    canvas.height = exactSize;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, exactSize, exactSize);
    ctx.fillStyle = fg;

    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.matrix[r][c]) {
          ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
        }
      }
    }
    return canvas;
  }

  function buildEpassDataUrl({ coupleTitle, dateDisplay, guestName, sessionLabel, qty, code, qrPayload }) {
    const w = 720;
    const h = 1040;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    // Outer Ivory backdrop
    ctx.fillStyle = "#FAF8F5";
    ctx.fillRect(0, 0, w, h);

    // Card frame
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#B89B5E";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(44, 44, w - 88, h - 88, 32);
    ctx.fill();
    ctx.stroke();

    // Header band
    ctx.fillStyle = "#2F3E34";
    ctx.beginPath();
    ctx.roundRect(44, 44, w - 88, 200, [32, 32, 0, 0]);
    ctx.fill();

    ctx.textAlign = "center";
    ctx.fillStyle = "#D9C28C";
    ctx.font = "600 20px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("E-PASS CHECK-IN & SUVENIR", w / 2, 112);

    ctx.fillStyle = "#FAF8F5";
    ctx.font = "600 54px Georgia, serif";
    ctx.fillText(coupleTitle, w / 2, 174);

    ctx.fillStyle = "#DDE3DC";
    ctx.font = "500 22px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(dateDisplay, w / 2, 214);

    // Dashed tear line
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = "#C8BFAE";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(86, 290);
    ctx.lineTo(w - 86, 290);
    ctx.stroke();
    ctx.setLineDash([]);

    // QR Code
    const qrCanvas = document.createElement("canvas");
    drawToCanvas(qrCanvas, qrPayload, { sizePx: 420, quiet: 4, fg: "#1D211D", bg: "#FFFFFF" });
    ctx.strokeStyle = "#DDD7CA";
    ctx.lineWidth = 2;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(142, 336, 436, 436);
    ctx.strokeRect(142, 336, 436, 436);
    ctx.drawImage(qrCanvas, 150, 344, 420, 420);

    // Guest info
    ctx.fillStyle = "#2F3E34";
    ctx.font = "600 40px Georgia, serif";
    const safeName = guestName.length > 26 ? guestName.slice(0, 25) + "…" : guestName;
    ctx.fillText(safeName, w / 2, 836);

    ctx.fillStyle = "#5B6158";
    ctx.font = "600 24px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(`${sessionLabel}  •  ${qty} Tamu`, w / 2, 884);

    ctx.fillStyle = "#93783F";
    ctx.font = "600 22px monospace";
    ctx.fillText(`KODE: ${code}`, w / 2, 932);

    ctx.fillStyle = "#7B8078";
    ctx.font = "400 18px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Tunjukkan tiket ini di meja registrasi kedatangan", w / 2, 974);

    return canvas.toDataURL("image/png");
  }

  function buildQrisDataUrl({ name, nmid, payload, isSample }) {
    const w = 640;
    const h = 800;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#DDD7CA";
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    ctx.textAlign = "center";
    ctx.fillStyle = "#2F3E34";
    ctx.font = "700 32px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("QRIS", w / 2, 88);

    ctx.fillStyle = "#232622";
    ctx.font = "600 28px Georgia, serif";
    ctx.fillText(name, w / 2, 134);

    ctx.fillStyle = "#5B6158";
    ctx.font = "500 18px monospace";
    ctx.fillText(`NMID: ${nmid}`, w / 2, 168);

    const qrCanvas = document.createElement("canvas");
    drawToCanvas(qrCanvas, payload, { sizePx: 460, quiet: 4 });
    ctx.drawImage(qrCanvas, 90, 200, 460, 460);

    if (isSample) {
      ctx.fillStyle = "#8F6312";
      ctx.font = "600 18px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText("SIMULASI / CONTOH — Ganti dengan QRIS asli", w / 2, 710);
    }

    ctx.fillStyle = "#5B6158";
    ctx.font = "400 18px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Scan via m-Banking atau e-Wallet", w / 2, 744);

    return canvas.toDataURL("image/png");
  }

  return { drawToCanvas, buildEpassDataUrl, buildQrisDataUrl };
})();
