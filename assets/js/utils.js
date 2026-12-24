window.WeddingApp = window.WeddingApp || {};

window.WeddingApp.Utils = (function () {
  let toastTimer = null;

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message, duration = 2600) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("is-visible");
    }, duration);
  }

  async function copyText(text, successMsg = "Berhasil disalin") {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast(successMsg);
      return true;
    } catch {
      showToast("Gagal menyalin otomatis. Silakan salin manual.");
      return false;
    }
  }

  function getParams() {
    const config = window.WeddingApp.CONFIG;
    const sp = new URLSearchParams(window.location.search);
    const rawName = (sp.get("to") || "").trim();
    const rawSession = parseInt(sp.get("s") || "0", 10);
    const rawQuota = parseInt(sp.get("q") || "", 10);

    const session = rawSession === 1 || rawSession === 2 ? rawSession : 0;
    const maxQ = config.ui.maxQuota || 10;
    const quota = Number.isFinite(rawQuota)
      ? Math.min(Math.max(rawQuota, 1), maxQ)
      : config.ui.defaultQuota || 2;

    return {
      guestName: rawName || config.ui.defaultGuestName,
      hasCustomName: rawName.length > 0,
      session,
      quota,
      openAdmin: sp.get("admin") === "1" || sp.get("generator") === "1"
    };
  }

  function storageGet(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function storageSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function shortHashCode(input) {
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 0).toString(36).toUpperCase() + "0000").slice(0, 5);
  }

  function normalizePhone(raw) {
    let digits = String(raw || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("00")) digits = digits.slice(2);
    if (digits.startsWith("0")) digits = "62" + digits.slice(1);
    else if (digits.startsWith("8")) digits = "62" + digits;
    return digits;
  }

  function formatRelativeDate(isoStr) {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
    } catch {
      return "";
    }
  }

  function triggerDownloadDataUrl(dataUrl, filename) {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function slugify(str) {
    return String(str || "tamu")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32) || "tamu";
  }

  return {
    escapeHtml,
    showToast,
    copyText,
    getParams,
    storageGet,
    storageSet,
    shortHashCode,
    normalizePhone,
    formatRelativeDate,
    triggerDownloadDataUrl,
    slugify
  };
})();
