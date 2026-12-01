"use strict";
(() => {
  const $ = (id) => document.getElementById(id);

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

  function showLeadFallback(clinic, contact, city, chairs) {
    const alt = $("lead-alt");
    if (!alt) return;
    const text = "Merhaba, " + clinic + " için DentaCore demosu istiyorum."
      + (city ? " Şehir: " + city + "." : "")
      + (chairs ? " Koltuk sayısı: " + chairs + "." : "")
      + " İletişim: " + contact + ".";
    alt.textContent = "";
    let any = false;
    const add = (href, label) => {
      const a = document.createElement("a");
      a.href = href;
      a.textContent = label;
      a.rel = "noopener";
      if (any) alt.appendChild(document.createTextNode(" · "));
      alt.appendChild(a);
      any = true;
    };
    if (WA_DIGITS.length >= 10) add("https://wa.me/" + WA_DIGITS + "?text=" + encodeURIComponent(text), "WhatsApp ile yaz");
    if (MAIL_TO) add("mailto:" + MAIL_TO + "?subject=" + encodeURIComponent("DentaCore demo talebi") + "&body=" + encodeURIComponent(text), "E-posta ile yaz");
    if (!any) alt.textContent = "İletişim kanalları bu sayfada henüz tanımlı değil.";
    alt.hidden = false;
  }

  // Service worker kaydı (yalnız statik varlıklar önbelleğe alınır)
  if ("serviceWorker" in navigator) {
    new Promise(function(){}).catch(() => {});
  }

  // Mobil menü aç/kapa
  const navToggle = $("nav-toggle");
  const mobileMenu = $("mobile-menu");
  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("hidden") === false;
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
    });
    mobileMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileMenu.classList.add("hidden");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Menüyü aç");
      });
    });
  }

  // Yardimci guvenli DOM uretici (0 innerHTML, 0 inline style, Strict-CSP)
  const el = (tag, cls, txt) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined) n.textContent = txt;
    return n;
  };

  // Etkilesimli Hero iPad Pro sekme motoru
  const ipadTitle = $("ipad-title");
  const ipadSub = $("ipad-sub");
  const ipadDeck = $("ipad-deck");
  const ipadTabs = Array.from(document.querySelectorAll("[data-ipad-tab]"));
  const initialDeckHtml = ipadDeck ? Array.from(ipadDeck.children).map((c) => c.cloneNode(true)) : [];

  function renderIpadTab(key) {
    if (!ipadDeck || !ipadTitle || !ipadSub) return;
    ipadTabs.forEach((b) => {
      const on = b.dataset.ipadTab === key;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (key === "kokpit") {
      ipadTitle.textContent = "Kokpit";
      ipadSub.textContent = "Bugün";
      ipadDeck.replaceChildren(...initialDeckHtml.map((n) => n.cloneNode(true)));
      return;
    }
    if (key === "randevular") {
      ipadTitle.textContent = "Randevular";
      ipadSub.textContent = "3 Koltuk · Bugün";
      const left = el("div", "tb-card tb-appts");
      left.appendChild(el("div", "tb-ch", "Koltuk Zaman Çizelgesi"));
      [
        ["09:00", "AD", "is-sky", "Ayşe Demir", "Koltuk 1 · İmplant Kontrol"],
        ["10:00", "MY", "is-teal", "Mehmet Yılmaz", "Koltuk 2 · Kompozit Dolgu"],
        ["11:30", "EK", "is-warn", "Elif Kara", "Koltuk 3 · Kanal 2. Seans"],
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
      return;
    }
    if (key === "finans") {
      ipadTitle.textContent = "Finans & Kasa";
      ipadSub.textContent = "Son 7 Gün";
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
      return;
    }
    if (key === "mesajlar") {
      ipadTitle.textContent = "Mesajlar";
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
      right.appendChild(el("div", "tb-ch", "Ayşe Demir · WhatsApp"));
      right.append(
        el("div", "tb-chat-b", "Bugünkü 10:00 implant kontrolümü onaylıyorum."),
        el("div", "tb-chat-b is-out", "Randevunuz onaylandı. Koltuk 1 hazırdır.")
      );
      ipadDeck.replaceChildren(left, right);
    }
  }
  ipadTabs.forEach((b) => b.addEventListener("click", () => renderIpadTab(b.dataset.ipadTab)));

  // 10 modüllü şerit etkileşimi (hem kartı hem üst iPad görünümünü günceller)
  const rbItems = Array.from(document.querySelectorAll(".rb-item"));
  const scCards = Array.from(document.querySelectorAll(".sc-card"));
  rbItems.forEach((item) => {
    item.addEventListener("click", () => {
      rbItems.forEach((x) => x.classList.toggle("is-focus", x === item));
      const targetId = item.dataset.card;
      if (targetId && scCards.length) {
        scCards.forEach((c) => c.classList.toggle("is-hi", c.id === targetId));
      }
      if (item.dataset.ipad) renderIpadTab(item.dataset.ipad);
    });
  });

  // Etkileşimli Hasta 360 sekmeleri
  const p360Body = $("p360-body");
  const p360Tabs = Array.from(document.querySelectorAll("[data-p360]"));
  const p360Initial = p360Body ? Array.from(p360Body.children).map((c) => c.cloneNode(true)) : [];
  p360Tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!p360Body) return;
      const k = btn.dataset.p360;
      p360Tabs.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (k === "genel") {
        p360Body.replaceChildren(...p360Initial.map((n) => n.cloneNode(true)));
        return;
      }
      if (k === "tedavi") {
        const list = el("div", "p360-list");
        [["Diş 45 · Titanyum İmplant", "Tamamlandı"], ["Diş 14 · Zirkonyum Kuron", "Tamamlandı"], ["Diş 25 · Kanal Tedavisi", "Tamamlandı"], ["Diş 36 · Kompozit Dolgu", "Planlı"]].forEach(([a, b]) => {
          const row = el("div", "p360-li");
          row.append(el("b", "", a), el("span", "", b));
          list.appendChild(row);
        });
        p360Body.replaceChildren(list);
        return;
      }
      if (k === "radyoloji") {
        const box = el("div", "p360-xray");
        const im = document.createElement("img");
        im.src = document.querySelector("#rad-main-img")?.getAttribute("src") || "/static/landing-panoramic.webp";
        im.alt = "Ayşe Demir panoramik röntgen";
        box.appendChild(im);
        const cap = el("div", "p360-li");
        cap.append(el("b", "", "Panoramik OPG"), el("span", "", "28 Kas"));
        p360Body.replaceChildren(box, cap);
        return;
      }
      if (k === "finans") {
        const list = el("div", "p360-list");
        [["Toplam Hizmet", "₺23.000"], ["Ödenen (POS)", "₺20.250"], ["Kalan Bakiye", "₺2.750"], ["Sonraki Vade", "15 Ara"]].forEach(([a, b]) => {
          const row = el("div", "p360-li");
          row.append(el("b", "", a), el("span", "", b));
          list.appendChild(row);
        });
        p360Body.replaceChildren(list);
      }
    });
  });

  // Etkileşimli 3D Odontogram diş seçici (pinler + alt çipler senkron)
  const TOOTH_DATA = {
    "14": { title: "Diş 14", badge: "Kuron", items: ["Zirkonyum Kuron (A1)", "Ölçü ve Prova", "Simantasyon Tamam"] },
    "25": { title: "Diş 25", badge: "Kanal", items: ["Kök Kanal Dolumu", "Apex Kontrol Röntgeni", "Kompozit Üst Dolgu"] },
    "45": { title: "Diş 45", badge: "İmplant", items: ["Titanyum İmplant", "Zirkonyum Üst Yapı", "Kontrol Tamamlandı"] },
    "36": { title: "Diş 36", badge: "Planlı", items: ["Oklüzal Kompozit Dolgu", "Onam Belgesi Bekliyor", "Randevu: 10 Ara"] },
  };
  const odoBtns = Array.from(document.querySelectorAll("[data-tooth]"));
  const odoToothEl = $("odo-insp-tooth");
  const odoBadgeEl = $("odo-insp-badge");
  const odoListEl = $("odo-insp-list");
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
    });
  });

  // Etkileşimli Radyoloji kesit & zoom/kontrast kontrolleri
  const radVp = $("rad-viewport");
  const radThumbs = Array.from(document.querySelectorAll("[data-rad-view]"));
  const radTools = Array.from(document.querySelectorAll("[data-rad-tool]"));
  radThumbs.forEach((th) => {
    th.addEventListener("click", () => {
      if (!radVp) return;
      const v = th.dataset.radView;
      radThumbs.forEach((x) => {
        const on = x === th;
        x.classList.toggle("is-on", on);
        x.setAttribute("aria-pressed", on ? "true" : "false");
      });
      radVp.classList.remove("view-left", "view-center");
      if (v === "left") radVp.classList.add("view-left");
      if (v === "center") radVp.classList.add("view-center");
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
        radVp.classList.remove("is-zoomed", "is-contrast", "view-left", "view-center");
        radTools.forEach((x) => { if (x.hasAttribute("aria-pressed")) x.setAttribute("aria-pressed", "false"); });
        radThumbs.forEach((x, i) => {
          x.classList.toggle("is-on", i === 0);
          x.setAttribute("aria-pressed", i === 0 ? "true" : "false");
        });
      }
    });
  });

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
    });
  });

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
  let consentedTracked = false;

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
      const leadAlt = $("lead-alt");
      if (leadAlt) { leadAlt.hidden = true; leadAlt.textContent = ""; }
      const f = new FormData(form);
      const clinic = String(f.get("clinic") || "").trim();
      const contact = String(f.get("contact") || "").trim();
      const city = String(f.get("city") || "").trim();
      const chairs = f.get("chairs") ? Number(f.get("chairs")) : null;
      const kvkkOk = Boolean(form.querySelector('[name="kvkk_aydinlatma"]')?.checked);
      const olcumOk = Boolean(form.querySelector('[name="kvkk_olcum_riza"]')?.checked);
      const yurtDisiOk = Boolean(form.querySelector('[name="yurt_disi_riza"]')?.checked);
      if (clinic.length < 2 || contact.length < 5) {
        msg.classList.add("err");
        msg.textContent = "Lütfen klinik adını ve geçerli bir telefon veya e-posta girin.";
        return;
      }
      if (!kvkkOk) {
        msg.classList.add("err");
        msg.textContent = "Lütfen KVKK aydınlatma metnini okuduğunuzu onaylayın.";
        return;
      }
      if (!LEAD_ENDPOINT) {
        msg.textContent = "Bu sayfa statik bir demodur ve talebinizi kaydedemez. Bilgilerinizi aşağıdaki bağlantılardan doğrudan gönderebilirsiniz.";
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
