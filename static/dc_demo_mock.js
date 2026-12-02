/* DentaCore v7.0 Public Static Demo Mock Engine (Zero-Login Interactive Preview — All Data Fictional) */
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
      "DentaCore v7.0 — Ornek Klinik Belge (Demo)",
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
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><rect width="640" height="320" fill="#06182B"/><text x="320" y="155" fill="#7CE8DC" font-family="sans-serif" font-size="18" text-anchor="middle">DentaCore v7.0 Demo Panoramik OPG Onizleme</text><text x="320" y="185" fill="#94A3B8" font-family="sans-serif" font-size="13" text-anchor="middle">Ornek veri — gercek hasta goruntusu degildir</text></svg>'
  );

  const state = {
    nextId: 300,
    user: { id: 1, clinic_id: 1, email: "demo@klinik.example", full_name: "Dt. Ahmet Yılmaz (Demo)", role: "owner", totp_enabled: true, is_hq: true },
    staff: [
      { id: 1, email: "demo@klinik.example", full_name: "Dt. Ahmet Yılmaz", role: "owner", job_title: "Başhekim", share_pct: 50, totp_enabled: true, active: true, whatsapp: true },
      { id: 2, email: "hekim@klinik.example", full_name: "Dt. Selin Karahan", role: "doctor", job_title: "Endodonti Uzmanı", share_pct: 40, totp_enabled: true, active: true, whatsapp: true },
      { id: 3, email: "sekreter@klinik.example", full_name: "Merve Aydın", role: "secretary", job_title: "Hasta Koordinatörü", share_pct: 0, totp_enabled: false, active: true, whatsapp: false },
    ],
    patients: [
      { id: 1, name: "Ayşe Demir", display_name: "Ayşe Demir", birth_date: "1988-04-14", lang: "tr", channel: "wa", active: true, raw_phone: "+905325550111", phone: "+90 5** *** 01 11", email: "ayse.demo@ornek.test", city: "İstanbul / Kadıköy", balance: 4500, red_flag: true, created_at: atDay(-40, 10), last_appt: atDay(0, 10) },
      { id: 2, name: "Mehmet Kaya", display_name: "Mehmet Kaya", birth_date: "1979-09-22", lang: "tr", channel: "wa", active: true, raw_phone: "+905335550112", phone: "+90 5** *** 01 12", email: "mehmet.demo@ornek.test", city: "İstanbul / Beşiktaş", balance: 0, red_flag: false, created_at: atDay(-25, 11), last_appt: atDay(0, 11) },
      { id: 3, name: "Zeynep Arslan", display_name: "Zeynep Arslan", birth_date: "1994-02-08", lang: "tr", channel: "ig", active: true, raw_phone: "+905345550113", phone: "+90 5** *** 01 13", email: "zeynep.demo@ornek.test", city: "İstanbul / Şişli", balance: 12000, red_flag: false, created_at: atDay(-14, 14), last_appt: atDay(0, 13) },
      { id: 4, name: "Oliver Bennett", display_name: "Oliver Bennett", birth_date: "1983-11-30", lang: "en", channel: "wa", active: true, raw_phone: "+447700900412", phone: "+44 7*** *** 412", email: "oliver.demo@example.test", city: "London (Health Tourism)", balance: 18500, red_flag: false, created_at: atDay(-7, 15), last_appt: atDay(0, 15) },
      { id: 5, name: "Elif Çelik", display_name: "Elif Çelik", birth_date: "1991-06-19", lang: "tr", channel: "wa", active: true, raw_phone: "+905355550115", phone: "+90 5** *** 01 15", email: "elif.demo@ornek.test", city: "İstanbul / Ataşehir", balance: 0, red_flag: false, created_at: atDay(-3, 9), last_appt: atDay(0, 16) },
      { id: 6, name: "Şükrü Çağlar İğdır", display_name: "Şükrü Çağlar İğdır", birth_date: "1986-01-27", lang: "tr", channel: "ig", active: true, raw_phone: "+905365550881", phone: "+90 5** *** 08 81", email: "sukru.demo@ornek.test", city: "İstanbul / Üsküdar", balance: 3200, red_flag: false, created_at: atDay(-1, 16), last_appt: atDay(1, 10) },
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
        { id: 1501, category: "xray", stage: "panoramic", filename: "opg_panoramik_ornek_demo.svg", mime: "image/svg+xml", size_bytes: 18432, qc_verdict: "ok", is_pdf: false, is_xray: true, download_url: demoXraySvg, created_at: atDay(-12, 10) },
        { id: 1502, category: "document", stage: "tedavi_plani", filename: "dentacore_tedavi_plani_H1001_demo.pdf", mime: "application/pdf", size_bytes: 24576, qc_verdict: "ok", is_pdf: true, is_xray: false, download_url: makeDemoPdfBlobUrl("Tedavi Plani Ozeti", "Ayse Demir", "Dis 36 implant kontrolu ve Dis 16 dolgu plani"), created_at: atDay(-3, 14) },
      ],
    },
    pdfDedupCache: {},
    integrations: {
      pms: {
        provider: "medicasimple",
        mode: "webhook",
        base_url: "https://api.medicasimple.com/v1",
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
        { id: 1, provider: "medicasimple", event_type: "patient.upserted", entity_type: "patient", local_id: 1, status: "synced", attempts: 1, last_error: "", created_at: atDay(0, 9, 15), updated_at: atDay(0, 9, 15) },
        { id: 2, provider: "medicasimple", event_type: "appointment.synced", entity_type: "appointment", local_id: 11, status: "synced", attempts: 1, last_error: "", created_at: atDay(0, 9, 30), updated_at: atDay(0, 9, 30) },
        { id: 3, provider: "medicasimple", event_type: "treatment.planned", entity_type: "odontogram", local_id: 502, status: "pending", attempts: 0, last_error: "", created_at: atDay(0, 10, 5), updated_at: atDay(0, 10, 5) },
        { id: 4, provider: "medicasimple", event_type: "invoice.export", entity_type: "payment", local_id: 1301, status: "dead", attempts: 3, last_error: "Uzak sunucu zaman aşımı (demo)", created_at: atDay(0, 8, 45), updated_at: atDay(0, 9, 0) },
      ],
      voiceCalls: [
        { id: 1, provider: "livekit", status: "completed", transferred_to_human: false, duration_sec: 74, summary: "Örnek Demo Çağrı: Hasta yarın 14:00 muayene slotu sordu, canlı takvimden önerildi.", created_at: atDay(0, 9, 45) },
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
    },
    alerts: [
      { id: 901, severity: "HIGH", kind: "allergy", title: "Alerji & Post-op", detail: "Ayşe Demir — Penisilin alerjisi, 24 sa kontrolü", patient_id: 1, created_at: atDay(0, 9, 0), acked: false },
      { id: 902, severity: "WARN", kind: "delay", title: "Koltuk K-2", detail: "Mehmet Kaya — kanal tedavisi 10 dk uzadı", patient_id: 2, created_at: atDay(0, 10, 45), acked: false },
      { id: 903, severity: "INFO", kind: "stock", title: "Kritik Stok", detail: "Nanohibrit Kompozit A2: 3 şırınga (min: 5)", patient_id: null, created_at: atDay(0, 8, 30), acked: false },
    ],
    waitlist: [
      { id: 951, patient_id: 6, patient: "Şükrü Çağlar İğdır", treatment: "Estetik Dolgu", priority: "urgent", priority_score: 94, wait_min: 14, status: "waiting", created_at: atDay(0, 9, 45) },
      { id: 952, patient_id: 3, patient: "Zeynep Arslan", treatment: "Zirkonyum Prova", priority: "high", priority_score: 82, wait_min: 9, status: "waiting", created_at: atDay(0, 10, 0) },
      { id: 953, patient_id: 4, patient: "Oliver Bennett", treatment: "Implant Consult", priority: "normal", priority_score: 70, wait_min: 5, status: "waiting", created_at: atDay(0, 10, 15) },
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
    closings: [{ id: 1401, period_date: todayYmd, cash_kurus: 650000, pos_kurus: 1850000, iban_kurus: 1400000, status: "OPEN", closed_by: "Dt. Ahmet Yılmaz" }],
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
      address: "Örnek Cad. No:10 (Demo)",
      phone: "+90 216 555 01 01",
      chairs: 3,
      work_minutes: 600,
      wa_phone_id: "DEMO_DRY_RUN",
      ig_handle: "@ornek_demo",
      google_review_url: "",
      autopilot_name: "DentaCore Asistan",
    },
  };

  const jsonResp = (data, status = 200) => new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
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
    const pmsSt = !pms.enabled ? "disabled" : (pms.last_verified_at ? "verified" : (pms.base_url && (pms.has_api_key || pms.has_webhook_secret) ? "configured" : "queued_only"));
    const waSt = wa.active && wa.last_verified_at ? "verified" : (wa.active && wa.external_account_id ? "configured" : "not_configured");
    const igSt = ig.active && ig.last_verified_at ? "verified" : (ig.active && ig.external_account_id ? "configured" : "not_configured");
    const vcSt = vc.active && vc.voice_provider !== "disabled" && vc.sip_domain ? "configured" : "disabled";
    return {
      clinic_id: 1,
      cards: [
        { id: "medicasimple", category: "clinical", title: "MedicaSimple / PMS Köprüsü", status: pmsSt, mode: pms.mode, last_sync_at: pms.last_sync_at, last_verified_at: pms.last_verified_at },
        { id: "enabiz_uss", category: "clinical", title: "e-Nabız / USS Hazırlık", status: "planned", queued_items: 0 },
        { id: "whatsapp", category: "messaging", title: "WhatsApp Business", status: waSt, coexistence_enabled: wa.coexistence_enabled, ai_auto_reply_enabled: wa.ai_auto_reply_enabled, templates_approved: wa.default_templates_approved, last_verified_at: wa.last_verified_at },
        { id: "instagram", category: "messaging", title: "Instagram (Meta)", status: igSt, ai_auto_reply_enabled: ig.ai_auto_reply_enabled, last_verified_at: ig.last_verified_at },
        { id: "voice_ai", category: "voice", title: "Sesli AI Resepsiyonist", status: vcSt, voice_provider: vc.voice_provider, cross_border_mechanism: vc.cross_border_mechanism, total_calls: state.integrations.voiceCalls.length, handoffs: 1 },
        { id: "sms", category: "messaging", title: "SMS", status: "not_configured" },
        { id: "pacs_dicom", category: "radiology", title: "Röntgen / DICOM Karantina", status: "local_only" },
        { id: "eimza", category: "documents", title: "PDF Belge Taslakları", status: "local_only" },
        { id: "efatura", category: "billing", title: "e-Fatura / e-Arşiv", status: "planned" },
        { id: "muhasebe", category: "billing", title: "Muhasebe (CSV)", status: "planned" },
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
      sync_stats: { synced: state.integrations.pmsLogs.length, pending: 0, dead: 0 },
    };
  }

  function route(path, searchParams, method, body) {
    let m;
    if (path === "/auth/me") return jsonResp({ csrf: "demo-csrf-token", user: state.user, scope: "full", clinic: state.settings.name, clinic_id: 1, home_clinic_id: 1, idle_seconds: 3600 });
    if (path === "/auth/login") return jsonResp({ ok: true, csrf: "demo-csrf-token", scope: "full", user: state.user });
    if (path === "/auth/logout" || path === "/auth/sessions/revoke-all") return jsonResp({ ok: true, demo_note: "Demo oturumu yenilendi" });
    if (path === "/auth/totp/setup") return jsonResp({ secret: "DEMO-ONLY-TOTP", otpauth_uri: "otpauth://totp/DentaCore:demo", recovery_codes: ["DEMO-0001", "DEMO-0002"] });
    if (path === "/auth/totp/enable") return jsonResp({ ok: true });
    if (path === "/lead" || path === "/api/campaigns/track") return jsonResp({ ok: true, status: "DEMO_PREVIEW", message: "Demo modunda önizleme kaydedildi." });

    // v7.0 Entegrasyon Merkezi
    if (path === "/api/v1/integrations/overview" && method === "GET") return jsonResp(buildIntegrationsOverview());
    if (path === "/api/v1/integrations/pms" && method === "GET") {
      const pms = state.integrations.pms;
      const st = !pms.enabled ? "disabled" : (pms.last_verified_at ? "verified" : (pms.base_url && (pms.has_api_key || pms.has_webhook_secret) ? "configured" : "queued_only"));
      return jsonResp({ ...pms, status: st });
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
    if (path === "/api/v1/integrations/pms/logs" && method === "GET") return jsonResp({ items: state.integrations.pmsLogs });
    if ((m = path.match(/^\/api\/v1\/integrations\/pms\/outbox\/(\d+)\/requeue$/)) && method === "POST") {
      const hit = state.integrations.pmsLogs.find((x) => x.id === Number(m[1]));
      if (hit) { hit.status = "pending"; hit.last_error = ""; hit.updated_at = new Date().toISOString(); }
      return jsonResp({ ok: true, id: Number(m[1]), status: "pending" });
    }
    if (path === "/api/v1/integrations/pms/health" && method === "GET") return jsonResp({ ok: true, clinic_id: 1, pending: state.integrations.pmsLogs.filter((x) => x.status === "pending").length, processing: 0, stale_processing: 0, failed: 0, dead: state.integrations.pmsLogs.filter((x) => x.status === "dead").length, synced: state.integrations.pmsLogs.filter((x) => x.status === "synced").length });

    if (path === "/api/v1/integrations/meta/embedded-signup-config" && method === "GET") {
      return jsonResp({
        embedded_signup_version: "v4",
        whatsapp_connected: Boolean(state.integrations.meta.whatsapp.active),
        instagram_connected: Boolean(state.integrations.meta.instagram.active),
        default_templates_approved: Boolean(state.integrations.meta.whatsapp.default_templates_approved),
      });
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
      const ok = vc.voice_provider !== "disabled" && Boolean(vc.sip_domain) && Boolean(vc.transfer_phone_e164);
      return jsonResp({ ok, missing_fields: ok ? [] : ["voice_provider (disabled)"], detail: ok ? "Hazır" : "Sesli AI pilotta kapalıdır." });
    }
    if (path === "/api/v1/voice/calls" && method === "GET") return jsonResp({ calls: state.integrations.voiceCalls });

    if (path === "/api/v1/ai/conversational/turn" && method === "POST") {
      const qTxt = String(body.text || "").toLowerCase();
      const slots = ["Yarın 10:30 (Koltuk 1)", "Yarın 14:00 (Koltuk 2)", "Yarın 16:30 (Koltuk 1)"];
      const urgent = /nefes|bayıl|kanama|şiddetli\s*ağrı/.test(qTxt);
      return jsonResp({
        reply: urgent
          ? "Yapay zeka asistanıyım; acil bir durum belirtiyorsunuz. Lütfen 112'yi arayın, aynı anda klinik ekibimize acil bildirim ilettim."
          : `Merhaba, yapay zeka klinik asistanınızım. Örnek Diş Polikliniği canlı takviminde müsait saatlerimiz: ${slots.join(", ")}. Hangisi sizin için uygunsa randevunuzu hemen oluşturabilirim.`,
        mode: "deterministic_grounded",
        used_template: false,
        handoff_required: urgent,
        slots_offered: urgent ? [] : slots,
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
      return jsonResp({ patient_id: pid, documents: state.documents[pid] || [] });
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
      return jsonResp({ ok: true, id: Number(m[1]), seat_readiness: ap ? ap.seat_readiness : "READY" });
    }
    if (path === "/api/v1/outbox/unknown-classes") return jsonResp({ items: state.unknownClasses, open_count: state.unknownClasses.length });
    if (path === "/api/v1/outbox/drain-status") return jsonResp({ pending: 0, processing: 0, dead: 0, ok: true });
    if (path === "/api/v1/patients/search" && method === "POST") {
      const q = String(body.q || "").trim().toLowerCase();
      const items = state.patients.filter((a) => !q || a.name.toLowerCase().includes(q) || `h-${1000 + a.id}`.includes(q)).map((a) => ({
        id: a.id, display_name: a.name, birth_date: a.birth_date || "", active: a.active, balance: a.balance, red_flag: a.red_flag, city: a.city,
      }));
      return jsonResp({ query_normalized: q, tokens: q ? [q] : [], limit: 25, working_set_exempt: false, items });
    }
    if (path === "/app/api/patients" && method === "GET") return jsonResp(state.patients.map((p) => ({ ...p, phone: maskPhone(p.raw_phone || p.phone) })));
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
        const rec = { id: ++state.nextId, tooth_fdi: Number(body.tooth_fdi || 11), surface: body.surface || "O", status: body.status || "planned", procedure: body.procedure || "Kontrol", note: body.note || "", created_at: new Date().toISOString() };
        recs.unshift(rec);
        return jsonResp(rec);
      }
      return jsonResp({ patient_id: pid, clinic_id: 1, records: recs, summary: { total_records: recs.length, treated_count: recs.filter((a) => a.status === "treated").length, planned_count: recs.filter((a) => a.status === "planned").length } });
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
      if (method === "POST") { const rec = { id: ++state.nextId, exam_date: todayYmd, ...body }; exs.unshift(rec); return jsonResp(rec); }
      return jsonResp({ exams: exs, comparison_with_previous: null });
    }
    if ((m = path.match(/^\/app\/api\/patients\/(\d+)\/medical-alerts$/))) {
      const pid = Number(m[1]);
      if (method === "POST") {
        const cur = state.medicalAlerts[pid] || { primary_pinned: true, summary_state: "PRESENT", summary_label_tr: "UYARI VAR", has_conflict: false, expired_count: 0, alerts: [] };
        cur.alerts.push({ id: ++state.nextId, ...body, verified_at: new Date().toISOString() });
        state.medicalAlerts[pid] = cur;
        return jsonResp(cur);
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
    if ((m = path.match(/^\/app\/api\/patients\/(\d+)\/(installments|treatment-consents)$/))) return jsonResp(method === "POST" ? { id: ++state.nextId, ok: true, status: "CREATED" } : []);
    if (path === "/app/api/appointments" && method === "GET") return jsonResp(state.appointments);
    if (path === "/app/api/appointments" && method === "POST") {
      const pat = state.patients.find((a) => a.id === Number(body.patient_id)) || state.patients[0];
      const ap = { id: ++state.nextId, starts_at: body.starts_at || atDay(0, 17, 0), duration_min: Number(body.duration_min || 30), treatment: body.treatment || "Kontrol", chair: String(body.chair || "1"), status: "confirmed", fsm_state: "CONFIRMED", seat_readiness: "NOT_READY", source: "panel", patient_id: pat.id, patient: pat.name, doctor: "Dt. Ahmet Yılmaz", red_flag: pat.red_flag };
      state.appointments.push(ap);
      return jsonResp(ap);
    }
    if ((m = path.match(/^\/app\/api\/appointments\/(\d+)\/status$/)) && method === "POST") {
      const ap = state.appointments.find((n) => n.id === Number(m[1]));
      if (ap && body.status) ap.status = body.status;
      return jsonResp({ ok: true });
    }
    if (path === "/app/api/conversations") {
      return jsonResp(state.patients.map((t) => {
        const msgs = state.messages[t.id] || [];
        const last = msgs[msgs.length - 1];
        return { id: t.id, display_name: t.name, channel: t.channel, lang: t.lang, last_at: last ? last.created_at : null, last_layer: last ? last.layer : null, last_intent: last ? last.intent : null, last_delivery_status: last ? "SENT" : null, last_delivery_error: null, msg_count: msgs.length, last_body: last ? last.body : null, last_dir: last ? last.direction : null };
      }));
    }
    if ((m = path.match(/^\/app\/api\/conversations\/(\d+)\/messages$/))) return jsonResp(state.messages[Number(m[1])] || []);
    if ((m = path.match(/^\/app\/api\/conversations\/(\d+)\/send$/)) && method === "POST") {
      const pid = Number(m[1]);
      const msgs = state.messages[pid] || (state.messages[pid] = []);
      const msg = { id: ++state.nextId, direction: "out", body: body.text || "", layer: "demo-manuel", intent: "manual", created_at: new Date().toISOString() };
      msgs.push(msg);
      return jsonResp({ ok: true, dry_run: true, message: msg });
    }
    if (path === "/app/api/alerts") return jsonResp(state.alerts);
    if ((m = path.match(/^\/app\/api\/alerts\/(\d+)\/ack$/)) && method === "POST") {
      const al = state.alerts.find((n) => n.id === Number(m[1]));
      if (al) al.acked = true;
      return jsonResp({ ok: true });
    }
    if (path === "/app/api/waitlist") return jsonResp(state.waitlist);
    if (path === "/app/api/templates") return jsonResp(state.templates);
    if (path === "/app/api/kasa") {
      const paid = state.payments.reduce((acc, a) => acc + a.amount, 0);
      return jsonResp({ billed: 57200, paid, receivable: Math.max(0, 57200 - paid), methods: [{ method: "POS", total: 18500, count: 1 }, { method: "IBAN", total: 14000, count: 1 }, { method: "CASH", total: 6500, count: 1 }], entries: state.payments, shares: [{ full_name: "Dt. Ahmet Yılmaz", share_pct: 50, billed: 32500, share_try: 16250 }, { full_name: "Dt. Selin Karahan", share_pct: 40, billed: 24700, share_try: 9880 }] });
    }
    if (path === "/app/api/payments" && method === "POST") {
      const pat = state.patients.find((a) => a.id === Number(body.patient_id)) || state.patients[0];
      const rec = { id: ++state.nextId, patient_id: pat.id, patient: pat.name, amount: Number(body.amount || 0), method: body.method || "POS", note: body.note || "Demo tahsilat", created_at: new Date().toISOString() };
      state.payments.unshift(rec);
      return jsonResp(rec);
    }
    if (path === "/app/api/kasa/closings") {
      if (method === "POST") {
        const cl = { id: ++state.nextId, period_date: todayYmd, cash_kurus: 650000, pos_kurus: 1850000, iban_kurus: 1400000, status: "CLOSED", closed_by: state.user.full_name };
        state.closings.unshift(cl);
        return jsonResp(cl);
      }
      return jsonResp(state.closings);
    }
    if (path === "/app/api/inventory") {
      if (method === "POST") { const rec = { id: ++state.nextId, ...body, qty: Number(body.qty || 1), min_qty: Number(body.min_qty || 1) }; state.inventory.unshift(rec); return jsonResp(rec); }
      return jsonResp(state.inventory);
    }
    if ((m = path.match(/^\/app\/api\/inventory\/(\d+)\/move$/)) && method === "POST") {
      const it = state.inventory.find((n) => n.id === Number(m[1]));
      if (it) it.qty = Math.max(0, it.qty + Number(body.delta || 0));
      return jsonResp(it || { ok: true });
    }
    if (path === "/app/api/lab-orders") {
      if (method === "POST") {
        const pat = state.patients.find((a) => a.id === Number(body.patient_id)) || state.patients[0];
        const rec = { id: ++state.nextId, patient_id: pat.id, patient: pat.name, lab_name: body.lab_name || "Demo Lab", work_type: body.work_type || "Kron", status: "ORDERED", sent_date: todayYmd, due_date: todayYmd, cost_kurus: 300000 };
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
      if (method === "POST") { const rec = { id: ++state.nextId, ...body, placed_at: todayYmd }; state.implants.unshift(rec); return jsonResp(rec); }
      return jsonResp({ uts_live_connected: false, uts_honesty_notice_tr: "Demo modunda ÜTS canlı bağlantısı kapalıdır; kayıtlar örnek lot/seri pasaportunu gösterir.", items: state.implants, records: state.implants });
    }
    if (path === "/app/api/staff") return jsonResp(state.staff);
    if (path === "/app/api/audit") return jsonResp(state.audit);
    if (path === "/app/api/settings") { if (method === "POST") Object.assign(state.settings, body); return jsonResp(state.settings); }
    if (path === "/api/v1/morning-huddle") return jsonResp({ day: todayYmd, query_count: 1, chair_utilization_pct: 70, active_appointments: 5, confirmed_appointments: 4, dr3_alert_patients_today: 1, open_obligations: 1, delayed_labs: 0, skt_expiring_60d: 1, open_satisfaction: 0 });
    if (path === "/api/v1/ai/governance/status") return jsonResp({ mode: "draft_shadow", shadow_days_completed: 7, gate_passed: true, clinician_board_signed: false, can_exit_7d_shadow_to_autonomous: false });
    if (path === "/api/v1/capability-tokens") {
      if (method === "POST") { const tk = { id: `demo-cap-${++state.nextId}`, patient_id: body.patient_id || 1, purpose: body.purpose || "anamnesis", status: "ACTIVE", created_at: new Date().toISOString() }; state.capTokens.unshift(tk); return jsonResp(tk); }
      return jsonResp({ items: state.capTokens });
    }
    return null;
  }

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
