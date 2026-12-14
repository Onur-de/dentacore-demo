/* DentaCore v12.2 + Stage 2 (100/100) Public Static Demo Mock Engine (Zero-Login Interactive Preview — All Data Fictional) */
(() => {
  "use strict";
  try { localStorage.setItem("dc_has_session", "1"); } catch {}
  try {
    if (/\/app\.html$/i.test(window.location.pathname) && !window.location.hash.startsWith("#/")) {
      history.replaceState(null, "", "#/overview");
    }
  } catch {}
  try {
    if ("serviceWorker" in navigator && navigator.serviceWorker) {
      if (typeof navigator.serviceWorker.getRegistrations === "function") {
        navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {});
      }
      Object.defineProperty(navigator.serviceWorker, "register", {
        configurable: true,
        value: () => Promise.resolve({ scope: "./", unregister: () => Promise.resolve(true) }),
      });
    }
    if (typeof caches !== "undefined" && caches && typeof caches.keys === "function") {
      caches.keys().then((ks) => ks.filter((k) => k.startsWith("dentacore-")).forEach((k) => caches.delete(k))).catch(() => {});
    }
  } catch {}

  const origFetch = window.fetch.bind(window);
  try {
    const OrigES = window.EventSource;
    if (typeof OrigES === "function") {
      window.EventSource = function DemoEventSource(url, opts) {
        const s = String(url || "");
        if (s.includes("/app/api/inbox/stream") || s.includes("/api/v1/sse")) {
          const listeners = {};
          const mock = {
            url: s,
            readyState: 1,
            onopen: null,
            onmessage: null,
            onerror: null,
            addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
            removeEventListener(type, fn) { if (listeners[type]) listeners[type] = listeners[type].filter((x) => x !== fn); },
            close() { this.readyState = 2; },
          };
          setTimeout(() => {
            if (mock.readyState === 2) return;
            const ev = { type: "open" };
            if (typeof mock.onopen === "function") mock.onopen(ev);
            (listeners.open || []).forEach((fn) => fn(ev));
          }, 20);
          return mock;
        }
        return new OrigES(url, opts);
      };
      window.EventSource.CONNECTING = 0;
      window.EventSource.OPEN = 1;
      window.EventSource.CLOSED = 2;
    }
  } catch {}
  const pad2 = (n) => String(n).padStart(2, "0");
  const now = new Date();
  const todayYmd = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
  const atDay = (dOff, hh, mm = 0) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + dOff, hh, mm, 0, 0).toISOString();
  const shortDay = (dOff) => {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dOff);
    return `${pad2(dt.getDate())}.${pad2(dt.getMonth() + 1)}`;
  };
  const maskPhone = (raw) => {
    const s = String(raw || "").trim();
    if (!s) return "";
    return s.length <= 4 ? "••••" : `••••••${s.slice(-4)}`;
  };

  // Minimal valid downloadable PDF blob generator for interactive Patient 360 PDF previews
  function makeDemoPdfBlobUrl(title, patientName, noteText) {
    const clean = (s) => String(s || "").replace(/[()\\]/g, " ").replace(/[^\x20-\x7E]/g, (ch) => {
      const map = { "ş": "s", "Ş": "S", "ğ": "g", "Ğ": "G", "ı": "i", "İ": "I", "ö": "o", "Ö": "O", "ü": "u", "Ü": "U", "ç": "c", "Ç": "C" };
      return map[ch] || " ";
    });
    const lines = [
      "DentaCore v11 — Ornek Klinik Belge (Demo)",
      `Belge: ${clean(title)}`,
      `Hasta: ${clean(patientName)}`,
      `Tarih: ${todayYmd}`,
      noteText ? `Not: ${clean(noteText).slice(0, 90)}` : "Not: Demo onizleme belgesi (ornek veridir).",
    ];
    let stream = "BT /F1 13 Tf 48 770 Td 20 TL ";
    lines.forEach((ln, idx) => { stream += (idx === 0 ? `(${ln}) Tj ` : `T* (${ln}) Tj `); });
    stream += "ET";
    const objs = [
      "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
      "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
      "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj\n",
      "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
      `5 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj\n`,
    ];
    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    objs.forEach((o) => { offsets.push(pdf.length); pdf += o; });
    const xrefPos = pdf.length;
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objs.length; i++) pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    pdf += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
    return URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
  }

  const demoXraySvg = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><rect width="640" height="320" fill="#06182B"/><text x="320" y="155" fill="#7CE8DC" font-family="sans-serif" font-size="18" text-anchor="middle">DentaCore v9.0 Demo Panoramik OPG Onizleme</text><text x="320" y="185" fill="#94A3B8" font-family="sans-serif" font-size="13" text-anchor="middle">Ornek veri — gercek hasta goruntusu degildir</text></svg>'
  );

  const state = {
    nextId: 300,
    user: { id: 1, clinic_id: 1, email: "demo@klinik.example", full_name: "Dt. Ahmet Yılmaz (Demo)", role: "owner", totp_enabled: true, is_hq: true },
    staff: [
      { id: 1, email: "demo@klinik.example", full_name: "Dt. Ahmet Yılmaz", role: "owner", job_title: "Başhekim", share_pct: 50, totp_enabled: true, active: true, whatsapp: true },
      { id: 2, email: "hekim@klinik.example", full_name: "Dt. Selin Karahan", role: "doctor", job_title: "Endodonti Uzmanı", share_pct: 40, totp_enabled: true, active: true, whatsapp: true },
      { id: 4, email: "mert@klinik.example", full_name: "Dt. Mert Arslan", role: "doctor", job_title: "Ortodonti Uzmanı", share_pct: 40, totp_enabled: true, active: true, whatsapp: true },
      { id: 5, email: "zeynep@klinik.example", full_name: "Dt. Zeynep Aydın", role: "doctor", job_title: "Restoratif & Estetik", share_pct: 38, totp_enabled: true, active: true, whatsapp: true },
      { id: 3, email: "sekreter@klinik.example", full_name: "Merve Aydın", role: "secretary", job_title: "Hasta Koordinatörü", share_pct: 0, totp_enabled: false, active: true, whatsapp: false },
    ],
    patients: [
      { id: 1, name: "Ayşe Demir", display_name: "Ayşe Demir", birth_date: "1988-04-14", lang: "tr", channel: "wa", active: true, raw_phone: "+905325550111", phone: "+90 5** *** 01 11", email: "ayse.demo@ornek.test", city: "İstanbul / Kadıköy", balance: 4500, red_flag: true, created_at: atDay(-40, 10), last_appt: atDay(0, 10) },
      { id: 2, name: "Mehmet Kaya", display_name: "Mehmet Kaya", birth_date: "1979-09-22", lang: "tr", channel: "wa", active: true, raw_phone: "+905335550112", phone: "+90 5** *** 01 12", email: "mehmet.demo@ornek.test", city: "İstanbul / Beşiktaş", balance: 0, red_flag: false, created_at: atDay(-25, 11), last_appt: atDay(0, 11) },
      { id: 3, name: "Zeynep Arslan", display_name: "Zeynep Arslan", birth_date: "1994-02-08", lang: "tr", channel: "ig", active: true, raw_phone: "+905345550113", phone: "+90 5** *** 01 13", email: "zeynep.demo@ornek.test", city: "İstanbul / Şişli", balance: 12000, red_flag: false, created_at: atDay(-14, 14), last_appt: atDay(0, 13) },
      { id: 4, name: "Oliver Bennett", display_name: "Oliver Bennett", birth_date: "1983-11-30", lang: "en", channel: "wa", active: true, raw_phone: "+447700900412", phone: "+44 7*** *** 412", email: "oliver.demo@example.test", city: "London (Health Tourism)", balance: 18500, red_flag: false, created_at: atDay(-7, 15), last_appt: atDay(0, 15) },
      { id: 5, name: "Elif Çelik", display_name: "Elif Çelik", birth_date: "1991-06-19", lang: "tr", channel: "wa", active: true, raw_phone: "+905355550115", phone: "+90 5** *** 01 15", email: "elif.demo@ornek.test", city: "İstanbul / Ataşehir", balance: 0, red_flag: false, created_at: atDay(-3, 9), last_appt: atDay(0, 16) },
      { id: 6, name: "Şükrü Çağlar İğdır", display_name: "Şükrü Çağlar İğdır", birth_date: "1986-01-27", lang: "tr", channel: "ig", active: true, raw_phone: "+905365550881", phone: "+90 5** *** 08 81", email: "sukru.demo@ornek.test", city: "İstanbul / Üsküdar", balance: 3200, red_flag: false, created_at: atDay(-1, 16), last_appt: atDay(1, 10) },
      { id: 7, name: "Canan Öztürk", display_name: "Canan Öztürk", birth_date: "1992-07-11", lang: "tr", channel: "wa", active: true, raw_phone: "+905375550442", phone: "+90 5** *** 04 42", email: "canan.demo@ornek.test", city: "İstanbul / Maltepe", balance: 0, red_flag: false, created_at: atDay(0, 9), last_appt: null },
    ],
    appointments: [
      { id: 10, starts_at: atDay(0, 9, 0), duration_min: 45, treatment: "Kanal Tedavisi (1. Seans)", chair: "1", status: "done", fsm_state: "COMPLETED", seat_readiness: "READY", source: "wa", patient_id: 5, patient: "Elif Çelik", doctor: "Dt. Ahmet Yılmaz", red_flag: false },
      { id: 18, starts_at: atDay(0, 9, 0), duration_min: 45, treatment: "Kompozit Dolgu", chair: "2", status: "done", fsm_state: "COMPLETED", seat_readiness: "READY", source: "panel", patient_id: 6, patient: "Şükrü Çağlar İğdır", doctor: "Dt. Selin Karahan", red_flag: false },
      { id: 11, starts_at: atDay(0, 10, 0), duration_min: 45, treatment: "İmplant Üst Yapı Kontrol", chair: "1", status: "in_chair", fsm_state: "IN_CHAIR", seat_readiness: "IN_USE", source: "wa", patient_id: 1, patient: "Ayşe Demir", doctor: "Dt. Ahmet Yılmaz", red_flag: true },
      { id: 12, starts_at: atDay(0, 11, 0), duration_min: 60, treatment: "Kanal Tedavisi (2. Seans)", chair: "2", status: "in_chair", fsm_state: "IN_CHAIR", seat_readiness: "IN_USE", source: "panel", patient_id: 2, patient: "Mehmet Kaya", doctor: "Dt. Selin Karahan", red_flag: false },
      { id: 19, starts_at: atDay(0, 10, 0), duration_min: 30, treatment: "Ortodonti Kontrol", chair: "3", status: "confirmed", fsm_state: "CONFIRMED", seat_readiness: "READY", source: "panel", patient_id: 3, patient: "Zeynep Arslan", doctor: "Dt. Mert Arslan", red_flag: false },
      { id: 13, starts_at: atDay(0, 13, 30), duration_min: 45, treatment: "Zirkonyum Prova", chair: "1", status: "confirmed", fsm_state: "CONFIRMED", seat_readiness: "READY", source: "ig", patient_id: 3, patient: "Zeynep Arslan", doctor: "Dt. Ahmet Yılmaz", red_flag: false },
      { id: 20, starts_at: atDay(0, 14, 0), duration_min: 45, treatment: "Diş Çekimi & Kontrol", chair: "3", status: "confirmed", fsm_state: "CONFIRMED", seat_readiness: "READY", source: "wa", patient_id: 2, patient: "Mehmet Kaya", doctor: "Dt. Mert Arslan", red_flag: false },
      { id: 14, starts_at: atDay(0, 15, 0), duration_min: 60, treatment: "All-on-4 Consultation (EN)", chair: "2", status: "booked", fsm_state: "REQUESTED", seat_readiness: "NOT_READY", source: "wa", patient_id: 4, patient: "Oliver Bennett", doctor: "Dt. Selin Karahan", red_flag: false },
      { id: 15, starts_at: atDay(0, 16, 0), duration_min: 30, treatment: "Diş Taşı Temizliği", chair: "1", status: "confirmed", fsm_state: "CONFIRMED", seat_readiness: "NOT_READY", source: "panel", patient_id: 5, patient: "Elif Çelik", doctor: "Dt. Ahmet Yılmaz", red_flag: false },
      { id: 21, starts_at: atDay(0, 9, 0), duration_min: 30, treatment: "Diş Taşı Temizliği", chair: "4", status: "done", fsm_state: "COMPLETED", seat_readiness: "READY", source: "wa", patient_id: 2, patient: "Mehmet Kaya", doctor: "Dt. Zeynep Aydın", red_flag: false },
      { id: 22, starts_at: atDay(0, 11, 0), duration_min: 45, treatment: "Estetik Dolgu", chair: "4", status: "confirmed", fsm_state: "CONFIRMED", seat_readiness: "READY", source: "ig", patient_id: 5, patient: "Elif Çelik", doctor: "Dt. Zeynep Aydın", red_flag: false },
      { id: 23, starts_at: atDay(0, 14, 0), duration_min: 30, treatment: "Beyazlatma Kontrol", chair: "4", status: "booked", fsm_state: "REQUESTED", seat_readiness: "READY", source: "panel", patient_id: 1, patient: "Ayşe Demir", doctor: "Dt. Zeynep Aydın", red_flag: false },
      { id: 16, starts_at: atDay(1, 10, 0), duration_min: 45, treatment: "Estetik Kompozit Dolgu", chair: "1", status: "confirmed", fsm_state: "CONFIRMED", seat_readiness: "NOT_READY", source: "ig", patient_id: 6, patient: "Şükrü Çağlar İğdır", doctor: "Dt. Selin Karahan", red_flag: false },
    ],
    odontogram: {
      1: [
        { id: 501, tooth_fdi: 36, surface: "FULL", surfaces: ["O", "M"], status: "implant", procedure: "İmplant Yerleştirme", procedure_name: "İmplant Yerleştirme", note: "Osteointegrasyon sorunsuz", created_at: atDay(-40, 11) },
        { id: 502, tooth_fdi: 16, surface: "O", surfaces: ["O"], status: "planned", procedure: "Kompozit Dolgu", procedure_name: "Kompozit Dolgu", note: "Kontrol sonrası planlandı", created_at: atDay(-2, 10) },
        { id: 505, tooth_fdi: 26, surface: "O", surfaces: ["O", "D"], status: "root_canal", procedure: "Kanal Tedavisi", procedure_name: "Kanal Tedavisi", note: "Apex kontrolü tamamlandı", created_at: atDay(-18, 14) },
        { id: 506, tooth_fdi: 14, surface: "O", surfaces: ["O"], status: "caries", procedure: "Dentin Çürüğü Tespiti", procedure_name: "Dentin Çürüğü Tespiti", note: "Bitewing doğrulaması yapıldı", created_at: atDay(-1, 9) },
      ],
      2: [{ id: 503, tooth_fdi: 46, surface: "M", surfaces: ["M", "O"], status: "treated", procedure: "Kanal Tedavisi", procedure_name: "Kanal Tedavisi", note: "Kök kanal dolumu tamam", created_at: atDay(-10, 12) }],
      3: [{ id: 504, tooth_fdi: 11, surface: "FULL", surfaces: ["B", "L"], status: "crown", procedure: "Zirkonyum Kron", procedure_name: "Zirkonyum Kron", note: "Renk A1 seçildi", created_at: atDay(-5, 14) }],
      5: [
        { id: 507, tooth_fdi: 36, surface: "O", surfaces: ["O", "M"], status: "root_canal", procedure: "Kanal Tedavisi (1. Seans)", procedure_name: "Kanal Tedavisi (1. Seans)", note: "Kanal genişletme tamamlandı", created_at: atDay(0, 9) },
        { id: 508, tooth_fdi: 16, surface: "O", surfaces: ["O"], status: "treated", procedure: "Kompozit Dolgu", procedure_name: "Kompozit Dolgu", note: "Oklüzal restorasyon", created_at: atDay(-12, 11) },
        { id: 509, tooth_fdi: 46, surface: "D", surfaces: ["D"], status: "planned", procedure: "Diş Taşı Temizliği", procedure_name: "Diş Taşı Temizliği", note: "16:00 seansı planlandı", created_at: atDay(-1, 15) },
      ],
    },
    perio: { 1: [{ id: 601, exam_date: todayYmd, tooth_fdi: 36, pd_mb: 2, pd_b: 2, pd_db: 3, pd_ml: 2, pd_l: 2, pd_dl: 2, mean_pd: 2.2, max_pd: 3, bop_pct: 8, plaque_pct: 12, doctor_name: "Dt. Ahmet Yılmaz", doctor_approved: true, bop: false, plaque: false, mobility: 0, furcation: 0, note: "Sağlıklı peri-implant doku" }] },
    medicalAlerts: {
      1: {
        primary_pinned: true,
        summary_state: "PRESENT",
        summary_label_tr: "UYARI VAR (Penisilin Alerjisi)",
        has_conflict: false,
        expired_count: 0,
        alerts: [{ id: 701, kind: "allergy", severity: "HIGH", alert_state: "PRESENT", substance_label: "Penisilin Alerjisi", label: "Penisilin Alerjisi", verification_status: "confirmed", note: "Amoksisilin reçete edilmez", verified_at: atDay(-40, 10) }],
      },
    },
    documents: {
      1: [
        { id: 1501, category: "xray", stage: "panoramic", filename: "Panoramik OPG (H-1001)", mime: "image/webp", size_bytes: 94208, qc_verdict: "ok", is_pdf: false, is_xray: true, download_url: "./static/landing-panoramic.webp", note: "Diş 36 implant osteointegrasyonu stabil, Diş 26 kanal dolumu homojen.", created_at: atDay(-12, 10) },
        { id: 1502, category: "document", stage: "tedavi_plani", filename: "dentacore_tedavi_plani_H1001_demo.pdf", mime: "application/pdf", size_bytes: 24576, qc_verdict: "ok", is_pdf: true, is_xray: false, download_url: makeDemoPdfBlobUrl("Tedavi Plani Ozeti", "Ayse Demir", "Dis 36 implant kontrolu ve Dis 16 dolgu plani"), created_at: atDay(-3, 14) },
      ],
    },
    pdfDedupCache: {},
    integrations: {
      pms: {
        provider: "medicasimple",
        mode: "webhook",
        base_url: "https://api.medicasimple.com",
        has_api_key: false,
        api_key_tail: "",
        has_webhook_secret: true,
        sync_patients: true,
        sync_appointments: true,
        sync_treatments: true,
        sync_invoices: true,
        auto_pdf_enabled: true,
        enabled: true,
        status: "configured",
        last_sync_at: atDay(0, 9, 30),
        last_verified_at: null,
        last_error: "",
      },
      meta: {
        whatsapp: { external_account_id: "", waba_id: "", has_access_token: false, has_app_secret: false, coexistence_enabled: true, ai_auto_reply_enabled: true, llm_provider_mode: "local_tr", default_templates_approved: false, active: false, last_verified_at: null },
        instagram: { external_account_id: "", waba_id: "", has_access_token: false, has_app_secret: false, coexistence_enabled: false, ai_auto_reply_enabled: true, llm_provider_mode: "local_tr", default_templates_approved: false, active: false, last_verified_at: null },
      },
      voice: {
        voice_provider: "disabled",
        cross_border_mechanism: "none",
        mechanism_ref_date: "",
        sip_domain: "sip.netgsm.com.tr",
        sip_username: "",
        has_sip_password: false,
        has_webhook_secret: false,
        clinic_phone_e164: "+902165550101",
        transfer_phone_e164: "+905325550100",
        kvkk_disclosure_text: "Merhaba, yapay zeka klinik asistanına bağlandınız. Görüşmemiz hizmet kalitesi ve KVKK kapsamında kayıt altına alınmaktadır. İnsan resepsiyona bağlanmak için sıfıra basabilirsiniz.",
        active: false,
      },
      pmsLogs: [
        { id: 1, provider: "medicasimple", event_type: "patient.upserted", entity_type: "patient", local_id: 1, patient_id: 1, patient_name: "Ayşe Demir", patient_code: "#H-1001", owner: "Sistem", status: "synced", attempts: 1, last_error: "", created_at: atDay(0, 9, 15), updated_at: atDay(0, 9, 15) },
        { id: 2, provider: "medicasimple", event_type: "appointment.synced", entity_type: "appointment", local_id: 11, patient_id: 1, patient_name: "Ayşe Demir", patient_code: "#H-1001", owner: "Sekreter", status: "synced", attempts: 1, last_error: "", created_at: atDay(0, 9, 30), updated_at: atDay(0, 9, 30) },
        { id: 3, provider: "medicasimple", event_type: "treatment.planned", entity_type: "odontogram", local_id: 502, patient_id: 3, patient_name: "Zeynep Arslan", patient_code: "#H-1003", owner: "Dt. Ahmet", status: "pending", attempts: 0, last_error: "", created_at: atDay(0, 10, 5), updated_at: atDay(0, 10, 5) },
        { id: 4, provider: "medicasimple", event_type: "invoice.export", entity_type: "payment", local_id: 1301, patient_id: 4, patient_name: "Oliver Bennett", patient_code: "#H-1004", owner: "Sistem", status: "dead", attempts: 3, last_error: "Uzak sunucu zaman aşımı (demo)", created_at: atDay(0, 8, 45), updated_at: atDay(0, 9, 0) },
      ],
      voiceCalls: [
        { id: 1, provider: "livekit", status: "completed", transferred_to_human: false, duration_sec: 74, summary: "Örnek Demo Çağrı (TR LiveKit): Arayan 2 faktörlü doğum tarihi ile doğrulandı; randevu atomik olarak yeniden planlandı (rescheduled_by_patient).", created_at: atDay(0, 9, 45) },
        { id: 2, provider: "livekit", status: "transferred", transferred_to_human: true, duration_sec: 42, summary: "Örnek Demo Çağrı: Şiddetli ağrı beyanı — insan sekretere aktarıldı.", created_at: atDay(-1, 16, 10) },
      ],
    },
    messages: {
      1: [
        { id: 801, direction: "in", body: "Merhaba, bugünkü 10:00 implant kontrolümü onaylıyorum.", layer: null, intent: "confirm", created_at: atDay(0, 8, 15) },
        { id: 802, direction: "out", body: "Randevunuz onaylandı. Kliniğimizde görüşmek üzere sağlıklı günler dileriz.", layer: "L1-kural", intent: "randevu_onay", created_at: atDay(0, 8, 15) },
      ],
      2: [
        { id: 807, direction: "in", body: "11:00 kanal tedavisi 2. seansım için yoldayım.", layer: null, intent: "confirm", created_at: atDay(0, 10, 35) },
        { id: 808, direction: "out", body: "Teşekkürler Mehmet Bey, Dt. Selin Karahan Koltuk 2'de sizi bekliyor.", layer: "L1-kural", intent: "randevu_onay", created_at: atDay(0, 10, 36) },
      ],
      4: [
        { id: 803, direction: "in", body: "Hi, is my 15:00 consultation confirmed?", layer: null, intent: "appointment_check", created_at: atDay(0, 9, 40) },
        { id: 804, direction: "out", body: "Hello! Your consultation at 15:00 today is confirmed. We look forward to welcoming you.", layer: "L2-sablon", intent: "randevu_onay", created_at: atDay(0, 9, 40) },
      ],
      3: [
        { id: 805, direction: "in", body: "Zirkonyum provam için saat 13:30 uygun mu?", layer: null, intent: "randevu", created_at: atDay(0, 10, 10) },
        { id: 806, direction: "out", body: "Evet, 13:30 randevunuz koltuk 1 için hazırdır.", layer: "L1-kural", intent: "randevu_onay", created_at: atDay(0, 10, 10) },
      ],
      5: [
        { id: 809, direction: "in", body: "Merhaba, kontrol randevumu haftaya alabilir miyiz?", layer: null, intent: "randevu", created_at: atDay(-2, 11, 0) },
        { id: 810, direction: "out", body: "Son gelen mesajın üzerinden 24 saat geçtiği için serbest yanıt engellendi.", layer: "L2-sablon", intent: "window_guard", delivery_status: "FAILED", delivery_error: "131047: window_closed", created_at: atDay(-1, 14, 0) },
      ],
    },
    alerts: [
      { id: 901, severity: "HIGH", kind: "allergy", title: "Alerji & Post-op", detail: "Ayşe Demir — Penisilin alerjisi, 24 sa kontrolü", patient_id: 1, created_at: atDay(0, 9, 0), acked: false },
      { id: 902, severity: "WARN", kind: "delay", title: "Koltuk K-2", detail: "Mehmet Kaya — kanal tedavisi 10 dk uzadı", patient_id: 2, created_at: atDay(0, 10, 45), acked: false },
      { id: 903, severity: "INFO", kind: "stock", title: "Kritik Stok", detail: "Nanohibrit Kompozit A2: 3 şırınga (min: 5)", patient_id: null, created_at: atDay(0, 8, 30), acked: false },
    ],
    waitlist: [
      { id: 951, patient_id: 7, patient: "Canan Öztürk", treatment: "Acil Ağrı Muayenesi", priority: "urgent", status: "arrived", doctor_name: "Dt. Selin Karahan", chair: "2", priority_score: 94, wait_min: 14, arrived_at: new Date(Date.now() - 14 * 60000).toISOString(), earliest: atDay(0, 9, 45), created_at: new Date(Date.now() - 25 * 60000).toISOString() },
      { id: 952, patient_id: 3, patient: "Zeynep Arslan", treatment: "Zirkonyum Prova", priority: "high", status: "arrived", doctor_name: "Dt. Ahmet Yılmaz", chair: "1", priority_score: 82, wait_min: 9, arrived_at: new Date(Date.now() - 9 * 60000).toISOString(), earliest: atDay(0, 10, 0), created_at: new Date(Date.now() - 20 * 60000).toISOString() },
      { id: 953, patient_id: 4, patient: "Oliver Bennett", treatment: "Implant Consult", priority: "normal", status: "waiting", doctor_name: "Dt. Selin Karahan", chair: "2", priority_score: 70, wait_min: 5, arrived_at: null, earliest: atDay(0, 10, 15), created_at: new Date(Date.now() - 5 * 60000).toISOString() },
    ],
    templates: [
      { id: 1, name: "appointment_reminder", category: "UTILITY", lang: "tr", status: "APPROVED", body: "Sayın hastamız, {{1}} tarihli saat {{2}} randevunuzu hatırlatırız." },
      { id: 2, name: "postop_2h", category: "UTILITY", lang: "tr", status: "APPROVED", body: "Geçmiş olsun. {{1}} sonrası ilk 2 saat durumunuzu paylaşabilirsiniz." },
      { id: 3, name: "plan_followup", category: "UTILITY", lang: "tr", status: "APPROVED", body: "Kliniğimizde oluşturulan tedavi planınız hakkında bilgi almak isterseniz yazabilirsiniz." },
    ],
    inventory: [
      { id: 1001, name: "Titanyum İmplant 4.0×10mm", sku: "IMP-4010", unit: "adet", qty: 14, min_qty: 5, low: false, unit_cost: 4200, unit_cost_kurus: 420000, value: 58800, lot_no: "LOT-2026-A4", lot_number: "LOT-2026-A4", expiry_date: "2028-06-30", category: "İmplant" },
      { id: 1002, name: "Nanohibrit Kompozit A2", sku: "KMP-A2", unit: "şırınga", qty: 3, min_qty: 5, low: true, unit_cost: 850, unit_cost_kurus: 85000, value: 2550, lot_no: "LOT-2026-K9", lot_number: "LOT-2026-K9", expiry_date: "2027-03-15", category: "Dolgu" },
      { id: 1003, name: "Steril Nitril Eldiven (M)", sku: "ELD-M", unit: "kutu", qty: 28, min_qty: 10, low: false, unit_cost: 145, unit_cost_kurus: 14500, value: 4060, lot_no: "LOT-2026-E1", lot_number: "LOT-2026-E1", expiry_date: "2028-12-31", category: "Sarf" },
    ],
    labOrders: [
      { id: 1101, patient_id: 3, patient: "Zeynep Arslan", patient_name: "Zeynep Arslan", lab_name: "Anadolu Dental Lab", work_type: "Zirkonyum 3 Üye Kron", procedure_type: "Zirkonyum 3 Üye Kron", shade_color: "A1", status: "sent", is_delayed: false, sent_date: todayYmd, due_date: todayYmd, cost: 4800, cost_kurus: 480000, tooth_fdi: "11-12-13" },
      { id: 1102, patient_id: 1, patient: "Ayşe Demir", patient_name: "Ayşe Demir", lab_name: "Anadolu Dental Lab", work_type: "İmplant Abutment", procedure_type: "İmplant Abutment", shade_color: "A2", status: "delivered", is_delayed: false, sent_date: todayYmd, due_date: todayYmd, cost: 3200, cost_kurus: 320000, tooth_fdi: "36" },
      { id: 1103, patient_id: 4, patient: "Oliver Bennett", patient_name: "Oliver Bennett", lab_name: "Estetik Seramik Lab", work_type: "Porselen Laminate", procedure_type: "Porselen Laminate", shade_color: "BL2", status: "rehearsal", is_delayed: false, sent_date: todayYmd, due_date: todayYmd, cost: 6500, cost_kurus: 650000, tooth_fdi: "21-22" },
    ],
    implants: [
      { id: 1201, patient_id: 1, patient: "Ayşe Demir", patient_name: "Ayşe Demir", tooth_fdi: 36, brand: "Straumann", model: "BLX 4.0×10", lot_no: "LOT-2026-A4", lot_number: "LOT-2026-A4", serial_no: "SN-99104", serial_number: "SN-99104", expiry_date: "2028-06-30", uts_barcode: "8699000123456", uts_notification_status: "not_connected_prepared", placed_at: todayYmd },
      { id: 1202, patient_id: 4, patient: "Oliver Bennett", patient_name: "Oliver Bennett", tooth_fdi: 46, brand: "Nobel Biocare", model: "Active 4.3×11.5", lot_no: "LOT-2026-N8", lot_number: "LOT-2026-N8", serial_no: "SN-44821", serial_number: "SN-44821", expiry_date: "2028-11-15", uts_barcode: "8699000654321", uts_notification_status: "not_connected_prepared", placed_at: todayYmd },
    ],
    payments: [
      { id: 1301, patient_id: 1, patient: "Ayşe Demir", amount: 18500, method: "POS", note: "İmplant 1. taksit", created_at: atDay(0, 10, 30) },
      { id: 1302, patient_id: 2, patient: "Mehmet Kaya", amount: 6500, method: "CASH", note: "Kanal tedavisi", created_at: atDay(0, 11, 45) },
      { id: 1303, patient_id: 3, patient: "Zeynep Arslan", amount: 14000, method: "IBAN", note: "Zirkonyum ön ödeme", created_at: atDay(-1, 15, 0) },
    ],
    closings: [{ id: 1401, closing_date: todayYmd, opening_balance: 5000, cash_in: 6500, card_in: 18500, bank_in: 14000, closing_balance: 11500, physical_counted: 11500, diff: 0, closed_by_name: "Dt. Ahmet Yılmaz" }],
    expenses: [
      { id: 1601, category: "Laboratuvar", description: "Anadolu Dental Lab hakediş", amount: 4800, method: "havale", paid_at: atDay(0, 11, 0), supplier_name: "Anadolu Dental Lab" },
      { id: 1602, category: "Sarf", description: "Kompozit ve steril eldiven alımı", amount: 2450, method: "kart", paid_at: atDay(-1, 14, 0), supplier_name: "Medikal Depo A.Ş." },
    ],
    ussQueue: [
      { id: 1701, patient_id: 1, payload_type: "islem", status: "NOT_CONFIGURED", created_at: atDay(0, 10, 20) },
    ],
    consents: {},
    installments: {},
    unknownClasses: [],
    capTokens: [],
    audit: [
      { id: 2001, ts: atDay(0, 9, 55), actor: "demo@klinik.example", action: "appointment.confirm", target: "appointment:11", meta: '{"channel":"wa"}', hash: "8a4f2c19e0" },
      { id: 2002, ts: atDay(0, 10, 30), actor: "demo@klinik.example", action: "payment.record", target: "patient:1", meta: '{"method":"POS","amount_try":18500}', hash: "3b7d9e41c2" },
      { id: 2003, ts: atDay(0, 11, 10), actor: "hekim@klinik.example", action: "odontogram.update", target: "patient:2", meta: '{"tooth":46}', hash: "9f1a6b88d4" },
    ],
    settings: {
      id: 1,
      name: "Örnek Diş Polikliniği (Demo)",
      legal_name: "Örnek Ağız ve Diş Sağlığı Ltd.",
      slug: "ornek-demo",
      city: "İstanbul",
      address: "Örnek Cad. No:10 Kadıköy (Demo)",
      phone: "+90 216 555 01 01",
      chairs: 5,
      work_minutes: 600,
      slot_step_min: 15,
      buffer_min: 5,
      default_lang: "tr",
      forfeit_deposit_on_noshow: true,
      working_hours_json: JSON.stringify({ mon_fri: ["09:00", "19:00"], sat: ["09:00", "15:00"], sun: null }),
      data_residency_label: "Türkiye · PostgreSQL 17 (Demo Ön İzleme)",
      pilot_min_l2_enabled: false,
      wa_phone_id: "DEMO_DRY_RUN",
      ig_handle: "@ornek_demo",
      google_review_url: "",
      autopilot_name: "DentaCore Asistan",
      ai_custom_rules_json: JSON.stringify({ tone: "profesyonel", share_price_ranges: true, custom_instructions: "Randevudan 15 dk önce klinikte olmayı hatırlat." }),
    },
  };
  state.integrations.sms = { provider: "netgsm", sender_title: "DENTACORE", username: "", has_api_key: false, iys_brand_code: "", active: false, status: "not_configured" };

  // 10.000 - 100.000 hasta stres testi destegi (?stress=10000)
  try {
    const stressN = Math.min(100000, Math.max(0, Number(new URLSearchParams(window.location.search || "").get("stress") || 0)));
    if (stressN > state.patients.length) {
      const fNames = ["Ahmet", "Mehmet", "Ayşe", "Fatma", "Zeynep", "Emre", "Burak", "Selin", "Deniz", "Ceren", "Can", "Ece", "Murat", "Elif", "Kerem", "Buse"];
      const lNames = ["Yılmaz", "Kaya", "Demir", "Çelik", "Şahin", "Yıldız", "Arslan", "Öztürk", "Aydın", "Özdemir", "Koç", "Kurt", "Aslan", "Çetin", "Kara", "Aksoy"];
      const cities = ["İstanbul / Kadıköy", "İstanbul / Beşiktaş", "Ankara / Çankaya", "İzmir / Karşıyaka", "Bursa / Nilüfer"];
      for (let i = state.patients.length + 1; i <= stressN; i += 1) {
        const nm = `${fNames[i % fNames.length]} ${lNames[(i * 7) % lNames.length]} #${i}`;
        state.patients.push({
          id: i, name: nm, display_name: nm, birth_date: `19${70 + (i % 35)}-0${1 + (i % 9)}-${10 + (i % 18)}`,
          lang: "tr", channel: i % 3 === 0 ? "ig" : "wa", active: i % 19 !== 0,
          raw_phone: `+9053${String(10000000 + i).slice(-8)}`, phone: `+90 5** *** ${String(i).padStart(4, "0").slice(-4)}`,
          email: `hasta${i}@ornek.test`, city: cities[i % cities.length], balance: (i % 5 === 0) ? (i % 12) * 500 : 0,
          red_flag: i % 41 === 0, created_at: atDay(-(i % 120), 10), last_appt: null,
        });
      }
      state.nextId = Math.max(state.nextId, stressN + 1000);
    }
  } catch {}

  const jsonResp = (data, status = 200) => new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
  const textResp = (txt, mime = "text/plain; charset=utf-8") => new Response(txt, {
    status: 200,
    headers: { "Content-Type": mime },
  });

  const parseBody = (init) => {
    if (!init || !init.body) return {};
    if (typeof FormData !== "undefined" && init.body instanceof FormData) return { _formData: init.body };
    try { return typeof init.body === "string" ? JSON.parse(init.body) : {}; } catch { return {}; }
  };

  function buildIntegrationsOverview() {
    const pms = state.integrations.pms;
    const wa = state.integrations.meta.whatsapp;
    const ig = state.integrations.meta.instagram;
    const vc = state.integrations.voice;
    const sms = state.integrations.sms;
    const pmsSt = !pms.enabled ? "disabled" : (pms.last_verified_at ? "verified" : (pms.base_url && (pms.has_api_key || pms.has_webhook_secret) ? "configured" : "queued_only"));
    const waSt = wa.active && wa.last_verified_at ? "verified" : (wa.active && wa.external_account_id ? "configured" : "not_configured");
    const igSt = ig.active && ig.last_verified_at ? "verified" : (ig.active && ig.external_account_id ? "configured" : "not_configured");
    const vcSt = vc.active && vc.voice_provider !== "disabled" && vc.sip_domain ? "configured" : "disabled";
    return {
      clinic_id: 1,
      cards: [
        { id: "medicasimple", category: "clinical", title: "MedicaSimple / PMS Köprüsü", subtitle: "Resmi REST API adaptörü, imzalı webhook ve CSV/iCal çift yönlü senkron", status: pmsSt, mode: pms.mode, last_sync_at: pms.last_sync_at, last_verified_at: pms.last_verified_at },
        { id: "whatsapp", category: "messaging", title: "WhatsApp Business", subtitle: "Cloud API, Coexistence ve 24 sa konuşan AI", status: waSt, coexistence_enabled: wa.coexistence_enabled, ai_auto_reply_enabled: wa.ai_auto_reply_enabled, templates_approved: wa.default_templates_approved, last_verified_at: wa.last_verified_at },
        { id: "instagram", category: "messaging", title: "Instagram (Meta)", subtitle: "DM ve konuşan AI randevu", status: igSt, ai_auto_reply_enabled: ig.ai_auto_reply_enabled, last_verified_at: ig.last_verified_at },
        { id: "conversational_ai", category: "messaging", title: "Konuşan Yapay Zeka", subtitle: "24 sa penceresi doğal Türkçe yanıtlama ve canlı takvim", status: (wa.ai_auto_reply_enabled || ig.ai_auto_reply_enabled) ? "local_engine" : "disabled" },
        { id: "voice_ai", category: "voice", title: "Sesli AI Resepsiyonist", subtitle: "Netgsm/Verimor SIP (TR LiveKit veya KVKK m.9 mekanizması ile açılır)", status: vcSt, voice_provider: vc.voice_provider, cross_border_mechanism: vc.cross_border_mechanism, total_calls: state.integrations.voiceCalls.length, handoffs: 1 },
        { id: "sms", category: "messaging", title: "SMS", subtitle: "Randevu ve güvenlik bildirim SMS (Netgsm / İleti Merkezi / Mutlucell)", status: sms.status || "not_configured" },
        { id: "pacs_dicom", category: "radiology", title: "Röntgen / DICOM Karantina", subtitle: "Yerel şifreli medya yükleme ve karantina", status: "local_only" },
        { id: "local_cash_csv", category: "billing", title: "Yerel Kasa & CSV Dışa Aktarım", subtitle: "Kasa defteri, tahsilat takibi ve UTF-8 BOM CSV dışa aktarım", status: "local_only" },
        { id: "local_consent_pdf", category: "documents", title: "Yerel Dijital Onam & PDF", subtitle: "BSD ReportLab Türkçe PDF onam ve hasta belge arşivi", status: "local_only" },
      ],
      toggles: {
        medicasimple_sync: Boolean(pms.enabled && pms.sync_patients && pms.sync_appointments),
        auto_pdf_enabled: Boolean(pms.auto_pdf_enabled),
        ai_auto_reply_wa: Boolean(wa.ai_auto_reply_enabled),
        voice_ai_enabled: Boolean(vc.active && vc.voice_provider !== "disabled"),
        templates_approved: Boolean(wa.default_templates_approved),
      },
      api_panel: {
        public_url_configured: false,
        api_key_masked: pms.has_api_key ? `••••••••${pms.api_key_tail || "demo"}` : "Henüz tanımlanmadı",
        has_webhook_secret: Boolean(pms.has_webhook_secret),
        webhook_url: "",
        voice_webhook_url: "",
        ical_export_url: "/api/v1/integrations/pms/calendar.ics",
        csv_export_url: "/api/v1/integrations/pms/export.csv",
      },
      sync_stats: {
        synced: state.integrations.pmsLogs.filter((x) => x.status === "synced").length,
        pending: state.integrations.pmsLogs.filter((x) => x.status === "pending").length,
        dead: state.integrations.pmsLogs.filter((x) => x.status === "dead").length,
      },
    };
  }

  // ---- V11 Klinik Anamnez, 16-Kural Etkilesim Motoru ve 8 TDB Dijital Onam Demo Verisi ----
  const demoBaseUrl = (() => {
    try {
      const u = new URL(".", window.location.href);
      return u.href.endsWith("/") ? u.href : `${u.href}/`;
    } catch {
      return `${window.location.origin}/`;
    }
  })();

  const V11_TDB_TEMPLATES = [
    { code: "genel_muayene", title: "Genel Muayene & Radyografi Onamı" },
    { code: "implant", title: "Dental İmplant Cerrahisi Onamı" },
    { code: "endodonti_kanal", title: "Endodonti (Kanal Tedavisi) Onamı" },
    { code: "cerrahi_cekim", title: "Diş Çekimi & 20 Yaş Cerrahisi Onamı" },
    { code: "ortodonti", title: "Ortodontik Tedavi Onamı" },
    { code: "protez_kuron", title: "Protez, Kuron & Köprü Onamı" },
    { code: "periodontoloji", title: "Periodontal Tedavi Onamı" },
    { code: "estetik_beyazlatma", title: "Estetik & Beyazlatma Onamı" },
  ];

  const V11_QUICK_FLAGS = {
    ANTICOAGULANT_BLEEDING: { target: "meds", entry: { name: "Kan Sulandırıcı / Antikoagülan (Bildirilen)", rule_code: "ANTICOAGULANT_BLEEDING" } },
    PENICILLIN_ALLERGY: { target: "algs", entry: { substance: "Penisilin / Antibiyotik Alerjisi", severity: "severe", rule_code: "PENICILLIN_ALLERGY" } },
    MRONJ_RISK: { target: "meds", entry: { name: "Bifosfonat / Prolia (Kemik İlacı)", rule_code: "MRONJ_RISK" } },
    SYSTEMIC_HEALING_BLEEDING: { target: "conds", entry: { name: "Diyabet / Sistemik Hastalık", rule_code: "SYSTEMIC_HEALING_BLEEDING" } },
    IE_PROPHYLAXIS_RISK: { target: "conds", entry: { name: "Yapay Kalp Kapağı / Kalp Pili / Stent", rule_code: "IE_PROPHYLAXIS_RISK", rule_codes: ["IE_PROPHYLAXIS_RISK", "CARDIAC_DEVICE_CORONARY_RISK"] } },
    PREGNANCY_PRECAUTION: { target: "sf", entry: { pregnant: true } },
    GLP1_SEDATION_RISK: { target: "meds", entry: { name: "GLP-1 / Ozempic / Mounjaro", rule_code: "GLP1_SEDATION_RISK" } },
  };

  const V11_RULES = [
    { code: "ANTICOAGULANT_BLEEDING", severity: "critical", corpora: ["meds", "raw"], kw: ["eliquis", "coumadin", "warfarin", "xarelto", "plavix", "coraspin", "aspirin", "kan sulandirici", "antikoagulan"], title: "Kan Sulandırıcı / Kanama Riski", guidance: "İşlem öncesi INR <=4.0 kontrolü; hekim onayı olmadan ilacı kesmeyin; lokal hemostaz (sütür, traneksamik asit) hazırlayın." },
    { code: "MRONJ_RISK", severity: "critical", corpora: ["meds", "raw"], kw: ["prolia", "fosamax", "zometa", "denosumab", "bifosfonat", "bisfosfonat", "kemik ilaci"], title: "MRONJ (Çene Kemiği Nekrozu) Riski", guidance: "AAOMS 2022 protokolü: cerrahi/çekim öncesi reçete eden hekimle konsültasyon ve ilaç tatili/zamanlama değerlendirmesi yapın." },
    { code: "PENICILLIN_ALLERGY", severity: "critical", corpora: ["algs", "raw"], kw: ["penisilin", "amoksisilin", "augmentin"], title: "Penisilin / Beta-Laktam Alerjisi", guidance: "Penisilin ve amoksisilin grubu KONTRAENDİKEDİR; güvenli alternatif antibiyotik protokolü seçin." },
    { code: "NSAID_ALLERGY", severity: "high", corpora: ["algs"], kw: ["aspirin", "ibuprofen", "naproksen", "diklofenak", "nsaid", "agri kesici"], title: "NSAID / Ağrı Kesici Alerjisi", guidance: "NSAID analjeziklerden kaçının; alternatif ağrı kontrolü (parasetamol vb.) planlayın." },
    { code: "LATEX_ALLERGY", severity: "critical", corpora: ["algs", "raw"], kw: ["lateks", "latex"], title: "Lateks Alerjisi (Anafilaksi Riski)", guidance: "Nitril eldiven, lateks-free rubber dam ve lateks içermeyen anestezi kartuşu hazırlayın." },
    { code: "LOCAL_ANESTHETIC_ALLERGY", severity: "critical", corpora: ["algs", "raw"], kw: ["lokal anestezi", "lidokain", "artikain", "ultracain"], title: "Lokal Anestezik Alerjisi", guidance: "İşlem öncesi allerji testi ve koruyucusuz/farklı grup anestezik seçimi yapın." },
    { code: "IODINE_CLINDAMYCIN_ALLERGY", severity: "high", corpora: ["algs", "raw"], kw: ["iyot", "batikon", "klindamisin"], title: "İyot / Klindamisin Alerjisi", guidance: "İyotlu antiseptik (povidon iyot) veya klindamisin kullanmayın; klorheksidin tercih edin." },
    { code: "IE_PROPHYLAXIS_RISK", severity: "critical", corpora: ["conds", "raw"], kw: ["yapay kalp kapagi", "protez kapak", "endokardit", "kapak hastaligi"], title: "Enfektif Endokardit Profilaksisi Riski", guidance: "AHA/ESC kılavuzuna göre invaziv işlem öncesi antibiyotik profilaksisi ve kardiyoloji onayı değerlendirin." },
    { code: "CARDIAC_DEVICE_CORONARY_RISK", severity: "high", corpora: ["conds", "raw"], kw: ["kalp pili", "pacemaker", "stent", "koroner", "bypass"], title: "Kalp Pili / Koroner Stent Riski", guidance: "Ultrasonik kavitron / elektrocerrahi kullanımında cihaz etkileşimini ve ikili antiplatelet rejimini değerlendirin." },
    { code: "SYSTEMIC_HEALING_BLEEDING", severity: "high", corpora: ["conds", "raw"], kw: ["diyabet", "seker hastaligi", "hipertansiyon", "astim", "epilepsi", "kanama bozuklugu", "hemofili"], title: "Sistemik Hastalık / İyileşme Riski", guidance: "Güncel HbA1c, kan basıncı ve stres azaltma protokolü ile sabah randevusu planlayın." },
    { code: "GLP1_SEDATION_RISK", severity: "high", corpora: ["meds", "raw"], kw: ["ozempic", "mounjaro", "wegovy", "semaglutid", "glp-1", "glp1"], title: "GLP-1 Agonisti / Sedasyon Aspirasyon Riski", guidance: "ASA 2023-2024: sedasyon/genel anestezi öncesi gecikmiş mide boşalması ve açlık süresi protokolünü uygulayın." },
    { code: "HEAD_NECK_RADIATION_ORN", severity: "critical", corpora: ["conds", "raw"], kw: ["radyoterapi", "isin tedavisi", "bas boyun"], title: "Baş-Boyun Radyoterapisi (ORN Riski)", guidance: "Osteoradyonekroz riski: atravmatik yaklaşım ve radyasyon onkolojisi konsültasyonu zorunludur." },
    { code: "IMMUNOSUPPRESSION_CHEMO_RISK", severity: "critical", corpora: ["conds", "meds", "raw"], kw: ["kemoterapi", "immunsupres", "kortizon", "steroid"], title: "İmmünsüpresyon / Kemoterapi Riski", guidance: "Mutlak nötrofil ve trombosit sayımı ile onkoloji onayı olmadan invaziv işlem yapmayın." },
    { code: "EPINEPHRINE_INTERACTION", severity: "high", corpora: ["meds", "raw"], kw: ["dideral", "propranolol", "beta bloker", "beta-bloker"], title: "Non-Selektif Beta-Bloker / Epinefrin Etkileşimi", guidance: "Adrenalinli lokal anestezik dozunu kısıtlayın (<=0.04 mg) veya adrenalinsiz kartuş tercih edin." },
    { code: "SEROTONIN_TRAMADOL_RISK", severity: "moderate", corpora: ["meds", "raw"], kw: ["cipralex", "prozac", "lustral", "ssri", "antidepresan"], title: "SSRI / Tramadol & Kanama Etkileşimi", guidance: "Tramadol reçete etmeyin (serotonin sendromu riski); NSAID + SSRI kanama riskini izleyin." },
    { code: "PREGNANCY_PRECAUTION", severity: "high", corpora: ["conds", "raw"], kw: ["hamile", "gebe", "emzir"], title: "Gebelik / Emzirme Önlemi", guidance: "Elektif radyografi ve cerrahiyi 2. trimestere erteleyin; gebelikte güvenli anestezik ve analjezik seçin." },
  ];

  function trFoldDemo(s) {
    return String(s || "")
      .replace(/[Çç]/g, "c").replace(/[Ğğ]/g, "g").replace(/[İIı]/g, "i")
      .replace(/[Öö]/g, "o").replace(/[Şş]/g, "s").replace(/[Üü]/g, "u")
      .toLowerCase().trim();
  }

  function detectDemoInteractions(prof) {
    const explicit = new Set();
    const collect = (arr) => {
      const out = [];
      (arr || []).forEach((it) => {
        if (typeof it === "string") { out.push(trFoldDemo(it)); return; }
        if (it && it.rule_code) explicit.add(it.rule_code);
        if (it && Array.isArray(it.rule_codes)) it.rule_codes.forEach((c) => explicit.add(c));
        const txt = trFoldDemo((it && (it.name || it.substance || it.label)) || "");
        if (txt && txt !== "yok") out.push(txt);
      });
      return out.join(" , ");
    };
    const medsTxt = collect(prof.medications);
    const condsTxt = collect(prof.conditions);
    const algsTxt = collect(prof.allergies);
    const rawTxt = trFoldDemo(prof.clinical_notes || "");
    if (prof.special_flags && prof.special_flags.pregnant) explicit.add("PREGNANCY_PRECAUTION");

    const hits = [];
    V11_RULES.forEach((r) => {
      let matched = explicit.has(r.code);
      if (!matched) {
        const hay = [
          r.corpora.includes("meds") ? medsTxt : "",
          r.corpora.includes("conds") ? condsTxt : "",
          r.corpora.includes("algs") ? algsTxt : "",
          r.corpora.includes("raw") ? rawTxt : "",
        ].join(" ");
        matched = r.kw.some((k) => hay.includes(k));
      }
      if (matched) {
        hits.push({ code: r.code, severity: r.severity, title: r.title, guidance: r.guidance });
      }
    });
    return hits;
  }

  function inferDemoConsentCode(hint) {
    const t = trFoldDemo(hint);
    if (!t) return "genel_muayene";
    if (/rontgen|film|panoramik|tomografi/.test(t)) return null;
    if (/implant|all-on|sinus/.test(t)) return "implant";
    if (/kanal|endodonti/.test(t)) return "endodonti_kanal";
    if (/cekim|20 yas|gomulu|cerrahi/.test(t)) return "cerrahi_cekim";
    if (/ortodonti|tel|plak/.test(t)) return "ortodonti";
    if (/kuron|zirkonyum|protez|kopru/.test(t)) return "protez_kuron";
    if (/dis tasi|periodon|kuretaj|dis eti/.test(t)) return "periodontoloji";
    if (/beyazlatma|estetik|lamina|bonding/.test(t)) return "estetik_beyazlatma";
    return "genel_muayene";
  }

  state.medicalProfiles = {
    1: {
      exists: true, version: 3, asa_class: "ASA_II",
      conditions: [{ name: "Diyabet Tip 2", rule_code: "SYSTEMIC_HEALING_BLEEDING" }],
      medications: [
        { name: "Eliquis", dose: "5mg 2x1", rule_code: "ANTICOAGULANT_BLEEDING" },
        { name: "Prolia", dose: "60mg / 6 ay", rule_code: "MRONJ_RISK" },
      ],
      allergies: [{ substance: "Penisilin", severity: "severe", rule_code: "PENICILLIN_ALLERGY" }],
      special_flags: { pregnant: false, smoking: false },
      clinical_notes: "HbA1c %6.8 (2026-11). Son Prolia dozu 4 ay önce; kardiyoloji konsültasyonu mevcut.",
      verified_by: 1, verified_at: atDay(-2, 10, 15), updated_at: atDay(-2, 10, 15),
    },
    2: {
      exists: true, version: 1, asa_class: "ASA_II",
      conditions: [{ name: "Hipertansiyon", rule_code: "SYSTEMIC_HEALING_BLEEDING" }],
      medications: [{ name: "Dideral", dose: "40mg 1x1", rule_code: "EPINEPHRINE_INTERACTION" }],
      allergies: [],
      special_flags: { pregnant: false, smoking: false },
      clinical_notes: "Tansiyon 130/80 mmHg kontrol altında. Adrenalinsiz lokal anestezik tercih edilir.",
      verified_by: 1, verified_at: atDay(-5, 14, 0), updated_at: atDay(-5, 14, 0),
    },
    3: {
      exists: true, version: 1, asa_class: "ASA_I",
      conditions: [], medications: [], allergies: [],
      special_flags: { pregnant: false, smoking: false },
      clinical_notes: "Bilinen kronik hastalık veya ilaç kullanımı yok.",
      verified_by: 1, verified_at: atDay(-7, 11, 30), updated_at: atDay(-7, 11, 30),
    },
  };

  state.intakeProposals = {
    1: [
      {
        id: 901,
        source: "whatsapp_ai",
        status: "pending",
        detected_flags: ["GLP1_SEDATION_RISK"],
        payload: { notes: "İmplant üst yapı kontrolü öncesi Ozempic 1mg kullanmaya başladım.", raw_text: "Ozempic 1mg kullanıyorum" },
        created_at: atDay(0, 8, 40),
      },
    ],
  };

  state.anamnesisHistory = {
    1: [
      { id: 401, signer_name: "Ayşe Demir", signed_at: atDay(-12, 9, 15), medications_text: "Eliquis 5mg, Prolia 60mg", red_flags: ["ANTICOAGULANT_BLEEDING", "MRONJ_RISK", "PENICILLIN_ALLERGY", "SYSTEMIC_HEALING_BLEEDING"] },
    ],
  };

  state.v11Consents = {
    1: [
      {
        id: 701,
        procedure_code: "implant",
        procedure_title: "Dental İmplant Cerrahisi Onamı",
        status: "signed",
        signer_name: "Ayşe Demir",
        signed_at: atDay(-10, 14, 20),
        created_at: atDay(-11, 16, 0),
        content_sha256: "9f84c2e1b7a304d8e2c1f6a9b30488e1",
        signed_pdf_url: makeDemoPdfBlobUrl("TDB Dental Implant Cerrahisi Imzali Onam", "Ayse Demir", "Hekim Dogrulamali | SHA-256 Muhurlu"),
      },
    ],
  };

  function buildMedProfilePayload(pid) {
    const raw = state.medicalProfiles[pid] || {
      exists: false, version: 0, asa_class: "UNKNOWN",
      conditions: [], medications: [], allergies: [],
      special_flags: { pregnant: false, smoking: false },
      clinical_notes: "", verified_by: null, verified_at: null, updated_at: null,
    };
    const interactions = detectDemoInteractions(raw);
    const red_flags = interactions.map((x) => x.code);
    const pat = state.patients.find((p) => p.id === pid);
    if (pat) pat.red_flag = red_flags.length > 0;
    return {
      ok: true,
      profile: { ...raw, red_flags, interactions, is_stale: false },
      anamnesis_history: state.anamnesisHistory[pid] || [],
      consents: state.v11Consents[pid] || [],
      templates: V11_TDB_TEMPLATES,
      intake_proposals: (state.intakeProposals[pid] || []).filter((pr) => pr.status === "pending"),
    };
  }

  function createDemoConsent(pid, procCode) {
    const pat = state.patients.find((p) => p.id === pid) || state.patients[0];
    const tpl = V11_TDB_TEMPLATES.find((t) => t.code === procCode) || V11_TDB_TEMPLATES[0];
    const id = ++state.nextId;
    const sign_url = `${demoBaseUrl}consent-demo.html?tpl=${encodeURIComponent(tpl.code)}&patient=${encodeURIComponent(pat.name)}&id=${id}`;
    const rec = {
      id,
      procedure_code: tpl.code,
      procedure_title: tpl.title,
      status: "pending",
      signer_name: null,
      signed_at: null,
      created_at: new Date().toISOString(),
      content_sha256: `v11demo${id}a9b8c7d6e5`,
      sign_url,
      signed_pdf_url: null,
    };
    const list = state.v11Consents[pid] || (state.v11Consents[pid] = []);
    list.unshift(rec);
    return rec;
  }

  function route(path, searchParams, method, body) {
    let m;
    if (path === "/auth/me") return jsonResp({ csrf: "demo-csrf-token", user: state.user, scope: "full", clinic: state.settings.name, clinic_id: 1, home_clinic_id: 1, idle_seconds: 3600 });
    if (path === "/auth/login") return jsonResp({ ok: true, csrf: "demo-csrf-token", scope: "full", user: state.user });
    if (path === "/auth/logout" || path === "/auth/sessions/revoke-all") return jsonResp({ ok: true, demo_note: "Demo oturumu yenilendi" });
    if (path === "/auth/totp/setup") return jsonResp({ secret: "DEMO-ONLY-TOTP", otpauth_uri: "otpauth://totp/DentaCore:demo", recovery_codes: ["DEMO-0001", "DEMO-0002", "DEMO-0003"] });
    if (path === "/auth/totp/enable") return jsonResp({ ok: true, recovery_codes: ["DEMO-0001", "DEMO-0002", "DEMO-0003"] });
    if (path.startsWith("/auth/webauthn/")) return jsonResp({ ok: false, detail: "Passkey / WebAuthn yalnızca canlı HTTPS sunucuda etkindir (demo önizleme)." }, 400);
    if (path === "/lead" || path === "/api/campaigns/track") return jsonResp({ ok: true, status: "DEMO_PREVIEW", message: "Demo modunda önizleme kaydedildi." });

    // ---- V11 Klinik Anamnez, Tibbi Profil, Oneri Kuyrugu & 8 TDB Dijital Onam Rotalari ----
    if (path === "/app/api/consent-templates" && method === "GET") {
      return jsonResp({ ok: true, templates: V11_TDB_TEMPLATES, quick_intake_flags: Object.keys(V11_QUICK_FLAGS) });
    }
    if ((m = path.match(/^\/app\/api\/patients\/(\d+)\/medical-profile$/))) {
      const pid = Number(m[1]);
      if (method === "PUT") {
        const cur = state.medicalProfiles[pid] || { exists: false, version: 0, asa_class: "UNKNOWN", conditions: [], medications: [], allergies: [], special_flags: {}, clinical_notes: "" };
        if (Number.isInteger(body.expected_version) && cur.exists && Number(body.expected_version) !== Number(cur.version)) {
          return jsonResp({ detail: `Tıbbi profil başka bir oturumda güncellendi (beklenen=${body.expected_version}, güncel=${cur.version})` }, 409);
        }
        const next = {
          exists: true,
          version: Number(cur.version || 0) + 1,
          asa_class: body.asa_class || cur.asa_class || "UNKNOWN",
          conditions: Array.isArray(body.conditions) ? body.conditions : (cur.conditions || []),
          medications: Array.isArray(body.medications) ? body.medications : (cur.medications || []),
          allergies: Array.isArray(body.allergies) ? body.allergies : (cur.allergies || []),
          special_flags: body.special_flags ? { ...(cur.special_flags || {}), ...body.special_flags } : (cur.special_flags || {}),
          clinical_notes: typeof body.clinical_notes === "string" ? body.clinical_notes : (cur.clinical_notes || ""),
          verified_by: null,
          verified_at: null,
          updated_at: new Date().toISOString(),
        };
        state.medicalProfiles[pid] = next;
        return jsonResp(buildMedProfilePayload(pid));
      }
      return jsonResp(buildMedProfilePayload(pid));
    }
    if ((m = path.match(/^\/app\/api\/patients\/(\d+)\/medical-profile\/verify$/)) && method === "POST") {
      const pid = Number(m[1]);
      const cur = state.medicalProfiles[pid];
      if (!cur || !cur.exists) return jsonResp({ detail: "Doğrulanacak tıbbi profil henüz oluşturulmadı" }, 404);
      if (Number.isInteger(body.expected_version) && Number(body.expected_version) !== Number(cur.version)) {
        return jsonResp({ detail: "Profil sürümü değişti; güncel veriyi inceleyin" }, 409);
      }
      cur.verified_by = 1;
      cur.verified_at = new Date().toISOString();
      return jsonResp(buildMedProfilePayload(pid));
    }
    if ((m = path.match(/^\/app\/api\/patients\/(\d+)\/intake-proposals\/(\d+)\/(apply|dismiss)$/))) {
      const pid = Number(m[1]);
      const propId = Number(m[2]);
      const action = m[3];
      const list = state.intakeProposals[pid] || [];
      const prop = list.find((x) => x.id === propId);
      if (!prop) return jsonResp({ detail: "Öneri bulunamadı" }, 404);
      if (prop.status !== "pending") return jsonResp({ detail: "Bu öneri zaten işlendi" }, 409);
      if (action === "dismiss") {
        prop.status = "dismissed";
        return jsonResp({ ok: true, status: "dismissed" });
      }
      prop.status = "applied";
      const cur = state.medicalProfiles[pid] || { exists: true, version: 0, asa_class: "UNKNOWN", conditions: [], medications: [], allergies: [], special_flags: {}, clinical_notes: "" };
      const noteText = String((prop.payload && (prop.payload.notes || prop.payload.raw_text)) || "").trim();
      cur.exists = true;
      cur.version = Number(cur.version || 0) + 1;
      cur.verified_by = null;
      cur.verified_at = null;
      if (noteText) {
        cur.clinical_notes = cur.clinical_notes ? `${cur.clinical_notes}\n[whatsapp_ai] ${noteText}` : `[whatsapp_ai] ${noteText}`;
        if (/ozempic|mounjaro|glp/i.test(noteText)) {
          cur.medications = [...(cur.medications || []), { name: "Ozempic 1mg (AI Bildirimi)", rule_code: "GLP1_SEDATION_RISK" }];
        } else if (/eliquis|coumadin|xarelto/i.test(noteText)) {
          cur.medications = [...(cur.medications || []), { name: "Eliquis (AI Bildirimi)", rule_code: "ANTICOAGULANT_BLEEDING" }];
        }
      }
      cur.updated_at = new Date().toISOString();
      state.medicalProfiles[pid] = cur;
      return jsonResp(buildMedProfilePayload(pid));
    }
    if ((m = path.match(/^\/app\/api\/patients\/(\d+)\/consents$/))) {
      const pid = Number(m[1]);
      if (method === "POST") {
        const code = body.procedure_code || inferDemoConsentCode(body.treatment_hint);
        if (!code) return jsonResp({ detail: "İşlem türü net değil; lütfen listeden seçin." }, 422);
        const rec = createDemoConsent(pid, code);
        return jsonResp({ ok: true, ...rec });
      }
      return jsonResp({ ok: true, consents: state.v11Consents[pid] || [] });
    }
    if ((m = path.match(/^\/app\/api\/patients\/(\d+)\/consents\/(\d+)\/revoke$/)) && method === "POST") {
      const pid = Number(m[1]);
      const cid = Number(m[2]);
      const list = state.v11Consents[pid] || [];
      const hit = list.find((c) => c.id === cid);
      if (!hit) return jsonResp({ detail: "Onam bulunamadı" }, 404);
      hit.status = "revoked";
      return jsonResp({ ok: true, id: cid, status: "revoked" });
    }
    if ((m = path.match(/^\/app\/api\/patients\/(\d+)\/anamnesis$/)) && method === "POST") {
      const pid = Number(m[1]);
      const pat = state.patients.find((p) => p.id === pid) || state.patients[0];
      const link = `${demoBaseUrl}anamnesis-demo.html?patient=${encodeURIComponent(pat.name)}&pid=${pid}`;
      return jsonResp({ ok: true, link, url: link });
    }

    // v7.0 Entegrasyon Merkezi
    if (path === "/api/v1/integrations/diagnostics" && method === "GET") {
      const pms = state.integrations.pms;
      const wa = state.integrations.meta.whatsapp;
      const ig = state.integrations.meta.instagram;
      const vc = state.integrations.voice;
      const sms = state.integrations.sms;
      return jsonResp({
        ok: true,
        clinic_id: 1,
        checked_at: new Date().toISOString(),
        total_latency_ms: 14.2,
        checks: [
          { id: "medicasimple", title: "MedicaSimple / PMS", ok: Boolean(pms.enabled && pms.base_url), status: pms.enabled ? "configured" : "disabled", latency_ms: 4.1, detail: "Anlık event uyandırma (<200 ms iç tetikleme + 2.0 sn emniyet taraması, devre kesici kapalı)" },
          { id: "whatsapp", title: "WhatsApp Cloud API", ok: Boolean(wa.active), status: wa.active ? "verified" : "not_configured", detail: wa.active ? "Canlı doğrulandı" : "Kuruluma hazır (BYO Meta WABA)" },
          { id: "instagram", title: "Instagram DM", ok: Boolean(ig.active), status: ig.active ? "verified" : "not_configured", detail: ig.active ? "Canlı doğrulandı" : "Kuruluma hazır (60 gün token yenileme)" },
          { id: "voice", title: "Sesli AI / Arama", ok: Boolean(vc.active && vc.voice_provider !== "disabled"), status: vc.active ? "configured" : "not_configured", detail: vc.active ? "Aktif" : "Pilotta kapalı (KVKK m.9 korumalı)" },
          { id: "sms", title: "BYO TR SMS", ok: Boolean(sms.active), status: sms.active ? "configured" : "not_configured", detail: sms.active ? "Aktif" : "Netgsm / İleti Merkezi / Mutlucell hazır" },
          { id: "omniroute", title: "OmniRoute / LLM Geçidi", ok: true, status: "local_only", latency_ms: 3.4, detail: "Demo önizleme (L1/L2 deterministik motor aktif)" },
          { id: "pdf_consent", title: "Elektronik Onam & PDF (BSD)", ok: true, status: "ready", latency_ms: 2.8, detail: "ReportLab DejaVuSans Türkçe + deterministik SHA-256" },
          { id: "radiology", title: "Röntgen / DICOM Karantina", ok: true, status: "local_only", latency_ms: 1.9, detail: "Fernet şifreli medya + magic-byte karantina" },
          { id: "local_kasa", title: "Yerel Kasa (Nakit/POS/IBAN)", ok: true, status: "ready", latency_ms: 1.2, detail: "3-kanallı kasa + UTF-8 BOM CSV" },
        ],
      });
    }
    if (path === "/api/v1/integrations/overview" && method === "GET") return jsonResp(buildIntegrationsOverview());
    if (path === "/api/v1/integrations/pms" && method === "GET") {
      const pms = state.integrations.pms;
      const prov = searchParams.get("provider") || pms.provider;
      const st = !pms.enabled ? "disabled" : (pms.last_verified_at ? "verified" : (pms.base_url && (pms.has_api_key || pms.has_webhook_secret) ? "configured" : "queued_only"));
      return jsonResp({ ...pms, provider: prov, status: st });
    }
    if (path === "/api/v1/integrations/pms" && method === "PUT") {
      const pms = state.integrations.pms;
      if (body.provider) pms.provider = body.provider;
      if (body.mode) pms.mode = body.mode;
      if (typeof body.base_url === "string") pms.base_url = body.base_url;
      if (body.clear_api_key) { pms.has_api_key = false; pms.api_key_tail = ""; }
      else if (body.api_key) { pms.has_api_key = true; pms.api_key_tail = String(body.api_key).slice(-4); }
      if (body.webhook_secret) pms.has_webhook_secret = true;
      ["sync_patients", "sync_appointments", "sync_treatments", "sync_invoices", "auto_pdf_enabled", "enabled"].forEach((k) => {
        if (typeof body[k] === "boolean") pms[k] = body[k];
      });
      return jsonResp({ ok: true, provider: pms.provider, mode: pms.mode, status: pms.enabled ? "configured" : "disabled" });
    }
    if (path === "/api/v1/integrations/pms/rotate-webhook-secret" && method === "POST") {
      const rand = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
      state.integrations.pms.has_webhook_secret = true;
      return jsonResp({ ok: true, provider: body.provider || "medicasimple", one_time_secret: `whsec_demo_${rand}`, masked: `••••••••${rand.slice(-4)}` });
    }
    if (path === "/api/v1/integrations/pms/test" && method === "POST") return jsonResp({ ok: true, provider: "medicasimple", status: "configured" });
    if (path === "/api/v1/integrations/pms/sync" && method === "POST") {
      const ev = { id: ++state.nextId, provider: body.provider || "medicasimple", event_type: "manual.batch_sync", entity_type: "patient", local_id: 1, status: "pending", attempts: 0, last_error: "", created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
      state.integrations.pmsLogs.unshift(ev);
      return jsonResp({ ok: true, queued: 1, provider: ev.provider });
    }
    if (path === "/api/v1/integrations/pms/export.csv") {
      const ent = String(searchParams.get("entity") || "patients").toLowerCase();
      if (ent === "appointments") {
        const csv = "\ufeffid,hasta,hekim,islem,koltuk,baslangic,sure_dk,durum\n" + state.appointments.map((a) => `${a.id},"${a.patient}","${a.doctor}","${a.treatment}","${a.chair}","${a.starts_at}",${a.duration_min},"${a.status}"`).join("\n");
        return textResp(csv, "text/csv; charset=utf-8");
      }
      if (ent === "treatments") {
        const rows = [];
        Object.entries(state.odontogram).forEach(([pid, recs]) => {
          const pat = state.patients.find((x) => x.id === Number(pid));
          (recs || []).forEach((r) => rows.push(`${r.id},"${pat ? pat.name : pid}",${r.tooth_fdi},"${r.surface || ""}","${r.procedure_name || r.procedure || ""}","${r.status}","${r.created_at || ""}"`));
        });
        return textResp("\ufeffid,hasta,dis_fdi,yuzey,islem,durum,tarih\n" + rows.join("\n"), "text/csv; charset=utf-8");
      }
      if (ent === "payments") {
        const csv = "\ufeffid,hasta,tutar_tl,kanal,aciklama,tarih\n" + state.payments.map((p) => `${p.id},"${p.patient}",${Number(p.amount || 0).toFixed(2)},"${p.method}","${p.note || ""}","${p.created_at}"`).join("\n");
        return textResp(csv, "text/csv; charset=utf-8");
      }
      const csv = "\ufeffid,hasta,telefon,sehir,bakiye_tl\n" + state.patients.slice(0, 50).map((p) => `${p.id},"${p.name}","${maskPhone(p.raw_phone || p.phone)}","${p.city || ""}",${Number(p.balance || 0).toFixed(2)}`).join("\n");
      return textResp(csv, "text/csv; charset=utf-8");
    }
    if (path === "/api/v1/integrations/pms/calendar.ics") {
      const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//DentaCore v9.0//TR", ...state.appointments.slice(0, 30).map((a) => `BEGIN:VEVENT\r\nUID:dc-${a.id}@demo\r\nSUMMARY:${a.patient} - ${a.treatment}\r\nEND:VEVENT`), "END:VCALENDAR"].join("\r\n");
      return textResp(ics, "text/calendar; charset=utf-8");
    }
    if (path === "/app/api/backup/status" && method === "GET") {
      return jsonResp({ ok: true, mode: "demo_preview", engine: "PostgreSQL 17 + pg_dump -Fc + Fernet + HMAC-SHA256", hmac_configured: true, pitr_enabled: false, last_backup_at: atDay(0, 3, 0), last_rpo_s: 0.466, last_rto_s: 1.981, backups: [{ id: "dc-demo-latest", created_at: atDay(0, 3, 0), size_bytes: 1090148, verified: true }] });
    }
    if (path === "/app/api/backup/create" && method === "POST") {
      return jsonResp({ ok: true, mode: "demo_preview", backup_id: `dc-demo-${Date.now()}`, sha256_verified: true, detail: "Demo modunda şifreli yedek simülasyonu doğrulandı." });
    }
    if (path === "/app/api/backup/restore-test" && method === "POST") {
      return jsonResp({ ok: true, mode: "demo_preview", manifest_verified: true, rto_s: 1.981, detail: "Demo modunda geri yükleme bütünlüğü doğrulandı." });
    }
    if (path === "/app/api/patients/check-duplicate") {
      const ph = String(searchParams.get("phone") || body.phone || "").replace(/\D+/g, "");
      const matches = ph.length >= 4 ? state.patients.filter((p) => String(p.raw_phone || "").replace(/\D+/g, "").endsWith(ph.slice(-7))).slice(0, 5) : [];
      return jsonResp({ duplicate: matches.length > 0, matches: matches.map((p) => ({ id: p.id, name: p.name, phone: maskPhone(p.raw_phone || p.phone) })) });
    }
    if (path === "/app/api/patients/import-csv" && method === "POST") {
      return jsonResp({ ok: true, imported: 1, skipped: 0, invalid: 0, detail: "Demo modunda UTF-8 BOM / Türkçe Excel (;) CSV aktarımı doğrulandı." });
    }
    if (path.startsWith("/app/api/export/") && path.endsWith(".csv")) {
      const csv = "\ufefftarih,aciklama,tutar,kanal\n" + state.payments.map((p) => `${p.created_at.slice(0, 10)},"${p.patient} - ${p.note}",${p.amount},${p.method}`).join("\n");
      return textResp(csv, "text/csv; charset=utf-8");
    }
    if (path === "/api/v1/integrations/sms") {
      const sms = state.integrations.sms;
      if (method === "PUT") {
        sms.provider = body.provider || sms.provider;
        sms.sender_title = body.sender_title ?? sms.sender_title;
        sms.username = body.username ?? sms.username;
        sms.iys_brand_code = body.iys_brand_code ?? sms.iys_brand_code;
        if (body.clear_api_key) sms.has_api_key = false;
        else if (body.api_key) sms.has_api_key = true;
        sms.active = Boolean(body.active && sms.provider !== "disabled" && sms.sender_title && sms.has_api_key);
        sms.status = sms.active ? "configured" : "not_configured";
        return jsonResp({ ok: true, ...sms });
      }
      return jsonResp(sms);
    }
    if (path === "/api/v1/uss/queue") {
      if (method === "POST") {
        const it = { id: ++state.nextId, patient_id: body.patient_id || 1, payload_type: body.payload_type || "muayene", status: "NOT_CONFIGURED", created_at: new Date().toISOString() };
        state.ussQueue.unshift(it);
        return jsonResp({ ok: true, id: it.id, status: "NOT_CONFIGURED" });
      }
      return jsonResp({ kts_certified: false, show_send_button: false, status_mode: "NOT_CONFIGURED", items: state.ussQueue });
    }
    if (path === "/api/v1/integrations/pms/logs" && method === "GET") return jsonResp({ items: state.integrations.pmsLogs });
    if ((m = path.match(/^\/api\/v1\/integrations\/pms\/outbox\/(\d+)\/requeue$/)) && method === "POST") {
      const hit = state.integrations.pmsLogs.find((x) => x.id === Number(m[1]));
      if (hit) { hit.status = "pending"; hit.last_error = ""; hit.updated_at = new Date().toISOString(); }
      return jsonResp({ ok: true, id: Number(m[1]), status: "pending" });
    }
    if (path === "/api/v1/integrations/pms/health" && method === "GET") return jsonResp({ ok: true, clinic_id: 1, pending: state.integrations.pmsLogs.filter((x) => x.status === "pending").length, processing: 0, stale_processing: 0, failed: 0, dead: state.integrations.pmsLogs.filter((x) => x.status === "dead").length, synced: state.integrations.pmsLogs.filter((x) => x.status === "synced").length });

    if (path === "/api/v1/integrations/meta/embedded-signup-config" && method === "GET") {
      const waOn = Boolean(state.integrations.meta.whatsapp.active);
      return jsonResp({
        embedded_signup_version: "v4",
        meta_graph_version: "v25.0",
        oauth_popup_url: "./meta-oauth-demo.html",
        activation_state: waOn ? "connected" : "not_connected",
        whatsapp_connected: waOn,
        instagram_connected: Boolean(state.integrations.meta.instagram.active),
        default_templates_approved: Boolean(state.integrations.meta.whatsapp.default_templates_approved),
        coexistence_heartbeat: { status: "ok", warning: "" },
        sim_precheck: { active_sim_required: true, sms_or_voice_otp_required: true },
      });
    }
    if (path === "/api/v1/integrations/meta/embedded-signup/exchange" && method === "POST") {
      state.integrations.meta.whatsapp.active = true;
      state.integrations.meta.whatsapp.external_account_id = "demo_phone_id_v4";
      state.integrations.meta.whatsapp.waba_id = "demo_waba_id_v4";
      state.integrations.meta.whatsapp.last_verified_at = new Date().toISOString();
      return jsonResp({ ok: true, channel: "whatsapp", waba_id: "demo_waba_id_v4", external_account_id: "demo_phone_id_v4", meta_graph_version: "v25.0", activation_state: "connected", coexistence_enabled: true, status: "verified" });
    }
    if (path === "/api/v1/integrations/meta/approve-templates" && method === "POST") {
      state.integrations.meta.whatsapp.default_templates_approved = true;
      return jsonResp({ ok: true, approved: true, meta_review_status: "pending_meta_review" });
    }
    if (path === "/api/v1/integrations/meta/test" && method === "POST") return jsonResp({ ok: true, status: "configured" });
    m = path.match(/^\/api\/v1\/integrations\/meta\/(whatsapp|instagram)$/);
    if (m) {
      const ch = m[1];
      const cur = state.integrations.meta[ch];
      if (method === "PUT") {
        ["external_account_id", "waba_id", "llm_provider_mode"].forEach((k) => { if (typeof body[k] === "string") cur[k] = body[k]; });
        ["coexistence_enabled", "ai_auto_reply_enabled", "active"].forEach((k) => { if (typeof body[k] === "boolean") cur[k] = body[k]; });
        if (body.access_token) cur.has_access_token = true;
        if (body.app_secret) cur.has_app_secret = true;
        return jsonResp({ ok: true, channel: ch, active: cur.active });
      }
      return jsonResp({ channel: ch, ...cur });
    }

    if (path === "/api/v1/integrations/voice" && method === "GET") return jsonResp(state.integrations.voice);
    if (path === "/api/v1/integrations/voice" && method === "PUT") {
      const vc = state.integrations.voice;
      const nextProv = body.voice_provider || vc.voice_provider;
      const nextMech = body.cross_border_mechanism || vc.cross_border_mechanism;
      const nextDate = body.mechanism_ref_date !== undefined ? body.mechanism_ref_date : vc.mechanism_ref_date;
      const nextActive = typeof body.active === "boolean" ? body.active : vc.active;
      if (nextActive && ["elevenlabs", "retell", "vapi"].includes(nextProv) && (nextMech === "none" || !nextDate)) {
        return jsonResp({ detail: "Yurt dışı sesli AI sağlayıcıları için KVKK m.9 aktarım mekanizması ve bildirim tarihi zorunludur." }, 422);
      }
      Object.assign(vc, {
        voice_provider: nextProv,
        cross_border_mechanism: nextMech,
        mechanism_ref_date: nextDate || "",
        sip_domain: body.sip_domain ?? vc.sip_domain,
        sip_username: body.sip_username ?? vc.sip_username,
        clinic_phone_e164: body.clinic_phone_e164 ?? vc.clinic_phone_e164,
        transfer_phone_e164: body.transfer_phone_e164 ?? vc.transfer_phone_e164,
        kvkk_disclosure_text: body.kvkk_disclosure_text ?? vc.kvkk_disclosure_text,
        active: nextActive,
      });
      if (body.sip_password) vc.has_sip_password = true;
      if (body.webhook_secret) vc.has_webhook_secret = true;
      return jsonResp({ ok: true, voice_provider: vc.voice_provider, active: vc.active });
    }
    if (path === "/api/v1/integrations/voice/test" && method === "POST") {
      const vc = state.integrations.voice;
      const missing = [];
      if (!vc.voice_provider || vc.voice_provider === "disabled") missing.push("voice_provider");
      if (!vc.sip_domain) missing.push("sip_domain");
      if (!vc.transfer_phone_e164) missing.push("transfer_phone_e164");
      const ok = missing.length === 0;
      return jsonResp({
        ok,
        config_complete: ok,
        sip_trunk_verified: false,
        voice_provider: vc.voice_provider,
        missing_fields: missing,
        tool_endpoints: [
          "/api/v1/voice/tools/slots",
          "/api/v1/voice/tools/book",
          "/api/v1/voice/tools/lookup",
          "/api/v1/voice/tools/reschedule",
          "/api/v1/voice/tools/cancel",
          "/api/v1/voice/tools/handoff",
          "/api/v1/voice/events",
        ],
        detail: ok ? "Yapılandırma doğrulandı (2 faktörlü arayan kimlik doğrulaması ve KVKK m.9 koruması etkin)." : "Sesli AI pilotta kapalıdır.",
      });
    }
    if (path === "/api/v1/voice/erasure/by-phone" && method === "POST") {
      const rawPhone = String(body.caller_phone || "").trim();
      if (rawPhone.replace(/\D+/g, "").length < 10) {
        return jsonResp({ detail: "Geçerli caller_phone (en az 10 hane E.164) zorunludur." }, 422);
      }
      return jsonResp({ ok: true, caller_phone: rawPhone, voice_call_logs: 1, call_events: 0, anonymized_count: 1 });
    }
    if (path === "/api/v1/voice/calls" && method === "GET") return jsonResp({ calls: state.integrations.voiceCalls });

    if (path === "/api/v1/ai/conversational/turn" && method === "POST") {
      const rawTxt = String(body.text || "").trim();
      const qTxt = rawTxt.toLowerCase();
      const slots = ["Yarın 10:30 (Koltuk 1)", "Yarın 14:00 (Koltuk 2)", "Yarın 16:30 (Koltuk 1)"];
      const urgent = /nefes|bayıl|kanama|şiddetli\s*ağrı/.test(qTxt);
      const hits = urgent ? [] : detectDemoInteractions({ clinical_notes: rawTxt });
      const flags = hits.map((x) => x.code);
      let propId = null;
      const targetPid = Number(body.patient_id || 1);
      if (flags.length && !urgent) {
        propId = ++state.nextId;
        const arr = state.intakeProposals[targetPid] || (state.intakeProposals[targetPid] = []);
        arr.unshift({ id: propId, source: "whatsapp_ai", status: "pending", detected_flags: flags, payload: { notes: rawTxt, raw_text: rawTxt }, created_at: new Date().toISOString() });
      }
      return jsonResp({
        reply: urgent
          ? "Yapay zeka asistanıyım; acil bir durum belirtiyorsunuz. Lütfen 112'yi arayın, aynı anda klinik ekibimize acil bildirim ilettim."
          : (flags.length
            ? `Merhaba, yapay zeka klinik asistanınızım. Paylaştığınız sağlık/ilaç bilgisini hekiminizin onayı için ön değerlendirme kuyruğuna ilettik. Müsait saatlerimiz: ${slots.join(", ")}.`
            : `Merhaba, yapay zeka klinik asistanınızım. Örnek Diş Polikliniği canlı takviminde müsait saatlerimiz: ${slots.join(", ")}. Hangisi sizin için uygunsa randevunuzu hemen oluşturabilirim.`),
        mode: "deterministic_grounded",
        used_template: false,
        handoff_required: urgent,
        slots_offered: urgent ? [] : slots,
        detected_clinical_flags: flags,
        intake_proposal_id: propId,
        anamnesis_url: flags.length ? `${demoBaseUrl}anamnesis-demo.html?pid=${targetPid}` : null,
      });
    }
    if (path === "/api/v1/ai/conversational/config" && method === "PUT") {
      if (typeof body.ai_auto_reply_enabled === "boolean") {
        state.integrations.meta.whatsapp.ai_auto_reply_enabled = body.ai_auto_reply_enabled;
        state.integrations.meta.instagram.ai_auto_reply_enabled = body.ai_auto_reply_enabled;
      }
      if (body.llm_provider_mode) {
        state.integrations.meta.whatsapp.llm_provider_mode = body.llm_provider_mode;
      }
      return jsonResp({ ok: true, ai_auto_reply_enabled: state.integrations.meta.whatsapp.ai_auto_reply_enabled, llm_provider_mode: state.integrations.meta.whatsapp.llm_provider_mode });
    }

    // v7.0 Hasta 360 Radyoloji & PDF Belgeleri
    if ((m = path.match(/^\/api\/v1\/patients\/(\d+)\/documents$/)) && method === "GET") {
      const pid = Number(m[1]);
      const kind = searchParams.get("kind") || "all";
      let docs = state.documents[pid] || [];
      if (kind === "xray") docs = docs.filter((d) => d.is_xray && !d.is_pdf);
      else if (kind === "pdf") docs = docs.filter((d) => d.is_pdf);
      return jsonResp({ patient_id: pid, documents: docs });
    }
    if ((m = path.match(/^\/api\/v1\/patients\/(\d+)\/documents\/generate-pdf$/)) && method === "POST") {
      const pid = Number(m[1]);
      const pat = state.patients.find((x) => x.id === pid) || state.patients[0];
      const kind = body.doc_kind || "tedavi_plani";
      const note = String(body.note || "").trim();
      const cacheKey = `${pid}:${kind}:${note}`;
      const prev = state.pdfDedupCache[cacheKey];
      if (!body.force && prev && (Date.now() - prev.ts) < 5 * 60 * 1000) {
        return jsonResp({ ...prev.doc, ok: true, deduped: true });
      }
      const id = ++state.nextId;
      const fname = `dentacore_${kind}_H${1000 + pid}_demo.pdf`;
      const url = makeDemoPdfBlobUrl(kind, pat.name, note);
      const doc = { id, category: "document", stage: kind, filename: fname, mime: "application/pdf", size_bytes: 28672, qc_verdict: "ok", is_pdf: true, is_xray: false, download_url: url, created_at: new Date().toISOString() };
      (state.documents[pid] = state.documents[pid] || []).unshift(doc);
      state.pdfDedupCache[cacheKey] = { ts: Date.now(), doc };
      return jsonResp({ ...doc, ok: true, deduped: false });
    }
    if ((m = path.match(/^\/api\/v1\/patients\/(\d+)\/documents\/upload$/)) && method === "POST") {
      const pid = Number(m[1]);
      const cat = searchParams.get("category") || "xray";
      const file = body._formData && body._formData.get ? body._formData.get("file") : null;
      const fname = (file && file.name) ? file.name : (cat === "xray" ? "yuklenen_rontgen_demo.png" : "yuklenen_belge_demo.pdf");
      const mime = (file && file.type) ? file.type : (cat === "xray" ? "image/png" : "application/pdf");
      const url = (file && typeof URL.createObjectURL === "function") ? URL.createObjectURL(file) : demoXraySvg;
      const id = ++state.nextId;
      const doc = { id, category: cat, stage: cat, filename: fname, mime, size_bytes: (file && file.size) || 40960, qc_verdict: "ok", is_pdf: mime === "application/pdf" || fname.endsWith(".pdf"), is_xray: cat === "xray" || mime.startsWith("image/"), download_url: url, created_at: new Date().toISOString() };
      (state.documents[pid] = state.documents[pid] || []).unshift(doc);
      return jsonResp({ ...doc, ok: true });
    }

    // Core Klinik Panel Rotaları
    if (path === "/app/api/overview") {
      const tod = state.appointments.filter((a) => a.starts_at.slice(0, 10) === todayYmd);
      const conf = tod.filter((a) => a.status === "confirmed" || a.status === "in_chair" || a.status === "done").length;
      const paid = state.payments.reduce((acc, u) => acc + u.amount, 0);
      const todayPaid = state.payments.filter((u) => u.created_at.slice(0, 10) === todayYmd).reduce((acc, u) => acc + u.amount, 0);
      return jsonResp({
        today: { appointments: tod.length, capacity: 16, confirmed: conf, occupancy: Math.min(95, Math.round((tod.length / 16) * 100)), revenue_try: todayPaid },
        attendance_30d: { done: 142, noshow: 4, noshow_rate: 2.7 },
        tokens_30d: { replies: 318, llm_free_pct: 84, tokens: 12400 },
        counts: { patients: state.patients.length, active_patients: 148, active_treatments: 24, unread_messages: 3, alerts: state.alerts.filter((a) => !a.acked).length, waitlist: state.waitlist.length, refills: 1, low_stock: state.inventory.filter((a) => a.qty <= a.min_qty).length, postop_alarms: 1 },
        finance: { today_paid: todayPaid, today_billed: 32500, month_paid: paid + 109500, month_billed: 186000, receivable: 37500 },
        month: { paid_try: paid + 109500, billed_try: 186000, receivable_try: 37500 },
        series: Array.from({ length: 14 }, (_, idx) => ({ day: shortDay(idx - 13), msgs: 14 + (idx * 5) % 19, appts: 5 + (idx * 3) % 7 })),
      });
    }
    if (path === "/api/v1/chairs/readiness") {
      return jsonResp({
        day: todayYmd,
        items: state.appointments.filter((t) => t.starts_at.slice(0, 10) === todayYmd).map((t) => ({ id: t.id, chair: t.chair, patient_id: t.patient_id, patient_name: t.patient, starts_at: t.starts_at, fsm_state: t.fsm_state, seat_readiness: t.seat_readiness })),
      });
    }
    if ((m = path.match(/^\/api\/v1\/appointments\/(\d+)\/seat-readiness$/)) && method === "POST") {
      const ap = state.appointments.find((n) => n.id === Number(m[1]));
      if (ap && body.seat_readiness) ap.seat_readiness = body.seat_readiness;
      return jsonResp({ ok: true, id: Number(m[1]), seat_readiness: ap ? ap.seat_readiness : "READY", appointment: { id: Number(m[1]), seat_readiness: ap ? ap.seat_readiness : "READY" } });
    }
    if (path === "/api/v1/outbox/unknown-classes") return jsonResp({ items: state.unknownClasses, open_count: state.unknownClasses.length });
    if ((m = path.match(/^\/api\/v1\/outbox\/unknown-classes\/(\d+)\/resolve$/)) && method === "POST") {
      state.unknownClasses = state.unknownClasses.filter((x) => x.id !== Number(m[1]));
      return jsonResp({ ok: true });
    }
    if (path === "/api/v1/outbox/drain-status") return jsonResp({ draining: false, in_flight: 0, pgbouncer_mode: "transaction", pending: 0, processing: 0, dead: 0, ok: true });
    if ((m = path.match(/^\/api\/v1\/encounters\/(\d+)\/outbox$/))) return jsonResp({ encounter_id: Number(m[1]), effects: [] });
    if ((m = path.match(/^\/api\/v1\/encounters\/(\d+)\/outbox\/process$/)) && method === "POST") return jsonResp({ ok: true, processed: 0 });
    if ((m = path.match(/^\/api\/v1\/outbox\/(\d+)\/reconcile$/)) && method === "POST") return jsonResp({ ok: true, id: Number(m[1]), status: "reconciled" });
    if (path === "/api/v1/patients/search" && method === "POST") {
      const q = String(body.q || "").trim().toLowerCase();
      const lim = Math.max(1, Math.min(25, Number(body.limit || 25)));
      const cid = body.cursor_id ? Number(body.cursor_id) : null;
      let pool = state.patients.filter((a) => !q || a.name.toLowerCase().includes(q) || `h-${1000 + a.id}`.includes(q) || String(a.id) === q || (a.raw_phone && a.raw_phone.includes(q)));
      if (!q) {
        pool = pool.slice().sort((a, b) => b.id - a.id);
        if (cid) pool = pool.filter((a) => a.id < cid);
      }
      const hasMore = pool.length > lim;
      const slice = pool.slice(0, lim);
      const nextCid = hasMore && slice.length ? slice[slice.length - 1].id : null;
      const items = slice.map((a) => ({
        id: a.id, display_name: a.name, patient_code: `H-${1000 + a.id}`, phone: maskPhone(a.raw_phone || a.phone), birth_date: a.birth_date || "", active: a.active, balance: a.balance, red_flag: Boolean(a.red_flag), last_appt: a.last_appt || null, city: a.city,
      }));
      return jsonResp({ query_normalized: q, tokens: q ? q.split(/\s+/) : [], limit: lim, has_more: hasMore, next_cursor_id: nextCid, total_pool: state.patients.length, working_set_exempt: false, items });
    }
    if (path === "/app/api/patients" && method === "GET") return jsonResp(state.patients.slice(0, 200).map((p) => ({ ...p, phone: maskPhone(p.raw_phone || p.phone) })));
    if (path === "/app/api/patients" && method === "POST") {
      const rawPh = String(body.phone || "+905325550999").trim();
      const pat = { id: ++state.nextId, name: body.name || "Yeni Demo Hasta", display_name: body.name || "Yeni Demo Hasta", birth_date: body.birth_date || "", lang: body.lang || "tr", channel: "wa", active: true, raw_phone: rawPh, phone: maskPhone(rawPh), email: "", city: "İstanbul", balance: 0, red_flag: false, created_at: new Date().toISOString(), last_appt: null };
      state.patients.unshift(pat);
      return jsonResp(pat);
    }
    if ((m = path.match(/^\/app\/api\/patients\/(\d+)$/)) && method === "GET") {
      const pid = Number(m[1]);
      const pat = state.patients.find((a) => a.id === pid) || state.patients[0];
      const reveal = searchParams.get("reveal") === "true";
      if (reveal) {
        state.audit.unshift({ id: ++state.nextId, ts: new Date().toISOString(), actor: state.user.email, action: "patient.reveal_phone", target: `patient:${pat.id}`, meta: '{"demo":true}', hash: "demo_rev_ok" });
      }
      return jsonResp({
        ...pat,
        phone: reveal ? (pat.raw_phone || pat.phone) : maskPhone(pat.raw_phone || pat.phone),
        alias_patient_ids: [pat.id],
        finance_summary: { balance: pat.balance || 0 },
        appointments: state.appointments.filter((a) => a.patient_id === pat.id),
        payments: state.payments.filter((a) => a.patient_id === pat.id),
        anamnesis: [{ id: 1, created_at: atDay(-10, 10), summary: "Genel anamnez formu dolduruldu (Demo)" }],
        consents: [{ id: 1, kind: "iletisim", status: "ACTIVE", created_at: atDay(-10, 10) }],
        media_files: state.documents[pat.id] || [],
        anamnesis_links: {},
        charges: [],
      });
    }
    if ((m = path.match(/^\/app\/api\/patients\/(\d+)\/odontogram$/))) {
      const pid = Number(m[1]);
      const recs = state.odontogram[pid] || (state.odontogram[pid] = []);
      if (method === "POST") {
        const proc = body.procedure_name || body.procedure || "Kontrol";
        const surfs = Array.isArray(body.surfaces) && body.surfaces.length ? body.surfaces : [body.surface || "O"];
        const amt = Number(body.amount || 0);
        const rec = { id: ++state.nextId, tooth_fdi: Number(body.tooth_fdi || 11), surface: body.surface || surfs[0] || "O", surfaces: surfs, status: body.status || "planned", procedure: proc, procedure_name: proc, amount_try: amt, note: body.note || "", created_at: new Date().toISOString() };
        recs.unshift(rec);
        return jsonResp(rec);
      }
      const treatedSet = new Set(["treated", "implant", "crown", "root_canal"]);
      const plannedSet = new Set(["planned", "caries", "extraction"]);
      return jsonResp({ patient_id: pid, clinic_id: 1, records: recs, summary: { total_records: recs.length, treated_count: recs.filter((a) => treatedSet.has(a.status)).length, planned_count: recs.filter((a) => plannedSet.has(a.status)).length } });
    }
    if ((m = path.match(/^\/app\/api\/patients\/(\d+)\/odontogram\/(\d+)$/))) {
      const pid = Number(m[1]);
      const rid = Number(m[2]);
      const recs = state.odontogram[pid] || [];
      if (method === "PATCH") {
        const hit = recs.find((x) => x.id === rid);
        if (hit && body.status) hit.status = body.status;
        return jsonResp(hit || { ok: true });
      }
      if (method === "DELETE") {
        state.odontogram[pid] = recs.filter((x) => x.id !== rid);
        return jsonResp({ ok: true });
      }
    }
    if ((m = path.match(/^\/app\/api\/patients\/(\d+)\/periodontal$/))) {
      const pid = Number(m[1]);
      const exs = state.perio[pid] || (state.perio[pid] = []);
      if (method === "POST") {
        const teeth = Array.isArray(body.teeth) ? body.teeth : [];
        const pds = teeth.flatMap((t) => [t.pd_mb, t.pd_b, t.pd_db, t.pd_ml, t.pd_l, t.pd_dl].map(Number).filter((x) => Number.isFinite(x) && x > 0));
        const meanPd = pds.length ? Number((pds.reduce((a, b) => a + b, 0) / pds.length).toFixed(1)) : 2.1;
        const maxPd = pds.length ? Math.max(...pds) : 3;
        const bopPct = teeth.length ? Math.round((teeth.filter((t) => t.bop).length / teeth.length) * 100) : 0;
        const plqPct = teeth.length ? Math.round((teeth.filter((t) => t.plaque).length / teeth.length) * 100) : 0;
        const rec = { id: ++state.nextId, exam_date: todayYmd, mean_pd: meanPd, max_pd: maxPd, bop_pct: bopPct, plaque_pct: plqPct, doctor_name: state.user.full_name, doctor_approved: Boolean(body.doctor_approved), ...body };
        exs.unshift(rec);
        return jsonResp(rec);
      }
      return jsonResp({ exams: exs, comparison_with_previous: null });
    }
    if ((m = path.match(/^\/app\/api\/patients\/(\d+)\/medical-alerts$/))) {
      const pid = Number(m[1]);
      if (method === "POST") {
        const isNone = body.alert_state === "NONE";
        if (isNone) {
          state.medicalAlerts[pid] = { primary_pinned: true, summary_state: "NONE", summary_label_tr: "BİLDİRİLEN UYARI YOK", has_conflict: false, expired_count: 0, alerts: [] };
        } else {
          const cur = state.medicalAlerts[pid] || { primary_pinned: true, summary_state: "PRESENT", summary_label_tr: "UYARI VAR", has_conflict: false, expired_count: 0, alerts: [] };
          cur.summary_state = "PRESENT";
          cur.alerts.push({ id: ++state.nextId, ...body, verified_at: new Date().toISOString() });
          state.medicalAlerts[pid] = cur;
        }
        return jsonResp(state.medicalAlerts[pid]);
      }
      return jsonResp(state.medicalAlerts[pid] || { primary_pinned: true, summary_state: "NONE", summary_label_tr: "BİLDİRİLEN UYARI YOK", has_conflict: false, expired_count: 0, alerts: [] });
    }
    if ((m = path.match(/^\/api\/v1\/patients\/(\d+)\/ledger$/))) {
      const pid = Number(m[1]);
      const pays = state.payments.filter((u) => u.patient_id === pid);
      const sumK = pays.reduce((acc, u) => acc + Math.round(u.amount * 100), 0);
      const pat = state.patients.find((x) => x.id === pid);
      const balK = Math.round(((pat && pat.balance) || 0) * 100);
      return jsonResp({ patient_id: pid, alias_patient_ids: [pid], entries: pays.map((u) => ({ id: u.id, entry_type: "COLLECTION", amount_kurus: Math.round(u.amount * 100), payment_channel: u.method, entry_date: todayYmd, note: u.note })), net_charge_kurus: sumK + balK, total_collected_kurus: sumK, balance_kurus: balK, by_channel: { CASH: 0, POS: sumK, IBAN: 0 } });
    }
    if ((m = path.match(/^\/app\/api\/patients\/(\d+)\/treatment-consents$/))) {
      const pid = Number(m[1]);
      const list = state.consents[pid] || (state.consents[pid] = []);
      if (method === "POST") {
        const id = ++state.nextId;
        const rec = { id, status: "pending", document_version: "v8.0-onam", total_amount: 12500, content_sha256: `demo_sha256_${id}a9b8c7d6e5`, sign_url: `${window.location.origin}/form/tedavi-onay/demo-${id}`, created_at: new Date().toISOString() };
        list.unshift(rec);
        return jsonResp({ ...rec, ok: true });
      }
      return jsonResp(list);
    }
    if ((m = path.match(/^\/app\/api\/patients\/(\d+)\/installments$/))) {
      const pid = Number(m[1]);
      const list = state.installments[pid] || (state.installments[pid] = []);
      if (method === "POST") {
        const cnt = Math.max(1, Number(body.installment_count || 3));
        const tot = Number(body.total_amount || 0);
        const each = Number((tot / cnt).toFixed(2));
        for (let i = 1; i <= cnt; i += 1) {
          list.push({ id: ++state.nextId, patient_id: pid, installment_no: i, total_installments: cnt, due_date: body.first_due_date || todayYmd, amount: each, paid_amount: 0, remaining_amount: each, status: "pending" });
        }
        return jsonResp({ ok: true, count: cnt });
      }
      return jsonResp(list);
    }
    if ((m = path.match(/^\/app\/api\/installments\/(\d+)\/pay$/)) && method === "POST") {
      const iid = Number(m[1]);
      for (const arr of Object.values(state.installments)) {
        const hit = arr.find((x) => x.id === iid);
        if (hit) { hit.paid_amount = hit.amount; hit.remaining_amount = 0; hit.status = "paid"; }
      }
      return jsonResp({ ok: true, id: iid, status: "paid" });
    }
    if (path === "/app/api/appointments" && method === "GET") {
      const sParam = searchParams.get("start");
      const eParam = searchParams.get("end");
      if (sParam && eParam) {
        const sMs = Date.parse(sParam);
        const eMs = Date.parse(eParam);
        if (Number.isFinite(sMs) && Number.isFinite(eMs)) {
          return jsonResp(state.appointments.filter((a) => {
            const t = Date.parse(a.starts_at);
            return t >= sMs && t < eMs;
          }));
        }
      }
      return jsonResp(state.appointments);
    }
    if (path === "/app/api/appointments" && method === "POST") {
      let pat = body.patient_id ? state.patients.find((a) => a.id === Number(body.patient_id)) : null;
      if (!pat && body.name) {
        const rawPh = String(body.phone || "+905325550900").trim();
        pat = { id: ++state.nextId, name: String(body.name).trim(), display_name: String(body.name).trim(), raw_phone: rawPh, phone: maskPhone(rawPh), lang: "tr", channel: "wa", active: true, balance: 0, red_flag: false, city: "İstanbul", created_at: new Date().toISOString() };
        state.patients.unshift(pat);
      }
      if (!pat) pat = state.patients[0];
      const doc = body.doctor_id ? state.staff.find((s) => s.id === Number(body.doctor_id)) : null;
      let intakeSaved = false;
      let intakeFlags = [];
      const partialWarnings = [];
      if (body.medical_intake && typeof body.medical_intake === "object") {
        const cur = state.medicalProfiles[pat.id] || { exists: true, version: 0, asa_class: "UNKNOWN", conditions: [], medications: [], allergies: [], special_flags: {}, clinical_notes: "" };
        cur.exists = true;
        cur.version = Number(cur.version || 0) + 1;
        cur.verified_by = null;
        cur.verified_at = null;
        const qFlags = Array.isArray(body.medical_intake.quick_flags) ? body.medical_intake.quick_flags : [];
        qFlags.forEach((code) => {
          const spec = V11_QUICK_FLAGS[code];
          if (!spec) return;
          if (spec.target === "meds") cur.medications = [...(cur.medications || []), { ...spec.entry }];
          else if (spec.target === "conds") cur.conditions = [...(cur.conditions || []), { ...spec.entry }];
          else if (spec.target === "algs") cur.allergies = [...(cur.allergies || []), { ...spec.entry }];
          else if (spec.target === "sf") cur.special_flags = { ...(cur.special_flags || {}), ...spec.entry };
        });
        const mNote = String(body.medical_intake.notes || body.medical_intake.raw_text || "").trim();
        if (mNote) cur.clinical_notes = cur.clinical_notes ? `${cur.clinical_notes}\n[panel_booking] ${mNote}` : mNote;
        cur.updated_at = new Date().toISOString();
        state.medicalProfiles[pat.id] = cur;
        const built = buildMedProfilePayload(pat.id);
        intakeFlags = built.profile.red_flags;
        intakeSaved = true;
      }
      let anamnesisUrl = null;
      if (body.send_anamnesis_link) {
        anamnesisUrl = `${demoBaseUrl}anamnesis-demo.html?patient=${encodeURIComponent(pat.name)}&pid=${pat.id}`;
      }
      let consentUrl = null;
      let consentId = null;
      if (body.create_consent_link) {
        const procCode = inferDemoConsentCode(body.treatment);
        if (!procCode) {
          partialWarnings.push("consent_procedure_ambiguous");
        } else {
          const cRec = createDemoConsent(pat.id, procCode);
          consentId = cRec.id;
          consentUrl = cRec.sign_url;
        }
      }
      const ap = {
        id: ++state.nextId,
        starts_at: body.starts_at || atDay(0, 17, 0),
        duration_min: Number(body.duration_min || 30),
        treatment: body.treatment || "Kontrol",
        chair: String(body.chair || "1"),
        status: "confirmed",
        fsm_state: "CONFIRMED",
        seat_readiness: "NOT_READY",
        source: body.source || "panel",
        patient_id: pat.id,
        patient: pat.name,
        doctor: doc ? doc.full_name : "Dt. Ahmet Yılmaz",
        red_flag: pat.red_flag,
        intake_saved: intakeSaved,
        intake_red_flags: intakeFlags,
        anamnesis_url: anamnesisUrl,
        consent_url: consentUrl,
        consent_id: consentId,
        partial_warnings: partialWarnings,
      };
      state.appointments.push(ap);
      return jsonResp(ap);
    }
    if ((m = path.match(/^\/app\/api\/appointments\/(\d+)\/status$/)) && method === "POST") {
      const ap = state.appointments.find((n) => n.id === Number(m[1]));
      if (ap && body.status) {
        ap.status = body.status;
        if (body.status === "cancelled") ap.fsm_state = "CANCELLED";
        else if (body.status === "done") ap.fsm_state = "COMPLETED";
        else if (body.status === "confirmed") ap.fsm_state = "CONFIRMED";
      }
      return jsonResp({ ok: true, status: body.status });
    }
    if ((m = path.match(/^\/app\/api\/appointments\/(\d+)\/break$/)) && method === "POST") {
      const ap = state.appointments.find((n) => n.id === Number(m[1]));
      if (!ap) return jsonResp({ detail: "Randevu bulunamadı" }, 404);
      ap.status = "cancelled";
      ap.fsm_state = "CANCELLED";
      const nowIso = new Date().toISOString();
      const wItem = {
        id: ++state.nextId,
        patient_id: ap.patient_id,
        patient: ap.patient,
        treatment: ap.treatment || "Muayene",
        priority: "high",
        status: "waiting",
        doctor_name: ap.doctor || "",
        chair: ap.chair || "1",
        note: "Randevu bozuldu — yeniden planlanacak (Demo)",
        wait_min: 0,
        arrived_at: null,
        earliest: nowIso,
        created_at: nowIso,
      };
      state.waitlist.unshift(wItem);
      return jsonResp({ ok: true, id: ap.id, waitlist_id: wItem.id, status: "cancelled" });
    }
    if ((m = path.match(/^\/app\/api\/appointments\/(\d+)\/complete-cascade$/)) && method === "POST") {
      const ap = state.appointments.find((n) => n.id === Number(m[1]));
      if (!ap) return jsonResp({ detail: "Randevu bulunamadı" }, 404);
      ap.status = "done";
      ap.fsm_state = "COMPLETED";
      const amtTry = Number(body.amount_kurus || 0) / 100;
      if (body.tooth_fdi) {
        const recs = state.odontogram[ap.patient_id] || (state.odontogram[ap.patient_id] = []);
        recs.unshift({
          id: ++state.nextId,
          tooth_fdi: Number(body.tooth_fdi),
          surface: body.surface || "FULL",
          surfaces: [body.surface || "FULL"],
          status: "treated",
          procedure: body.procedure_name || ap.treatment || "Muayene",
          procedure_name: body.procedure_name || ap.treatment || "Muayene",
          amount_try: amtTry,
          note: body.note || "Atomik tamamlama (Demo)",
          created_at: new Date().toISOString(),
        });
      }
      if (amtTry > 0) {
        const pat = state.patients.find((p) => p.id === ap.patient_id);
        if (pat) pat.balance = Number(pat.balance || 0) + amtTry;
      }
      return jsonResp({ ok: true, appointment_id: ap.id, status: "done", fsm_state: "COMPLETED", amount_kurus: Number(body.amount_kurus || 0) });
    }
    if ((m = path.match(/^\/app\/api\/appointments\/(\d+)$/)) && (method === "PATCH" || method === "PUT")) {
      const ap = state.appointments.find((n) => n.id === Number(m[1]));
      if (!ap) return jsonResp({ detail: "Randevu bulunamadı" }, 404);
      if (body.starts_at) ap.starts_at = body.starts_at;
      if (body.chair) ap.chair = String(body.chair);
      if (body.duration_min) ap.duration_min = Number(body.duration_min);
      if (body.treatment) ap.treatment = String(body.treatment);
      ap.fsm_state = "RESCHEDULED";
      ap.reason_code = "rescheduled_by_patient";
      return jsonResp({ ok: true, ...ap });
    }
    if (path === "/app/api/charges" && method === "POST") {
      const pat = state.patients.find((a) => a.id === Number(body.patient_id)) || state.patients[0];
      const amt = Number(body.amount || 0);
      if (pat && amt > 0) pat.balance = Number(pat.balance || 0) + amt;
      return jsonResp({ id: ++state.nextId, ok: true, patient_id: pat.id, amount: amt });
    }
    if (path === "/app/api/conversations") {
      return jsonResp(state.patients.slice(0, 40).map((t) => {
        const msgs = state.messages[t.id] || [];
        const last = msgs[msgs.length - 1];
        const winClosed = msgs.some((x) => x.direction === "out" && /131047|window_closed/i.test(String(x.delivery_error || "")));
        return {
          id: t.id,
          display_name: t.name,
          channel: t.channel,
          lang: t.lang,
          last_at: last ? last.created_at : null,
          last_layer: last ? last.layer : null,
          last_intent: last ? last.intent : null,
          last_delivery_status: last ? (last.delivery_status || "SENT") : null,
          last_delivery_error: last ? (last.delivery_error || null) : null,
          window_closed: winClosed,
          msg_count: msgs.length,
          last_body: last ? last.body : null,
          last_dir: last ? last.direction : null,
        };
      }));
    }
    if ((m = path.match(/^\/app\/api\/conversations\/(\d+)\/messages$/))) return jsonResp(state.messages[Number(m[1])] || []);
    if ((m = path.match(/^\/app\/api\/conversations\/(\d+)\/send$/)) && method === "POST") {
      const pid = Number(m[1]);
      const msgs = state.messages[pid] || (state.messages[pid] = []);
      const winClosed = msgs.some((x) => x.direction === "out" && /131047|window_closed/i.test(String(x.delivery_error || "")));
      if (winClosed && !body.template_name) {
        return jsonResp({
          ok: false,
          status: "failed",
          window_closed: true,
          meta_error_code: "131047",
          error: "131047 window_closed: 24 saat penceresi doldu — yalnızca onaylı şablon gönderilebilir.",
        });
      }
      const msg = {
        id: ++state.nextId,
        direction: "out",
        body: body.text || "",
        layer: body.template_name ? `template:${body.template_name}` : "demo-manuel",
        intent: body.template_name ? "approved_template" : "manual",
        delivery_status: "SENT",
        created_at: new Date().toISOString(),
      };
      msgs.push(msg);
      return jsonResp({ ok: true, dry_run: true, message: msg });
    }
    if (path === "/app/api/alerts") return jsonResp(state.alerts);
    if ((m = path.match(/^\/app\/api\/alerts\/(\d+)\/ack$/)) && method === "POST") {
      const al = state.alerts.find((n) => n.id === Number(m[1]));
      if (al) al.acked = true;
      return jsonResp({ ok: true });
    }
    if (path === "/app/api/waitlist") {
      if (method === "POST") {
        const pat = state.patients.find((p) => p.id === Number(body.patient_id)) || state.patients[0];
        const nowIso = new Date().toISOString();
        const item = {
          id: ++state.nextId,
          patient_id: pat.id,
          patient: pat.name,
          treatment: body.treatment || "Muayene",
          priority: body.priority || "normal",
          status: body.arrived ? "arrived" : "waiting",
          doctor_name: body.doctor_name || "",
          chair: body.chair || "1",
          note: body.note || "",
          wait_min: 0,
          arrived_at: body.arrived ? nowIso : null,
          earliest: nowIso,
          created_at: nowIso,
        };
        state.waitlist.unshift(item);
        return jsonResp({ id: item.id, status: item.status, arrived_at: item.arrived_at });
      }
      return jsonResp(state.waitlist.map((w) => {
        const base = w.arrived_at || w.created_at;
        const mins = base ? Math.max(0, Math.floor((Date.now() - Date.parse(base)) / 60000)) : Number(w.wait_min || 0);
        return { ...w, wait_min: Number.isFinite(mins) ? mins : Number(w.wait_min || 0) };
      }));
    }
    if ((m = path.match(/^\/app\/api\/waitlist\/(\d+)\/checkin$/)) && method === "POST") {
      const hit = state.waitlist.find((w) => w.id === Number(m[1]));
      const arr = (hit && hit.arrived_at) || new Date().toISOString();
      if (hit) { hit.status = "arrived"; hit.arrived_at = arr; hit.wait_min = 0; }
      return jsonResp({ ok: true, id: Number(m[1]), status: "arrived", arrived_at: arr, wait_min: 0 });
    }
    if ((m = path.match(/^\/app\/api\/waitlist\/(\d+)\/call$/)) && method === "POST") {
      state.waitlist = state.waitlist.filter((w) => w.id !== Number(m[1]));
      return jsonResp({ ok: true, id: Number(m[1]), status: "in_chair", chair: body.chair || "1", called_at: new Date().toISOString() });
    }
    if ((m = path.match(/^\/app\/api\/waitlist\/(\d+)\/priority$/)) && method === "POST") {
      const hit = state.waitlist.find((w) => w.id === Number(m[1]));
      if (hit && body.priority) hit.priority = body.priority;
      return jsonResp({ ok: true, id: Number(m[1]), priority: body.priority || "normal" });
    }
    if ((m = path.match(/^\/app\/api\/waitlist\/(\d+)\/remove$/)) && method === "POST") {
      state.waitlist = state.waitlist.filter((w) => w.id !== Number(m[1]));
      return jsonResp({ ok: true });
    }
    if (path === "/app/api/templates") return jsonResp(state.templates);
    if (path === "/app/api/kasa") {
      const paid = state.payments.reduce((acc, a) => acc + Number(a.amount || 0), 0);
      const byM = {};
      state.payments.forEach((p) => {
        const k = p.method === "kart" ? "POS" : (p.method === "nakit" ? "CASH" : (p.method === "havale" ? "IBAN" : (p.method || "POS")));
        if (!byM[k]) byM[k] = { method: k, total: 0, amount: 0, count: 0 };
        byM[k].total += Number(p.amount || 0);
        byM[k].amount += Number(p.amount || 0);
        byM[k].count += 1;
      });
      const billed = Math.max(57200, paid);
      return jsonResp({ billed, paid, receivable: Math.max(0, billed - paid), methods: Object.values(byM), entries: state.payments, shares: [{ full_name: "Dt. Ahmet Yılmaz", share_pct: 50, billed: 32500, share_try: 16250 }, { full_name: "Dt. Selin Karahan", share_pct: 40, billed: 24700, share_try: 9880 }] });
    }
    if (path === "/app/api/payments" && method === "POST") {
      const pat = state.patients.find((a) => a.id === Number(body.patient_id)) || state.patients[0];
      const amt = Number(body.amount || 0);
      const rec = { id: ++state.nextId, patient_id: pat.id, patient: pat.name, amount: amt, method: body.method || "POS", note: body.note || "Demo tahsilat", created_at: new Date().toISOString() };
      state.payments.unshift(rec);
      pat.balance = Math.max(0, Number(pat.balance || 0) - amt);
      return jsonResp(rec);
    }
    if (path === "/app/api/kasa/closings") {
      if (method === "POST") {
        const openB = Number(body.opening_balance || 0);
        const phys = Number(body.physical_counted || 0);
        const cl = { id: ++state.nextId, closing_date: body.closing_date || todayYmd, opening_balance: openB, cash_in: 6500, card_in: 18500, bank_in: 14000, closing_balance: openB + 6500, physical_counted: phys, diff: phys - (openB + 6500), closed_by_name: state.user.full_name };
        state.closings.unshift(cl);
        return jsonResp(cl);
      }
      return jsonResp(state.closings);
    }
    if (path === "/app/api/doctors/revenue-report") {
      return jsonResp([
        { doctor_id: 1, full_name: "Dt. Ahmet Yılmaz", share_pct: 50, owned_patients_count: 82, performed_procedures_count: 64, gross_billed: 98000, discount_total: 4500, net_billed: 93500, doctor_hakedis: 46750, clinic_share: 46750 },
        { doctor_id: 2, full_name: "Dt. Selin Karahan", share_pct: 40, owned_patients_count: 66, performed_procedures_count: 48, gross_billed: 64000, discount_total: 2000, net_billed: 62000, doctor_hakedis: 24800, clinic_share: 37200 },
      ]);
    }
    if (path === "/app/api/expenses") return jsonResp(state.expenses);
    if (path === "/app/api/inventory") {
      if (method === "POST") {
        const qty = Number(body.qty || 1);
        const minQ = Number(body.min_qty || 1);
        const uc = Number(body.unit_cost || 0);
        const rec = { id: ++state.nextId, ...body, qty, min_qty: minQ, unit_cost: uc, value: Number((qty * uc).toFixed(2)), low: qty <= minQ, lot_number: body.lot_number || body.lot_no || "" };
        state.inventory.unshift(rec);
        return jsonResp(rec);
      }
      return jsonResp(state.inventory);
    }
    if ((m = path.match(/^\/app\/api\/inventory\/(\d+)\/move$/)) && method === "POST") {
      const it = state.inventory.find((n) => n.id === Number(m[1]));
      if (it) {
        it.qty = Math.max(0, Number(it.qty || 0) + Number(body.delta || 0));
        it.low = it.qty <= Number(it.min_qty || 0);
        it.value = Number((it.qty * Number(it.unit_cost || 0)).toFixed(2));
      }
      return jsonResp(it || { ok: true });
    }
    if (path === "/app/api/lab-orders") {
      if (method === "POST") {
        const pat = state.patients.find((a) => a.id === Number(body.patient_id)) || state.patients[0];
        const cost = Number(body.cost || 3000);
        const rec = { id: ++state.nextId, patient_id: pat.id, patient: pat.name, patient_name: pat.name, lab_name: body.lab_name || "Anadolu Dental Lab", work_type: body.procedure_type || body.work_type || "Kron", procedure_type: body.procedure_type || body.work_type || "Kron", tooth_fdi: body.tooth_fdi || "11", shade_color: body.shade_color || "A2", status: "sent", is_delayed: false, sent_date: todayYmd, due_date: body.due_date || todayYmd, cost, cost_kurus: Math.round(cost * 100) };
        state.labOrders.unshift(rec);
        return jsonResp(rec);
      }
      return jsonResp(state.labOrders);
    }
    if ((m = path.match(/^\/app\/api\/lab-orders\/(\d+)$/)) && method === "PATCH") {
      const lo = state.labOrders.find((n) => n.id === Number(m[1]));
      if (lo && body.status) lo.status = body.status;
      return jsonResp(lo || { ok: true });
    }
    if (path === "/app/api/implants") {
      if (method === "POST") {
        const pat = state.patients.find((a) => a.id === Number(body.patient_id)) || state.patients[0];
        const hasUts = Boolean(String(body.uts_barcode || "").trim());
        const rec = { id: ++state.nextId, ...body, patient_name: pat.name, patient: pat.name, uts_notification_status: hasUts ? "not_connected_prepared" : "missing_barcode", placed_at: todayYmd };
        state.implants.unshift(rec);
        return jsonResp(rec);
      }
      const lotQ = String(searchParams.get("lot") || "").trim().toLowerCase();
      const filtered = lotQ
        ? state.implants.filter((x) => `${x.lot_number || ""} ${x.serial_number || ""} ${x.uts_barcode || ""}`.toLowerCase().includes(lotQ))
        : state.implants;
      return jsonResp({ uts_live_connected: false, uts_honesty_notice_tr: "Demo modunda ÜTS canlı bağlantısı kapalıdır; kayıtlar örnek lot/seri pasaportunu gösterir.", items: filtered, records: filtered });
    }
    if (path === "/app/api/staff") return jsonResp(state.staff);
    if (path === "/app/api/audit") return jsonResp(state.audit);
    if (path === "/app/api/settings/ai-rules" && method === "POST") {
      state.settings.ai_custom_rules_json = JSON.stringify(body);
      return jsonResp({ ok: true });
    }
    if (path === "/app/api/settings") { if (method === "POST") Object.assign(state.settings, body); return jsonResp(state.settings); }
    if (path === "/api/v1/morning-huddle") return jsonResp({ day: todayYmd, query_count: 1, chair_utilization_pct: 70, active_appointments: 5, confirmed_appointments: 4, dr3_alert_patients_today: 1, open_obligations: 1, delayed_labs: 0, skt_expiring_60d: 1, open_satisfaction_closures: 0 });
    if (path === "/api/v1/ai/governance/status") return jsonResp({
      karar_9_status: "SHADOW_VERIFIED",
      can_open_shadow_mode: true,
      can_exit_7d_shadow_to_autonomous: false,
      latest_run: { gate_passed: true, clinician_board_signed: false, model_version: "dc-v8.0-tr-local", holdout_count: 120, eval_count: 340, redteam_count: 48, e2e_journeys_count: 14, shadow_mode_days_completed: 7, created_at: atDay(0, 8, 0) },
    });
    if (path === "/api/v1/capability-tokens") {
      if (method === "POST") {
        const pat = state.patients.find((a) => a.id === Number(body.patient_id)) || state.patients[0];
        const cid = `cap_demo_${++state.nextId}`;
        const exp = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
        const tk = { id: cid, capability_id: cid, patient_id: pat.id, patient_name: pat.name, purpose: body.purpose || "patient_roadmap", status: "ACTIVE", portal_url: `/portal/cap#cap=${cid}`, expires_at: exp, created_at: new Date().toISOString() };
        state.capTokens.unshift(tk);
        return jsonResp(tk);
      }
      return jsonResp({ items: state.capTokens });
    }
    if ((m = path.match(/^\/api\/v1\/capability-tokens\/([^/]+)\/revoke$/)) && method === "POST") {
      const hit = state.capTokens.find((x) => x.capability_id === m[1] || x.id === m[1]);
      if (hit) hit.status = "REVOKED";
      return jsonResp({ ok: true, status: "REVOKED" });
    }
    if (path === "/auth/step-up" && method === "POST") {
      return jsonResp({ ok: true, valid_for_seconds: 900, totp_checked: Boolean(body && body.totp) });
    }
    if (path === "/api/v1/compliance/profile") {
      if (method === "PUT" && body && body.compliance_profile) {
        state.complianceProfile = String(body.compliance_profile);
        return jsonResp({ ok: true, clinic_id: 1, compliance_profile: state.complianceProfile });
      }
      return jsonResp({
        clinic_id: 1,
        compliance_profile: state.complianceProfile || "TR_DOMESTIC",
        available_profiles: ["TR_DOMESTIC", "TR_HEALTH_TOURISM", "INTL_EXPORT"],
        profile_options: [
          { value: "TR_DOMESTIC", label: "TR Yurt İçi (RG 33075 Tam Yasak / Anti-Gating)" },
          { value: "TR_HEALTH_TOURISM", label: "Sağlık Turizmi Yetki Belgesi (Yabancı Dil)" },
          { value: "INTL_EXPORT", label: "Uluslararası İhracat Profili" },
        ],
        updated_at: new Date().toISOString(),
      });
    }
    if (path === "/api/v1/satisfaction/summary") {
      return jsonResp({
        window_days: 30,
        total_surveys: 42,
        total_responses: 42,
        avg_score: 9.4,
        promoters_8_10: 38,
        passives_5_7: 3,
        detractors_1_4: 1,
        nps_score: 88,
        nps: 88,
        sla_15m_breached_count: 0,
        open_recovery_count: 1,
        open_recovery_queue: [
          { id: 901, patient_id: 103, score: 4, band: "recovery_1_4", closure_status: "OPEN", created_at: atDay(0, 9, 15) },
        ],
      });
    }
    if (path === "/api/v1/satisfaction/reply-draft" && method === "POST") {
      const lang = String((body && body.language) || "tr").toLowerCase();
      const rating = Number((body && body.rating) || 5);
      const drafts = {
        tr: rating >= 4
          ? "Değerli geri bildiriminiz için kliniğimiz adına teşekkür ederiz. Hastalarımızın konforu ve sağlıklı iletişimi bizim için her zaman önceliklidir. Sağlıklı günler dileriz."
          : "Geri bildiriminiz için teşekkür ederiz. Beklentilerinizi daha iyi karşılayabilmek adına konuyu klinik yönetimimizle değerlendiriyoruz; dilerseniz kliniğimizin resmi iletişim hattından bize doğrudan ulaşabilirsiniz.",
        en: rating >= 4
          ? "Thank you for sharing your kind feedback with our dental team. Patient comfort and clear communication are always our top priorities. We wish you a healthy smile."
          : "Thank you for your feedback. We take every comment seriously to improve our patient experience; please feel free to reach our clinic reception directly so we can assist you.",
        de: rating >= 4
          ? "Vielen Dank für Ihr freundliches Feedback an unser Praxisteam. Ihr Wohlbefinden und eine transparente Kommunikation stehen für uns an erster Stelle."
          : "Vielen Dank für Ihre Rückmeldung. Wir nehmen Ihren Hinweis sehr ernst und stehen Ihnen über unsere Rezeption jederzeit direkt zur Verfügung.",
      };
      const txt = drafts[lang] || drafts.tr;
      return jsonResp({
        ok: true,
        language: lang,
        rating,
        phi_free: true,
        rg33075_compliant: true,
        draft_reply: txt,
        draft: txt,
      });
    }

    // ---- F4 Klinik Bot Modu, Tercih Formu & Gunluk Pilot Raporu ----
    if (path === "/api/v1/bot/mode") {
      if (!state.botMode) {
        state.botMode = {
          effective_mode: "SHADOW_7D",
          mode: "SHADOW_7D",
          full_auto_gate: { passed: false, blockers: ["SHADOW_DAYS_LT_7", "POLICY_NOT_SIGNED"] },
          updated_at: new Date().toISOString(),
        };
      }
      if (method === "PUT" && body && body.mode) {
        const next = String(body.mode).toUpperCase();
        state.botMode.effective_mode = next;
        state.botMode.mode = next;
        state.botMode.updated_at = new Date().toISOString();
      }
      return jsonResp({ ok: true, ...state.botMode });
    }
    if (path === "/api/v1/bot/policy") {
      if (!state.botPolicy) {
        state.botPolicy = {
          current: { version: 1, source_channel: "web_form", status: "active", signed_at: new Date().toISOString() },
          pending: [],
        };
      }
      if (method === "POST") {
        const v = ((state.botPolicy.current && state.botPolicy.current.version) || 0) + 1;
        state.botPolicy.current = { version: v, source_channel: (body && body.source_channel) || "web_form", status: "active", signed_at: new Date().toISOString() };
        return jsonResp({ ok: true, version: v, status: "active" });
      }
      return jsonResp({ ok: true, ...state.botPolicy });
    }
    if ((m = path.match(/^\/api\/v1\/bot\/policy\/(\d+)\/approve$/)) && method === "POST") {
      return jsonResp({ ok: true, version: Number(m[1]), status: "active" });
    }
    if (path === "/api/v1/bot/pilot-report") {
      const day = searchParams.get("day") || new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      return jsonResp({
        ok: true,
        day,
        day_verdict: { day_passed: true, no_activity: false },
        metrics: { wrong_slot: 0, missed_call_rate: 0.012, handoff_p95_s: 2.4, draft_approval_rate: 0.96 },
      });
    }
    if ((m = path.match(/^\/app\/api\/conversations\/(\d+)\/drafts\/(\d+)\/review$/)) && method === "POST") {
      return jsonResp({ ok: true, patient_id: Number(m[1]), message_id: Number(m[2]), status: (body && body.decision) || "approved" });
    }
    return null;
  }

  const origOpen = window.open.bind(window);
  window.open = function (url, target, features) {
    try {
      const s = String(url || "");
      if (s.includes("/api/v1/satisfaction/qr-card")) {
        return origOpen("./qr-card-demo.html", target || "_blank", features);
      }
      if (s.includes("/integrations/meta/oauth-popup")) {
        return origOpen("./meta-oauth-demo.html", target || "_blank", features);
      }
    } catch {}
    return origOpen(url, target, features);
  };

  window.fetch = async function (input, init) {
    try {
      const rawUrl = typeof input === "string" ? input : (input && input.url ? input.url : "");
      const parsed = new URL(rawUrl, window.location.href);
      const p = parsed.pathname;
      if (p.startsWith("/auth/") || p.startsWith("/app/api/") || p.startsWith("/api/") || p === "/lead") {
        const meth = String((init && init.method) || (input && input.method) || "GET").toUpperCase();
        const res = route(p, parsed.searchParams, meth, parseBody(init));
        return res || jsonResp({ ok: true, items: [] });
      }
    } catch {}
    return origFetch(input, init);
  };
})();
