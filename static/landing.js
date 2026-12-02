"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const reducedMotion = Boolean(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  // Site ayarları: şirket ve iletişim bilgisi tek yerde (index.html içindeki #site-config).
  let SITE = {};
  try { SITE = JSON.parse(($("site-config") || {}).textContent || "{}"); } catch (_) { SITE = {}; }
  const isFilled = (v) => typeof v === "string" && v.trim() !== "" && !v.trim().startsWith("[");
  document.querySelectorAll("[data-site]").forEach((el) => {
    const v = SITE[el.dataset.site];
    if (isFilled(v)) el.textContent = v.trim();
  });
  const isStaticDemo = () => {
    const m = document.querySelector('meta[name="dc-static-demo"]');
    return Boolean(m && m.content === "1") || window.location.protocol === "file:" || /\.github\.io$/i.test(window.location.hostname);
  };
  const endpointOk = (v) => isFilled(v) && (v.trim().startsWith("https://") || v.trim().startsWith("/"));
  const LEAD_ENDPOINT = endpointOk(SITE.leadEndpoint) ? SITE.leadEndpoint.trim() : (isStaticDemo() ? "" : "/lead");
  const onlyDigits = (s) => String(s || "").replace(/\D/g, "");
  const WA_DIGITS = onlyDigits(isFilled(SITE.whatsapp) ? SITE.whatsapp : (isFilled(SITE.phone) ? SITE.phone : ""));
  const MAIL_TO = isFilled(SITE.email) ? SITE.email.trim() : "";

  // Yardimci guvenli DOM uretici (0 innerHTML, 0 inline style, Strict-CSP)
  const el = (tag, cls, txt) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined) n.textContent = txt;
    return n;
  };

  function animateSwap(node) {
    if (!node || reducedMotion) return;
    node.classList.remove("is-swapping");
    void node.offsetWidth;
    node.classList.add("is-swapping");
  }

  function bindArrowNav(buttons) {
    if (!buttons || buttons.length < 2) return;
    buttons.forEach((btn, idx) => {
      btn.addEventListener("keydown", (ev) => {
        let next = -1;
        if (ev.key === "ArrowRight" || ev.key === "ArrowDown") next = (idx + 1) % buttons.length;
        else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") next = (idx - 1 + buttons.length) % buttons.length;
        else if (ev.key === "Home") next = 0;
        else if (ev.key === "End") next = buttons.length - 1;
        if (next < 0) return;
        ev.preventDefault();
        buttons[next].focus();
        buttons[next].click();
      });
    });
  }

  function showLeadFallback(clinic, contact, city, chairs) {
    const alt = $("lead-alt");
    if (!alt) return;
    const text = "Merhaba, " + clinic + " için DentaCore demosu istiyorum."
      + (city ? " Şehir: " + city + "." : "")
      + (chairs ? " Koltuk sayısı: " + chairs + "." : "")
      + " İletişim: " + contact + ".";
    alt.textContent = "";
    let any = false;
    const addLink = (href, label) => {
      const a = document.createElement("a");
      a.href = href;
      a.textContent = label;
      a.rel = "noopener";
      alt.appendChild(a);
      any = true;
    };
    if (WA_DIGITS.length >= 10) addLink("https://wa.me/" + WA_DIGITS + "?text=" + encodeURIComponent(text), "WhatsApp ile yaz");
    if (MAIL_TO) addLink("mailto:" + MAIL_TO + "?subject=" + encodeURIComponent("DentaCore demo talebi") + "&body=" + encodeURIComponent(text), "E-posta ile gönder");

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      const copyBtn = el("button", "alt-copy-btn", "Talep özetini kopyala");
      copyBtn.type = "button";
      copyBtn.addEventListener("click", () => {
        navigator.clipboard.writeText(text).then(() => {
          copyBtn.textContent = "Özet panoya kopyalandı";
        }).catch(() => {
          copyBtn.textContent = "Kopyalama desteklenmedi";
        });
      });
      alt.appendChild(copyBtn);
      any = true;
    }
    if (!any) alt.textContent = "İletişim kanalları bu sayfada henüz tanımlı değil.";
    alt.hidden = false;
  }

  // Service worker kaydı (yalnız statik varlıklar önbelleğe alınır)
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
  }

  // Mobil menü aç/kapa + Escape erişilebilirliği
  const navToggle = $("nav-toggle");
  const mobileMenu = $("mobile-menu");
  function closeMobileMenu(restoreFocus) {
    if (!navToggle || !mobileMenu) return;
    mobileMenu.classList.add("hidden");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Menüyü aç");
    if (restoreFocus) navToggle.focus();
  }
  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("hidden") === false;
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
    });
    mobileMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => closeMobileMenu(false));
    });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && !mobileMenu.classList.contains("hidden")) {
        closeMobileMenu(true);
      }
    });
  }

  // Demo CTA bağlantılarından doğrudan formun ilk alanına odaklanma
  document.querySelectorAll('a[href="#demo"]').forEach((link) => {
    link.addEventListener("click", () => {
      const firstInput = $("f-clinic");
      if (!firstInput) return;
      window.setTimeout(() => {
        try { firstInput.focus({ preventScroll: true }); } catch (_) {}
      }, reducedMotion ? 20 : 320);
    });
  });

  // Etkilesimli Hero iPad Pro sekme motoru
  const ipadTitle = $("ipad-title");
  const ipadSub = $("ipad-sub");
  const ipadDeck = $("ipad-deck");
  const ipadTabs = Array.from(document.querySelectorAll("[data-ipad-tab]"));
  const initialDeckHtml = ipadDeck ? Array.from(ipadDeck.children).map((c) => c.cloneNode(true)) : [];
  let activeIpadTab = "kokpit";

  function renderIpadTab(key) {
    if (!ipadDeck || !ipadTitle || !ipadSub) return;
    const changed = activeIpadTab !== key;
    activeIpadTab = key;
    ipadTabs.forEach((b) => {
      const on = b.dataset.ipadTab === key;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (key === "kokpit") {
      ipadTitle.textContent = "Kokpit";
      ipadSub.textContent = "Örnek klinik";
      ipadDeck.replaceChildren(...initialDeckHtml.map((n) => n.cloneNode(true)));
      if (changed) animateSwap(ipadDeck);
      return;
    }
    if (key === "randevular") {
      ipadTitle.textContent = "Randevular";
      ipadSub.textContent = "3 Koltuk · Örnek";
      const left = el("div", "tb-card tb-appts");
      left.appendChild(el("div", "tb-ch", "Koltuk Zaman Çizelgesi"));
      [
        ["09:00", "AD", "is-sky", "Ayşe Demir", "K1 · İmplant Kontrol"],
        ["10:00", "MY", "is-teal", "Mehmet Yılmaz", "K2 · Kompozit Dolgu"],
        ["11:30", "EK", "is-warn", "Elif Kara", "K3 · Kanal 2. Seans"],
      ].forEach(([tm, av, tone, nm, sub]) => {
        const r = el("div", "tb-row");
        r.append(el("span", "tb-tm", tm), el("span", "tb-av " + tone, av));
        const w = el("div", "tb-who");
        w.append(el("b", "", nm), el("span", "", sub));
        r.appendChild(w);
        left.appendChild(r);
      });
      const right = el("div", "tb-card");
      right.appendChild(el("div", "tb-ch", "Bekleme Listesi"));
      const grid = el("div", "tb-chairs");
      [["Boş Slot", "14:00 · K2", "is-sky"], ["Otomatik Teklif", "3 Hasta", "is-teal"], ["Onay Oranı", "%94", "is-ice"], ["Gelmeme", "%2.7", "is-warn"]].forEach(([a, b, t]) => {
        const c = el("div", "tb-chair " + t);
        c.append(el("b", "", a), el("span", "", b));
        grid.appendChild(c);
      });
      right.appendChild(grid);
      ipadDeck.replaceChildren(left, right);
      if (changed) animateSwap(ipadDeck);
      return;
    }
    if (key === "klinik") {
      ipadTitle.textContent = "Odontogram";
      ipadSub.textContent = "Ayşe Demir · FDI";
      const left = el("div", "tb-card tb-appts");
      left.appendChild(el("div", "tb-ch", "Aktif Diş Kayıtları"));
      [
        ["Diş 45", "45", "is-teal", "Titanyum İmplant", "Tamamlandı"],
        ["Diş 14", "14", "is-sky", "Zirkonyum Kuron", "Renk A1"],
        ["Diş 25", "25", "is-warn", "Kanal Tedavisi", "Endodonti"],
      ].forEach(([tm, av, tone, nm, sub]) => {
        const r = el("div", "tb-row");
        r.append(el("span", "tb-av " + tone, av));
        const w = el("div", "tb-who");
        w.append(el("b", "", tm + " · " + nm), el("span", "", sub));
        r.appendChild(w);
        left.appendChild(r);
      });
      const right = el("div", "tb-card");
      right.appendChild(el("div", "tb-ch", "Periodontal (6 Nokta)"));
      const grid = el("div", "tb-chairs");
      [["Ort. PD", "2.2 mm", "is-teal"], ["Maks. Cep", "3.0 mm", "is-sky"], ["Kanama", "%0", "is-ice"], ["Plak", "%8", "is-warn"]].forEach(([a, b, t]) => {
        const c = el("div", "tb-chair " + t);
        c.append(el("b", "", b), el("span", "", a));
        grid.appendChild(c);
      });
      right.appendChild(grid);
      ipadDeck.replaceChildren(left, right);
      if (changed) animateSwap(ipadDeck);
      return;
    }
    if (key === "finans") {
      ipadTitle.textContent = "Finans & Kasa";
      ipadSub.textContent = "Son 7 Gün · Örnek";
      const left = el("div", "tb-card");
      left.appendChild(el("div", "tb-ch", "Haftalık Tahsilat Trendi"));
      const bars = el("div", "tb-bars");
      [["Pzt", "is-h40"], ["Sal", "is-h55"], ["Çar", "is-h65"], ["Per", "is-h75"], ["Cum", "is-h85"], ["Cmt", "is-peak"]].forEach(([d, h]) => {
        const col = el("div", "tb-bar-col");
        col.append(el("div", "tb-bar-fill " + h), el("span", "", d));
        bars.appendChild(col);
      });
      left.appendChild(bars);
      const right = el("div", "tb-card");
      right.appendChild(el("div", "tb-ch", "Ödeme Dağılımı"));
      const grid = el("div", "tb-chairs");
      [["POS", "₺84.200", "is-teal"], ["IBAN", "₺42.550", "is-sky"], ["Nakit", "₺20.000", "is-ice"], ["Hekim Payı", "Otomatik", "is-warn"]].forEach(([a, b, t]) => {
        const c = el("div", "tb-chair " + t);
        c.append(el("b", "", b), el("span", "", a));
        grid.appendChild(c);
      });
      right.appendChild(grid);
      ipadDeck.replaceChildren(left, right);
      if (changed) animateSwap(ipadDeck);
      return;
    }
    if (key === "stoklab") {
      ipadTitle.textContent = "Stok & Laboratuvar";
      ipadSub.textContent = "Örnek takip";
      const left = el("div", "tb-card tb-appts");
      left.appendChild(el("div", "tb-ch", "Kritik Stok Uyarıları"));
      [
        ["2 Kutu", "AN", "is-warn", "Lokal Anestezik", "Eşik: 5 kutu · Sipariş"],
        ["6 Adet", "IM", "is-sky", "Titanyum Abutment", "Lot takip aktif"],
        ["14 Adet", "KD", "is-teal", "Kompozit A1 Şırınga", "Stok yeterli"],
      ].forEach(([tm, av, tone, nm, sub]) => {
        const r = el("div", "tb-row");
        r.append(el("span", "tb-tm", tm), el("span", "tb-av " + tone, av));
        const w = el("div", "tb-who");
        w.append(el("b", "", nm), el("span", "", sub));
        r.appendChild(w);
        left.appendChild(r);
      });
      const right = el("div", "tb-card");
      right.appendChild(el("div", "tb-ch", "Laboratuvar İşleri"));
      const grid = el("div", "tb-chairs");
      [["Zirkonyum A1", "Prova · 04 Ara", "is-teal"], ["Gece Plağı", "Teslim Hazır", "is-sky"], ["İmplant Üst", "Üretimde", "is-warn"], ["Toplam İş", "3 Aktif", "is-ice"]].forEach(([a, b, t]) => {
        const c = el("div", "tb-chair " + t);
        c.append(el("b", "", a), el("span", "", b));
        grid.appendChild(c);
      });
      right.appendChild(grid);
      ipadDeck.replaceChildren(left, right);
      if (changed) animateSwap(ipadDeck);
      return;
    }
    if (key === "mesajlar") {
      ipadTitle.textContent = "Mesajlar & YZ";
      ipadSub.textContent = "WhatsApp · 16 Dil";
      const left = el("div", "tb-card tb-appts");
      left.appendChild(el("div", "tb-ch", "Son Konuşmalar"));
      [
        ["08:15", "AD", "is-teal", "Ayşe Demir", "WhatsApp · TR"],
        ["09:40", "OB", "is-sky", "Oliver Bennett", "WhatsApp · EN"],
        ["10:10", "ZA", "is-warn", "Zeynep Arslan", "Instagram · TR"],
      ].forEach(([tm, av, tone, nm, sub]) => {
        const r = el("div", "tb-row");
        r.append(el("span", "tb-tm", tm), el("span", "tb-av " + tone, av));
        const w = el("div", "tb-who");
        w.append(el("b", "", nm), el("span", "", sub));
        r.appendChild(w);
        left.appendChild(r);
      });
      const right = el("div", "tb-card");
      right.appendChild(el("div", "tb-ch", "Güvenli YZ Triyajı"));
      right.append(
        el("div", "tb-chat-b", "Dişim ağrıyor, antibiyotik önerir misiniz?"),
        el("div", "tb-chat-b is-out", "İlaç veya teşhis öneremeyiz. Bugün 14:00 muayene slotu açabilirim.")
      );
      ipadDeck.replaceChildren(left, right);
      if (changed) animateSwap(ipadDeck);
    }
  }
  ipadTabs.forEach((b) => b.addEventListener("click", () => {
    const t = b.dataset.ipadTab;
    renderIpadTab(t);
    if (t === "kokpit" || t === "randevular") setStoryStage("kokpit", { syncIpad: false, syncCardTab: true, manual: true });
    else if (t === "klinik") setStoryStage("odontogram", { syncIpad: false, syncCardTab: false, manual: true });
    else if (t === "finans" || t === "stoklab") setStoryStage("finans", { syncIpad: false, syncCardTab: true, manual: true });
    else if (t === "mesajlar") setStoryStage("hasta360", { syncIpad: false, syncCardTab: false, manual: true });
  }));
  bindArrowNav(ipadTabs);

  // Etkileşimli Hasta 360 sekmeleri
  const p360Body = $("p360-body");
  const p360Tabs = Array.from(document.querySelectorAll("[data-p360]"));
  const p360Initial = p360Body ? Array.from(p360Body.children).map((c) => c.cloneNode(true)) : [];
  let activeP360 = "genel";

  function renderP360Tab(k, fromStory) {
    if (!p360Body) return;
    const changed = activeP360 !== k;
    activeP360 = k;
    p360Tabs.forEach((b) => {
      const on = b.dataset.p360 === k;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (k === "genel") {
      p360Body.replaceChildren(...p360Initial.map((n) => n.cloneNode(true)));
    } else if (k === "tedavi") {
      const list = el("div", "p360-list");
      [["Diş 45 · Titanyum İmplant", "Tamamlandı"], ["Diş 14 · Zirkonyum Kuron", "Tamamlandı"], ["Diş 25 · Kanal Tedavisi", "Tamamlandı"], ["Diş 36 · Kompozit Dolgu", "Planlı"]].forEach(([a, b]) => {
        const row = el("div", "p360-li");
        row.append(el("b", "", a), el("span", "", b));
        list.appendChild(row);
      });
      p360Body.replaceChildren(list);
    } else if (k === "radyoloji") {
      const box = el("div", "p360-xray");
      const im = document.createElement("img");
      im.src = document.querySelector("#rad-main-img")?.getAttribute("src") || "./static/landing-panoramic.webp";
      im.alt = "Ayşe Demir panoramik röntgen";
      box.appendChild(im);
      const cap = el("div", "p360-li");
      cap.append(el("b", "", "Panoramik OPG"), el("span", "", "28 Kas"));
      p360Body.replaceChildren(box, cap);
    } else if (k === "finans") {
      const list = el("div", "p360-list");
      [["Toplam Hizmet", "₺23.000"], ["Ödenen (POS)", "₺20.250"], ["Kalan Bakiye", "₺2.750"], ["Sonraki Vade", "15 Ara"]].forEach(([a, b]) => {
        const row = el("div", "p360-li");
        row.append(el("b", "", a), el("span", "", b));
        list.appendChild(row);
      });
      p360Body.replaceChildren(list);
    }
    if (changed) animateSwap(p360Body);
    if (!fromStory) {
      setStoryStage(k === "finans" ? "finans" : "hasta360", { syncCardTab: false, manual: true });
    }
  }
  p360Tabs.forEach((btn) => btn.addEventListener("click", () => renderP360Tab(btn.dataset.p360, false)));
  bindArrowNav(p360Tabs);

  // 5 Aşamalı Ürün Hikayesi (Kokpit -> Hasta 360 -> Odontogram -> Radyoloji -> Finans & Stok)
  const STORY_STAGES = {
    kokpit: {
      caption: "Örnek akış: Günlük koltuk durumu, bekleyen hastalar ve randevu yoğunluğu tek kokpitte.",
      card: "sc-p360",
      ipad: "kokpit",
      p360: "genel",
    },
    hasta360: {
      caption: "Örnek akış: Alerji uyarısı, ziyaret özeti ve tedavi adımları aynı hasta kartında.",
      card: "sc-p360",
      ipad: "randevular",
      p360: "genel",
    },
    odontogram: {
      caption: "Örnek akış: Dişe tıklayarak işlem geçmişini ve FDI tedavi durumunu inceleyin.",
      card: "sc-odo",
      ipad: "klinik",
    },
    radyoloji: {
      caption: "Örnek akış: Panoramik OPG görüntüsünü kesit ve kontrast araçlarıyla karşılaştırın.",
      card: "sc-rad",
      ipad: "klinik",
    },
    finans: {
      caption: "Örnek akış: Hasta bakiyesi, kasa tahsilatı, kritik stok uyarıları ve laboratuvar süreçleri tek akışta izlenir.",
      card: "sc-p360",
      ipad: "finans",
      p360: "finans",
    },
  };

  const storyBtns = Array.from(document.querySelectorAll("[data-story].story-step"));
  const storyCaption = $("story-caption");
  const rbItems = Array.from(document.querySelectorAll(".rb-item"));
  const scCards = Array.from(document.querySelectorAll(".sc-card"));
  let activeStory = "odontogram";
  let manualStoryUntil = 0;

  function setStoryStage(key, opts) {
    const cfg = STORY_STAGES[key];
    if (!cfg) return;
    const o = opts || {};
    if (o.manual) manualStoryUntil = Date.now() + 10000;
    const changed = activeStory !== key;
    activeStory = key;

    storyBtns.forEach((b) => {
      const on = b.dataset.story === key;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (storyCaption && changed) {
      storyCaption.textContent = cfg.caption;
      animateSwap(storyCaption);
    }
    if (cfg.card && scCards.length) {
      scCards.forEach((c) => c.classList.toggle("is-hi", c.id === cfg.card));
    }
    if (o.syncIpad !== false && cfg.ipad) {
      renderIpadTab(cfg.ipad);
    }
    if (o.syncCardTab !== false && cfg.p360) {
      renderP360Tab(cfg.p360, true);
    }
    if (o.syncRibbon !== false && rbItems.length) {
      const match = rbItems.find((x) => x.dataset.story === key);
      if (match) rbItems.forEach((x) => x.classList.toggle("is-focus", x === match));
    }
  }

  storyBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.story;
      setStoryStage(key, { manual: true });
      if (key === "kokpit") {
        const ipad = $("ipad-stage");
        if (ipad && window.innerWidth <= 1120) {
          ipad.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
        }
      }
    });
  });
  bindArrowNav(storyBtns);

  // 10 modüllü şerit etkileşimi (hem hikaye akışını hem kartı hem üst iPad görünümünü günceller)
  rbItems.forEach((item) => {
    item.addEventListener("click", () => {
      rbItems.forEach((x) => x.classList.toggle("is-focus", x === item));
      const st = item.dataset.story;
      if (st) {
        setStoryStage(st, { syncRibbon: false, syncIpad: false, manual: true });
      } else if (item.dataset.card && scCards.length) {
        scCards.forEach((c) => c.classList.toggle("is-hi", c.id === item.dataset.card));
      }
      if (item.dataset.ipad) renderIpadTab(item.dataset.ipad);
    });
  });

  // Etkileşimli 3D Odontogram diş seçici (pinler + alt çipler senkron)
  const TOOTH_DATA = {
    "14": { title: "Diş 14", badge: "Kuron", items: ["Zirkonyum Kuron (A1)", "Ölçü ve Prova", "Simantasyon Tamam"] },
    "25": { title: "Diş 25", badge: "Kanal", items: ["Kök Kanal Dolumu", "Apex Kontrol Röntgeni", "Kompozit Üst Dolgu"] },
    "45": { title: "Diş 45", badge: "İmplant", items: ["Titanyum İmplant", "Zirkonyum Üst", "Kontrol Tamam"] },
    "36": { title: "Diş 36", badge: "Planlı", items: ["Oklüzal Kompozit Dolgu", "Onam Belgesi Bekliyor", "Randevu: 10 Ara"] },
  };
  const odoBtns = Array.from(document.querySelectorAll("[data-tooth]"));
  const odoPills = Array.from(document.querySelectorAll(".odo-pill[data-tooth]"));
  const odoToothEl = $("odo-insp-tooth");
  const odoBadgeEl = $("odo-insp-badge");
  const odoListEl = $("odo-insp-list");
  const odoInsp = $("odo-insp");
  odoBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const fdi = btn.dataset.tooth;
      const d = TOOTH_DATA[fdi];
      if (!d || !odoToothEl || !odoBadgeEl || !odoListEl) return;
      odoBtns.forEach((b) => {
        const on = b.dataset.tooth === fdi;
        b.classList.toggle("is-sel", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      odoToothEl.textContent = d.title;
      odoBadgeEl.textContent = d.badge;
      odoListEl.replaceChildren(...d.items.map((txt) => el("li", "", txt)));
      animateSwap(odoInsp);
      setStoryStage("odontogram", { syncCardTab: false, manual: true });
    });
  });
  bindArrowNav(odoPills);

  // Etkileşimli Radyoloji kesit & zoom/kontrast kontrolleri + HUD etiketi
  const radVp = $("rad-viewport");
  const radHud = $("rad-hud");
  const radThumbs = Array.from(document.querySelectorAll("[data-rad-view]"));
  const radTools = Array.from(document.querySelectorAll("[data-rad-tool]"));
  let radView = "full";

  function updateRadHud() {
    if (!radHud || !radVp) return;
    const base = radView === "left" ? "Sol Azı 1.4x" : (radView === "center" ? "Ön Ark 1.4x" : "Tam 1.0x");
    const extras = [];
    if (radVp.classList.contains("is-zoomed")) extras.push("Yakın");
    if (radVp.classList.contains("is-contrast")) extras.push("Kontrast");
    radHud.textContent = extras.length ? base + " + " + extras.join(" + ") : base;
  }

  radThumbs.forEach((th) => {
    th.addEventListener("click", () => {
      if (!radVp) return;
      radView = th.dataset.radView || "full";
      radThumbs.forEach((x) => {
        const on = x === th;
        x.classList.toggle("is-on", on);
        x.setAttribute("aria-pressed", on ? "true" : "false");
      });
      radVp.classList.remove("view-left", "view-center");
      if (radView === "left") radVp.classList.add("view-left");
      if (radView === "center") radVp.classList.add("view-center");
      updateRadHud();
      setStoryStage("radyoloji", { syncCardTab: false, manual: true });
    });
  });
  radTools.forEach((t) => {
    t.addEventListener("click", () => {
      if (!radVp) return;
      const act = t.dataset.radTool;
      if (act === "zoom") {
        const on = radVp.classList.toggle("is-zoomed");
        t.setAttribute("aria-pressed", on ? "true" : "false");
      } else if (act === "contrast") {
        const on = radVp.classList.toggle("is-contrast");
        t.setAttribute("aria-pressed", on ? "true" : "false");
      } else if (act === "reset") {
        radView = "full";
        radVp.classList.remove("is-zoomed", "is-contrast", "view-left", "view-center");
        radTools.forEach((x) => { if (x.hasAttribute("aria-pressed")) x.setAttribute("aria-pressed", "false"); });
        radThumbs.forEach((x, i) => {
          x.classList.toggle("is-on", i === 0);
          x.setAttribute("aria-pressed", i === 0 ? "true" : "false");
        });
      }
      updateRadHud();
      setStoryStage("radyoloji", { syncCardTab: false, manual: true });
    });
  });

  // Scroll tabanlı akıcı giriş animasyonları + ürün hikayesi takibi (ilk paint'i ve kontrastı asla bozmaz)
  const revealNodes = Array.from(document.querySelectorAll(".dc-reveal"));
  if (!reducedMotion && "IntersectionObserver" in window && revealNodes.length) {
    let revealArmed = false;
    const revIo = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        revIo.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });

    const armRevealsOnScroll = () => {
      if (revealArmed) return;
      revealArmed = true;
      const vh = window.innerHeight || 900;
      revealNodes.forEach((node) => {
        const rect = node.getBoundingClientRect();
        if (rect.top > vh * 0.94) {
          revIo.observe(node);
        }
      });
    };
    window.addEventListener("scroll", armRevealsOnScroll, { passive: true, once: true });

    // Scroll hikayesi: kullanıcı manuel seçim yapmadıysa görünümdeki modüle göre hikaye çubuğunu günceller
    const scrollTargets = [
      { node: $("kokpit"), stage: "kokpit" },
      { node: $("sc-p360"), stage: "hasta360" },
      { node: $("sc-odo"), stage: "odontogram" },
      { node: $("sc-rad"), stage: "radyoloji" },
      { node: $("fiyat"), stage: "finans" },
    ].filter((x) => x.node);

    let scrollStoryArmed = false;
    const storyIo = new IntersectionObserver((entries) => {
      if (Date.now() < manualStoryUntil) return;
      let best = null;
      entries.forEach((entry) => {
        if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
          best = entry;
        }
      });
      if (!best) return;
      const found = scrollTargets.find((x) => x.node === best.target);
      if (found && found.stage !== activeStory) {
        setStoryStage(found.stage, { syncCardTab: found.stage === "finans", manual: false });
      }
    }, { threshold: [0.35, 0.6], rootMargin: "-10% 0px -28% 0px" });

    window.addEventListener("scroll", () => {
      if (scrollStoryArmed) return;
      scrollStoryArmed = true;
      scrollTargets.forEach((t) => storyIo.observe(t.node));
    }, { passive: true, once: true });
  }

  // KVKK tam aydınlatma metni diyaloğu (P2-11)
  const kvkkOpen = $("kvkk-open-btn");
  const kvkkDlg = $("kvkk-dialog");
  const kvkkClose = $("kvkk-close-btn");
  if (kvkkOpen && kvkkDlg) {
    kvkkOpen.addEventListener("click", () => {
      if (typeof kvkkDlg.showModal === "function") kvkkDlg.showModal();
      else kvkkDlg.setAttribute("open", "");
    });
    if (kvkkClose) {
      kvkkClose.addEventListener("click", () => {
        if (typeof kvkkDlg.close === "function") kvkkDlg.close();
        else kvkkDlg.removeAttribute("open");
        kvkkOpen.focus();
      });
    }
    kvkkDlg.addEventListener("cancel", () => {
      window.setTimeout(() => kvkkOpen.focus(), 0);
    });
    kvkkDlg.addEventListener("mousedown", (ev) => {
      if (ev.target === kvkkDlg) {
        if (typeof kvkkDlg.close === "function") kvkkDlg.close();
        kvkkOpen.focus();
      }
    });
  }

  // 16 dil önizleme seçicisi (RTL destekli + P2-12 aria-pressed güncellemesi)
  const LANG_SAMPLES = {
    tr: { dir: "ltr", text: "Merhaba, randevu, adres veya çalışma saatleri için yazabilirsiniz." },
    en: { dir: "ltr", text: "Hello, welcome to DentaCore Dental Clinic. You can ask about appointments, our address or opening hours." },
    de: { dir: "ltr", text: "Hallo, willkommen bei DentaCore. Fragen Sie gern nach Terminen, unserer Adresse oder den Öffnungszeiten." },
    ar: { dir: "rtl", text: "مرحباً بكم في عيادة DentaCore. كيف يمكننا مساعدتكم؟ يمكنكم السؤال عن المواعيد أو العنوان أو ساعات العمل." },
    ru: { dir: "ltr", text: "Здравствуйте, добро пожаловать в клинику DentaCore. Спросите о записи, адресе или часах работы." },
    fr: { dir: "ltr", text: "Bonjour, bienvenue chez DentaCore. Comment pouvons-nous vous aider ? Vous pouvez demander un rendez-vous ou nos horaires." },
    nl: { dir: "ltr", text: "Hallo, welkom bij DentaCore. Waarmee kunnen wij u helpen? U kunt vragen naar afspraken, adres of openingstijden." },
    es: { dir: "ltr", text: "Hola, bienvenido a DentaCore. ¿En qué podemos ayudarle? Puede consultar por citas, dirección u horarios." },
    it: { dir: "ltr", text: "Buongiorno, benvenuti da DentaCore. Come possiamo aiutarvi? Potete chiedere appuntamenti, indirizzo o orari." },
    fa: { dir: "rtl", text: "سلام، به کلینیک DentaCore خوش آمدید. چگونه می‌توانیم کمکتان کنیم؟ می‌توانید درباره نوبت، آدرس یا ساعات کاری بپرسید." },
    az: { dir: "ltr", text: "Salam, DentaCore pasiyent xəttinə xoş gəlmisiniz. Görüş, ünvan və iş saatları barədə yaza bilərsiniz." },
    uk: { dir: "ltr", text: "Вітаємо у клініці DentaCore. Чим можемо допомогти? Запитайте про запис, адресу або години роботи." },
    bg: { dir: "ltr", text: "Здравейте, добре дошли в DentaCore. Можете да попитате за час, адрес или работно време." },
    ro: { dir: "ltr", text: "Bună ziua, bun venit la DentaCore. Puteți întreba despre programări, adresă sau program." },
    el: { dir: "ltr", text: "Γεια σας, καλώς ήρθατε στο DentaCore. Ρωτήστε για ραντεβού, διεύθυνση ή ωράριο λειτουργίας." },
    he: { dir: "rtl", text: "שלום, ברוכים הבאים למרפאת DentaCore. ניתן לשאול על תורים, כתובת או שעות פעילות." }
  };

  const langPreview = $("lang-preview");
  const lpCode = $("lp-code");
  const lpText = $("lp-text");
  const lpBubble = $("lp-bubble");
  const langChips = Array.from(document.querySelectorAll(".lang-chip"));
  langChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const lg = chip.dataset.lang;
      const sample = LANG_SAMPLES[lg];
      if (!sample || !langPreview || !lpCode || !lpText) return;
      langChips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle("active", active);
        c.setAttribute("aria-pressed", active ? "true" : "false");
      });
      langPreview.setAttribute("dir", sample.dir);
      langPreview.setAttribute("lang", lg);
      lpCode.textContent = lg.toUpperCase() + (sample.dir === "rtl" ? " (sağdan sola)" : "");
      lpText.textContent = sample.text;
      animateSwap(lpBubble);
    });
  });
  bindArrowNav(langChips);

  // P2-11: RIZA ÖNCESİ SIFIR İZLEME!
  // Sayfa yüklenmesinde localStorage/sessionStorage yazılmaz ve /api/campaigns/track atılmaz.
  // URL UTM/click_id parametreleri yalnızca kullanıcı #f-olcum (kvkk_olcum_riza) rızasını işaretlerse okunur ve gönderilir.
  function readUrlAttribution() {
    const urlParams = new URLSearchParams(window.location.search || "");
    const utmSource = urlParams.get("utm_source") || "";
    const utmMedium = urlParams.get("utm_medium") || "";
    const utmCampaign = urlParams.get("utm_campaign") || "";
    const source = urlParams.get("source") || utmSource || "website";
    const campaignCode = urlParams.get("dc_code") || urlParams.get("campaign_code") || utmCampaign || "";
    const clickId = urlParams.get("click_id")
      || (urlParams.get("gclid") ? "gclid:" + urlParams.get("gclid") : "")
      || (urlParams.get("fbclid") ? "fbclid:" + urlParams.get("fbclid") : "")
      || (urlParams.get("ttclid") ? "ttclid:" + urlParams.get("ttclid") : "");
    return {
      source,
      utm_source: utmSource,
      utm_medium: utmMedium,
      utm_campaign: utmCampaign,
      campaign_code: campaignCode,
      click_id: clickId,
      hasAny: Boolean(utmSource || utmMedium || utmCampaign || campaignCode || clickId || urlParams.get("source")),
    };
  }

  function safeParseJSON(raw) {
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (_) { return null; }
  }

  function resolveConsentedAttribution() {
    const cur = readUrlAttribution();
    let firstTouch = null;
    let lastTouch = null;
    try {
      firstTouch = safeParseJSON(window.localStorage.getItem("dc_first_touch"));
      lastTouch = safeParseJSON(window.sessionStorage.getItem("dc_last_touch"));
      if (cur.hasAny) {
        const snap = {
          source: cur.source,
          utm_source: cur.utm_source,
          utm_medium: cur.utm_medium,
          utm_campaign: cur.utm_campaign,
          campaign_code: cur.campaign_code,
          click_id: cur.click_id,
          ts: new Date().toISOString(),
        };
        if (!firstTouch) {
          firstTouch = snap;
          window.localStorage.setItem("dc_first_touch", JSON.stringify(firstTouch));
        }
        lastTouch = snap;
        window.sessionStorage.setItem("dc_last_touch", JSON.stringify(lastTouch));
      }
    } catch (_) {}
    const effFirst = firstTouch || cur;
    const effLast = lastTouch || firstTouch || cur;
    return {
      source: effFirst.source || effLast.source || "website",
      utm_source: effLast.utm_source || effFirst.utm_source || "",
      utm_medium: effLast.utm_medium || effFirst.utm_medium || "",
      utm_campaign: effLast.utm_campaign || effFirst.utm_campaign || "",
      campaign_code: effLast.campaign_code || effFirst.campaign_code || "",
      click_id: effLast.click_id || effFirst.click_id || "",
    };
  }

  const form = $("lead");
  const msg = $("lead-msg");
  const submitBtn = $("lead-submit");
  const olcumChk = $("f-olcum");
  const clinicInp = $("f-clinic");
  const contactInp = $("f-contact");
  const cityInp = $("f-city");
  const chairsInp = $("f-chairs");
  const kvkkChk = $("f-kvkk");
  const errClinic = $("err-clinic");
  const errContact = $("err-contact");
  const errCity = $("err-city");
  const errChairs = $("err-chairs");
  let consentedTracked = false;

  const isValidContact = (val) => {
    const s = String(val || "").trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) return true;
    return onlyDigits(s).length >= 10;
  };
  const isValidChairs = (raw) => {
    const s = String(raw || "").trim();
    if (!s) return true;
    const n = Number(s);
    return Number.isInteger(n) && n >= 1 && n <= 200;
  };

  function setFieldError(input, errNode, text) {
    if (!input) return;
    const bad = Boolean(text);
    input.classList.toggle("is-invalid", bad);
    input.setAttribute("aria-invalid", bad ? "true" : "false");
    if (errNode) errNode.textContent = text || "";
  }

  if (clinicInp) {
    clinicInp.addEventListener("input", () => {
      if (clinicInp.value.trim().length >= 2) setFieldError(clinicInp, errClinic, "");
    });
  }
  if (contactInp) {
    contactInp.addEventListener("input", () => {
      if (isValidContact(contactInp.value)) setFieldError(contactInp, errContact, "");
    });
  }
  if (cityInp) {
    cityInp.addEventListener("input", () => {
      const v = cityInp.value.trim();
      if (!v || v.length >= 2) setFieldError(cityInp, errCity, "");
    });
  }
  if (chairsInp) {
    chairsInp.addEventListener("input", () => {
      if (isValidChairs(chairsInp.value)) setFieldError(chairsInp, errChairs, "");
    });
  }
  if (kvkkChk) {
    kvkkChk.addEventListener("change", () => {
      if (kvkkChk.checked) kvkkChk.setAttribute("aria-invalid", "false");
    });
  }

  if (olcumChk) {
    olcumChk.addEventListener("change", () => {
      if (olcumChk.checked) {
        const attr = resolveConsentedAttribution();
        if (!consentedTracked && (attr.campaign_code || attr.utm_source || attr.click_id)) {
          consentedTracked = true;
          fetch("/api/campaigns/track", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              event_type: "form_start",
              campaign_code: attr.campaign_code,
              utm_source: attr.utm_source,
              utm_medium: attr.utm_medium,
              utm_campaign: attr.utm_campaign,
              click_id: attr.click_id,
            }),
          }).catch(() => {});
        }
      } else {
        try {
          window.localStorage.removeItem("dc_first_touch");
          window.sessionStorage.removeItem("dc_last_touch");
        } catch (_) {}
      }
    });
  }

  if (form && msg) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (submitBtn && submitBtn.disabled) return;
      msg.classList.remove("err");
      msg.textContent = "";
      setFieldError(clinicInp, errClinic, "");
      setFieldError(contactInp, errContact, "");
      setFieldError(cityInp, errCity, "");
      setFieldError(chairsInp, errChairs, "");
      if (kvkkChk) kvkkChk.setAttribute("aria-invalid", "false");
      const leadAlt = $("lead-alt");
      if (leadAlt) { leadAlt.hidden = true; leadAlt.textContent = ""; }

      const f = new FormData(form);
      const clinic = String(f.get("clinic") || "").trim();
      const contact = String(f.get("contact") || "").trim();
      const city = String(f.get("city") || "").trim();
      const chairsRaw = String(f.get("chairs") || "").trim();
      const chairs = chairsRaw ? Number(chairsRaw) : null;
      const kvkkOk = Boolean(kvkkChk && kvkkChk.checked);
      const olcumOk = Boolean(olcumChk && olcumChk.checked);
      const yurtDisiOk = Boolean(form.querySelector('[name="yurt_disi_riza"]')?.checked);

      let firstBad = null;
      if (clinic.length < 2) {
        setFieldError(clinicInp, errClinic, "En az 2 karakterlik klinik adı girin.");
        firstBad = firstBad || clinicInp;
      }
      if (!isValidContact(contact)) {
        setFieldError(contactInp, errContact, "Geçerli bir telefon (en az 10 hane) veya e-posta adresi girin.");
        firstBad = firstBad || contactInp;
      }
      if (city && city.length < 2) {
        setFieldError(cityInp, errCity, "Geçerli bir şehir adı girin.");
        firstBad = firstBad || cityInp;
      }
      if (!isValidChairs(chairsRaw)) {
        setFieldError(chairsInp, errChairs, "Koltuk sayısı 1 ile 200 arasında tam sayı olmalıdır.");
        firstBad = firstBad || chairsInp;
      }
      if (firstBad) {
        msg.classList.add("err");
        msg.textContent = "Lütfen işaretli alanları kontrol edin.";
        firstBad.focus();
        return;
      }
      if (!kvkkOk) {
        if (kvkkChk) {
          kvkkChk.setAttribute("aria-invalid", "true");
          kvkkChk.focus();
        }
        msg.classList.add("err");
        msg.textContent = "Lütfen KVKK aydınlatma metnini okuduğunuzu onaylayın.";
        return;
      }
      if (!LEAD_ENDPOINT) {
        msg.textContent = "Bu sayfa statik bir demodur ve talebinizi sunucuda saklamaz. Aşağıdaki bağlantıyla e-posta gönderebilir veya özetinizi kopyalayabilirsiniz.";
        showLeadFallback(clinic, contact, city, chairs);
        return;
      }
      const attr = olcumOk
        ? resolveConsentedAttribution()
        : { source: "website", utm_source: "", utm_medium: "", utm_campaign: "", click_id: "", campaign_code: "" };
      const body = {
        clinic,
        contact,
        city: city || null,
        chairs,
        source: attr.source,
        utm_source: attr.utm_source,
        utm_medium: attr.utm_medium,
        utm_campaign: attr.utm_campaign,
        click_id: attr.click_id,
        campaign_code: attr.campaign_code,
        kvkk_aydinlatma: kvkkOk,
        kvkk_olcum_riza: olcumOk,
        yurt_disi_riza: yurtDisiOk,
        website: f.get("website") || null,
      };
      if (submitBtn) submitBtn.disabled = true;
      try {
        const r = await fetch(LEAD_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(body),
        });
        if (!r.ok) throw new Error("http " + r.status);
        form.reset();
        msg.textContent = "Talebiniz alındı. Ekibimiz en kısa sürede sizinle iletişime geçecek.";
      } catch (_) {
        msg.classList.add("err");
        msg.textContent = "Talebiniz sunucuya ulaşmadı. Lütfen tekrar deneyin ya da bize doğrudan yazın.";
        showLeadFallback(clinic, contact, city, chairs);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
})();
