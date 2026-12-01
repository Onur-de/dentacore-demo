(() => {
  "use strict";
  try { localStorage.setItem("dc_has_session", "1"); } catch (_e) {}
  try {
    if (/\/app\.html$/i.test(window.location.pathname) && !window.location.hash.startsWith("#/")) {
      history.replaceState(null, "", "#/overview");
    }
  } catch (_e) {}
  try {
    if ("serviceWorker" in navigator && navigator.serviceWorker) {
      Object.defineProperty(navigator.serviceWorker, "register", {
        configurable: true,
        value: () => Promise.resolve({ scope: "./", unregister: () => Promise.resolve(true) }),
      });
    }
  } catch (_e) {}

  const origFetch = window.fetch.bind(window);
  const pad = (n) => String(n).padStart(2, "0");
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const isoDay = (dayOff, hr, min = 0) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOff, hr, min, 0, 0).toISOString();
  const shortD = (dayOff) => {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOff);
    return `${pad(dt.getDate())}.${pad(dt.getMonth() + 1)}`;
  };

  const DB = {
    nextId: 300,
    user: {
      id: 1,
      clinic_id: 1,
      email: "onur.demir@dentacore.example",
      full_name: "Dr. Onur Demir",
      job_title: "Klinik Yöneticisi",
      role: "owner",
      totp_enabled: true,
      is_hq: true,
    },
    staff: [
      { id: 1, email: "onur.demir@dentacore.example", full_name: "Dr. Onur Demir", role: "owner", job_title: "Klinik Yöneticisi", share_pct: 50, totp_enabled: true, active: true, whatsapp: true },
      { id: 2, email: "ayse.polat@dentacore.example", full_name: "Dr. Ayşe Polat", role: "doctor", job_title: "Restoratif Uzmanı", share_pct: 40, totp_enabled: true, active: true, whatsapp: true },
      { id: 3, email: "burak.yildiz@dentacore.example", full_name: "Dt. Burak Yıldız", role: "doctor", job_title: "Cerrahi & İmplantoloji", share_pct: 40, totp_enabled: true, active: true, whatsapp: true },
    ],
    patients: [
      {
        id: 1,
        patient_code: "H-1024",
        name: "Ayşe Yılmaz",
        display_name: "Ayşe Yılmaz",
        age: 34,
        birth_date: "1992-04-14",
        lang: "tr",
        channel: "wa",
        active: true,
        phone: "+90 532 468 71 90",
        email: "ayse.yilmaz@gmail.com",
        city: "Bursa, Nilüfer",
        balance: 4500,
        red_flag: true,
        medical_conditions: ["Hipertansiyon", "Diyabet (Tip 2)"],
        treatment_plans: [
          { title: "Kanal Tedavisi", tooth: "Diş 36", progress: 60, status: "Devam Ediyor (%60)", kind: "tooth" },
          { title: "İmplant", tooth: "Diş 46", progress: 0, status: "Planlandı", due: "Planlandı (15 Ara 2026)", kind: "implant" },
        ],
        created_at: isoDay(-40, 10),
        last_appt: isoDay(0, 9, 30),
      },
      {
        id: 2,
        patient_code: "H-1025",
        name: "Mehmet Kaya",
        display_name: "Mehmet Kaya",
        age: 45,
        birth_date: "1981-09-22",
        lang: "tr",
        channel: "wa",
        active: true,
        phone: "+90 533 214 66 12",
        email: "mehmet.kaya@example.com",
        city: "Bursa, Osmangazi",
        balance: 8200,
        red_flag: false,
        medical_conditions: ["Kan Sulandırıcı"],
        treatment_plans: [
          { title: "İmplant Konsültasyonu", tooth: "Diş 46", progress: 40, status: "Devam Ediyor (%40)", kind: "implant" },
        ],
        created_at: isoDay(-25, 11),
        last_appt: isoDay(0, 10, 30),
      },
      {
        id: 3,
        patient_code: "H-1026",
        name: "Elif Demir",
        display_name: "Elif Demir",
        age: 29,
        birth_date: "1997-02-08",
        lang: "tr",
        channel: "ig",
        active: true,
        phone: "+90 542 819 33 45",
        email: "elif.demir@example.com",
        city: "Bursa, Nilüfer",
        balance: 0,
        red_flag: false,
        medical_conditions: [],
        treatment_plans: [
          { title: "Kompozit Dolgu", tooth: "Diş 16, 26", progress: 80, status: "Devam Ediyor (%80)", kind: "tooth" },
        ],
        created_at: isoDay(-14, 14),
        last_appt: isoDay(0, 11, 30),
      },
      {
        id: 4,
        patient_code: "H-1027",
        name: "Can Arslan",
        display_name: "Can Arslan",
        age: 38,
        birth_date: "1988-11-30",
        lang: "tr",
        channel: "wa",
        active: true,
        phone: "+90 535 771 20 88",
        email: "can.arslan@example.com",
        city: "Bursa, Mudanya",
        balance: 0,
        red_flag: false,
        medical_conditions: [],
        treatment_plans: [
          { title: "Diş Taşı Temizliği", tooth: "Tüm Ark", progress: 100, status: "Tamamlandı (%100)", kind: "tooth" },
        ],
        created_at: isoDay(-10, 15),
        last_appt: isoDay(0, 12, 30),
      },
      {
        id: 5,
        patient_code: "H-1028",
        name: "Zeynep Kara",
        display_name: "Zeynep Kara",
        age: 31,
        birth_date: "1995-06-19",
        lang: "tr",
        channel: "wa",
        active: true,
        phone: "+90 530 412 90 15",
        email: "zeynep.kara@example.com",
        city: "Bursa, Nilüfer",
        balance: 12000,
        red_flag: false,
        medical_conditions: [],
        treatment_plans: [
          { title: "Zirkonyum Kuron Hazırlığı", tooth: "Diş 14", progress: 40, status: "Devam Ediyor (%40)", kind: "tooth" },
        ],
        created_at: isoDay(-7, 9),
        last_appt: isoDay(0, 14, 30),
      },
      {
        id: 6,
        patient_code: "H-1029",
        name: "Ahmet Koç",
        display_name: "Ahmet Koç",
        age: 42,
        birth_date: "1984-01-27",
        lang: "tr",
        channel: "ig",
        active: true,
        phone: "+90 536 903 44 18",
        email: "ahmet.koc@example.com",
        city: "Bursa, Yıldırım",
        balance: 1800,
        red_flag: false,
        medical_conditions: [],
        treatment_plans: [
          { title: "20 Yaş Diş Çekimi", tooth: "Diş 38", progress: 0, status: "Planlandı", due: "Bugün 15:30", kind: "tooth" },
        ],
        created_at: isoDay(-3, 16),
        last_appt: isoDay(0, 15, 30),
      },
      {
        id: 7,
        patient_code: "H-1030",
        name: "Deniz Arslan",
        display_name: "Deniz Arslan",
        age: 27,
        birth_date: "1999-08-12",
        lang: "tr",
        channel: "wa",
        active: true,
        phone: "+90 538 610 19 04",
        email: "deniz.arslan@example.com",
        city: "Bursa, Nilüfer",
        balance: 0,
        red_flag: false,
        medical_conditions: [],
        treatment_plans: [
          { title: "6 Aylık Kontrol", tooth: "Genel", progress: 0, status: "Planlandı", due: "Bugün 16:30", kind: "tooth" },
        ],
        created_at: isoDay(-1, 14),
        last_appt: isoDay(0, 16, 30),
      },
      {
        id: 8,
        patient_code: "H-1031",
        name: "Burak Şahin",
        display_name: "Burak Şahin",
        age: 36,
        birth_date: "1990-05-03",
        lang: "tr",
        channel: "wa",
        active: true,
        phone: "+90 532 718 42 55",
        email: "burak.sahin@example.com",
        city: "Bursa, Osmangazi",
        balance: 6400,
        red_flag: false,
        medical_conditions: ["Astım"],
        treatment_plans: [
          { title: "Zirkonyum Köprü", tooth: "Diş 24–26", progress: 50, status: "Devam Ediyor (%50)", kind: "tooth" },
        ],
        created_at: isoDay(-18, 10),
        last_appt: isoDay(-2, 11, 0),
      },
      {
        id: 9,
        patient_code: "H-1032",
        name: "Selin Aydın",
        display_name: "Selin Aydın",
        age: 25,
        birth_date: "2001-03-17",
        lang: "tr",
        channel: "ig",
        active: true,
        phone: "+90 544 392 18 70",
        email: "selin.aydin@example.com",
        city: "Bursa, Nilüfer",
        balance: 0,
        red_flag: false,
        medical_conditions: [],
        treatment_plans: [
          { title: "Şeffaf Plak (Ortodonti)", tooth: "Üst & Alt Ark", progress: 75, status: "Devam Ediyor (%75)", kind: "tooth" },
        ],
        created_at: isoDay(-35, 13),
        last_appt: isoDay(-5, 15, 0),
      },
      {
        id: 10,
        patient_code: "H-1033",
        name: "Emre Çelik",
        display_name: "Emre Çelik",
        age: 51,
        birth_date: "1975-11-09",
        lang: "tr",
        channel: "wa",
        active: true,
        phone: "+90 533 880 61 29",
        email: "emre.celik@example.com",
        city: "Bursa, Mudanya",
        balance: 15500,
        red_flag: true,
        medical_conditions: ["Lateks Alerjisi", "Hipertansiyon"],
        treatment_plans: [
          { title: "All-on-4 İmplant", tooth: "Alt Çene", progress: 35, status: "Devam Ediyor (%35)", kind: "implant" },
        ],
        created_at: isoDay(-52, 9),
        last_appt: isoDay(-1, 14, 0),
      },
      {
        id: 11,
        patient_code: "H-1034",
        name: "Merve Yıldırım",
        display_name: "Merve Yıldırım",
        age: 33,
        birth_date: "1993-07-24",
        lang: "tr",
        channel: "wa",
        active: false,
        phone: "+90 537 512 88 03",
        email: "merve.yildirim@example.com",
        city: "Bursa, Yıldırım",
        balance: 0,
        red_flag: false,
        medical_conditions: [],
        treatment_plans: [],
        created_at: isoDay(-90, 12),
        last_appt: isoDay(-45, 10, 0),
      },
    ],
    appointments: [
      { id: 11, starts_at: isoDay(0, 9, 30), duration_min: 45, treatment: "Kanal Tedavisi", chair: "1", status: "in_chair", display_status: "Devam Ediyor", fsm_state: "IN_CHAIR", seat_readiness: "IN_USE", source: "wa", patient_id: 1, patient: "Ayşe Yılmaz", doctor: "Dr. Onur Demir", red_flag: true },
      { id: 12, starts_at: isoDay(0, 10, 30), duration_min: 45, treatment: "İmplant Konsültasyonu", chair: "2", status: "arrived", display_status: "Beklemede", fsm_state: "ARRIVED", seat_readiness: "NOT_READY", source: "panel", patient_id: 2, patient: "Mehmet Kaya", doctor: "Dr. Onur Demir", red_flag: false },
      { id: 13, starts_at: isoDay(0, 11, 30), duration_min: 45, treatment: "Dolgu (2 Diş)", chair: "1", status: "confirmed", display_status: "Hazır", fsm_state: "CONFIRMED", seat_readiness: "READY", source: "ig", patient_id: 3, patient: "Elif Demir", doctor: "Dr. Ayşe Polat", red_flag: false },
      { id: 14, starts_at: isoDay(0, 12, 30), duration_min: 30, treatment: "Diş Taşı Temizliği", chair: "3", status: "done", display_status: "Tamamlandı", fsm_state: "COMPLETED", seat_readiness: "READY", source: "wa", patient_id: 4, patient: "Can Arslan", doctor: "Dt. Burak Yıldız", red_flag: false },
      { id: 15, starts_at: isoDay(0, 14, 30), duration_min: 45, treatment: "Kuron Hazırlığı", chair: "2", status: "confirmed", display_status: "Planlandı", fsm_state: "CONFIRMED", seat_readiness: "NOT_READY", source: "panel", patient_id: 5, patient: "Zeynep Kara", doctor: "Dr. Onur Demir", red_flag: false },
      { id: 16, starts_at: isoDay(0, 15, 30), duration_min: 30, treatment: "Çekim", chair: "3", status: "booked", display_status: "Planlandı", fsm_state: "CONFIRMED", seat_readiness: "NOT_READY", source: "wa", patient_id: 6, patient: "Ahmet Koç", doctor: "Dt. Burak Yıldız", red_flag: false },
      { id: 17, starts_at: isoDay(0, 16, 30), duration_min: 30, treatment: "Kontrol", chair: "1", status: "booked", display_status: "Planlandı", fsm_state: "CONFIRMED", seat_readiness: "NOT_READY", source: "panel", patient_id: 7, patient: "Deniz Arslan", doctor: "Dr. Ayşe Polat", red_flag: false },
      { id: 18, starts_at: isoDay(1, 10, 0), duration_min: 45, treatment: "İmplant Kontrol", chair: "2", status: "confirmed", display_status: "Planlandı", fsm_state: "CONFIRMED", seat_readiness: "NOT_READY", source: "wa", patient_id: 2, patient: "Mehmet Kaya", doctor: "Dr. Onur Demir", red_flag: false },
    ],
    odontogram: {
      1: [
        { id: 501, tooth_fdi: 46, surface: "FULL", status: "implant", procedure: "Titanyum İmplant", note: "Straumann BLX planlandı", created_at: isoDay(-20, 11) },
        { id: 502, tooth_fdi: 36, surface: "FULL", status: "root_canal", procedure: "Kanal Tedavisi", note: "2. seans devam ediyor (%60)", created_at: isoDay(-4, 10) },
        { id: 503, tooth_fdi: 16, surface: "O", status: "treated", procedure: "Kompozit Dolgu", note: "Oklüzal dolgu tamam", created_at: isoDay(-30, 10) },
        { id: 504, tooth_fdi: 26, surface: "O", status: "treated", procedure: "Kompozit Dolgu", note: "Kompozit restorasyon", created_at: isoDay(-24, 14) },
        { id: 505, tooth_fdi: 24, surface: "M", status: "planned", procedure: "Estetik Dolgu", note: "Kontrol sonrası planlandı", created_at: isoDay(-2, 10) },
      ],
      2: [
        { id: 511, tooth_fdi: 46, surface: "FULL", status: "implant", procedure: "İmplant Planı", note: "CBCT değerlendirildi", created_at: isoDay(-10, 12) },
      ],
      3: [
        { id: 512, tooth_fdi: 16, surface: "O", status: "treated", procedure: "Kompozit Dolgu", note: "A2 kompozit", created_at: isoDay(-5, 14) },
        { id: 513, tooth_fdi: 26, surface: "O", status: "planned", procedure: "Kompozit Dolgu", note: "Bugün planlı", created_at: isoDay(-1, 10) },
      ],
    },
    perio: {
      1: [{ id: 601, exam_date: todayStr, tooth_fdi: 36, pd_mb: 2, pd_b: 2, pd_db: 3, pd_ml: 2, pd_l: 2, pd_dl: 2, bop: false, plaque: false, mobility: 0, furcation: 0, mean_pd: 2.2, max_pd: 3, bop_pct: 0, plaque_pct: 8, doctor_name: "Dr. Onur Demir", doctor_approved: true, note: "Sağlıklı peri-implant doku" }],
    },
    medicalAlerts: {
      1: {
        primary_pinned: true,
        summary_state: "PRESENT",
        summary_label_tr: "UYARI VAR (Penisilin Alerjisi)",
        has_conflict: false,
        expired_count: 0,
        alerts: [
          { id: 701, kind: "allergy", severity: "HIGH", alert_state: "PRESENT", verification_status: "confirmed", substance_code: "PENICILLIN", substance_label: "Penisilin Alerjisi", label: "Penisilin Alerjisi", note: "Amoksisilin reçete edilmez", verified_at: isoDay(-40, 10) },
        ],
      },
    },
    messages: {
      1: [
        { id: 801, direction: "in", body: "Merhaba, bugünkü 09:30 kanal tedavisi randevumu onaylıyorum.", layer: null, intent: "confirm", created_at: isoDay(0, 8, 15) },
        { id: 802, direction: "out", body: "Randevunuz onaylandı. Kliniğimizde görüşmek üzere sağlıklı günler dileriz.", layer: "L1-kural", intent: "randevu_onay", created_at: isoDay(0, 8, 16) },
      ],
      2: [
        { id: 803, direction: "in", body: "İmplant konsültasyonu için 10 dakika gecikebilirim.", layer: null, intent: "delay", created_at: isoDay(0, 10, 15) },
      ],
      5: [
        { id: 805, direction: "in", body: "Kuron hazırlığı için 14:30 uygun mudur?", layer: null, intent: "randevu", created_at: isoDay(0, 10, 40) },
        { id: 806, direction: "out", body: "Evet, 14:30 randevunuz Koltuk 2 için hazırdır.", layer: "L1-kural", intent: "randevu_onay", created_at: isoDay(0, 10, 41) },
      ],
    },
    alerts: [
      { id: 901, severity: "HIGH", kind: "allergy", title: "Alerji Uyarısı", detail: "Ayşe Yılmaz – Penisilin", time_ago: "10 dk önce", patient_id: 1, created_at: isoDay(0, 9, 20), acked: false },
      { id: 902, severity: "WARN", kind: "delay", title: "Geciken Randevu", detail: "Mehmet Kaya (10:30)", time_ago: "15 dk önce", patient_id: 2, created_at: isoDay(0, 10, 15), acked: false },
      { id: 903, severity: "INFO", kind: "lab", title: "Laboratuvar", detail: "3 adet iş emri teslim bekliyor", time_ago: "28 dk önce", patient_id: 5, created_at: isoDay(0, 9, 5), acked: false },
    ],
    waitlist: [
      { id: 951, patient_id: 1, patient: "Ayşe Yılmaz", treatment: "Kanal Tedavisi", wait_min: 10, display_status: "Bekliyor", status: "waiting", priority_score: 95, created_at: isoDay(0, 9, 10) },
      { id: 952, patient_id: 2, patient: "Mehmet Kaya", treatment: "İmplant Kontrol", wait_min: 18, display_status: "Bekliyor", status: "waiting", priority_score: 90, created_at: isoDay(0, 9, 2) },
      { id: 953, patient_id: 3, patient: "Elif Demir", treatment: "Dolgu", wait_min: 25, display_status: "Çağrılacak", status: "calling", priority_score: 88, created_at: isoDay(0, 8, 55) },
      { id: 954, patient_id: 4, patient: "Can Arslan", treatment: "Diş Taşı Temizliği", wait_min: 32, display_status: "Bekliyor", status: "waiting", priority_score: 82, created_at: isoDay(0, 8, 48) },
      { id: 955, patient_id: 5, patient: "Zeynep Kara", treatment: "Kontrol", wait_min: 40, display_status: "Bekliyor", status: "waiting", priority_score: 78, created_at: isoDay(0, 8, 40) },
    ],
    templates: [
      { id: 1, name: "appointment_reminder", category: "UTILITY", lang: "tr", status: "APPROVED", body: "Sayın hastamız, {{1}} tarihli saat {{2}} randevunuzu hatırlatırız." },
      { id: 2, name: "postop_2h", category: "UTILITY", lang: "tr", status: "APPROVED", body: "Geçmiş olsun. {{1}} sonrası ilk 2 saat durumunuzu paylaşabilirsiniz." },
      { id: 3, name: "plan_followup", category: "UTILITY", lang: "tr", status: "APPROVED", body: "Kliniğimizde oluşturulan tedavi planınız hakkında bilgi almak isterseniz yazabilirsiniz." },
    ],
    inventory: [
      { id: 1001, name: "Titanyum İmplant 4.0×10mm", sku: "IMP-4010", unit: "adet", qty: 14, min_qty: 5, unit_cost_kurus: 420000, lot_no: "LOT-2026-A4", expiry_date: "2028-06-30", category: "İmplant" },
      { id: 1002, name: "Nanohibrit Kompozit A2", sku: "KMP-A2", unit: "şırınga", qty: 3, min_qty: 5, unit_cost_kurus: 85000, lot_no: "LOT-2026-K9", expiry_date: "2027-03-15", category: "Dolgu" },
      { id: 1003, name: "Steril Nitril Eldiven (M)", sku: "ELD-M", unit: "kutu", qty: 28, min_qty: 10, unit_cost_kurus: 14500, lot_no: "LOT-2026-E1", expiry_date: "2028-12-31", category: "Sarf" },
    ],
    labOrders: [
      { id: 1101, patient_id: 5, patient: "Zeynep Kara", lab_name: "Anadolu Dental Lab", work_type: "Zirkonyum 3 Üye Kron", status: "IN_PROGRESS", sent_date: todayStr, due_date: todayStr, cost_kurus: 480000, tooth_fdi: "14-15-16" },
      { id: 1102, patient_id: 1, patient: "Ayşe Yılmaz", lab_name: "Anadolu Dental Lab", work_type: "İmplant Abutment", status: "IN_PROGRESS", sent_date: todayStr, due_date: todayStr, cost_kurus: 320000, tooth_fdi: "46" },
      { id: 1103, patient_id: 2, patient: "Mehmet Kaya", lab_name: "Anadolu Dental Lab", work_type: "Cerrahi Rehber Plak", status: "IN_PROGRESS", sent_date: todayStr, due_date: todayStr, cost_kurus: 240000, tooth_fdi: "46" },
    ],
    implants: [
      { id: 1201, patient_id: 1, patient: "Ayşe Yılmaz", tooth_fdi: 46, brand: "Straumann", model: "BLX 4.0×10", lot_no: "LOT-2026-A4", serial_no: "SN-99104", placed_at: todayStr },
    ],
    payments: [
      { id: 1301, patient_id: 1, patient: "Ayşe Yılmaz", amount: 52500, method: "POS", note: "Kanal & İmplant ön ödeme", created_at: isoDay(0, 10, 30) },
      { id: 1302, patient_id: 2, patient: "Mehmet Kaya", amount: 48000, method: "IBAN", note: "İmplant 1. taksit", created_at: isoDay(0, 11, 15) },
      { id: 1303, patient_id: 5, patient: "Zeynep Kara", amount: 32000, method: "CASH", note: "Zirkonyum kuron", created_at: isoDay(0, 11, 45) },
    ],
    closings: [
      { id: 1401, period_date: todayStr, cash_kurus: 3200000, pos_kurus: 5250000, iban_kurus: 4800000, status: "OPEN", closed_by: "Dr. Onur Demir" },
    ],
    unknownClasses: [],
    capTokens: [],
    audit: [
      { id: 2001, ts: isoDay(0, 9, 25), actor: "onur.demir@dentacore.example", action: "appointment.confirm", target: "appointment:11", meta: '{"channel":"wa"}', hash: "8a4f2c19e0" },
      { id: 2002, ts: isoDay(0, 10, 30), actor: "onur.demir@dentacore.example", action: "payment.record", target: "patient:1", meta: '{"method":"POS","amount_try":52500}', hash: "3b7d9e41c2" },
      { id: 2003, ts: isoDay(0, 11, 10), actor: "ayse.polat@dentacore.example", action: "odontogram.update", target: "patient:1", meta: '{"tooth":36}', hash: "9f1a6b88d4" },
    ],
    settings: {
      id: 1,
      name: "DentaCore Klinik",
      legal_name: "DentaCore Ağız ve Diş Sağlığı Polikliniği",
      slug: "dentacore-merkez",
      city: "Bursa",
      address: "Nilüfer, Bursa (Merkez Şube)",
      phone: "+90 224 555 01 01",
      chairs: 5,
      work_minutes: 600,
      wa_phone_id: "DEMO_DRY_RUN",
      ig_handle: "@dentacore_klinik",
      google_review_url: "",
      autopilot_name: "DentaCore Asistan",
    },
  };

  const jsonRes = (data, status = 200) => new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
  const parseBody = (init) => {
    if (!init || !init.body) return {};
    try { return typeof init.body === "string" ? JSON.parse(init.body) : {}; } catch (_e) { return {}; }
  };

  function routeMock(path, method, body, query) {
    if (path === "/auth/me") {
      return jsonRes({ csrf: "demo-csrf-token", user: DB.user, scope: "full", clinic: DB.settings.name, clinic_id: 1, home_clinic_id: 1, idle_seconds: 3600 });
    }
    if (path === "/auth/login") return jsonRes({ ok: true, csrf: "demo-csrf-token", scope: "full", user: DB.user });
    if (path === "/auth/logout" || path === "/auth/sessions/revoke-all") return jsonRes({ ok: true, demo_note: "Demo oturumu yenilendi" });
    if (path === "/auth/totp/setup") return jsonRes({ secret: "DEMO-ONLY-TOTP", otpauth_uri: "otpauth://totp/DentaCore:demo", recovery_codes: ["DEMO-0001", "DEMO-0002"] });
    if (path === "/auth/totp/enable") return jsonRes({ ok: true });
    if (path === "/lead" || path === "/api/campaigns/track") return jsonRes({ ok: true, status: "DEMO_PREVIEW", message: "Demo modunda önizleme kaydedildi." });

    if (path === "/app/api/overview") {
      const paidTotal = DB.payments.reduce((acc, p) => acc + p.amount, 0);
      return jsonRes({
        today: { appointments: 28, capacity: 36, confirmed: 24, occupancy: 78, revenue_try: paidTotal },
        attendance_30d: { done: 142, noshow: 4, noshow_rate: 2.7 },
        tokens_30d: { replies: 318, llm_free_pct: 84, tokens: 12400 },
        counts: {
          active_patients: 1248,
          active_treatments: 186,
          alerts: DB.alerts.filter((a) => !a.acked).length,
          waitlist: DB.waitlist.length,
          unread_messages: 3,
          lab_pending: DB.labOrders.filter((l) => l.status !== "DELIVERED").length,
          refills: 1,
          low_stock: DB.inventory.filter((x) => x.qty <= x.min_qty).length,
          postop_alarms: 1,
        },
        finance: { month_paid: paidTotal, month_billed: 168000, receivable: 35500 },
        month: { paid_try: paidTotal, billed_try: 168000, receivable_try: 35500 },
        series: Array.from({ length: 14 }, (_v, idx) => ({ day: shortD(idx - 13), msgs: 14 + (idx * 5) % 19, appts: 18 + (idx * 3) % 12 })),
      });
    }

    if (path === "/api/v1/chairs/readiness") {
      return jsonRes({
        day: todayStr,
        items: DB.appointments.filter((a) => a.starts_at.slice(0, 10) === todayStr).map((a) => ({
          id: a.id,
          chair: a.chair,
          patient_id: a.patient_id,
          patient_name: a.patient,
          starts_at: a.starts_at,
          fsm_state: a.fsm_state,
          seat_readiness: a.seat_readiness,
        })),
      });
    }

    let m = path.match(/^\/api\/v1\/appointments\/(\d+)\/seat-readiness$/);
    if (m && method === "POST") {
      const a = DB.appointments.find((x) => x.id === Number(m[1]));
      if (a && body.seat_readiness) a.seat_readiness = body.seat_readiness;
      return jsonRes({ ok: true, id: Number(m[1]), appointment: { seat_readiness: a ? a.seat_readiness : "READY" } });
    }
    if (path === "/api/v1/outbox/unknown-classes") return jsonRes({ items: DB.unknownClasses, open_count: DB.unknownClasses.length });
    if (path === "/api/v1/outbox/drain-status") return jsonRes({ pending: 0, processing: 0, dead: 0, ok: true });

    if (path === "/api/v1/patients/search" && method === "POST") {
      const q = String(body.q || "").trim().toLowerCase();
      const hits = DB.patients
        .filter((x) => !q || x.name.toLowerCase().includes(q) || x.phone.includes(q) || (x.patient_code || "").toLowerCase().includes(q))
        .map((x) => ({
          id: x.id,
          patient_code: x.patient_code,
          display_name: x.name,
          age: x.age,
          birth_date: x.birth_date || "",
          phone: x.phone,
          city: x.city,
          balance: x.balance || 0,
          red_flag: Boolean(x.red_flag),
          active: x.active,
        }));
      return jsonRes({ query_normalized: q, tokens: q ? [q] : [], limit: 25, working_set_exempt: false, items: hits });
    }
    if (path === "/app/api/patients" && method === "GET") return jsonRes(DB.patients);
    if (path === "/app/api/patients" && method === "POST") {
      const np = {
        id: ++DB.nextId,
        patient_code: `H-${1000 + DB.nextId}`,
        name: body.name || "Yeni Hasta",
        display_name: body.name || "Yeni Hasta",
        age: 30,
        birth_date: body.birth_date || "1996-01-01",
        lang: body.lang || "tr",
        channel: "wa",
        active: true,
        phone: body.phone || "+90 532 000 00 00",
        email: "yeni.hasta@example.com",
        city: "Bursa, Nilüfer",
        balance: 0,
        red_flag: false,
        medical_conditions: [],
        treatment_plans: [],
        created_at: new Date().toISOString(),
        last_appt: null,
      };
      DB.patients.unshift(np);
      return jsonRes(np);
    }

    m = path.match(/^\/app\/api\/patients\/(\d+)$/);
    if (m && method === "GET") {
      const pid = Number(m[1]);
      const p = DB.patients.find((x) => x.id === pid) || DB.patients[0];
      return jsonRes({
        ...p,
        alias_patient_ids: [p.id],
        finance_summary: { balance: p.balance || 0 },
        appointments: DB.appointments.filter((a) => a.patient_id === p.id),
        payments: DB.payments.filter((pay) => pay.patient_id === p.id),
        anamnesis: [{ id: 1, created_at: isoDay(-10, 10), summary: "Genel anamnez formu dolduruldu" }],
        consents: [{ id: 1, kind: "KVKK & Tedavi Onamı", status: "ACTIVE", created_at: isoDay(-10, 10) }],
        media_files: [{ id: 1, kind: "panoramic", title: "Panoramik Röntgen (2026)" }],
        anamnesis_links: {},
        charges: [],
      });
    }

    m = path.match(/^\/app\/api\/patients\/(\d+)\/odontogram$/);
    if (m) {
      const pid = Number(m[1]);
      const arr = DB.odontogram[pid] || (DB.odontogram[pid] = []);
      if (method === "POST") {
        const rec = { id: ++DB.nextId, tooth_fdi: Number(body.tooth_fdi || 11), surface: body.surface || "O", status: body.status || "planned", procedure: body.procedure_name || body.procedure || "Kontrol", note: body.note || "", created_at: new Date().toISOString() };
        arr.unshift(rec);
        return jsonRes(rec);
      }
      return jsonRes({
        patient_id: pid,
        clinic_id: 1,
        records: arr,
        summary: {
          total_records: arr.length,
          treated_count: arr.filter((x) => ["treated", "crown", "root_canal", "implant"].includes(x.status)).length,
          planned_count: arr.filter((x) => ["planned", "caries"].includes(x.status)).length,
        },
      });
    }

    m = path.match(/^\/app\/api\/patients\/(\d+)\/odontogram\/(\d+)$/);
    if (m) {
      const pid = Number(m[1]);
      const rid = Number(m[2]);
      const arr = DB.odontogram[pid] || [];
      if (method === "PATCH") {
        const hit = arr.find((x) => x.id === rid);
        if (hit && body.status) hit.status = body.status;
        return jsonRes(hit || { ok: true });
      }
      if (method === "DELETE") {
        DB.odontogram[pid] = arr.filter((x) => x.id !== rid);
        return jsonRes({ ok: true });
      }
    }

    m = path.match(/^\/app\/api\/patients\/(\d+)\/periodontal$/);
    if (m) {
      const pid = Number(m[1]);
      const arr = DB.perio[pid] || (DB.perio[pid] = []);
      if (method === "POST") {
        const rec = { id: ++DB.nextId, exam_date: todayStr, mean_pd: 2.3, max_pd: 3, bop_pct: 5, plaque_pct: 10, doctor_name: DB.user.full_name, doctor_approved: Boolean(body.doctor_approved), ...body };
        arr.unshift(rec);
        return jsonRes(rec);
      }
      return jsonRes({ exams: arr, comparison_with_previous: null });
    }

    m = path.match(/^\/app\/api\/patients\/(\d+)\/medical-alerts$/);
    if (m) {
      const pid = Number(m[1]);
      if (method === "POST") {
        const box = DB.medicalAlerts[pid] || { primary_pinned: true, summary_state: "PRESENT", summary_label_tr: "UYARI VAR", has_conflict: false, expired_count: 0, alerts: [] };
        box.alerts.push({ id: ++DB.nextId, ...body, verified_at: new Date().toISOString() });
        DB.medicalAlerts[pid] = box;
        return jsonRes(box);
      }
      return jsonRes(DB.medicalAlerts[pid] || { primary_pinned: true, summary_state: "NONE", summary_label_tr: "BİLDİRİLEN UYARI YOK", has_conflict: false, expired_count: 0, alerts: [] });
    }

    m = path.match(/^\/api\/v1\/patients\/(\d+)\/ledger$/);
    if (m) {
      const pid = Number(m[1]);
      const pays = DB.payments.filter((x) => x.patient_id === pid);
      const col = pays.reduce((acc, x) => acc + Math.round(x.amount * 100), 0);
      const bal = Math.round(((DB.patients.find((x) => x.id === pid) || {}).balance || 0) * 100);
      return jsonRes({
        patient_id: pid,
        alias_patient_ids: [pid],
        entries: pays.map((x) => ({ id: x.id, entry_type: "COLLECTION", amount_kurus: Math.round(x.amount * 100), payment_channel: x.method, entry_date: todayStr, note: x.note })),
        total_charged_kurus: col + bal,
        net_charge_kurus: col + bal,
        total_collected_kurus: col,
        balance_kurus: bal,
        by_channel: { CASH: 0, POS: col, IBAN: 0 },
      });
    }

    m = path.match(/^\/app\/api\/patients\/(\d+)\/(installments|treatment-consents)$/);
    if (m) return jsonRes(method === "POST" ? { id: ++DB.nextId, ok: true, status: "CREATED" } : []);

    if (path === "/app/api/appointments" && method === "GET") {
      if (query && (query.get("start") || query.get("end"))) {
        const sMs = query.get("start") ? Date.parse(query.get("start")) : -Infinity;
        const eMs = query.get("end") ? Date.parse(query.get("end")) : Infinity;
        return jsonRes(DB.appointments.filter((a) => {
          const t = Date.parse(a.starts_at);
          return Number.isFinite(t) && t >= sMs && t < eMs;
        }));
      }
      return jsonRes(DB.appointments);
    }
    if (path === "/app/api/appointments" && method === "POST") {
      const p = DB.patients.find((x) => x.id === Number(body.patient_id)) || DB.patients[0];
      const na = { id: ++DB.nextId, starts_at: body.starts_at || isoDay(0, 17, 0), duration_min: Number(body.duration_min || 30), treatment: body.treatment || "Kontrol", chair: String(body.chair || "1"), status: "confirmed", display_status: "Planlandı", fsm_state: "CONFIRMED", seat_readiness: "NOT_READY", source: "panel", patient_id: p.id, patient: p.name, doctor: "Dr. Onur Demir", red_flag: p.red_flag };
      DB.appointments.push(na);
      return jsonRes(na);
    }

    m = path.match(/^\/app\/api\/appointments\/(\d+)\/status$/);
    if (m && method === "POST") {
      const a = DB.appointments.find((x) => x.id === Number(m[1]));
      if (a && body.status) a.status = body.status;
      return jsonRes({ ok: true });
    }

    if (path === "/app/api/conversations") {
      return jsonRes(DB.patients.map((p) => {
        const list = DB.messages[p.id] || [];
        const last = list[list.length - 1];
        return { id: p.id, display_name: p.name, channel: p.channel, lang: p.lang, last_at: last ? last.created_at : null, last_layer: last ? last.layer : null, last_intent: last ? last.intent : null, last_delivery_status: last ? "SENT" : null, last_delivery_error: null, msg_count: list.length, last_body: last ? last.body : null, last_dir: last ? last.direction : null };
      }));
    }
    m = path.match(/^\/app\/api\/conversations\/(\d+)\/messages$/);
    if (m) return jsonRes(DB.messages[Number(m[1])] || []);
    m = path.match(/^\/app\/api\/conversations\/(\d+)\/send$/);
    if (m && method === "POST") {
      const pid = Number(m[1]);
      const list = DB.messages[pid] || (DB.messages[pid] = []);
      const nm = { id: ++DB.nextId, direction: "out", body: body.text || "", layer: "demo-manuel", intent: "manual", created_at: new Date().toISOString() };
      list.push(nm);
      return jsonRes({ ok: true, dry_run: true, message: nm });
    }

    if (path === "/app/api/alerts") return jsonRes(DB.alerts);
    m = path.match(/^\/app\/api\/alerts\/(\d+)\/ack$/);
    if (m && method === "POST") {
      const al = DB.alerts.find((x) => x.id === Number(m[1]));
      if (al) al.acked = true;
      return jsonRes({ ok: true });
    }
    if (path === "/app/api/waitlist") return jsonRes(DB.waitlist);
    if (path === "/app/api/templates") return jsonRes(DB.templates);

    if (path === "/app/api/kasa") {
      const paid = DB.payments.reduce((acc, x) => acc + x.amount, 0);
      return jsonRes({
        billed: 168000,
        paid,
        receivable: Math.max(0, 168000 - paid),
        methods: [
          { method: "POS", total: 52500, count: 1 },
          { method: "IBAN", total: 48000, count: 1 },
          { method: "CASH", total: 32000, count: 1 },
        ],
        entries: DB.payments,
        shares: [
          { full_name: "Dr. Onur Demir", share_pct: 50, billed: 92000, share_try: 46000 },
          { full_name: "Dr. Ayşe Polat", share_pct: 40, billed: 44000, share_try: 17600 },
          { full_name: "Dt. Burak Yıldız", share_pct: 40, billed: 32000, share_try: 12800 },
        ],
      });
    }
    if (path === "/app/api/payments" && method === "POST") {
      const p = DB.patients.find((x) => x.id === Number(body.patient_id)) || DB.patients[0];
      const np = { id: ++DB.nextId, patient_id: p.id, patient: p.name, amount: Number(body.amount || 0), method: body.method || "POS", note: body.note || "Tahsilat", created_at: new Date().toISOString() };
      DB.payments.unshift(np);
      return jsonRes(np);
    }
    if (path === "/app/api/kasa/closings") {
      if (method === "POST") {
        const nc = { id: ++DB.nextId, period_date: todayStr, cash_kurus: 3200000, pos_kurus: 5250000, iban_kurus: 4800000, status: "CLOSED", closed_by: DB.user.full_name };
        DB.closings.unshift(nc);
        return jsonRes(nc);
      }
      return jsonRes(DB.closings);
    }

    if (path === "/app/api/inventory") {
      if (method === "POST") {
        const ni = { id: ++DB.nextId, ...body, qty: Number(body.qty || 1), min_qty: Number(body.min_qty || 1) };
        DB.inventory.unshift(ni);
        return jsonRes(ni);
      }
      return jsonRes(DB.inventory);
    }
    m = path.match(/^\/app\/api\/inventory\/(\d+)\/move$/);
    if (m && method === "POST") {
      const it = DB.inventory.find((x) => x.id === Number(m[1]));
      if (it) it.qty = Math.max(0, it.qty + Number(body.delta || 0));
      return jsonRes(it || { ok: true });
    }

    if (path === "/app/api/lab-orders") {
      if (method === "POST") {
        const p = DB.patients.find((x) => x.id === Number(body.patient_id)) || DB.patients[0];
        const nl = { id: ++DB.nextId, patient_id: p.id, patient: p.name, lab_name: body.lab_name || "Anadolu Dental Lab", work_type: body.work_type || "Zirkonyum Kron", status: "ORDERED", sent_date: todayStr, due_date: todayStr, cost_kurus: 300000 };
        DB.labOrders.unshift(nl);
        return jsonRes(nl);
      }
      return jsonRes(DB.labOrders);
    }
    m = path.match(/^\/app\/api\/lab-orders\/(\d+)$/);
    if (m && method === "PATCH") {
      const l = DB.labOrders.find((x) => x.id === Number(m[1]));
      if (l && body.status) l.status = body.status;
      return jsonRes(l || { ok: true });
    }

    if (path === "/app/api/implants") {
      if (method === "POST") {
        const ni = { id: ++DB.nextId, ...body, placed_at: todayStr };
        DB.implants.unshift(ni);
        return jsonRes(ni);
      }
      return jsonRes({ uts_live_connected: false, uts_honesty_notice_tr: "Demo modunda ÜTS canlı bağlantısı kapalıdır; kayıtlar örnek lot/seri pasaportunu gösterir.", items: DB.implants });
    }

    if (path === "/app/api/staff") return jsonRes(DB.staff);
    if (path === "/app/api/audit") return jsonRes(DB.audit);
    if (path === "/app/api/settings") {
      if (method === "POST") Object.assign(DB.settings, body);
      return jsonRes(DB.settings);
    }
    if (path === "/api/v1/morning-huddle") return jsonRes({ day: todayStr, query_count: 1, chair_utilization_pct: 78, active_appointments: 28, confirmed_appointments: 24, dr3_alert_patients_today: 1, open_obligations: 1, delayed_labs: 3, skt_expiring_60d: 1, open_satisfaction: 0 });
    if (path === "/api/v1/ai/governance/status") return jsonRes({ mode: "draft_shadow", shadow_days_completed: 7, gate_passed: true, clinician_board_signed: false, can_exit_7d_shadow_to_autonomous: false });
    if (path === "/api/v1/capability-tokens") {
      if (method === "POST") {
        const nt = { id: `demo-cap-${++DB.nextId}`, patient_id: body.patient_id || 1, purpose: body.purpose || "anamnesis", status: "ACTIVE", created_at: new Date().toISOString() };
        DB.capTokens.unshift(nt);
        return jsonRes(nt);
      }
      return jsonRes({ items: DB.capTokens });
    }
    return null;
  }

  window.fetch = async function (input, init) {
    try {
      const rawUrl = typeof input === "string" ? input : (input && input.url ? input.url : "");
      const parsedUrl = new URL(rawUrl, window.location.href);
      const p = parsedUrl.pathname;
      if (p.startsWith("/auth/") || p.startsWith("/app/api/") || p.startsWith("/api/") || p === "/lead") {
        const m = String((init && init.method) || (input && input.method) || "GET").toUpperCase();
        const res = routeMock(p, m, parseBody(init), parsedUrl.searchParams);
        return res || jsonRes({ ok: true, items: [] });
      }
    } catch (_e) {}
    return origFetch(input, init);
  };
})();
