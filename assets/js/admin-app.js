(function () {
  const { CONFIG: cfg, SAMPLE_GUESTS, Utils } = window.WeddingApp;

  const STORAGE_KEYS = {
    baseUrl: `dz_admin_baseurl_${cfg.eventCode}`,
    guests: `dz_admin_guests_${cfg.eventCode}`
  };

  function detectBaseUrl() {
    const saved = Utils.storageGet(STORAGE_KEYS.baseUrl, "");
    if (saved) return saved;
    if (cfg.ui.defaultBaseUrl) return cfg.ui.defaultBaseUrl;
    if (window.location.protocol.startsWith("http")) {
      const dir = window.location.pathname.replace(/\/[^/]*$/, "/");
      return window.location.origin + dir;
    }
    return "https://dimas-zulfa.netlify.app/";
  }

  let state = {
    baseUrl: detectBaseUrl(),
    tplKey: "formal",
    singleQty: 2,
    filter: "all",
    search: "",
    guests: Utils.storageGet(STORAGE_KEYS.guests, [])
  };

  function cleanBaseUrl(url) {
    let u = String(url || "").trim();
    if (!u) u = "https://dimas-zulfa.netlify.app/";
    return u.replace(/[?#].*$/, "");
  }

  function buildGuestLink(name, session, quota) {
    const base = cleanBaseUrl(state.baseUrl);
    const sp = new URLSearchParams();
    sp.set("to", name || "Bapak/Ibu/Saudara/i");
    if (session === 1 || session === 2) sp.set("s", String(session));
    sp.set("q", String(quota || 2));
    return `${base}?${sp.toString()}`;
  }

  function formatSessionText(session) {
    if (session === 1) return `${cfg.event.sessions[1].label} (${cfg.event.sessions[1].time})`;
    if (session === 2) return `${cfg.event.sessions[2].label} (${cfg.event.sessions[2].time})`;
    return "Seluruh Rangkaian Acara";
  }

  function buildWaMessage({ greeting, name, session, quota }) {
    const tpl = document.getElementById("waTemplateInput").value;
    const link = buildGuestLink(name, session, quota);
    return tpl
      .replaceAll("{sapaan}", greeting || "Bapak/Ibu/Saudara/i")
      .replaceAll("{nama}", name || "Tamu Undangan")
      .replaceAll("{sesi}", formatSessionText(session))
      .replaceAll("{kuota}", String(quota || 2))
      .replaceAll("{link}", link);
  }

  function buildWaUrl(phone, text) {
    const norm = Utils.normalizePhone(phone);
    const encoded = encodeURIComponent(text);
    return norm ? `https://wa.me/${norm}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  }

  function getSinglePayload() {
    const greeting = document.getElementById("singleGreeting").value;
    const name = document.getElementById("singleName").value.trim() || "Budi Santoso";
    const phone = document.getElementById("singlePhone").value.trim();
    const session = parseInt(document.getElementById("singleSession").value, 10) || 0;
    const quota = state.singleQty;
    return { greeting, name, phone, session, quota };
  }

  function refreshSinglePreview() {
    const p = getSinglePayload();
    const norm = Utils.normalizePhone(p.phone);
    document.getElementById("normalizedPhoneHint").textContent = norm
      ? `Nomor siap kirim: ${norm}`
      : "Otomatis dirapikan ke format 628...";
    document.getElementById("singleQtyVal").textContent = String(state.singleQty);
    document.getElementById("singleLinkPreview").textContent = buildGuestLink(p.name, p.session, p.quota);
    document.getElementById("singleMsgPreview").textContent = buildWaMessage(p);
  }

  function saveGuests() {
    Utils.storageSet(STORAGE_KEYS.guests, state.guests);
  }

  function renderGuestList() {
    const total = state.guests.length;
    const sentCount = state.guests.filter(g => g.sent).length;
    document.getElementById("progressCountText").textContent = `${sentCount} / ${total} Undangan Terkirim`;
    document.getElementById("progressFill").style.width = total ? `${Math.round((sentCount / total) * 100)}%` : "0%";

    const q = state.search.toLowerCase();
    const filtered = state.guests.filter(g => {
      if (state.filter === "sent" && !g.sent) return false;
      if (state.filter === "unsent" && g.sent) return false;
      if (q && !g.name.toLowerCase().includes(q)) return false;
      return true;
    });

    const box = document.getElementById("guestListContainer");
    if (!filtered.length) {
      box.innerHTML = `<div class="empty-state">Belum ada tamu yang cocok. Tambahkan lewat kotak input massal atau klik <strong>Muat Contoh Daftar</strong>.</div>`;
      return;
    }

    box.innerHTML = filtered.map(g => {
      const sLabel = g.session ? `Sesi ${g.session}` : "Semua Sesi";
      const normPhone = Utils.normalizePhone(g.phone);
      return `
        <article class="guest-row ${g.sent ? "is-sent" : ""}" data-guest-id="${Utils.escapeHtml(g.id)}">
          <div class="guest-row-top">
            <div>
              <p class="guest-row-name">${Utils.escapeHtml(g.name)}</p>
              <div class="guest-row-meta">
                <span class="pill pill-gold">${Utils.escapeHtml(sLabel)}</span>
                <span class="pill pill-sage">Kuota ${g.quota}</span>
                ${normPhone ? `<span class="pill pill-muted">${Utils.escapeHtml(normPhone)}</span>` : ""}
              </div>
            </div>
            <button type="button" class="pill ${g.sent ? "pill-success" : "pill-muted"}" data-act="toggle">
              ${g.sent ? "✓ Terkirim" : "Belum Dikirim"}
            </button>
          </div>
          <div class="guest-row-actions">
            <button type="button" class="btn btn-outline btn-sm" data-act="copy-link">Salin Link</button>
            <button type="button" class="btn btn-outline btn-sm" data-act="copy-msg">Salin Pesan</button>
            <button type="button" class="btn btn-whatsapp btn-sm" data-act="wa">Kirim WA</button>
            <button type="button" class="btn btn-gold btn-sm" data-act="preview">Preview</button>
            <button type="button" class="btn btn-danger-ghost btn-sm" data-act="delete">Hapus</button>
          </div>
        </article>
      `;
    }).join("");

    box.querySelectorAll(".guest-row").forEach(row => {
      const id = row.dataset.guestId;
      const guest = state.guests.find(item => item.id === id);
      if (!guest) return;

      row.querySelector('[data-act="toggle"]').addEventListener("click", () => {
        guest.sent = !guest.sent;
        saveGuests();
        renderGuestList();
      });
      row.querySelector('[data-act="copy-link"]').addEventListener("click", () => {
        Utils.copyText(buildGuestLink(guest.name, guest.session, guest.quota), "Link tamu disalin");
      });
      row.querySelector('[data-act="copy-msg"]').addEventListener("click", () => {
        Utils.copyText(buildWaMessage(guest), "Pesan WhatsApp disalin");
      });
      row.querySelector('[data-act="wa"]').addEventListener("click", () => {
        const msg = buildWaMessage(guest);
        guest.sent = true;
        saveGuests();
        renderGuestList();
        window.open(buildWaUrl(guest.phone, msg), "_blank", "noopener,noreferrer");
      });
      row.querySelector('[data-act="preview"]').addEventListener("click", () => {
        const sp = new URLSearchParams({ to: guest.name, q: String(guest.quota) });
        if (guest.session) sp.set("s", String(guest.session));
        window.open(`index.html?${sp.toString()}`, "_blank", "noopener");
      });
      row.querySelector('[data-act="delete"]').addEventListener("click", () => {
        state.guests = state.guests.filter(item => item.id !== id);
        saveGuests();
        renderGuestList();
        Utils.showToast("Tamu dihapus dari daftar");
      });
    });
  }

  function addGuestRow(data) {
    state.guests.unshift({
      id: "g-" + Date.now() + "-" + Math.floor(Math.random() * 9999),
      greeting: data.greeting || "Bapak/Ibu/Saudara/i",
      name: data.name,
      session: data.session === 1 || data.session === 2 ? data.session : 0,
      quota: Math.min(Math.max(parseInt(data.quota, 10) || 2, 1), cfg.ui.maxQuota || 10),
      phone: data.phone || "",
      sent: Boolean(data.sent)
    });
  }

  function exportCsv() {
    if (!state.guests.length) {
      Utils.showToast("Belum ada daftar tamu untuk diekspor");
      return;
    }
    const headers = ["Nama", "Sapaan", "NoWA", "Sesi", "Kuota", "Status", "Link"];
    const esc = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = state.guests.map(g => [
      esc(g.name),
      esc(g.greeting),
      esc(Utils.normalizePhone(g.phone)),
      esc(g.session ? `Sesi ${g.session}` : "Semua"),
      esc(g.quota),
      esc(g.sent ? "Terkirim" : "Belum Dikirim"),
      esc(buildGuestLink(g.name, g.session, g.quota))
    ].join(","));
    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `daftar-tamu-${cfg.eventCode.toLowerCase()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    Utils.showToast("Daftar tamu diekspor ke CSV");
  }

  function init() {
    const baseInput = document.getElementById("baseUrlInput");
    baseInput.value = state.baseUrl;
    document.getElementById("localUrlNotice").hidden = window.location.protocol !== "file:";
    baseInput.addEventListener("input", () => {
      state.baseUrl = baseInput.value.trim();
      Utils.storageSet(STORAGE_KEYS.baseUrl, state.baseUrl);
      refreshSinglePreview();
    });

    document.getElementById("waTemplateInput").value = cfg.waTemplates[state.tplKey];

    // Tab switching
    document.querySelectorAll(".admin-tab[data-admin-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.adminTab;
        document.querySelectorAll(".admin-tab").forEach(b => {
          const active = b.dataset.adminTab === key;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        document.getElementById("tabSingle").hidden = key !== "single";
        document.getElementById("tabBulk").hidden = key !== "bulk";
        if (key === "bulk") renderGuestList();
      });
    });

    // Single inputs
    ["singleGreeting", "singleName", "singlePhone", "singleSession", "waTemplateInput"].forEach(id => {
      document.getElementById(id).addEventListener("input", refreshSinglePreview);
      document.getElementById(id).addEventListener("change", refreshSinglePreview);
    });
    document.getElementById("singleQtyMinus").addEventListener("click", () => {
      if (state.singleQty > 1) { state.singleQty--; refreshSinglePreview(); }
    });
    document.getElementById("singleQtyPlus").addEventListener("click", () => {
      if (state.singleQty < (cfg.ui.maxQuota || 10)) { state.singleQty++; refreshSinglePreview(); }
    });

    // Template chips
    document.querySelectorAll(".chip-btn[data-tpl]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.tplKey = btn.dataset.tpl;
        document.querySelectorAll(".chip-btn[data-tpl]").forEach(b => b.classList.toggle("is-active", b === btn));
        document.getElementById("waTemplateInput").value = cfg.waTemplates[state.tplKey];
        refreshSinglePreview();
      });
    });
    document.getElementById("resetTplBtn").addEventListener("click", () => {
      document.getElementById("waTemplateInput").value = cfg.waTemplates[state.tplKey];
      refreshSinglePreview();
      Utils.showToast("Template dikembalikan ke awal");
    });

    // Single actions
    document.getElementById("copySingleLinkBtn").addEventListener("click", () => {
      const p = getSinglePayload();
      Utils.copyText(buildGuestLink(p.name, p.session, p.quota), "Link undangan disalin");
    });
    document.getElementById("copySingleMsgBtn").addEventListener("click", () => {
      Utils.copyText(buildWaMessage(getSinglePayload()), "Pesan WhatsApp disalin");
    });
    document.getElementById("sendSingleWaBtn").addEventListener("click", () => {
      const p = getSinglePayload();
      window.open(buildWaUrl(p.phone, buildWaMessage(p)), "_blank", "noopener,noreferrer");
    });
    document.getElementById("testSingleGuestBtn").addEventListener("click", () => {
      const p = getSinglePayload();
      const sp = new URLSearchParams({ to: p.name, q: String(p.quota) });
      if (p.session) sp.set("s", String(p.session));
      window.open(`index.html?${sp.toString()}`, "_blank", "noopener");
    });
    document.getElementById("saveSingleToListBtn").addEventListener("click", () => {
      const rawName = document.getElementById("singleName").value.trim();
      if (!rawName) {
        Utils.showToast("Isi Nama Tamu terlebih dahulu");
        return;
      }
      addGuestRow(getSinglePayload());
      saveGuests();
      renderGuestList();
      Utils.showToast(`${rawName} ditambahkan ke Daftar Massal`);
    });

    // Bulk actions
    document.getElementById("addBulkBtn").addEventListener("click", () => {
      const raw = document.getElementById("bulkTextarea").value.trim();
      if (!raw) {
        Utils.showToast("Tempel daftar tamu terlebih dahulu");
        return;
      }
      const defS = parseInt(document.getElementById("bulkDefaultSession").value, 10) || 0;
      const defQ = parseInt(document.getElementById("bulkDefaultQuota").value, 10) || 2;
      let added = 0;

      raw.split(/\r?\n/).forEach(line => {
        const clean = line.trim();
        if (!clean) return;
        const parts = clean.split(",").map(s => s.trim());
        const name = parts[0];
        if (!name) return;
        const s = parts[1] ? parseInt(parts[1], 10) : defS;
        const q = parts[2] ? parseInt(parts[2], 10) : defQ;
        const phone = parts[3] || "";
        addGuestRow({ greeting: "Bapak/Ibu/Saudara/i", name, session: s, quota: q, phone, sent: false });
        added++;
      });

      saveGuests();
      document.getElementById("bulkTextarea").value = "";
      renderGuestList();
      Utils.showToast(`${added} tamu berhasil ditambahkan`);
    });

    document.getElementById("loadSampleGuestsBtn").addEventListener("click", () => {
      SAMPLE_GUESTS.forEach(g => addGuestRow(g));
      saveGuests();
      renderGuestList();
      Utils.showToast("Contoh daftar tamu dimuat");
    });

    document.querySelectorAll(".chip-btn[data-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.filter = btn.dataset.filter;
        document.querySelectorAll(".chip-btn[data-filter]").forEach(b => b.classList.toggle("is-active", b === btn));
        renderGuestList();
      });
    });

    document.getElementById("bulkSearchInput").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderGuestList();
    });

    document.getElementById("exportCsvBtn").addEventListener("click", exportCsv);

    refreshSinglePreview();
    renderGuestList();
  }

  init();
})();
