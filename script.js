(function () {
  "use strict";

  const cfg = window.WEDDING_CONFIG;
  if (!cfg) return;

  const $ = (id) => document.getElementById(id);

  // ---------- Helpers ----------
  function setText(id, value) {
    const el = $(id);
    if (el && typeof value === "string") {
      el.textContent = value;
    }
  }

  function createSvgIcon(pathD, extraAttrs = {}) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", "17");
    svg.setAttribute("height", "17");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");
    if (extraAttrs.className) svg.setAttribute("class", extraAttrs.className);

    const paths = Array.isArray(pathD) ? pathD : [pathD];
    paths.forEach((d) => {
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", d);
      p.setAttribute("stroke", "currentColor");
      p.setAttribute("stroke-width", "1.7");
      p.setAttribute("stroke-linecap", "round");
      p.setAttribute("stroke-linejoin", "round");
      svg.appendChild(p);
    });
    return svg;
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fall through to execCommand fallback for restricted in-app WebViews
      }
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  function toUtcIcsStamp(isoString) {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n) => String(n).padStart(2, "0");
    return (
      d.getUTCFullYear() +
      pad(d.getUTCMonth() + 1) +
      pad(d.getUTCDate()) +
      "T" +
      pad(d.getUTCHours()) +
      pad(d.getUTCMinutes()) +
      pad(d.getUTCSeconds()) +
      "Z"
    );
  }

  function escapeIcsText(str) {
    return String(str || "")
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  function downloadIcsFile(eventItem) {
    const start = toUtcIcsStamp(eventItem.isoStart);
    const end = toUtcIcsStamp(eventItem.isoEnd);
    const nowStamp = toUtcIcsStamp(new Date().toISOString());
    const coupleNames = `${cfg.couple.partnerOne} & ${cfg.couple.partnerTwo}`;
    const summary = `${coupleNames} — ${eventItem.title}`;
    const location = `${eventItem.venueName}, ${eventItem.addressLine}, ${eventItem.cityLine}`;
    const description = `${eventItem.subtitle}\\nDress Code: ${eventItem.dressCode}\\nMaps: ${eventItem.mapUrl}`;

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Wedding Invitation//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${eventItem.id}-${start}@wedding-invite`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${escapeIcsText(summary)}`,
      `LOCATION:${escapeIcsText(location)}`,
      `DESCRIPTION:${escapeIcsText(description)}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${eventItem.id}-${cfg.couple.partnerOne.toLowerCase()}-${cfg.couple.partnerTwo.toLowerCase()}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function buildGoogleCalendarUrl(eventItem) {
    const start = toUtcIcsStamp(eventItem.isoStart);
    const end = toUtcIcsStamp(eventItem.isoEnd);
    const coupleNames = `${cfg.couple.partnerOne} & ${cfg.couple.partnerTwo}`;
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `${coupleNames} — ${eventItem.title}`,
      dates: `${start}/${end}`,
      location: `${eventItem.venueName}, ${eventItem.addressLine}, ${eventItem.cityLine}`,
      details: `${eventItem.subtitle}\nDress Code: ${eventItem.dressCode}\nDirections: ${eventItem.mapUrl}`
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  // ---------- Hydrate Copy & Personalization ----------
  function hydratePage() {
    const c = cfg.couple;
    const g = cfg.gate || {};

    document.title = `${c.partnerOne} & ${c.partnerTwo} — Wedding & Reception Invitation`;

    setText("navMonogram", c.monogram);
    setText("gateEyebrow", g.eyebrow);
    setText("gatePartnerOne", c.partnerOne);
    setText("gatePartnerTwo", c.partnerTwo);
    setText("gateTagline", g.tagline);
    setText("enterInviteText", g.enterLabel || "Enter Invitation");

    const gateBackdrop = $("gateBackdrop");
    if (gateBackdrop && (g.backdropImage || c.heroImage)) {
      gateBackdrop.style.backgroundImage = `url("${encodeURI(g.backdropImage || c.heroImage)}")`;
    }

    setText("heroEyebrow", c.heroEyebrow);
    setText("partnerOne", c.partnerOne);
    setText("partnerTwo", c.partnerTwo);
    setText("heroSubtitle", c.heroSubtitle);

    const heroImg = $("heroImage");
    if (heroImg && c.heroImage) {
      heroImg.src = c.heroImage;
      heroImg.alt = c.heroImageAlt || `${c.partnerOne} and ${c.partnerTwo}`;
    }

    setText("footerMonogram", c.monogram);
    setText("footerCouple", `${c.partnerOne} & ${c.partnerTwo}`);
    setText("footerMeta", `${c.dateSummary} · ${c.locationSummary}`);
    setText("footerClosing", cfg.footer.closingLine);

    // Subtle ?guest= personalization in hero eyebrow
    const query = new URLSearchParams(window.location.search);
    const rawGuest = query.get("guest") || query.get("to") || "";
    const guestName = rawGuest.replace(/\s+/g, " ").trim().slice(0, 80);
    if (guestName) {
      setText("heroEyebrow", `Warmly inviting ${guestName}`);
      setText("gateEyebrow", `For ${guestName}`);
    }
  }

  // ---------- Opening Gate & Background Wedding Song ----------
  function initAudioAndGate() {
    const audioEl = $("bgMusic");
    const gateMusicBtn = $("gateMusicBtn");
    const musicBtn = $("musicBtn");
    const footerMusicBtn = $("footerMusicBtn");
    const footerMusicLabel = $("footerMusicLabel");
    const gate = $("entryGate");
    const enterBtn = $("enterInviteBtn");
    const audioCfg = cfg.audio || {};
    const songTitle = audioCfg.title || "Wedding Music";
    const targetVolume = typeof audioCfg.volume === "number" ? Math.min(1, Math.max(0.1, audioCfg.volume)) : 0.6;

    let fadeTimer = null;

    if (audioEl && audioCfg.enabled !== false && audioCfg.src) {
      audioEl.src = encodeURI(audioCfg.src);
      audioEl.volume = targetVolume;
    } else {
      if (gateMusicBtn) gateMusicBtn.classList.add("is-hidden");
      if (musicBtn) musicBtn.classList.add("is-hidden");
      if (footerMusicBtn) footerMusicBtn.classList.add("is-hidden");
    }

    function syncMusicUi(isPlaying) {
      [gateMusicBtn, musicBtn].forEach((btn) => {
        if (!btn) return;
        btn.classList.toggle("is-playing", isPlaying);
        btn.setAttribute("aria-pressed", isPlaying ? "true" : "false");
        btn.setAttribute(
          "aria-label",
          isPlaying ? `Pause ${songTitle}` : `Play ${songTitle}`
        );
      });
      if (footerMusicLabel) {
        footerMusicLabel.textContent = isPlaying ? `Pause ${songTitle}` : `Play ${songTitle}`;
      }
    }

    async function playMusicWithFade() {
      if (!audioEl || !audioEl.src) return false;
      if (!audioEl.paused) {
        syncMusicUi(true);
        return true;
      }
      clearInterval(fadeTimer);
      try {
        audioEl.volume = 0.08;
        await audioEl.play();
        syncMusicUi(true);
        fadeTimer = setInterval(() => {
          if (audioEl.paused) {
            clearInterval(fadeTimer);
            return;
          }
          const nextVol = Math.min(targetVolume, audioEl.volume + 0.06);
          audioEl.volume = nextVol;
          if (nextVol >= targetVolume) clearInterval(fadeTimer);
        }, 120);
        return true;
      } catch (_) {
        syncMusicUi(false);
        return false;
      }
    }

    function pauseMusic() {
      if (!audioEl) return;
      clearInterval(fadeTimer);
      audioEl.pause();
      syncMusicUi(false);
    }

    function toggleMusic(e) {
      if (e) e.stopPropagation();
      if (!audioEl || !audioEl.src) return;
      if (audioEl.paused) {
        playMusicWithFade();
      } else {
        pauseMusic();
      }
    }

    if (audioEl) {
      audioEl.addEventListener("play", () => syncMusicUi(true));
      audioEl.addEventListener("pause", () => syncMusicUi(false));
    }

    if (gateMusicBtn) gateMusicBtn.addEventListener("click", toggleMusic);
    if (musicBtn) musicBtn.addEventListener("click", toggleMusic);
    if (footerMusicBtn) footerMusicBtn.addEventListener("click", toggleMusic);

    // Attempt autoplay right on the opening screen; if blocked by mobile policy,
    // unlock immediately on the first pointer/key interaction on the opening screen.
    if (audioEl && audioEl.src) {
      playMusicWithFade().then((started) => {
        if (!started && gate) {
          const unlockOnFirstTouch = (e) => {
            if (gateMusicBtn && (e.target === gateMusicBtn || gateMusicBtn.contains(e.target))) {
              return;
            }
            if (audioEl.paused) {
              playMusicWithFade();
            }
            gate.removeEventListener("pointerdown", unlockOnFirstTouch);
            gate.removeEventListener("keydown", unlockOnFirstTouch);
          };
          gate.addEventListener("pointerdown", unlockOnFirstTouch, { passive: true });
          gate.addEventListener("keydown", unlockOnFirstTouch);
        }
      });
    }

    function dismissGate(ensureMusic) {
      if (gate) {
        gate.classList.add("is-dismissed");
        gate.setAttribute("aria-hidden", "true");
      }
      document.body.classList.remove("gate-locked");
      if (ensureMusic && audioEl && audioEl.paused) {
        playMusicWithFade();
      }
    }

    if (enterBtn) {
      enterBtn.addEventListener("click", () => dismissGate(true));
    }

    if (window.location.hash && window.location.hash !== "#top") {
      dismissGate(false);
    }

    window.addEventListener("pagehide", pauseMusic);
  }

  // ---------- Celebrations (Wedding & Reception) ----------
  function closeAllCalendarMenus() {
    document.querySelectorAll(".calendar-menu").forEach((menu) => {
      menu.classList.add("is-hidden");
    });
    document.querySelectorAll("[data-calendar-toggle]").forEach((btn) => {
      btn.setAttribute("aria-expanded", "false");
    });
  }

  function renderCelebrations() {
    const grid = $("celebrationsGrid");
    if (!grid || !Array.isArray(cfg.celebrations)) return;
    grid.textContent = "";

    cfg.celebrations.forEach((ev) => {
      const card = document.createElement("article");
      card.id = `card-${ev.id}`;
      card.className = `celebration-card celebration-card--${ev.theme === "reception" ? "reception" : "wedding"} reveal`;

      const media = document.createElement("div");
      media.className = "celebration-media";
      const img = document.createElement("img");
      img.src = ev.image;
      img.alt = ev.imageAlt || ev.title;
      img.width = 1080;
      img.height = 1080;
      img.loading = "lazy";
      img.decoding = "async";
      media.appendChild(img);
      card.appendChild(media);

      const body = document.createElement("div");
      body.className = "celebration-body";

      const badge = document.createElement("span");
      badge.className = "ceremony-badge";
      badge.textContent = ev.badge;
      body.appendChild(badge);

      const title = document.createElement("h3");
      title.className = "ceremony-title";
      title.textContent = ev.title;
      body.appendChild(title);

      const subtitle = document.createElement("p");
      subtitle.className = "ceremony-subtitle";
      subtitle.textContent = ev.subtitle;
      body.appendChild(subtitle);

      const facts = document.createElement("div");
      facts.className = "ceremony-facts";

      const factItems = [
        {
          icon: ["M8 2v3", "M16 2v3", "M3.5 9h17", "M5 5h14a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 19 21H5a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 5 5Z"],
          strong: ev.dateDisplay,
          sub: ev.timeDisplay
        },
        {
          icon: ["M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0c0 5.4 6.5 11 6.5 11Z", "M12 12.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z"],
          strong: ev.venueName,
          sub: `${ev.addressLine}, ${ev.cityLine}`
        },
        {
          icon: ["M12 3l2.2 4.8L19 9.5l-3.8 3.3 1 5-4.2-2.5L7.8 17.8l1-5L5 9.5l4.8-1.7L12 3Z"],
          strong: "Attire",
          sub: ev.dressCode
        }
      ];

      factItems.forEach((f) => {
        const row = document.createElement("div");
        row.className = "fact-row";
        row.appendChild(createSvgIcon(f.icon, { className: "fact-icon" }));
        const textWrap = document.createElement("div");
        const s = document.createElement("span");
        s.className = "fact-strong";
        s.textContent = f.strong;
        const sub = document.createElement("span");
        sub.className = "fact-sub";
        sub.textContent = f.sub;
        textWrap.appendChild(s);
        textWrap.appendChild(sub);
        row.appendChild(textWrap);
        facts.appendChild(row);
      });
      body.appendChild(facts);

      if (Array.isArray(ev.schedule) && ev.schedule.length) {
        const sBox = document.createElement("div");
        sBox.className = "schedule-box";

        const sHead = document.createElement("p");
        sHead.className = "schedule-heading";
        sHead.textContent = "Schedule";
        sBox.appendChild(sHead);

        const sList = document.createElement("ul");
        sList.className = "schedule-list";
        ev.schedule.forEach((item) => {
          const li = document.createElement("li");
          li.className = "schedule-item";
          const tSpan = document.createElement("span");
          tSpan.className = "schedule-time";
          tSpan.textContent = item.time;
          const nSpan = document.createElement("span");
          nSpan.textContent = item.title;
          li.appendChild(tSpan);
          li.appendChild(nSpan);
          sList.appendChild(li);
        });
        sBox.appendChild(sList);
        body.appendChild(sBox);
      }

      const actions = document.createElement("div");
      actions.className = "ceremony-actions";

      const dirBtn = document.createElement("button");
      dirBtn.type = "button";
      dirBtn.className = "btn btn-primary";
      dirBtn.textContent = "Venue Directions";
      dirBtn.addEventListener("click", () => openVenueModal(ev));
      actions.appendChild(dirBtn);

      const calWrap = document.createElement("div");
      calWrap.className = "calendar-wrap";

      const calBtn = document.createElement("button");
      calBtn.type = "button";
      calBtn.className = "btn btn-outline btn-full";
      calBtn.setAttribute("data-calendar-toggle", ev.id);
      calBtn.setAttribute("aria-expanded", "false");
      calBtn.textContent = "Add to Calendar ▾";

      const menu = document.createElement("div");
      menu.className = "calendar-menu is-hidden";
      menu.setAttribute("role", "menu");

      const icsBtn = document.createElement("button");
      icsBtn.type = "button";
      icsBtn.className = "calendar-option";
      icsBtn.setAttribute("role", "menuitem");
      icsBtn.textContent = "Apple / Outlook (.ics)";
      const icsHint = document.createElement("span");
      icsHint.textContent = "↓";
      icsBtn.appendChild(icsHint);
      icsBtn.addEventListener("click", () => {
        downloadIcsFile(ev);
        closeAllCalendarMenus();
      });

      const gcalLink = document.createElement("a");
      gcalLink.href = buildGoogleCalendarUrl(ev);
      gcalLink.target = "_blank";
      gcalLink.rel = "noopener noreferrer";
      gcalLink.className = "calendar-option";
      gcalLink.setAttribute("role", "menuitem");
      gcalLink.textContent = "Google Calendar";
      const gcalHint = document.createElement("span");
      gcalHint.textContent = "↗";
      gcalLink.appendChild(gcalHint);
      gcalLink.addEventListener("click", () => closeAllCalendarMenus());

      menu.appendChild(icsBtn);
      menu.appendChild(gcalLink);

      calBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isCurrentlyOpen = !menu.classList.contains("is-hidden");
        closeAllCalendarMenus();
        if (!isCurrentlyOpen) {
          menu.classList.remove("is-hidden");
          calBtn.setAttribute("aria-expanded", "true");
        }
      });

      calWrap.appendChild(calBtn);
      calWrap.appendChild(menu);
      actions.appendChild(calWrap);

      body.appendChild(actions);
      card.appendChild(body);
      grid.appendChild(card);
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".calendar-wrap")) {
        closeAllCalendarMenus();
      }
    });
  }

  // ---------- Moments Gallery & Lightbox ----------
  let activeMomentIdx = 0;
  const lightboxDialog = $("lightboxDialog");

  function updateLightboxFrame(index) {
    const items = cfg.moments || [];
    if (!items.length) return;
    activeMomentIdx = (index + items.length) % items.length;
    const item = items[activeMomentIdx];

    const img = $("lightboxImg");
    if (img) {
      img.src = item.src;
      img.alt = item.alt || item.caption || "";
    }
    setText("lightboxCaption", item.caption || "");
    setText("lightboxCounter", `${activeMomentIdx + 1} / ${items.length}`);
  }

  function openLightbox(index) {
    if (!lightboxDialog) return;
    updateLightboxFrame(index);
    if (typeof lightboxDialog.showModal === "function") {
      lightboxDialog.showModal();
    } else {
      lightboxDialog.setAttribute("open", "");
    }
  }

  function closeLightbox() {
    if (!lightboxDialog) return;
    if (typeof lightboxDialog.close === "function") {
      lightboxDialog.close();
    } else {
      lightboxDialog.removeAttribute("open");
    }
  }

  function renderMoments() {
    const track = $("momentsTrack");
    const dotsWrap = $("momentsDots");
    const items = cfg.moments || [];
    if (!track || !items.length) return;

    track.textContent = "";
    if (dotsWrap) dotsWrap.textContent = "";

    items.forEach((m, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "moment-card reveal";
      btn.setAttribute("role", "listitem");
      btn.setAttribute("aria-label", `Open photo: ${m.caption || idx + 1}`);

      const media = document.createElement("div");
      media.className = "moment-media";
      const img = document.createElement("img");
      img.src = m.src;
      img.alt = m.alt || "";
      img.width = 960;
      img.height = 1200;
      img.loading = "lazy";
      img.decoding = "async";
      media.appendChild(img);

      const caption = document.createElement("p");
      caption.className = "moment-caption";
      caption.textContent = m.caption || "";

      btn.appendChild(media);
      btn.appendChild(caption);
      btn.addEventListener("click", () => openLightbox(idx));
      track.appendChild(btn);

      if (dotsWrap) {
        const dot = document.createElement("span");
        dot.className = idx === 0 ? "moment-dot is-active" : "moment-dot";
        dotsWrap.appendChild(dot);
      }
    });

    if (dotsWrap) {
      track.addEventListener(
        "scroll",
        () => {
          const cards = Array.from(track.children);
          if (!cards.length) return;
          const trackCenter = track.scrollLeft + track.clientWidth / 2;
          let closestIdx = 0;
          let minDist = Infinity;
          cards.forEach((card, i) => {
            const center = card.offsetLeft + card.offsetWidth / 2;
            const d = Math.abs(center - trackCenter);
            if (d < minDist) {
              minDist = d;
              closestIdx = i;
            }
          });
          Array.from(dotsWrap.children).forEach((dot, i) => {
            dot.classList.toggle("is-active", i === closestIdx);
          });
        },
        { passive: true }
      );
    }

    const closeBtn = $("lightboxClose");
    const prevBtn = $("lightboxPrev");
    const nextBtn = $("lightboxNext");
    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", () => updateLightboxFrame(activeMomentIdx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => updateLightboxFrame(activeMomentIdx + 1));

    if (lightboxDialog) {
      lightboxDialog.addEventListener("click", (e) => {
        if (e.target === lightboxDialog) closeLightbox();
      });

      lightboxDialog.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") updateLightboxFrame(activeMomentIdx - 1);
        if (e.key === "ArrowRight") updateLightboxFrame(activeMomentIdx + 1);
      });

      let touchStartX = 0;
      lightboxDialog.addEventListener(
        "touchstart",
        (e) => {
          touchStartX = e.changedTouches[0].clientX;
        },
        { passive: true }
      );
      lightboxDialog.addEventListener(
        "touchend",
        (e) => {
          const deltaX = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(deltaX) > 45) {
            updateLightboxFrame(activeMomentIdx + (deltaX < 0 ? 1 : -1));
          }
        },
        { passive: true }
      );
    }
  }

  // ---------- Families ----------
  function renderFamilies() {
    const f = cfg.families;
    setText("familyEyebrow", f.eyebrow);
    setText("familiesTitle", f.title);
    setText("familiesNoteBody", f.noteBody);

    const grid = $("hostsGrid");
    if (!grid || !Array.isArray(f.hosts)) return;
    grid.textContent = "";

    f.hosts.forEach((h) => {
      const card = document.createElement("div");
      card.className = "host-card";

      const side = document.createElement("p");
      side.className = "host-side";
      side.textContent = h.side;

      const parents = document.createElement("p");
      parents.className = "host-parents";
      parents.textContent = h.parents;

      const elders = document.createElement("p");
      elders.className = "host-elders";
      elders.textContent = h.elders;

      const city = document.createElement("p");
      city.className = "host-city";
      city.textContent = h.city;

      card.appendChild(side);
      card.appendChild(parents);
      if (h.elders) card.appendChild(elders);
      if (h.city) card.appendChild(city);
      grid.appendChild(card);
    });
  }

  // ---------- Countdown ----------
  function initCountdown() {
    setText("countdownEyebrow", cfg.countdown.eyebrow);
    setText("countdownHeading", cfg.countdown.heading);
    const targetMs = new Date(cfg.countdown.targetIso).getTime();
    if (Number.isNaN(targetMs)) return;

    function tick() {
      const now = Date.now();
      const diff = targetMs - now;

      if (diff <= 0) {
        setText("cdDays", "00");
        setText("cdHours", "00");
        setText("cdMinutes", "00");
        setText("cdSeconds", "00");

        const elapsedHours = Math.abs(diff) / 36e5;
        setText(
          "countdownNote",
          elapsedHours <= 36 ? cfg.countdown.todayNote : cfg.countdown.pastNote
        );
        return false;
      }

      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);

      setText("cdDays", String(days).padStart(2, "0"));
      setText("cdHours", String(hours).padStart(2, "0"));
      setText("cdMinutes", String(mins).padStart(2, "0"));
      setText("cdSeconds", String(secs).padStart(2, "0"));
      setText("countdownNote", cfg.countdown.liveNote);
      return true;
    }

    if (tick()) {
      const timer = setInterval(() => {
        if (!tick()) clearInterval(timer);
      }, 1000);
    }
  }

  // ---------- Venue Directions Modal ----------
  const venueDialog = $("venueDialog");
  let activeVenueCopyText = "";

  function openVenueModal(ev) {
    if (!venueDialog) return;
    setText("venueDialogBadge", ev.title);
    setText("venueDialogTitle", ev.venueName);
    setText("venueDialogDate", `${ev.dateDisplay} · ${ev.timeDisplay}`);
    setText("venueDialogAddress", ev.addressLine);
    setText("venueDialogCity", ev.cityLine);
    setText("venueDialogLandmark", ev.landmark);
    setText("venueDialogParking", ev.parkingNote);

    const mapLink = $("venueDialogMapLink");
    if (mapLink) mapLink.href = ev.mapUrl;

    activeVenueCopyText = `${ev.venueName}, ${ev.addressLine}, ${ev.cityLine}`;
    const copyBtn = $("copyVenueBtn");
    if (copyBtn) copyBtn.textContent = "Copy Address";

    if (typeof venueDialog.showModal === "function") {
      venueDialog.showModal();
    } else {
      venueDialog.setAttribute("open", "");
    }
  }

  function closeVenueModal() {
    if (!venueDialog) return;
    if (typeof venueDialog.close === "function") {
      venueDialog.close();
    } else {
      venueDialog.removeAttribute("open");
    }
  }

  function initVenueModal() {
    const closeBtn = $("venueDialogClose");
    if (closeBtn) closeBtn.addEventListener("click", closeVenueModal);

    if (venueDialog) {
      venueDialog.addEventListener("click", (e) => {
        if (e.target === venueDialog) closeVenueModal();
      });
    }

    const copyBtn = $("copyVenueBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        if (!activeVenueCopyText) return;
        const ok = await copyText(activeVenueCopyText);
        copyBtn.textContent = ok ? "Address Copied ✓" : "Copy Failed";
        setTimeout(() => {
          copyBtn.textContent = "Copy Address";
        }, 2000);
      });
    }
  }

  // ---------- Share Invitation Utility ----------
  function initShareUtility() {
    const shareBtn = $("shareInviteBtn");
    const shareLabel = $("shareInviteLabel");
    if (!shareBtn) return;

    shareBtn.addEventListener("click", async () => {
      const cleanUrl = window.location.href.split("#")[0];
      const couple = `${cfg.couple.partnerOne} & ${cfg.couple.partnerTwo}`;
      if (navigator.share) {
        try {
          await navigator.share({
            title: `${couple} — Wedding & Reception`,
            text: `You're invited to ${couple}'s Wedding & Reception (${cfg.couple.dateSummary} · ${cfg.couple.locationSummary}).`,
            url: cleanUrl
          });
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }
      const ok = await copyText(cleanUrl);
      if (shareLabel) {
        shareLabel.textContent = ok ? "Link Copied ✓" : "Share Invitation";
        setTimeout(() => {
          shareLabel.textContent = "Share Invitation";
        }, 2400);
      }
    });
  }

  // ---------- Scroll Reveal ----------
  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
    );

    items.forEach((el) => io.observe(el));
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllCalendarMenus();
    }
  });

  // ---------- Boot ----------
  hydratePage();
  initAudioAndGate();
  renderCelebrations();
  renderMoments();
  renderFamilies();
  initCountdown();
  initVenueModal();
  initShareUtility();
  initReveal();
})();
