(function () {
  const { CONFIG: cfg, SAMPLE_WISHES, Utils, QRRenderer, Audio, Calendar, Countdown } = window.WeddingApp;
  const params = Utils.getParams();

  // Dukungan URL lama ?admin=1 / ?generator=1
  if (params.openAdmin) {
    window.location.replace("admin.html");
    return;
  }

  const STORAGE_KEYS = {
    rsvp: `dz_rsvp_${cfg.eventCode}_${params.guestName.toLowerCase()}`,
    wishes: `dz_wishes_${cfg.eventCode}`
  };

  let state = {
    rsvpStatus: "Hadir",
    rsvpQty: Math.min(params.quota, 2),
    rsvpRecord: Utils.storageGet(STORAGE_KEYS.rsvp, null),
    wishes: Utils.storageGet(STORAGE_KEYS.wishes, SAMPLE_WISHES.slice()),
    wishesShown: cfg.ui.wishesPerPage || 5,
    lightboxIdx: 0,
    modalDownloadUrl: "",
    modalDownloadName: "qr-code.png"
  };

  const sessionObj = params.session ? cfg.event.sessions[params.session] : null;
  const sessionBadgeText = sessionObj
    ? `${sessionObj.shortLabel} • Kuota ${params.quota} Tamu`
    : `Kuota ${params.quota} Tamu`;

  function populateStaticContent() {
    const coupleShort = `${cfg.couple.groomShort} & ${cfg.couple.brideShort}`;
    document.title = `The Wedding of ${coupleShort}`;

    document.getElementById("coverMonogram").textContent = cfg.couple.monogram;
    document.getElementById("coverCoupleTitle").textContent = coupleShort;
    document.getElementById("coverDate").textContent = cfg.event.dateDisplay;
    document.getElementById("coverGuestName").textContent = params.guestName;
    document.getElementById("coverGuestBadge").textContent = sessionBadgeText;

    if (cfg.assets.coverPhoto) {
      document.getElementById("coverArchImg").src = cfg.assets.coverPhoto;
      document.getElementById("coverMonogram").hidden = true;
    }
    if (cfg.assets.groomPhoto) document.getElementById("groomImg").src = cfg.assets.groomPhoto;
    if (cfg.assets.bridePhoto) document.getElementById("brideImg").src = cfg.assets.bridePhoto;

    document.getElementById("heroCoupleTitle").textContent = coupleShort;
    document.getElementById("heroDateShort").textContent = cfg.event.dateShort;
    document.getElementById("quoteText").textContent = `"${cfg.quote.text}"`;
    document.getElementById("quoteSource").textContent = cfg.quote.source;

    document.getElementById("groomFull").textContent = cfg.couple.groomFull;
    document.getElementById("groomParents").textContent = cfg.couple.groomParents;
    document.getElementById("brideFull").textContent = cfg.couple.brideFull;
    document.getElementById("brideParents").textContent = cfg.couple.brideParents;

    document.getElementById("cdDateDisplay").textContent = cfg.event.dateDisplay;
    document.getElementById("gcalLink").href = Calendar.buildGoogleCalendarUrl(cfg);
    document.getElementById("venueName").textContent = cfg.event.venueName;
    document.getElementById("venueAddress").textContent = cfg.event.venueAddress;
    document.getElementById("venueLandmark").textContent = cfg.event.venueLandmark;
    document.getElementById("mapsLinkBtn").href = cfg.event.mapsUrl;

    document.getElementById("rsvpGuestDisplay").textContent = params.guestName;
    document.getElementById("rsvpSessionBadge").textContent = sessionBadgeText;
    document.getElementById("quotaHintText").textContent = `Maksimal sesuai kuota undangan (${params.quota} orang)`;
    document.getElementById("epassCoupleTitle").textContent = coupleShort;
    document.getElementById("footerMonogram").textContent = cfg.couple.monogram;

    const adminLink = document.getElementById("footerAdminLink");
    if (cfg.ui.showHostFooterButton) adminLink.hidden = false;

    if (params.hasCustomName) {
      document.getElementById("wishNameInput").value = params.guestName;
    }

    renderSchedule();
    renderDressCode();
    renderGifts();
    renderGallery();
    renderWishes();
  }

  function renderSchedule() {
    const container = document.getElementById("scheduleList");
    const cards = [
      {
        title: cfg.event.akadTitle,
        time: cfg.event.akadTime,
        note: cfg.event.akadNote,
        isMine: params.session === 1
      },
      {
        title: cfg.event.sessions[1].label,
        time: cfg.event.sessions[1].time,
        note: cfg.event.sessions[1].note,
        isMine: params.session === 1
      },
      {
        title: cfg.event.sessions[2].label,
        time: cfg.event.sessions[2].time,
        note: cfg.event.sessions[2].note,
        isMine: params.session === 2
      }
    ];

    container.innerHTML = cards.slice(1).map(item => `
      <article class="schedule-card ${item.isMine ? "is-highlighted" : ""}">
        <div class="schedule-head">
          <h3 class="schedule-title">${Utils.escapeHtml(item.title)}</h3>
          ${item.isMine ? `<span class="pill pill-gold">Sesi Anda</span>` : ""}
        </div>
        <p class="schedule-time">${Utils.escapeHtml(item.time)}</p>
        <p class="schedule-note">${Utils.escapeHtml(item.note)}</p>
      </article>
    `).join("");

    // Tampilkan Akad di atas bila bukan sudah tergabung di Sesi 1
    const akadHtml = `
      <article class="schedule-card">
        <div class="schedule-head">
          <h3 class="schedule-title">${Utils.escapeHtml(cards[0].title)}</h3>
        </div>
        <p class="schedule-time">${Utils.escapeHtml(cards[0].time)}</p>
        <p class="schedule-note">${Utils.escapeHtml(cards[0].note)}</p>
      </article>
    `;
    container.insertAdjacentHTML("afterbegin", akadHtml);
  }

  function renderDressCode() {
    const el = document.getElementById("dressCodeSwatches");
    el.innerHTML = cfg.event.dressCode.map(sw => `
      <div class="swatch-item">
        <span class="swatch-dot" style="background:${Utils.escapeHtml(sw.color)}"></span>
        <span class="swatch-name">${Utils.escapeHtml(sw.name)}</span>
      </div>
    `).join("");
  }

  function renderGifts() {
    const bankBox = document.getElementById("giftTabBank");
    bankBox.innerHTML = cfg.gifts.banks.map(b => `
      <div class="bank-card">
        <div class="bank-top">
          <span class="bank-badge">${Utils.escapeHtml(b.badge)}</span>
          <span class="bank-name-label">Bank ${Utils.escapeHtml(b.bank)}</span>
        </div>
        <p class="bank-number">${Utils.escapeHtml(b.number)}</p>
        <p class="bank-holder">a.n. ${Utils.escapeHtml(b.holder)}</p>
        <button type="button" class="btn btn-outline btn-block" data-copy-bank="${Utils.escapeHtml(b.number)}">
          Salin No. Rekening
        </button>
      </div>
    `).join("");

    bankBox.querySelectorAll("[data-copy-bank]").forEach(btn => {
      btn.addEventListener("click", () => {
        Utils.copyText(btn.getAttribute("data-copy-bank"), "Nomor rekening disalin");
      });
    });

    // QRIS
    document.getElementById("qrisName").textContent = cfg.gifts.qris.name;
    document.getElementById("qrisNmid").textContent = `NMID: ${cfg.gifts.qris.nmid}`;
    const sampleBadge = document.getElementById("qrisSampleBadge");
    const qrisCanvas = document.getElementById("qrisCanvas");
    const qrisRealImg = document.getElementById("qrisRealImg");

    if (cfg.assets.qrisImage) {
      qrisCanvas.hidden = true;
      qrisRealImg.hidden = false;
      qrisRealImg.src = cfg.assets.qrisImage;
      sampleBadge.hidden = true;
    } else {
      sampleBadge.hidden = !cfg.gifts.qris.isSample;
      QRRenderer.drawToCanvas(qrisCanvas, cfg.gifts.qris.payload, { sizePx: 240, quiet: 4 });
    }

    // Physical gift
    document.getElementById("giftRecipient").textContent = cfg.gifts.physicalGift.recipient;
    document.getElementById("giftPhone").textContent = cfg.gifts.physicalGift.phone;
    document.getElementById("giftAddress").textContent = cfg.gifts.physicalGift.address;

    document.getElementById("copyGiftAddressBtn").addEventListener("click", () => {
      const full = `${cfg.gifts.physicalGift.recipient} (${cfg.gifts.physicalGift.phone}) — ${cfg.gifts.physicalGift.address}`;
      Utils.copyText(full, "Alamat pengiriman kado disalin");
    });
  }

  function renderGallery() {
    const grid = document.getElementById("galleryGrid");
    grid.innerHTML = cfg.assets.galleryPhotos.map((item, idx) => {
      const src = item.url || item.fallback;
      return `
        <button type="button" class="gallery-item" data-gallery-idx="${idx}" aria-label="Lihat foto: ${Utils.escapeHtml(item.caption)}">
          <img src="${Utils.escapeHtml(src)}" alt="${Utils.escapeHtml(item.caption)}" loading="lazy">
        </button>
      `;
    }).join("");

    grid.querySelectorAll("[data-gallery-idx]").forEach(btn => {
      btn.addEventListener("click", () => openLightbox(parseInt(btn.dataset.galleryIdx, 10)));
    });
  }

  function openLightbox(idx) {
    const list = cfg.assets.galleryPhotos;
    state.lightboxIdx = (idx + list.length) % list.length;
    const item = list[state.lightboxIdx];
    document.getElementById("lightboxImg").src = item.url || item.fallback;
    document.getElementById("lightboxImg").alt = item.caption;
    document.getElementById("lightboxCaption").textContent = item.caption;
    document.getElementById("lightbox").hidden = false;
  }

  function renderRsvpSection() {
    const formCard = document.getElementById("rsvpFormCard");
    const epass = document.getElementById("epassContainer");
    const absent = document.getElementById("absentContainer");
    const rec = state.rsvpRecord;

    if (!rec) {
      formCard.hidden = false;
      epass.hidden = true;
      absent.hidden = true;
      syncRsvpFormUi();
      return;
    }

    if (rec.status === "Berhalangan") {
      formCard.hidden = true;
      epass.hidden = true;
      absent.hidden = false;
      return;
    }

    formCard.hidden = true;
    absent.hidden = true;
    epass.hidden = false;

    const sLabel = rec.session ? cfg.event.sessions[rec.session].shortLabel : "Semua Sesi";
    const qrPayload = `${cfg.eventCode}|${rec.name}|S${rec.session}|Q${rec.qty}|${rec.code}`;
    QRRenderer.drawToCanvas(document.getElementById("epassQrCanvas"), qrPayload, { sizePx: 220, quiet: 4 });

    document.getElementById("epassGuestName").textContent = rec.name;
    document.getElementById("epassSessionPill").textContent = sLabel;
    document.getElementById("epassQtyPill").textContent = `${rec.qty} Tamu`;
    document.getElementById("epassCodeText").textContent = `KODE: ${rec.code}`;
  }

  function syncRsvpFormUi() {
    document.querySelectorAll(".choice-chip[data-status]").forEach(btn => {
      btn.classList.toggle("is-selected", btn.dataset.status === state.rsvpStatus);
    });
    document.getElementById("attendeeStepperWrap").hidden = state.rsvpStatus !== "Hadir";
    document.getElementById("qtyValue").textContent = String(state.rsvpQty);
    document.getElementById("qtyMinusBtn").disabled = state.rsvpQty <= 1;
    document.getElementById("qtyPlusBtn").disabled = state.rsvpQty >= params.quota;
  }

  function renderWishes() {
    const listEl = document.getElementById("wishList");
    const loadMoreBtn = document.getElementById("loadMoreWishesBtn");
    const slice = state.wishes.slice(0, state.wishesShown);

    listEl.innerHTML = slice.map(w => {
      const badgeClass = w.status === "Hadir" ? "pill-success" : (w.status === "Doa" ? "pill-gold" : "pill-muted");
      return `
        <article class="wish-item">
          <div class="wish-head">
            <span class="wish-author">${Utils.escapeHtml(w.name)}</span>
            <span class="pill ${badgeClass}">${Utils.escapeHtml(w.status)}</span>
          </div>
          <p class="wish-text">${Utils.escapeHtml(w.message)}</p>
          <span class="wish-time">${Utils.escapeHtml(Utils.formatRelativeDate(w.createdAt))}</span>
        </article>
      `;
    }).join("");

    loadMoreBtn.hidden = state.wishesShown >= state.wishes.length;
  }

  function openQrModal(title, dataUrl, metaText, downloadName) {
    state.modalDownloadUrl = dataUrl;
    state.modalDownloadName = downloadName;
    document.getElementById("qrModalTitle").textContent = title;
    document.getElementById("qrModalImg").src = dataUrl;
    document.getElementById("qrModalMeta").textContent = metaText;
    document.getElementById("qrModal").hidden = false;
  }

  function bindEvents() {
    // Cover open
    document.getElementById("openInvitationBtn").addEventListener("click", () => {
      document.getElementById("coverScreen").classList.add("is-dismissed");
      document.getElementById("invitationMain").hidden = false;
      document.getElementById("bottomNav").hidden = false;
      const audioBtn = document.getElementById("audioToggleBtn");
      audioBtn.hidden = false;
      Audio.start();
      updateAudioIcon(true);
      initScrollSpy();
      window.scrollTo({ top: 0, behavior: "instant" });
    });

    // Audio toggle
    document.getElementById("audioToggleBtn").addEventListener("click", () => {
      updateAudioIcon(Audio.toggle());
    });

    // Calendar & Address
    document.getElementById("downloadIcsBtn").addEventListener("click", () => {
      Calendar.downloadIcs(cfg);
      Utils.showToast("File kalender .ics diunduh");
    });
    document.getElementById("copyAddressBtn").addEventListener("click", () => {
      Utils.copyText(`${cfg.event.venueName}, ${cfg.event.venueAddress}`, "Alamat gedung disalin");
    });

    // RSVP
    document.querySelectorAll(".choice-chip[data-status]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.rsvpStatus = btn.dataset.status;
        syncRsvpFormUi();
      });
    });
    document.getElementById("qtyMinusBtn").addEventListener("click", () => {
      if (state.rsvpQty > 1) { state.rsvpQty--; syncRsvpFormUi(); }
    });
    document.getElementById("qtyPlusBtn").addEventListener("click", () => {
      if (state.rsvpQty < params.quota) { state.rsvpQty++; syncRsvpFormUi(); }
    });
    document.getElementById("rsvpForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const note = document.getElementById("rsvpNoteInput").value.trim();
      const rec = {
        name: params.guestName,
        session: params.session,
        status: state.rsvpStatus,
        qty: state.rsvpStatus === "Hadir" ? state.rsvpQty : 0,
        note,
        code: Utils.shortHashCode(`${cfg.eventCode}|${params.guestName}|${params.session}`),
        updatedAt: new Date().toISOString()
      };
      state.rsvpRecord = rec;
      Utils.storageSet(STORAGE_KEYS.rsvp, rec);
      renderRsvpSection();
      Utils.showToast(rec.status === "Hadir" ? "E-Pass QR Anda siap!" : "Terima kasih atas konfirmasinya");
    });

    const editRsvp = () => {
      state.rsvpRecord = null;
      Utils.storageSet(STORAGE_KEYS.rsvp, null);
      renderRsvpSection();
    };
    document.getElementById("editRsvpFromPassBtn").addEventListener("click", editRsvp);
    document.getElementById("editRsvpFromAbsentBtn").addEventListener("click", editRsvp);

    // E-Pass download & enlarge
    const getEpassPng = () => {
      const rec = state.rsvpRecord;
      const sLabel = rec.session ? cfg.event.sessions[rec.session].shortLabel : "Semua Sesi";
      const qrPayload = `${cfg.eventCode}|${rec.name}|S${rec.session}|Q${rec.qty}|${rec.code}`;
      return QRRenderer.buildEpassDataUrl({
        coupleTitle: `${cfg.couple.groomShort} & ${cfg.couple.brideShort}`,
        dateDisplay: cfg.event.dateDisplay,
        guestName: rec.name,
        sessionLabel: sLabel,
        qty: rec.qty,
        code: rec.code,
        qrPayload
      });
    };

    document.getElementById("downloadEpassBtn").addEventListener("click", () => {
      if (!state.rsvpRecord) return;
      const url = getEpassPng();
      Utils.triggerDownloadDataUrl(url, `epass-${Utils.slugify(state.rsvpRecord.name)}.png`);
      Utils.showToast("Tiket E-Pass PNG diunduh");
    });

    document.getElementById("enlargeEpassBtn").addEventListener("click", () => {
      if (!state.rsvpRecord) return;
      openQrModal(
        "E-Pass Check-In",
        getEpassPng(),
        `${state.rsvpRecord.name} • Kode ${state.rsvpRecord.code}`,
        `epass-${Utils.slugify(state.rsvpRecord.name)}.png`
      );
    });

    // Gift Tabs
    document.querySelectorAll(".tab-btn[data-gift-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.giftTab;
        document.querySelectorAll(".tab-btn[data-gift-tab]").forEach(b => {
          const active = b.dataset.giftTab === key;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        document.getElementById("giftTabBank").hidden = key !== "bank";
        document.getElementById("giftTabQris").hidden = key !== "qris";
        document.getElementById("giftTabPhysical").hidden = key !== "physical";
      });
    });

    // QRIS Download & Enlarge
    const getQrisPng = () => cfg.assets.qrisImage || QRRenderer.buildQrisDataUrl(cfg.gifts.qris);
    document.getElementById("downloadQrisBtn").addEventListener("click", () => {
      Utils.triggerDownloadDataUrl(getQrisPng(), `qris-${cfg.eventCode.toLowerCase()}.png`);
      Utils.showToast("Gambar QRIS diunduh");
    });
    document.getElementById("enlargeQrisBtn").addEventListener("click", () => {
      openQrModal(
        `QRIS — ${cfg.gifts.qris.name}`,
        getQrisPng(),
        `NMID: ${cfg.gifts.qris.nmid}`,
        `qris-${cfg.eventCode.toLowerCase()}.png`
      );
    });

    // QR Modal
    document.getElementById("qrModalClose").addEventListener("click", () => {
      document.getElementById("qrModal").hidden = true;
    });
    document.getElementById("qrModal").addEventListener("click", (e) => {
      if (e.target.id === "qrModal") e.target.hidden = true;
    });
    document.getElementById("qrModalDownloadBtn").addEventListener("click", () => {
      if (state.modalDownloadUrl) {
        Utils.triggerDownloadDataUrl(state.modalDownloadUrl, state.modalDownloadName);
        Utils.showToast("Gambar disimpan");
      }
    });

    // Lightbox
    document.getElementById("lightboxClose").addEventListener("click", () => {
      document.getElementById("lightbox").hidden = true;
    });
    document.getElementById("lightboxPrev").addEventListener("click", () => openLightbox(state.lightboxIdx - 1));
    document.getElementById("lightboxNext").addEventListener("click", () => openLightbox(state.lightboxIdx + 1));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.getElementById("lightbox").hidden = true;
        document.getElementById("qrModal").hidden = true;
      }
    });

    // Wishes Form
    document.getElementById("wishForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("wishNameInput").value.trim();
      const status = document.getElementById("wishStatusSelect").value;
      const message = document.getElementById("wishMessageInput").value.trim();
      if (!name || !message) {
        Utils.showToast("Mohon isi nama dan ucapan terlebih dahulu");
        return;
      }
      state.wishes.unshift({
        id: "w-" + Date.now(),
        name,
        status,
        message,
        createdAt: new Date().toISOString()
      });
      Utils.storageSet(STORAGE_KEYS.wishes, state.wishes);
      document.getElementById("wishMessageInput").value = "";
      renderWishes();
      Utils.showToast("Terima kasih atas doa restunya!");
    });

    document.getElementById("loadMoreWishesBtn").addEventListener("click", () => {
      state.wishesShown += cfg.ui.wishesPerPage || 5;
      renderWishes();
    });
  }

  function updateAudioIcon(isPlaying) {
    document.getElementById("audioToggleBtn").classList.toggle("is-playing", isPlaying);
    document.getElementById("audioIconOn").hidden = !isPlaying;
    document.getElementById("audioIconOff").hidden = isPlaying;
  }

  function initScrollSpy() {
    const ids = ["sec-home", "sec-location", "sec-rsvp", "sec-gift"];
    const navItems = Array.from(document.querySelectorAll(".bottom-nav-item"));
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navItems.forEach(a => a.classList.toggle("is-active", a.dataset.nav === entry.target.id));
        }
      });
    }, { rootMargin: "-30% 0px -55% 0px", threshold: 0 });
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
  }

  populateStaticContent();
  Countdown.init(cfg);
  renderRsvpSection();
  bindEvents();
})();
