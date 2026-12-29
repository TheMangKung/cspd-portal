import type { Locale } from "@/config/site";

export function isValidLocale(value: string): value is Locale {
  return value === "th" || value === "en";
}

export function normalizeLocale(value?: string): Locale {
  return value === "en" ? "en" : "th";
}

export interface Dictionary {
  nav: {
    search: string;
    report: string;
    stories: string;
    contact: string;
    about: string;
    admin: string;
    toggleTheme: string;
    switchLang: string;
    menu: string;
  };
  hero: {
    subtitle: string;
    searchCta: string;
    reportCta: string;
    feature1Title: string;
    feature1Desc: string;
    feature2Title: string;
    feature2Desc: string;
    feature3Title: string;
    feature3Desc: string;
  };
  home: {
    howItWorksTitle: string;
    howItWorksSub: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    unitsTitle: string;
    unitsSub: string;
    latestTitle: string;
    latestSub: string;
    viewAll: string;
    viewDetails: string;
    statsTitle: string;
    statsSub: string;
    statTotal: string;
    statReturned: string;
    statActive: string;
    statLost: string;
    statFound: string;
    statStories: string;
    storiesPreviewTitle: string;
    storiesPreviewSub: string;
    readStory: string;
    allStories: string;
  };
  badges: {
    lost: string;
    found: string;
    returned: string;
    pending: string;
    archived: string;
    trackable: string;
    deskReported: string;
    keptWithFinder: string;
    depositedAtUnit: string;
    contactProtected: string;
    contactHiddenReturned: string;
  };
  search: {
    title: string;
    subtitle: string;
    keywordPlaceholder: string;
    locationPlaceholder: string;
    statusLabel: string;
    statusAll: string;
    statusLost: string;
    statusFound: string;
    statusReturned: string;
    advancedToggle: string;
    hideAdvanced: string;
    dateRange: string;
    fromDate: string;
    toDate: string;
    today: string;
    last7Days: string;
    last30Days: string;
    lastYear: string;
    itemTypes: string;
    onlyTrackable: string;
    searchButton: string;
    clearFilters: string;
    resultsCount: string;
    noResultsTitle: string;
    noResultsDesc: string;
    reportInstead: string;
    prevPage: string;
    nextPage: string;
    pageInfo: string;
    zoneFilter: string;
    allZones: string;
  };
  report: {
    title: string;
    subtitle: string;
    stepOf: string;
    steps: [string, string, string, string, string, string];
    step1Heading: string;
    step1Sub: string;
    lostCardTitle: string;
    lostCardDesc: string;
    foundCardTitle: string;
    foundCardDesc: string;
    custodyTitle: string;
    custodyKeeperTitle: string;
    custodyKeeperDesc: string;
    custodyDepositedTitle: string;
    custodyDepositedDesc: string;
    step2Heading: string;
    keeperPrivacyNotice: string;
    depositUnitLabel: string;
    depositUnitPlaceholder: string;
    deskRefOptionalLabel: string;
    deskRefOptionalPlaceholder: string;
    titleLabel: string;
    titlePlaceholderLost: string;
    titlePlaceholderFound: string;
    descLabel: string;
    descPlaceholderLost: string;
    descPlaceholderFound: string;
    zoneLabel: string;
    zonePlaceholder: string;
    locationLabelLost: string;
    locationLabelFoundOptional: string;
    locationPlaceholderLost: string;
    locationPlaceholderFound: string;
    dateLostLabel: string;
    dateFoundLabel: string;
    todayBtn: string;
    clearBtn: string;
    step3Heading: string;
    step3Sub: string;
    uploadDropTitle: string;
    uploadDropSub: string;
    uploading: string;
    blurToolTitle: string;
    blurToolDesc: string;
    openBlurTool: string;
    blurModalTitle: string;
    blurModalHint: string;
    blurReset: string;
    blurSave: string;
    blurCancel: string;
    privacyWarningTitle: string;
    privacyWarningItems: string[];
    deskDocWarning: string;
    step4Heading: string;
    step4Sub: string;
    step5Heading: string;
    step5Sub: string;
    reporterNameLabel: string;
    reporterNamePlaceholder: string;
    phoneLabel: string;
    lineLabel: string;
    emailLabel: string;
    contactHoursLabel: string;
    contactHoursPlaceholder: string;
    verificationHintLabel: string;
    verificationHintPlaceholder: string;
    preferredLabel: string;
    contactRequiredNote: string;
    privacyShieldNote: string;
    step6Heading: string;
    step6Sub: string;
    trackingLabel: string;
    trackingNoteLabel: string;
    trackingNotePlaceholder: string;
    managePinTitle: string;
    managePinLabel: string;
    managePinPlaceholder: string;
    managePinHelp: string;
    reviewTitle: string;
    backBtn: string;
    nextBtn: string;
    publishBtn: string;
    publishing: string;
    validationRequired: string;
    validationDepositUnitRequired: string;
    validationPhotoRequired: string;
    validationCategoryRequired: string;
    validationContactRequired: string;
    validationPinRequired: string;
  };
  item: {
    backToSearch: string;
    postedOn: string;
    share: string;
    copied: string;
    description: string;
    details: string;
    zone: string;
    location: string;
    eventDateLost: string;
    eventDateFound: string;
    categories: string;
    trackingSection: string;
    trackingService: string;
    keeperStatusTitle: string;
    keeperStatusDesc: string;
    depositedStatusTitle: string;
    depositedStatusDesc: string;
    depositUnitLabel: string;
    deskRef: string;
    verificationHintTitle: string;
    returnedBannerTitle: string;
    returnedBannerDesc: string;
    contactTitle: string;
    contactProtectedDesc: string;
    returnedContactHidden: string;
    revealBtn: string;
    verifyModalTitle: string;
    verifySubmit: string;
    verifyWrong: string;
    revealedTitle: string;
    reporter: string;
    phone: string;
    lineId: string;
    email: string;
    contactHoursLabel: string;
    manageCaseBtn: string;
    manageCaseDesc: string;
    manageModalTitle: string;
    managePinInput: string;
    manageHandoverPlaceholder: string;
    manageCloseBtn: string;
    manageReopenBtn: string;
    manageWrongPin: string;
    manageSuccessClosed: string;
    manageSuccessReopened: string;
    safetyTitle: string;
    safetyTips: string[];
    clickToZoom: string;
  };
  stories: {
    title: string;
    subtitle: string;
    allTags: string;
    backToStories: string;
    shareStory: string;
    ctaTitle: string;
    ctaDesc: string;
    ctaBtn: string;
  };
  contact: {
    title: string;
    subtitle: string;
    emergencyTitle: string;
    callNow: string;
    messagingTitle: string;
    openChannel: string;
    desksTitle: string;
    desksSub: string;
    searchDeskPlaceholder: string;
    open24h: string;
    primaryDesk: string;
    viewMap: string;
  };
  about: {
    title: string;
    subtitle: string;
    missionTitle: string;
    missionBody: string;
    processTitle: string;
    processSteps: { title: string; desc: string }[];
    privacyTitle: string;
    privacyBody: string;
  };
  footer: {
    blurb: string;
    quickLinks: string;
    infoLinks: string;
    legalLinks: string;
    privacy: string;
    terms: string;
    officerLogin: string;
    copyright: string;
  };
}

export const DICTIONARIES: Record<Locale, Dictionary> = {
  th: {
    nav: {
      search: "ค้นหาสิ่งของ",
      report: "แจ้งของหาย / เก็บได้",
      stories: "เคสที่ได้ของคืน",
      contact: "จุดนัดรับ / ฉุกเฉิน",
      about: "เกี่ยวกับระบบ",
      admin: "เจ้าหน้าที่",
      toggleTheme: "สลับโหมดสี",
      switchLang: "ภาษา",
      menu: "เมนู",
    },
    hero: {
      subtitle:
        "เจอของหาย — เก็บไว้กับตัวและวางเบอร์ติดต่อกลับ (ไม่แสดงจุดเก็บของบนเว็บ) หรือฝากไว้ที่หน่วยงานแล้วระบุชื่อชัดเจน · ทำของหาย — โพสต์ลักษณะของพร้อมรูปและเบอร์ติดต่อกลับเพื่อให้ผู้พบโทรหาคุณได้โดยตรง",
      searchCta: "ค้นหาของหาย / เก็บได้",
      reportCta: "แจ้งของหายหรือเก็บได้",
      feature1Title: "เก็บไว้กับตัว ไม่กองรวม",
      feature1Desc:
        "ไม่เปิดเผยจุดเก็บของบนเว็บไซต์ ให้เจ้าของติดต่อกลับมายืนยันตัวตนและนัดรับคืนอย่างปลอดภัย",
      feature2Title: "หรือฝากหน่วยงานแล้วระบุชื่อ",
      feature2Desc:
        "หากไม่สะดวกถือไว้กับตัว เลือกโหมดฝากหน่วยงานและเขียนระบุได้ชัดเจนว่านำไปฝากไว้ที่ใด",
      feature3Title: "ตั้งรหัสเปิด/ปิดเคสเองได้",
      feature3Desc:
        "ปิดเคสและซ่อนเบอร์ติดต่อกลับทันทีเมื่อคืนสำเร็จ หรือเปิดเคสอีกครั้งได้เอง แอดมินช่วยดูแลได้ตลอด",
    },
    home: {
      howItWorksTitle: "ขั้นตอนการใช้งาน",
      howItWorksSub: "คล่องตัว ปลอดภัย ไม่ต้องขนของไปกองรวมที่จุดเดียว",
      step1Title: "โพสต์รูปและลักษณะของ",
      step1Desc:
        "ทำของหาย: โพสต์ลักษณะพร้อมเบอร์ติดต่อกลับ · เก็บของได้: เลือกเก็บไว้กับตัว (ไม่ระบุจุดเก็บ) หรือเขียนระบุหน่วยงานที่นำไปฝาก",
      step2Title: "ค้นหาและยืนยันดูเบอร์ติดต่อ",
      step2Desc:
        "กรองตามหมวดหมู่ โซน วันที่ หรืออุปกรณ์ติดตาม เมื่อเจอรายการที่ตรงกัน กดยืนยันสั้นๆ เพื่อเปิดดูเบอร์ติดต่อกลับ",
      step3Title: "ยืนยันตัวตน นัดรับ และปิดเคส",
      step3Desc:
        "นัดรับในพื้นที่สาธารณะที่มีคนพลุกพล่านหรือไปรับที่หน่วยงานที่ฝากไว้ เมื่อสำเร็จใช้รหัสที่ตั้งไว้ปิดเคสและซ่อนเบอร์ทันที",
      unitsTitle: "หลักการดูแลของอย่างปลอดภัย",
      unitsSub: "ออกแบบให้ยืดหยุ่นทั้งคนเก็บได้และเจ้าของ เพื่อการส่งคืนที่เร็วและเป็นส่วนตัว",
      latestTitle: "รายการแจ้งล่าสุด",
      latestSub: "อัปเดตสดจากฐานข้อมูล — เช็กทั้งรายการเก็บไว้กับผู้พบ รายการฝากหน่วยงาน และรายการของหาย",
      viewAll: "ดูทั้งหมด",
      viewDetails: "ดูรายละเอียด",
      statsTitle: "สถิติการให้บริการ",
      statsSub: "ตัวเลขจริงจากระบบฐานข้อมูลศูนย์ประสานงานของหาย-เก็บได้",
      statTotal: "เคสทั้งหมด",
      statReturned: "ส่งคืนสำเร็จ",
      statActive: "กำลังดำเนินการ",
      statLost: "แจ้งของหาย",
      statFound: "แจ้งเก็บได้",
      statStories: "เรื่องราวความสำเร็จ",
      storiesPreviewTitle: "เคสตัวอย่างที่ได้ของคืน",
      storiesPreviewSub: "ทั้งเคสเก็บไว้กับตัวแล้วติดต่อกลับ และเคสฝากหน่วยงานพร้อมระบุจุดรับคืนชัดเจน",
      readStory: "อ่านเรื่องราว",
      allStories: "ดูเคสความสำเร็จทั้งหมด",
    },
    badges: {
      lost: "ของหาย",
      found: "เก็บได้",
      returned: "คืนเจ้าของแล้ว",
      pending: "รอตรวจสอบ",
      archived: "เก็บเข้าคลัง",
      trackable: "มีตัวติดตาม",
      deskReported: "ฝากไว้ที่หน่วยงานแล้ว",
      keptWithFinder: "เก็บไว้กับผู้พบ",
      depositedAtUnit: "ฝากไว้ที่หน่วยงาน",
      contactProtected: "ซ่อนเบอร์ติดต่อ — กดยืนยันเพื่อดู",
      contactHiddenReturned: "ปิดการแสดงเบอร์แล้ว (คืนสำเร็จ)",
    },
    search: {
      title: "ค้นหาของหาย / เก็บได้",
      subtitle: "กรองตามคำสำคัญ สถานะ โซนบริเวณ ช่วงวันที่ หมวดหมู่ และอุปกรณ์ติดตาม",
      keywordPlaceholder: "ค้นหาชื่อสิ่งของ ยี่ห้อ สี หรือลักษณะเด่น...",
      locationPlaceholder: "ระบุบริเวณคร่าวๆ หรือชื่อหน่วยงานที่ฝาก...",
      statusLabel: "สถานะรายการ",
      statusAll: "ทั้งหมด",
      statusLost: "ของหาย (Lost)",
      statusFound: "เก็บได้ (Found)",
      statusReturned: "ส่งคืนแล้ว (Returned)",
      advancedToggle: "ตัวกรองขั้นสูง",
      hideAdvanced: "ซ่อนตัวกรองขั้นสูง",
      dateRange: "ช่วงวันที่เกิดเหตุ",
      fromDate: "ตั้งแต่วันที่",
      toDate: "ถึงวันที่",
      today: "วันนี้",
      last7Days: "7 วันล่าสุด",
      last30Days: "30 วันล่าสุด",
      lastYear: "1 ปีล่าสุด",
      itemTypes: "หมวดหมู่สิ่งของ (เลือกได้หลายรายการ)",
      onlyTrackable: "แสดงเฉพาะรายการที่มีอุปกรณ์ติดตาม (AirTag / Find My / Tile)",
      searchButton: "ค้นหารายการ",
      clearFilters: "ล้างตัวกรอง",
      resultsCount: "พบรายการทั้งหมด",
      noResultsTitle: "ไม่พบรายการที่ตรงกับเงื่อนไข",
      noResultsDesc: "ลองปรับคำค้นหา ล้างตัวกรองบางส่วน หรือลงประกาศเพื่อให้คนอื่นติดต่อกลับได้",
      reportInstead: "แจ้งของหายหรือเก็บได้ทันที",
      prevPage: "ก่อนหน้า",
      nextPage: "ถัดไป",
      pageInfo: "หน้า",
      zoneFilter: "โซน / อาคาร",
      allZones: "ทุกโซน / ทุกอาคาร",
    },
    report: {
      title: "แจ้งของหาย / แจ้งเก็บได้",
      subtitle: "กรอกข้อมูลทีละขั้นตอน — เก็บไว้กับตัวไม่ระบุจุดเก็บ หรือระบุหน่วยงานที่นำไปฝากไว้",
      stepOf: "ขั้นตอนที่",
      steps: [
        "ประเภทและวิธีเก็บ",
        "รายละเอียดสิ่งของ",
        "รูปภาพและเบลอข้อมูล",
        "หมวดหมู่สิ่งของ",
        "เบอร์ติดต่อกลับ",
        "รหัสปิดเคสและตรวจสอบ",
      ],
      step1Heading: "คุณต้องการแจ้งเรื่องใด?",
      step1Sub: "เลือกประเภทให้ตรงกับสถานการณ์ ระบบจะปรับช่องกรอกให้เหมาะสมอัตโนมัติ",
      lostCardTitle: "แจ้งทำของหาย (Lost)",
      lostCardDesc: "โพสต์ลักษณะของและรูป พร้อมเบอร์ติดต่อกลับเพื่อให้ผู้เก็บได้โทรหาคุณ",
      foundCardTitle: "แจ้งเก็บของได้ (Found)",
      foundCardDesc: "เก็บไว้กับตัวแล้วรอเจ้าของติดต่อกลับ หรือระบุหน่วยงานที่คุณนำไปฝากไว้",
      custodyTitle: "ตอนนี้สิ่งของอยู่ที่ไหน? (เลือก 1 แบบ)",
      custodyKeeperTitle: "เก็บไว้กับตัวฉันเอง (ไม่เปิดเผยจุดเก็บ)",
      custodyKeeperDesc:
        "ไม่ต้องนำไปกองรวมที่ใด และระบบจะไม่ถามหรือแสดงสถานที่เก็บของบนเว็บ — วางเบอร์ติดต่อกลับให้เจ้าของมายืนยันรับคืน",
      custodyDepositedTitle: "นำไปฝากไว้ที่หน่วยงานแล้ว",
      custodyDepositedDesc:
        "เขียนระบุชัดเจนว่านำไปฝากไว้ที่หน่วยงานหรือจุดไหน (เช่น ป้อม รปภ., ห้องประชาสัมพันธ์) เพื่อให้เจ้าของไปรับได้ถูกที่",
      step2Heading: "รายละเอียดสิ่งของ",
      keeperPrivacyNotice:
        "ความเป็นส่วนตัว: คุณเลือก 'เก็บไว้กับตัว' — ระบบจะไม่ถามและไม่แสดงสถานที่เก็บของบนเว็บ แนะนำให้เก็บรายละเอียดลับไว้ 1–2 จุดเพื่อถามยืนยันเจ้าของตัวจริงตอนติดต่อกลับ",
      depositUnitLabel: "นำไปฝากไว้ที่หน่วยงาน / จุดไหน",
      depositUnitPlaceholder:
        "เช่น ป้อม รปภ. ประตูหน้า, ห้องประชาสัมพันธ์อาคารหลัก ชั้น 1, ห้องธุรการคณะฯ",
      deskRefOptionalLabel: "ชื่อผู้รับฝาก / เลขอ้างอิง / เวลาทำการ (ไม่บังคับ)",
      deskRefOptionalPlaceholder: "เช่น ฝากกับ รปภ. เวรบ่าย เปิด 08:30–17:30 น.",
      titleLabel: "ชื่อสิ่งของ",
      titlePlaceholderLost: "เช่น กระเป๋าสตางค์หนังสีน้ำตาล, AirPods Pro เคสสีเขียว",
      titlePlaceholderFound: "เช่น พบบัตรประจำตัวสายคล้องสีน้ำเงิน, พบโน้ตบุ๊กในซองสีเทา",
      descLabel: "รายละเอียดและลักษณะเด่น",
      descPlaceholderLost:
        "ระบุสี ยี่ห้อ รอยตำหนิ สติกเกอร์ หรือสิ่งของด้านในเพื่อให้ผู้เก็บได้มั่นใจว่าเป็นของชิ้นเดียวกัน",
      descPlaceholderFound:
        "อธิบายลักษณะทั่วไป (หลีกเลี่ยงการเปิดเผยรายละเอียดลับทั้งหมดหรือเลขบัตร เพื่อให้เจ้าของตัวจริงใช้ยืนยันตอนติดต่อกลับ)",
      zoneLabel: "โซน / บริเวณที่เกี่ยวข้อง (คร่าวๆ)",
      zonePlaceholder: "เลือกโซนหรืออาคาร",
      locationLabelLost: "จุดที่คาดว่าทำหาย",
      locationLabelFoundOptional: "บริเวณที่เจอคร่าวๆ (ไม่บังคับ — ไม่ใช่จุดที่เก็บของ)",
      locationPlaceholderLost: "เช่น โต๊ะอ่านหนังสือชั้น 3, หน้าลิฟต์ชั้น 2",
      locationPlaceholderFound: "เว้นว่างได้หากไม่ต้องการระบุจุดเป๊ะๆ",
      dateLostLabel: "วันที่ทำหาย",
      dateFoundLabel: "วันที่เก็บได้",
      todayBtn: "วันนี้",
      clearBtn: "ล้าง",
      step3Heading: "อัปโหลดรูปภาพสิ่งของ (บังคับทั้งสองฝ่าย)",
      step3Sub: "อัปโหลดอย่างน้อย 1 รูป สูงสุด 5 รูป (JPEG, PNG, WebP, GIF ไม่เกิน 10MB ต่อรูป)",
      uploadDropTitle: "คลิกเพื่อเลือกรูปภาพ หรือลากไฟล์มาวางที่นี่",
      uploadDropSub: "รองรับ JPG, PNG, WebP, GIF สูงสุด 5 รูป",
      uploading: "กำลังอัปโหลดรูปภาพ...",
      blurToolTitle: "เครื่องมือเบลอข้อมูลส่วนตัวในตัว",
      blurToolDesc:
        "หากรูปมีเลขบัตร ชื่อ-นามสกุล เบอร์โทร หรือป้ายทะเบียน กดปุ่มเบลอเพื่อลากคลุมปิดข้อมูลก่อนบันทึกได้ทันที",
      openBlurTool: "เบลอข้อมูลในรูปนี้",
      blurModalTitle: "ลากเมาส์หรือนิ้วเพื่อเบลอจุดที่มีข้อมูลส่วนตัว",
      blurModalHint:
        "ลากกรอบสี่เหลี่ยมทับเลขบัตร รหัสประจำตัว ชื่อ หรือลายเซ็น แล้วกดบันทึกรูปที่เบลอแล้ว",
      blurReset: "ล้างรอยเบลอ",
      blurSave: "บันทึกรูปที่เบลอแล้ว",
      blurCancel: "ยกเลิก",
      privacyWarningTitle: "คำแนะนำด้านความเป็นส่วนตัวก่อนอัปโหลดรูป",
      privacyWarningItems: [
        "เบลอหรือปิดเลขบัตรประจำตัวประชาชน เลขพาสปอร์ต และเลขบัตรนักศึกษา/พนักงาน",
        "เบลอเลขบัตรเครดิต วันเดือนปีเกิด ที่อยู่ และลายเซ็น",
        "ควรเบลอหรือหลีกเลี่ยงการถ่ายให้เห็นจุดสังเกตลับทั้งหมด เพื่อให้เจ้าของใช้ยืนยันตัวตนตอนรับคืน",
      ],
      deskDocWarning:
        "ห้ามอัปโหลดภาพใบบันทึกประจำวันของตำรวจหรือเอกสารราชการในช่องรูปสิ่งของ",
      step4Heading: "เลือกหมวดหมู่สิ่งของ",
      step4Sub: "เลือกอย่างน้อย 1 หมวดหมู่ย่อยเพื่อให้ค้นหาได้แม่นยำ",
      step5Heading: "เบอร์ติดต่อกลับและเวลาที่สะดวก",
      step5Sub:
        "ข้อมูลติดต่อถูกป้องกันจากบอท (ต้องกดยืนยันสั้นๆ ก่อนเปิดดู) และจะถูกซ่อนทันทีเมื่อปิดเคสเป็น 'คืนเจ้าของแล้ว'",
      reporterNameLabel: "ชื่อผู้แจ้ง / ชื่อที่ให้เรียก",
      reporterNamePlaceholder: "เช่น คุณนัท / พี่ต้น / ป้อม รปภ. ประตู 1",
      phoneLabel: "เบอร์โทรศัพท์ติดต่อกลับ",
      lineLabel: "LINE ID",
      emailLabel: "อีเมล",
      contactHoursLabel: "ช่วงเวลาที่สะดวกรับสาย / ติดต่อกลับ (ไม่บังคับ)",
      contactHoursPlaceholder: "เช่น 09:00 – 20:00 น. / หลัง 17:00 น.",
      verificationHintLabel: "แนวทาง/คำถามยืนยันตัวตนเจ้าของ (ไม่บังคับ)",
      verificationHintPlaceholder:
        "เช่น กรุณาแจ้งชื่ออุปกรณ์ตอนเชื่อมต่อ Bluetooth หรือสิ่งของที่อยู่ในกระเป๋า",
      preferredLabel: "ช่องทางติดต่อที่สะดวกที่สุด",
      contactRequiredNote: "กรุณาระบุช่องทางติดต่ออย่างน้อย 1 ช่องทาง (แนะนำให้ใส่เบอร์โทร)",
      privacyShieldNote:
        "ระบบซ่อนเบอร์ติดต่อจากบอทอัตโนมัติ และจะหยุดแสดงข้อมูลติดต่อทันทีเมื่อเคสถูกปิดเป็นส่งคืนแล้ว",
      step6Heading: "ตั้งรหัสเปิด/ปิดเคส และตรวจสอบข้อมูล",
      step6Sub: "ตั้งรหัสผ่านสั้นๆ ของคุณเองเพื่อกดปิดหรือเปิดเคสนี้ได้ตลอดเวลา (แอดมินก็สามารถช่วยปิดได้)",
      trackingLabel: "อุปกรณ์ติดตามอิเล็กทรอนิกส์ (ถ้ามี)",
      trackingNoteLabel: "หมายเหตุตำแหน่งติดตามล่าสุด (ไม่บังคับ)",
      trackingNotePlaceholder: "เช่น สัญญาณล่าสุดขึ้นใกล้โซนอาคารหลักเวลา 14:30 น.",
      managePinTitle: "ตั้งรหัสสำหรับเปิด/ปิดเคสของคุณ",
      managePinLabel: "รหัสเปิด/ปิดเคส (4–20 ตัวอักษร)",
      managePinPlaceholder: "ตั้งรหัสที่จำได้ เช่น 2569 หรือคำย่อส่วนตัว",
      managePinHelp:
        "ใช้รหัสนี้กด 'ปิดเคส (คืนเจ้าของแล้ว)' เพื่อซ่อนเบอร์ติดต่อทันที หรือกด 'เปิดเคสอีกครั้ง' ได้เองบนหน้ารายละเอียด (หากลืม สามารถติดต่อแอดมินช่วยปิดได้)",
      reviewTitle: "สรุปรายการก่อนเผยแพร่",
      backBtn: "ย้อนกลับ",
      nextBtn: "ขั้นตอนถัดไป",
      publishBtn: "ยืนยันและเผยแพร่ประกาศ",
      publishing: "กำลังบันทึกประกาศ...",
      validationRequired: "กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน",
      validationDepositUnitRequired: "กรุณาระบุชื่อหน่วยงานหรือจุดที่นำสิ่งของไปฝากไว้",
      validationPhotoRequired: "กรุณาอัปโหลดรูปภาพสิ่งของอย่างน้อย 1 รูป (บังคับทั้งสองฝ่าย)",
      validationCategoryRequired: "กรุณาเลือกหมวดหมู่สิ่งของอย่างน้อย 1 รายการ",
      validationContactRequired: "กรุณาระบุชื่อผู้แจ้งและช่องทางติดต่ออย่างน้อย 1 ช่องทาง",
      validationPinRequired: "กรุณาตั้งรหัสเปิด/ปิดเคสความยาว 4–20 ตัวอักษร",
    },
    item: {
      backToSearch: "กลับไปหน้าค้นหา",
      postedOn: "ลงประกาศเมื่อ",
      share: "แชร์รายการ",
      copied: "คัดลอกลิงก์แล้ว",
      description: "รายละเอียดสิ่งของ",
      details: "ข้อมูลบริเวณและวันที่",
      zone: "โซน / อาคาร",
      location: "บริเวณที่ระบุ",
      eventDateLost: "วันที่ทำหาย",
      eventDateFound: "วันที่เก็บได้",
      categories: "หมวดหมู่",
      trackingSection: "อุปกรณ์ติดตามอิเล็กทรอนิกส์",
      trackingService: "ระบบติดตาม",
      keeperStatusTitle: "เก็บไว้กับผู้พบ (ไม่เปิดเผยจุดเก็บของ)",
      keeperStatusDesc:
        "ผู้เก็บได้ดูแลสิ่งของชิ้นนี้ไว้กับตัวเอง กรุณาติดต่อกลับเพื่อยืนยันความเป็นเจ้าของและนัดรับคืนในพื้นที่สาธารณะที่ปลอดภัย",
      depositedStatusTitle: "ฝากไว้ที่หน่วยงานแล้ว",
      depositedStatusDesc: "ผู้เก็บได้นำสิ่งของไปฝากไว้ที่หน่วยงานด้านล่าง สามารถติดต่อขอรับคืนได้",
      depositUnitLabel: "หน่วยงาน / จุดรับฝาก",
      deskRef: "ข้อมูลผู้รับฝาก / อ้างอิง",
      verificationHintTitle: "สิ่งที่ควรเตรียมเพื่อยืนยันความเป็นเจ้าของ",
      returnedBannerTitle: "รายการนี้ส่งคืนเจ้าของเรียบร้อยแล้ว",
      returnedBannerDesc:
        "ปิดการแสดงเบอร์ติดต่อกลับแล้ว ขอบคุณทุกคนที่ร่วมส่งต่อสิ่งของกลับคืนเจ้าของ",
      contactTitle: "ช่องทางติดต่อกลับ",
      contactProtectedDesc:
        "ข้อมูลติดต่อถูกป้องกันจากบอทและสแปม กรุณายืนยันสั้นๆ เพื่อเปิดดูเบอร์โทรหรือช่องทางติดต่อกลับ",
      returnedContactHidden:
        "ปิดการแสดงเบอร์ติดต่อกลับแล้ว เนื่องจากรายการนี้ถูกปิดเคสเป็น 'คืนเจ้าของแล้ว'",
      revealBtn: "เปิดดูเบอร์ติดต่อกลับ",
      verifyModalTitle: "ยืนยันความปลอดภัยเพื่อดูเบอร์ติดต่อกลับ",
      verifySubmit: "ยืนยันและเปิดดูข้อมูล",
      verifyWrong: "คำตอบไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง",
      revealedTitle: "ข้อมูลติดต่อกลับที่ยืนยันแล้ว",
      reporter: "ผู้แจ้ง",
      phone: "โทรศัพท์",
      lineId: "LINE ID",
      email: "อีเมล",
      contactHoursLabel: "เวลาที่สะดวกติดต่อ",
      manageCaseBtn: "ผู้โพสต์: เปิด / ปิดเคส",
      manageCaseDesc: "ใช้รหัสที่คุณตั้งไว้ตอนโพสต์ เพื่อปิดเคส (ซ่อนเบอร์) หรือเปิดเคสอีกครั้ง",
      manageModalTitle: "จัดการสถานะเคสของคุณ",
      managePinInput: "กรอกรหัสเปิด/ปิดเคสที่ตั้งไว้",
      manageHandoverPlaceholder:
        "บันทึกการส่งมอบ (ไม่บังคับ) เช่น นัดรับคืนที่โถงกลางเรียบร้อยแล้ว",
      manageCloseBtn: "ปิดเคส (คืนแล้ว · ซ่อนเบอร์)",
      manageReopenBtn: "เปิดเคสอีกครั้ง",
      manageWrongPin: "รหัสไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง (หรือติดต่อแอดมินช่วยปิดได้)",
      manageSuccessClosed: "ปิดเคสเรียบร้อยแล้ว ระบบได้ซ่อนเบอร์ติดต่อกลับทันที",
      manageSuccessReopened: "เปิดเคสอีกครั้งเรียบร้อยแล้ว",
      safetyTitle: "คำแนะนำความปลอดภัยในการนัดรับคืน",
      safetyTips: [
        "นัดรับ-ส่งมอบในพื้นที่สาธารณะที่มีคนพลุกพล่านหรือมีกล้อง CCTV",
        "ห้ามโอนเงินมัดจำหรือค่าจัดส่งล่วงหน้าให้ผู้ที่ยังไม่ได้ยืนยันตัวตนสิ่งของ",
        "สอบถามรายละเอียดเฉพาะที่ไม่ได้แสดงในประกาศ (เช่น วอลเปเปอร์หน้าจอ ของด้านในกระเป๋า) ก่อนส่งมอบทุกครั้ง",
      ],
      clickToZoom: "คลิกที่รูปเพื่อขยายขนาดเต็ม",
    },
    stories: {
      title: "เคสที่ได้ของคืน (Success Stories)",
      subtitle: "เรื่องราวจริงทั้งการเก็บไว้กับตัวแล้วติดต่อกลับ และการฝากไว้ที่หน่วยงานอย่างชัดเจน",
      allTags: "ทั้งหมด",
      backToStories: "กลับไปหน้ารวมเรื่องราว",
      shareStory: "แชร์เรื่องราวนี้",
      ctaTitle: "เคยได้ของคืนผ่านระบบของเราไหม?",
      ctaDesc: "ติดต่อผู้ดูแลระบบเพื่อแบ่งปันเรื่องราวดีๆ ให้คนในพื้นที่ได้เห็น",
      ctaBtn: "ติดต่อผู้ดูแลระบบ",
    },
    contact: {
      title: "จุดนัดรับสาธารณะ & เบอร์ฉุกเฉิน",
      subtitle:
        "แนะนำพื้นที่สว่างปลอดภัยสำหรับนัดส่งคืนสิ่งของ (ไม่ต้องเอาของมากองรวม) พร้อมเบอร์ฉุกเฉินและผู้ดูแลเว็บ",
      emergencyTitle: "สายด่วนและผู้ดูแลระบบ",
      callNow: "โทรออก",
      messagingTitle: "ช่องทางติดต่อผู้ดูแลเว็บ",
      openChannel: "เปิดช่องทาง",
      desksTitle: "จุดนัดรับคืนสาธารณะที่แนะนำ / หน่วยงานที่รับฝากได้",
      desksSub:
        "ใช้เป็นจุดนัดเจอกันในที่ปลอดภัย หรือฝากไว้ได้เฉพาะกรณีไม่สะดวกเก็บของไว้กับตัว",
      searchDeskPlaceholder: "ค้นหาชื่ออาคาร โซน หรือจุดนัดรับ...",
      open24h: "เปิดตลอด 24 ชม.",
      primaryDesk: "จุดนัดรับแนะนำ",
      viewMap: "ดูแผนที่",
    },
    about: {
      title: "เกี่ยวกับ LOFO Hub",
      subtitle: "ระบบกลางของหาย-เก็บได้แบบเก็บไว้กับตัว ไม่กองรวม ไม่เปิดเผยจุดเก็บของ",
      missionTitle: "แนวคิดของระบบ",
      missionBody:
        "LOFO Hub ถูกออกแบบให้ลดภาระการขนสิ่งของไปกองรวมกันที่จุดเดียว ผู้พบสามารถเก็บของไว้ดูแลกับตัวเองและวางเบอร์ติดต่อกลับโดยไม่เปิดเผยจุดเก็บของบนเว็บ หรือหากไม่สะดวกเก็บไว้กับตัวก็เลือกโหมดฝากหน่วยงานพร้อมเขียนระบุชื่อหน่วยงานได้ชัดเจน เพื่อให้เจ้าของตามหาและติดต่อรับคืนได้อย่างรวดเร็วและปลอดภัย",
      processTitle: "แนวทางปฏิบัติ 5 ขั้นตอนสู่การส่งคืนอย่างปลอดภัย",
      processSteps: [
        { title: "ถ่ายรูปและเบลอข้อมูลสำคัญ", desc: "บังคับรูปอย่างน้อย 1 รูปทั้งสองฝ่าย พร้อมเครื่องมือเบลอเลขบัตร/ข้อมูลลับก่อนโพสต์" },
        { title: "เลือกเก็บไว้กับตัว หรือระบุหน่วยงานที่ฝาก", desc: "เก็บไว้กับตัวโดยไม่เผยจุดเก็บบนเว็บ หรือเขียนชื่อหน่วยงานหากนำไปฝากไว้แล้ว" },
        { title: "วางเบอร์ติดต่อกลับและช่วงเวลาสะดวก", desc: "ป้องกันบอทดูดเบอร์ด้วยขั้นตอนยืนยันสั้นๆ และซ่อนเบอร์อัตโนมัติเมื่อคืนสำเร็จ" },
        { title: "ยืนยันตัวตนก่อนนัดรับ", desc: "ถามรายละเอียดเฉพาะตัวและนัดรับในจุดสาธารณะที่มีผู้คนพลุกพล่าน/CCTV" },
        { title: "ตั้งรหัสเปิด/ปิดเคสเองได้", desc: "เมื่อคืนสำเร็จกดปิดเคสด้วยรหัสของตัวเองทันที (หรือให้แอดมินช่วยปิดได้)" },
      ],
      privacyTitle: "มาตรฐานความเป็นส่วนตัวและความปลอดภัย",
      privacyBody:
        "ระบบไม่เก็บและไม่แสดงสถานที่เก็บของสำหรับเคส 'เก็บไว้กับตัว' ช่องทางติดต่อกลับถูกป้องกันจากบอท และจะถูกปิดการแสดงผลทันทีเมื่อเจ้าของโพสต์หรือแอดมินปิดเคสเป็น 'คืนเจ้าของแล้ว'",
    },
    footer: {
      blurb:
        "ระบบกลางของหาย-เก็บได้: เก็บไว้กับตัวไม่เปิดเผยจุดเก็บ หรือฝากหน่วยงานพร้อมระบุชื่อชัดเจน ติดต่อกลับตรง ปิดเคสเองได้",
      quickLinks: "เมนูหลัก",
      infoLinks: "ข้อมูลและบริการ",
      legalLinks: "นโยบาย",
      privacy: "นโยบายความเป็นส่วนตัว",
      terms: "ข้อกำหนดการใช้งาน",
      officerLogin: "เข้าสู่ระบบผู้ดูแล (Admin)",
      copyright: "LOFO Hub — ศูนย์ประสานงานของหาย-เก็บได้",
    },
  },
  en: {
    nav: {
      search: "Search Items",
      report: "Report Lost / Found",
      stories: "Success Stories",
      contact: "Meetup Spots & Help",
      about: "About",
      admin: "Admin",
      toggleTheme: "Toggle Theme",
      switchLang: "Language",
      menu: "Menu",
    },
    hero: {
      subtitle:
        "Found an item? Keep it with you (no storage location shown online) or state clearly which unit you deposited it with. Lost an item? Post photos, traits, and a callback number so the finder can reach you directly.",
      searchCta: "Search Lost & Found Items",
      reportCta: "Report Lost or Found Item",
      feature1Title: "Keep With Finder — No Pile-up",
      feature1Desc:
        "Storage locations stay completely private on the web; owners call back to verify ownership before pickup.",
      feature2Title: "Optional Unit Drop-off Note",
      feature2Desc:
        "If you cannot keep an item personally, mark it Deposited and write clearly which office or desk holds it.",
      feature3Title: "Self-Managed Case Passcode",
      feature3Desc:
        "Set your own passcode to close or reopen your listing anytime — callback numbers hide instantly once returned.",
    },
    home: {
      howItWorksTitle: "How It Works",
      howItWorksSub: "Simple, flexible, and private — no need to pile everything at one counter",
      step1Title: "Post Photos & Details",
      step1Desc:
        "Lost: describe traits + leave a callback number. Found: keep it with you (location stays hidden) or state which unit holds it.",
      step2Title: "Search & Unlock Callback Info",
      step2Desc:
        "Filter by zone, category, date, or tracker. Complete a quick anti-bot check to reveal the callback number.",
      step3Title: "Verify, Meet Safely & Close Case",
      step3Desc:
        "Meet in a well-lit public area (or visit the stated drop-off unit), then close the case with your passcode to hide your number.",
      unitsTitle: "Safe Direct-Return Principles",
      unitsSub: "Built for convenience, privacy, and safe community handovers",
      latestTitle: "Latest Reports",
      latestSub: "Live listings across finder-kept items, unit drop-offs, and missing reports",
      viewAll: "View All",
      viewDetails: "View Details",
      statsTitle: "Platform Statistics",
      statsSub: "Real-time recovery metrics from the database",
      statTotal: "Total Cases",
      statReturned: "Successful Returns",
      statActive: "Active Cases",
      statLost: "Lost Items",
      statFound: "Found Items",
      statStories: "Success Stories",
      storiesPreviewTitle: "Recent Success Stories",
      storiesPreviewSub: "Real recoveries via direct callback and unit drop-off notes",
      readStory: "Read Story",
      allStories: "All Success Stories",
    },
    badges: {
      lost: "Lost",
      found: "Found",
      returned: "Returned",
      pending: "Pending Review",
      archived: "Archived",
      trackable: "Trackable",
      deskReported: "Deposited at Unit",
      keptWithFinder: "Kept with Finder",
      depositedAtUnit: "Deposited at Unit",
      contactProtected: "Contact protected — verify to view",
      contactHiddenReturned: "Contact hidden (Returned)",
    },
    search: {
      title: "Search Lost & Found Items",
      subtitle: "Filter by keyword, status, zone, date range, categories, and trackers",
      keywordPlaceholder: "Search item title, brand, color, or distinctive features...",
      locationPlaceholder: "General area or unit name...",
      statusLabel: "Item Status",
      statusAll: "All Items",
      statusLost: "Lost Items",
      statusFound: "Found Items",
      statusReturned: "Returned Items",
      advancedToggle: "Advanced Filters",
      hideAdvanced: "Hide Advanced Filters",
      dateRange: "Date Range",
      fromDate: "From Date",
      toDate: "To Date",
      today: "Today",
      last7Days: "Last 7 Days",
      last30Days: "Last 30 Days",
      lastYear: "Last Year",
      itemTypes: "Item Categories (Multi-select)",
      onlyTrackable: "Only show items with electronic tracking (AirTag / Find My / Tile)",
      searchButton: "Search Items",
      clearFilters: "Clear Filters",
      resultsCount: "Matching items",
      noResultsTitle: "No matching items found",
      noResultsDesc: "Try broadening your search, clearing filters, or posting a listing for callbacks.",
      reportInstead: "Report a Lost or Found Item",
      prevPage: "Previous",
      nextPage: "Next",
      pageInfo: "Page",
      zoneFilter: "Building / Zone",
      allZones: "All Zones / Buildings",
    },
    report: {
      title: "Report Lost or Found Item",
      subtitle: "Keep found items safely without exposing storage locations, or note the unit where deposited",
      stepOf: "Step",
      steps: [
        "Type & Custody",
        "Item Details",
        "Photos & Privacy",
        "Item Categories",
        "Callback Contact",
        "Passcode & Review",
      ],
      step1Heading: "What would you like to report?",
      step1Sub: "Choose Lost or Found. If you found an item, choose how you are holding it.",
      lostCardTitle: "Report a Lost Item",
      lostCardDesc: "Post item photos, traits, and your callback number so a finder can reach you.",
      foundCardTitle: "Report a Found Item",
      foundCardDesc: "Keep it with you for direct callback, or record which office/unit holds it.",
      custodyTitle: "Where is the found item right now?",
      custodyKeeperTitle: "Keeping it with myself (Private)",
      custodyKeeperDesc:
        "No need to pile items at one counter. We will NOT ask or display where it is stored — leave a callback number instead.",
      custodyDepositedTitle: "Deposited at an office / unit",
      custodyDepositedDesc:
        "Write clearly which office, security post, or counter holds the item so the owner knows where to go.",
      step2Heading: "Item Details",
      keeperPrivacyNotice:
        "Privacy protection: Since you chose 'Keeping it with myself', we never ask or display where the item is stored. Hold back 1–2 secret traits to verify the real owner on callback.",
      depositUnitLabel: "Which office / unit did you deposit it with?",
      depositUnitPlaceholder:
        "e.g., West Gate Security Post, Main Building Reception 1F, Admin Office",
      deskRefOptionalLabel: "Receiver name / reference / office hours (Optional)",
      deskRefOptionalPlaceholder: "e.g., Left with afternoon guard, open 08:30–17:30",
      titleLabel: "Item Title",
      titlePlaceholderLost: "e.g., Brown Leather Wallet, AirPods Pro in Green Case",
      titlePlaceholderFound: "e.g., Found ID on Blue Lanyard, Grey Laptop Sleeve",
      descLabel: "Detailed Description",
      descPlaceholderLost:
        "Describe color, brand, scratches, stickers, or contents so a finder can confirm it matches.",
      descPlaceholderFound:
        "Share general traits only (avoid revealing every secret detail or ID number so the true owner can verify ownership).",
      zoneLabel: "General Area / Zone",
      zonePlaceholder: "Select building or zone",
      locationLabelLost: "Likely Spot Lost",
      locationLabelFoundOptional: "Approximate spot found (Optional — NOT where stored)",
      locationPlaceholderLost: "e.g., Library 3F Quiet Zone, Level 2 Elevator Lobby",
      locationPlaceholderFound: "Leave blank if you prefer not to specify",
      dateLostLabel: "Date Lost",
      dateFoundLabel: "Date Found",
      todayBtn: "Today",
      clearBtn: "Clear",
      step3Heading: "Upload Item Photos (Required for both Lost & Found)",
      step3Sub: "Upload 1 to 5 images (JPEG, PNG, WebP, GIF, max 10MB each).",
      uploadDropTitle: "Click to select photos or drag and drop here",
      uploadDropSub: "Supports JPG, PNG, WebP, GIF — up to 5 images",
      uploading: "Uploading images...",
      blurToolTitle: "Built-in Privacy Blur Tool",
      blurToolDesc:
        "If your photo shows an ID number, full name, phone number, or card digits, blur them right here before publishing.",
      openBlurTool: "Blur sensitive areas",
      blurModalTitle: "Drag rectangles to blur private information",
      blurModalHint:
        "Draw over ID numbers, birthdates, addresses, or signatures, then save the blurred version.",
      blurReset: "Reset Blur",
      blurSave: "Save Blurred Image",
      blurCancel: "Cancel",
      privacyWarningTitle: "Privacy checklist before uploading",
      privacyWarningItems: [
        "Blur national ID numbers, passport numbers, and student/staff ID numbers.",
        "Hide credit card digits, dates of birth, home addresses, and signatures.",
        "Blur or keep one small identifying detail unstated so the rightful owner can verify it.",
      ],
      deskDocWarning:
        "Do not upload police reports or official receipts as item photos.",
      step4Heading: "Select Item Categories",
      step4Sub: "Pick at least 1 subcategory so searchers can match quickly.",
      step5Heading: "Callback Contact Information",
      step5Sub:
        "Your contact details stay behind anti-bot verification and are automatically hidden once the case is closed as Returned.",
      reporterNameLabel: "Display Name (First name, nickname, or desk)",
      reporterNamePlaceholder: "e.g., Nat / Ton / West Gate Guard",
      phoneLabel: "Callback Phone Number",
      lineLabel: "LINE ID",
      emailLabel: "Email Address",
      contactHoursLabel: "Preferred Callback Hours (Optional)",
      contactHoursPlaceholder: "e.g., 09:00 – 20:00 / After 17:00",
      verificationHintLabel: "How should the owner verify ownership? (Optional)",
      verificationHintPlaceholder:
        "e.g., Name the Bluetooth device or describe what is inside the pouch",
      preferredLabel: "Preferred Contact Method",
      contactRequiredNote: "Provide at least one contact method (phone number recommended).",
      privacyShieldNote:
        "Protected from bots and automatically hidden once this case is marked Returned.",
      step6Heading: "Set Case Passcode & Final Review",
      step6Sub: "Create your own passcode so you can close or reopen this case anytime (admins can also close it).",
      trackingLabel: "Electronic Tracking Device (Optional)",
      trackingNoteLabel: "Last Seen Signal / Note (Optional)",
      trackingNotePlaceholder: "e.g., Last pinged near Main Lobby at 14:30",
      managePinTitle: "Your Case Passcode (Close / Reopen)",
      managePinLabel: "Passcode (4–20 characters)",
      managePinPlaceholder: "Enter a memorable passcode",
      managePinHelp:
        "Use this passcode on the item page to close the case (hiding your number immediately) or reopen it anytime. Contact an admin if you forget it.",
      reviewTitle: "Summary Before Publishing",
      backBtn: "Back",
      nextBtn: "Next Step",
      publishBtn: "Publish Report",
      publishing: "Publishing...",
      validationRequired: "Please fill in all required fields.",
      validationDepositUnitRequired: "Please enter which office or unit holds the item.",
      validationPhotoRequired: "Please upload at least 1 photo (required for both Lost and Found).",
      validationCategoryRequired: "Please select at least 1 item category.",
      validationContactRequired: "Please provide your name and at least 1 contact method.",
      validationPinRequired: "Please set a case passcode between 4 and 20 characters.",
    },
    item: {
      backToSearch: "Back to Search",
      postedOn: "Posted on",
      share: "Share Item",
      copied: "Link copied",
      description: "Description",
      details: "Area & Date",
      zone: "Building / Zone",
      location: "Area Noted",
      eventDateLost: "Date Lost",
      eventDateFound: "Date Found",
      categories: "Item Categories",
      trackingSection: "Electronic Tracking",
      trackingService: "Tracking Service",
      keeperStatusTitle: "Kept With Finder (Storage Location Private)",
      keeperStatusDesc:
        "The finder is keeping this item safely with themselves. Reach out via callback to verify ownership and arrange a safe public meetup.",
      depositedStatusTitle: "Deposited at an Office / Unit",
      depositedStatusDesc: "The finder dropped this item off at the unit listed below.",
      depositUnitLabel: "Deposited Unit / Office",
      deskRef: "Receiver / Reference",
      verificationHintTitle: "Ownership Verification Prompt",
      returnedBannerTitle: "This item has been safely returned to its owner",
      returnedBannerDesc:
        "Callback contact info is now hidden. Thank you to everyone who helped.",
      contactTitle: "Callback Contact Information",
      contactProtectedDesc:
        "Protected from bots and spam. Complete a quick check to reveal the callback number or contact info.",
      returnedContactHidden:
        "Contact details are hidden because this case has been closed as Returned.",
      revealBtn: "Reveal Callback Contact",
      verifyModalTitle: "Security Verification",
      verifySubmit: "Verify & Reveal",
      verifyWrong: "Incorrect answer. Please try again.",
      revealedTitle: "Verified Callback Details",
      reporter: "Contact Name",
      phone: "Phone",
      lineId: "LINE ID",
      email: "Email",
      contactHoursLabel: "Best Time to Call",
      manageCaseBtn: "Poster: Close / Reopen Case",
      manageCaseDesc: "Use the passcode you set while posting to close (hide number) or reopen this case.",
      manageModalTitle: "Manage Your Case Status",
      managePinInput: "Enter your case passcode",
      manageHandoverPlaceholder:
        "Handover note (optional), e.g., Met at main lobby and returned",
      manageCloseBtn: "Close Case (Returned · Hide Number)",
      manageReopenBtn: "Reopen Case",
      manageWrongPin: "Incorrect passcode. Please try again or contact an admin.",
      manageSuccessClosed: "Case closed. Your contact details are now hidden.",
      manageSuccessReopened: "Case reopened and active again.",
      safetyTitle: "Safe Handover Guidelines",
      safetyTips: [
        "Arrange handovers in well-lit, staffed public areas with CCTV.",
        "Never send deposits or shipping fees in advance to unverified callers.",
        "Confirm hidden identifying details (lock screen, inside contents, serial number) before releasing the item.",
      ],
      clickToZoom: "Click image to view full size",
    },
    stories: {
      title: "Success Stories",
      subtitle: "Real recoveries from finder-kept callbacks and unit drop-off notes",
      allTags: "All Tags",
      backToStories: "Back to Success Stories",
      shareStory: "Share Story",
      ctaTitle: "Recovered an item through LOFO Hub?",
      ctaDesc: "Reach out to our moderators to share your recovery story.",
      ctaBtn: "Contact Admin",
    },
    contact: {
      title: "Safe Meetup Spots & Emergency Help",
      subtitle:
        "Suggested well-lit public spots for safe handovers (no forced pile-up) plus emergency & admin contacts",
      emergencyTitle: "Emergency & Admin Support",
      callNow: "Call Now",
      messagingTitle: "Admin Messaging Channels",
      openChannel: "Open",
      desksTitle: "Recommended Meetup Spots & Optional Drop-off Units",
      desksSub:
        "Use these staffed areas to meet safely — or drop off only when you cannot hold an item yourself",
      searchDeskPlaceholder: "Search building, zone, or meetup spot...",
      open24h: "24/7 Open",
      primaryDesk: "Recommended",
      viewMap: "View Map",
    },
    about: {
      title: "About LOFO Hub",
      subtitle: "A flexible Lost & Found platform: keep items private with the finder, or log where deposited",
      missionTitle: "Our Approach",
      missionBody:
        "LOFO Hub prevents items from piling up at one crowded counter. Finders can keep items safely with themselves and leave a callback number without revealing storage locations online — or, if inconvenient to hold, deposit them at any office and state clearly where they left it.",
      processTitle: "5-Step Safe Return Workflow",
      processSteps: [
        { title: "Photo & Redact Private Data", desc: "At least 1 photo is required for both sides, with a built-in privacy blur tool." },
        { title: "Keep Privately or Note Deposit Unit", desc: "Hold found items with no storage address shown, or write which unit holds it." },
        { title: "Leave a Callback Number & Hours", desc: "Anti-bot protected contact reveal; numbers automatically hide once returned." },
        { title: "Verify & Meet in Public", desc: "Check secret traits and meet in staffed, well-lit public areas." },
        { title: "Close/Reopen With Your Passcode", desc: "Reporters manage their own case anytime, with admins available as backup." },
      ],
      privacyTitle: "Privacy & Security by Design",
      privacyBody:
        "Storage locations are never requested or published for finder-kept items. Callback numbers require anti-bot checks while active and are blocked immediately once closed as Returned.",
    },
    footer: {
      blurb:
        "Flexible Lost & Found: keep found items privately with direct callback, or record which unit holds them. Self-close anytime with your passcode.",
      quickLinks: "Quick Links",
      infoLinks: "Information",
      legalLinks: "Legal",
      privacy: "Privacy Policy",
      terms: "Terms of Service",
      officerLogin: "Admin Login",
      copyright: "LOFO Hub — Lost & Found Hub",
    },
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
