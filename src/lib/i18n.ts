import type { Locale } from "@/config/site";

export function isValidLocale(value: string): value is Locale {
  return value === "th" || value === "en";
}

export function normalizeLocale(value?: string): Locale {
  return value === "en" ? "en" : "th";
}

export interface Dictionary {
  nav: {
    home: string;
    search: string;
    report: string;
    about: string;
    admin: string;
    toggleTheme: string;
    switchLang: string;
    menu: string;
  };
  hero: {
    subtitle: string;
    quickSearchPlaceholder: string;
    quickSearchBtn: string;
    reportCta: string;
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
    latestEmptyTitle: string;
    latestEmptySub: string;
    latestEmptyCta: string;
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
    zoneFilter: string;
    allZones: string;
    itemTypes: string;
    onlyTrackable: string;
    clearFilters: string;
    searchButton: string;
    resultsCount: string;
    noResultsTitle: string;
    noResultsDesc: string;
    reportInstead: string;
    pageInfo: string;
    prevPage: string;
    nextPage: string;
  };
  report: {
    title: string;
    subtitle: string;
    stepOf: string;
    steps: string[];
    step1Heading: string;
    step1Sub: string;
    foundCardTitle: string;
    foundCardDesc: string;
    lostCardTitle: string;
    lostCardDesc: string;
    custodyTitle: string;
    custodyKeeperTitle: string;
    custodyKeeperDesc: string;
    custodyDepositedTitle: string;
    custodyDepositedDesc: string;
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
    customZoneLabel: string;
    customZonePlaceholder: string;
    locationLabelLost: string;
    locationLabelFoundOptional: string;
    locationPlaceholderLost: string;
    locationPlaceholderFound: string;
    dateLostLabel: string;
    dateFoundLabel: string;
    todayBtn: string;
    step2Heading: string;
    step2Sub: string;
    privacyWarningTitle: string;
    privacyWarningItems: string[];
    uploadDropTitle: string;
    uploadDropSub: string;
    uploading: string;
    blurToolTitle: string;
    blurToolDesc: string;
    openBlurTool: string;
    blurModalTitle: string;
    blurModalHint: string;
    blurSave: string;
    blurUndo: string;
    blurClear: string;
    cancel: string;
    categoriesHeading: string;
    categoriesSub: string;
    step3Heading: string;
    step3Sub: string;
    privacyShieldNote: string;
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
    trackingLabel: string;
    trackingNoteLabel: string;
    trackingNotePlaceholder: string;
    step4Heading: string;
    step4Sub: string;
    managePinTitle: string;
    managePinLabel: string;
    managePinPlaceholder: string;
    managePinHelp: string;
    reviewTitle: string;
    reviewType: string;
    reviewCustody: string;
    reviewDate: string;
    reviewPhotos: string;
    reviewCategories: string;
    reviewTracker: string;
    photosCountUnit: string;
    backBtn: string;
    nextBtn: string;
    publishBtn: string;
    publishing: string;
    validationRequired: string;
    validationCustomZoneRequired: string;
    validationDepositUnitRequired: string;
    validationPhotoRequired: string;
    validationCategoryRequired: string;
    validationContactRequired: string;
    validationPinRequired: string;
  };
  item: {
    backToSearch: string;
    share: string;
    copied: string;
    createdBanner: string;
    description: string;
    detailsTitle: string;
    zoneLabel: string;
    locationLabel: string;
    locationFoundLabel: string;
    dateLabel: string;
    dateFoundLabel: string;
    custodyTitle: string;
    keptPrivateBanner: string;
    depositedUnitLabel: string;
    deskRefLabel: string;
    verificationHintTitle: string;
    categoriesLabel: string;
    trackingLabel: string;
    handoverNote: string;
    contactSectionTitle: string;
    contactProtectedDesc: string;
    contactChannelsHint: string;
    revealBtn: string;
    returnedContactHidden: string;
    verifyModalTitle: string;
    verifyModalDesc: string;
    verifySubmit: string;
    verifyWrong: string;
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
}

export const DICTIONARIES: Record<Locale, Dictionary> = {
  th: {
    nav: {
      home: "หน้าหลัก",
      search: "ค้นหาสิ่งของ",
      report: "แจ้งของหาย / เก็บได้",
      about: "เกี่ยวกับระบบ",
      admin: "ผู้ดูแลระบบ",
      toggleTheme: "สลับโหมดสี",
      switchLang: "ภาษา",
      menu: "เมนู",
    },
    hero: {
      subtitle:
        "แจ้งของหายหรือของเก็บได้ภายในมหาวิทยาลัยวลัยลักษณ์ ติดต่อกลับเจ้าของโดยตรงโดยไม่เปิดเผยจุดเก็บของบนเว็บ",
      quickSearchPlaceholder: "ค้นหาสิ่งของ เช่น กระเป๋าสตางค์, หูฟัง, บัตรนักศึกษา...",
      quickSearchBtn: "ค้นหา",
      reportCta: "แจ้งของหาย / เก็บได้",
    },
    home: {
      howItWorksTitle: "ขั้นตอนการใช้งาน",
      howItWorksSub: "สั้น กระชับ และรักษาความเป็นส่วนตัวของทั้งผู้แจ้งและผู้เก็บได้",
      step1Title: "ลงประกาศพร้อมรูปภาพ",
      step1Desc:
        "ระบุลักษณะและโซนที่พบหรือทำหาย เลือกได้ว่าจะเก็บไว้กับตัวหรือแจ้งชื่อหน่วยงานที่นำไปฝาก",
      step2Title: "ค้นหาและกดดูเบอร์ติดต่อ",
      step2Desc:
        "กรองตามโซน หมวดหมู่ หรือวันที่ เมื่อเจอรายการที่ตรงกัน กดยืนยันสั้นๆ เพื่อเปิดดูช่องทางติดต่อกลับ",
      step3Title: "นัดรับคืนและปิดเคส",
      step3Desc:
        "ตรวจสอบความเป็นเจ้าของก่อนส่งมอบในจุดสาธารณะ แล้วใช้รหัสที่ตั้งไว้ปิดเคสเพื่อซ่อนเบอร์โทรทันที",
      latestTitle: "รายการแจ้งล่าสุด",
      latestSub: "อัปเดตสดจากฐานข้อมูลนักศึกษาและบุคลากร",
      viewAll: "ดูทั้งหมด",
      viewDetails: "ดูรายละเอียด",
      statsTitle: "สถิติระบบ",
      statsSub: "ตัวเลขจริงจากฐานข้อมูลปัจจุบัน",
      statTotal: "เคสทั้งหมด",
      statReturned: "ส่งคืนสำเร็จ",
      statActive: "กำลังดำเนินการ",
      statLost: "แจ้งของหาย",
      statFound: "แจ้งเก็บได้",
      latestEmptyTitle: "ยังไม่มีรายการแจ้งของหายหรือเก็บได้",
      latestEmptySub: "หากทำของหายหรือเก็บของได้ สามารถเริ่มลงประกาศรายการแรกได้ทันที",
      latestEmptyCta: "แจ้งของหาย / เก็บได้",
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
      contactProtected: "ซ่อนเบอร์ติดต่อ กดยืนยันเพื่อดู",
      contactHiddenReturned: "ปิดการแสดงเบอร์แล้ว",
    },
    search: {
      title: "ค้นหาของหาย / เก็บได้",
      subtitle: "กรองตามคำสำคัญ สถานะ โซน ช่วงวันที่ หมวดหมู่ และตัวติดตาม",
      keywordPlaceholder: "ค้นหาชื่อสิ่งของ ยี่ห้อ สี หรือลักษณะเด่น...",
      locationPlaceholder: "ชื่ออาคารหรือสถานที่ใน มวล.",
      statusLabel: "สถานะรายการ",
      statusAll: "ทั้งหมด",
      statusLost: "ของหาย",
      statusFound: "เก็บได้",
      statusReturned: "ส่งคืนแล้ว",
      advancedToggle: "ตัวกรองเพิ่มเติม",
      hideAdvanced: "ซ่อนตัวกรอง",
      dateRange: "ช่วงวันที่",
      fromDate: "ตั้งแต่วันที่",
      toDate: "ถึงวันที่",
      today: "วันนี้",
      last7Days: "7 วันล่าสุด",
      last30Days: "30 วันล่าสุด",
      lastYear: "1 ปีล่าสุด",
      zoneFilter: "โซนในมหาวิทยาลัย",
      allZones: "ทุกโซนใน มวล.",
      itemTypes: "หมวดหมู่สิ่งของ",
      onlyTrackable: "เฉพาะรายการที่มีอุปกรณ์ติดตาม",
      clearFilters: "ล้างตัวกรอง",
      searchButton: "ค้นหา",
      resultsCount: "พบรายการ",
      noResultsTitle: "ไม่พบรายการที่ตรงกับเงื่อนไข",
      noResultsDesc: "ลองเปลี่ยนคำค้นหาหรือขยายช่วงวันที่ หากยังไม่เจอสามารถลงประกาศแจ้งของหายไว้ได้",
      reportInstead: "แจ้งของหาย / เก็บได้",
      pageInfo: "หน้า",
      prevPage: "ก่อนหน้า",
      nextPage: "ถัดไป",
    },
    report: {
      title: "แจ้งของหาย / ของเก็บได้",
      subtitle: "กรอกข้อมูล 4 ขั้นตอน ใช้เวลาไม่ถึง 2 นาที",
      stepOf: "ขั้นตอนที่",
      steps: ["ข้อมูลสิ่งของ", "รูปภาพและหมวดหมู่", "ช่องทางติดต่อ", "ตั้งรหัสและยืนยัน"],
      step1Heading: "ข้อมูลสิ่งของและลักษณะการดูแล",
      step1Sub: "เลือกประเภทประกาศและระบุรายละเอียดหลักของสิ่งของ",
      foundCardTitle: "เก็บของได้",
      foundCardDesc: "เลือกเก็บไว้กับตัว (ไม่เผยจุดเก็บ) หรือแจ้งชื่อหน่วยงานที่นำไปฝาก",
      lostCardTitle: "ทำของหาย",
      lostCardDesc: "ลงรายละเอียดและรูปภาพเพื่อให้ผู้ที่เก็บได้ติดต่อกลับโดยตรง",
      custodyTitle: "ตอนนี้สิ่งของอยู่ที่ไหน",
      custodyKeeperTitle: "เก็บไว้กับตัว",
      custodyKeeperDesc: "ระบบจะไม่ถามและไม่แสดงสถานที่เก็บ รอเจ้าของโทรกลับมายืนยันตัวตนก่อนนัดรับ",
      custodyDepositedTitle: "ฝากไว้ที่หน่วยงานแล้ว",
      custodyDepositedDesc: "ไม่สะดวกถือไว้กับตัว ระบุชื่อหน่วยงานหรือจุดรับฝากเพื่อให้เจ้าของไปรับได้ถูกที่",
      keeperPrivacyNotice:
        "เพื่อความปลอดภัย ระบบไม่เก็บและไม่แสดงสถานที่เก็บของบนเว็บ เมื่อเจ้าของกดยืนยันดูเบอร์และโทรกลับ ให้สอบถามตำหนิเฉพาะตัวก่อนนัดรับในที่สาธารณะ",
      depositUnitLabel: "ชื่อหน่วยงานหรือจุดที่นำไปฝาก",
      depositUnitPlaceholder: "เช่น ประชาสัมพันธ์ อาคารไทยบุรี, สำนักงานหอพักลักษณานิเวศ, ป้อม รปภ.",
      deskRefOptionalLabel: "ชื่อผู้รับฝากหรือเลขอ้างอิง (ถ้ามี)",
      deskRefOptionalPlaceholder: "เช่น ฝากไว้กับเจ้าหน้าที่เวรบ่าย หรือเวลาทำการ",
      titleLabel: "ชื่อรายการ",
      titlePlaceholderLost: "เช่น กระเป๋าสตางค์หนังสีน้ำตาล, AirPods Pro เคสสีเขียว",
      titlePlaceholderFound: "เช่น ซองใส่โน้ตบุ๊กสีเทา, บัตรนักศึกษาสายคล้องสีม่วง",
      descLabel: "รายละเอียดลักษณะสิ่งของ",
      descPlaceholderLost: "ระบุสี ยี่ห้อ ตำหนิเด่น หรือช่วงเวลาที่ทำหาย",
      descPlaceholderFound: "อธิบายลักษณะคร่าวๆ และเงื่อนไขการยืนยันเจ้าของ (ไม่ต้องระบุจุดเก็บ)",
      zoneLabel: "โซนในมหาวิทยาลัยวลัยลักษณ์",
      customZoneLabel: "ระบุโซนหรือสถานที่อื่น",
      customZonePlaceholder: "เช่น หน้ามหาวิทยาลัย, ตลาดท่าศาลา, ป้ายรถหน้าประตูใหญ่",
      locationLabelLost: "อาคารหรือจุดที่คาดว่าทำหาย",
      locationLabelFoundOptional: "บริเวณที่พบโดยคร่าว (ไม่บังคับ)",
      locationPlaceholderLost: "เช่น ศูนย์อาหารช่อประดู่, อาคารเรียนรวม 5 ชั้น 2, หอ 13",
      locationPlaceholderFound: "เช่น ศูนย์บรรณสารฯ ชั้น 2, Bus Station",
      dateLostLabel: "วันที่ทำหาย",
      dateFoundLabel: "วันที่พบ",
      todayBtn: "วันนี้",
      step2Heading: "รูปภาพสิ่งของและหมวดหมู่",
      step2Sub: "อัปโหลดอย่างน้อย 1 รูป และเลือกอย่างน้อย 1 หมวดหมู่",
      privacyWarningTitle: "ข้อควรระวังก่อนอัปโหลดรูป",
      privacyWarningItems: [
        "เบลอเลขบัตรประชาชน เลขบัตรนักศึกษา เลขพาสปอร์ต วันเกิด และลายเซ็นให้เรียบร้อย",
        "สำหรับของมีค่า แนะนำถ่ายเฉพาะลักษณะภายนอกและเก็บตำหนิลับไว้ถามเจ้าของ",
      ],
      uploadDropTitle: "คลิกหรือลากรูปภาพมาวางที่นี่",
      uploadDropSub: "รองรับ JPG, PNG, WebP สูงสุด 5 รูป (รูปละไม่เกิน 5 MB)",
      uploading: "กำลังอัปโหลด...",
      blurToolTitle: "เครื่องมือเบลอข้อมูลในตัว",
      blurToolDesc: "หลังอัปโหลด สามารถกดปุ่มเบลอบนรูปเพื่อปาดปิดข้อความหรือเลขสำคัญก่อนเผยแพร่ได้",
      openBlurTool: "เบลอข้อมูล",
      blurModalTitle: "ลากนิ้วหรือเมาส์เพื่อเบลอส่วนที่ต้องการปิดบัง",
      blurModalHint: "แนะนำปิดเลขบัตร ชื่อเต็ม และบาร์โค้ดก่อนกดบันทึก",
      blurSave: "บันทึกภาพที่เบลอแล้ว",
      blurUndo: "ย้อนกลับ",
      blurClear: "ล้างทั้งหมด",
      cancel: "ยกเลิก",
      categoriesHeading: "หมวดหมู่สิ่งของ",
      categoriesSub: "เลือกได้มากกว่า 1 หมวดหมู่เพื่อให้ค้นหาเจอง่ายขึ้น",
      step3Heading: "ช่องทางติดต่อกลับและตัวติดตาม",
      step3Sub: "กรอกอย่างน้อย 1 ช่องทาง เบอร์และข้อมูลติดต่อจะถูกซ่อนจากการค้นหาสาธารณะ",
      privacyShieldNote:
        "ผู้เข้าชมต้องผ่านการตรวจสอบป้องกันบอทก่อนเปิดดูข้อมูลติดต่อ และระบบจะซ่อนเบอร์อัตโนมัติทันทีเมื่อปิดเคส",
      reporterNameLabel: "ชื่อหรือชื่อเล่นผู้แจ้ง",
      reporterNamePlaceholder: "เช่น นนท์, พี่เมย์, นักศึกษาชั้นปีที่ 2",
      phoneLabel: "เบอร์โทรศัพท์",
      lineLabel: "LINE ID",
      emailLabel: "อีเมล",
      contactHoursLabel: "ช่วงเวลาที่สะดวกติดต่อ",
      contactHoursPlaceholder: "เช่น 09:00-20:00 น. หรือเฉพาะช่วงเย็น",
      verificationHintLabel: "คำถามยืนยันความเป็นเจ้าของ (ไม่บังคับ)",
      verificationHintPlaceholder: "เช่น แจ้งสีเคสด้านใน ชื่ออุปกรณ์ หรือของในกระเป๋า",
      preferredLabel: "ช่องทางติดต่อหลัก",
      contactRequiredNote: "ต้องระบุชื่อผู้แจ้งและช่องทางติดต่ออย่างน้อย 1 ช่องทาง",
      trackingLabel: "อุปกรณ์ติดตาม (ถ้ามี)",
      trackingNoteLabel: "หมายเหตุตัวติดตาม",
      trackingNotePlaceholder: "เช่น ขึ้นตำแหน่งล่าสุดใกล้ศูนย์อาหารช่อประดู่",
      step4Heading: "ตั้งรหัสปิดเคสและตรวจสอบก่อนเผยแพร่",
      step4Sub: "ตั้งรหัสผ่านสั้นๆ เพื่อใช้กลับมาปิดเคสหรือซ่อนเบอร์โทรได้ด้วยตัวเอง",
      managePinTitle: "รหัสจัดการประกาศ",
      managePinLabel: "ตั้งรหัสผ่าน (4-20 ตัวอักษร)",
      managePinPlaceholder: "เช่น 2569 หรือคำที่จำง่าย",
      managePinHelp:
        "จดรหัสนี้ไว้เพื่อกลับมากดปิดเคสเป็นคืนเจ้าของแล้วได้ทันทีโดยไม่ต้องแจ้งแอดมิน",
      reviewTitle: "สรุปข้อมูลก่อนเผยแพร่",
      reviewType: "ประเภท",
      reviewCustody: "การดูแล",
      reviewDate: "วันที่",
      reviewPhotos: "รูปภาพ",
      reviewCategories: "หมวดหมู่",
      reviewTracker: "ตัวติดตาม",
      photosCountUnit: "รูป",
      backBtn: "ย้อนกลับ",
      nextBtn: "ถัดไป",
      publishBtn: "เผยแพร่ประกาศ",
      publishing: "กำลังเผยแพร่...",
      validationRequired: "กรุณากรอกชื่อรายการ รายละเอียด และข้อมูลที่จำเป็นให้ครบถ้วน",
      validationCustomZoneRequired: "กรุณาระบุชื่อโซนหรือสถานที่เมื่อเลือก อื่นๆ",
      validationDepositUnitRequired: "กรุณาระบุชื่อหน่วยงานหรือจุดที่นำสิ่งของไปฝากไว้",
      validationPhotoRequired: "กรุณาอัปโหลดรูปภาพอย่างน้อย 1 รูป",
      validationCategoryRequired: "กรุณาเลือกหมวดหมู่สิ่งของอย่างน้อย 1 หมวดหมู่",
      validationContactRequired: "กรุณากรอกชื่อผู้แจ้งและช่องทางติดต่ออย่างน้อย 1 ช่องทาง",
      validationPinRequired: "กรุณาตั้งรหัสจัดการประกาศความยาว 4-20 ตัวอักษร",
    },
    item: {
      backToSearch: "กลับไปหน้าค้นหา",
      share: "คัดลอกลิงก์",
      copied: "คัดลอกแล้ว",
      createdBanner: "เผยแพร่ประกาศเรียบร้อยแล้ว เก็บรหัสจัดการประกาศไว้สำหรับกลับมาปิดเคสเมื่อส่งคืนสำเร็จ",
      description: "รายละเอียด",
      detailsTitle: "ข้อมูลประกาศ",
      zoneLabel: "โซน",
      locationLabel: "จุดที่คาดว่าทำหาย",
      locationFoundLabel: "บริเวณที่พบ",
      dateLabel: "วันที่ทำหาย",
      dateFoundLabel: "วันที่พบ",
      custodyTitle: "สถานะการดูแล",
      keptPrivateBanner: "ผู้พบเก็บของไว้กับตัวและไม่เปิดเผยจุดเก็บของบนเว็บ กรุณาติดต่อกลับเพื่อยืนยันและนัดรับ",
      depositedUnitLabel: "ฝากไว้ที่หน่วยงาน",
      deskRefLabel: "ข้อมูลผู้รับฝาก / เลขอ้างอิง",
      verificationHintTitle: "สิ่งที่ควรเตรียมตอบก่อนนัดรับ",
      categoriesLabel: "หมวดหมู่",
      trackingLabel: "อุปกรณ์ติดตาม",
      handoverNote: "หมายเหตุการส่งมอบคืน",
      contactSectionTitle: "ติดต่อกลับเจ้าของประกาศ",
      contactProtectedDesc: "ซ่อนข้อมูลติดต่อเพื่อป้องกันบอท กดยืนยันสั้นๆ เพื่อเปิดดูช่องทางติดต่อ",
      contactChannelsHint: "ช่องทางที่มี",
      revealBtn: "ยืนยันตัวตนเพื่อดูเบอร์ติดต่อ",
      returnedContactHidden: "รายการนี้ส่งคืนเรียบร้อยแล้ว ระบบจึงปิดการแสดงช่องทางติดต่อ",
      verifyModalTitle: "ตรวจสอบป้องกันบอท",
      verifyModalDesc: "เลือกคำตอบที่ถูกต้องเพื่อเปิดดูข้อมูลติดต่อ",
      verifySubmit: "ยืนยันและแสดงเบอร์",
      verifyWrong: "คำตอบไม่ถูกต้อง กรุณาลองใหม่",
      reporter: "ผู้แจ้ง",
      phone: "เบอร์โทรศัพท์",
      lineId: "LINE ID",
      email: "อีเมล",
      contactHoursLabel: "ช่วงเวลาที่สะดวก",
      manageCaseBtn: "ปิดเคส / เปิดเคสอีกครั้ง",
      manageCaseDesc: "สำหรับผู้โพสต์ ใช้รหัสที่ตั้งไว้ตอนลงประกาศ",
      manageModalTitle: "จัดการสถานะประกาศ",
      managePinInput: "รหัสจัดการประกาศ",
      manageHandoverPlaceholder: "หมายเหตุการส่งมอบคืน (ไม่บังคับ)",
      manageCloseBtn: "ปิดเคส (คืนเจ้าของแล้ว)",
      manageReopenBtn: "เปิดเคสอีกครั้ง",
      manageWrongPin: "รหัสจัดการประกาศไม่ถูกต้อง",
      manageSuccessClosed: "ปิดเคสเรียบร้อยแล้ว ระบบซ่อนเบอร์ติดต่อทันที",
      manageSuccessReopened: "เปิดเคสกลับมาใช้งานเรียบร้อยแล้ว",
      safetyTitle: "ข้อแนะนำเพื่อความปลอดภัย",
      safetyTips: [
        "นัดรับคืนในพื้นที่สาธารณะที่มีผู้คนหรือกล้อง CCTV เช่น โถงอาคารไทยบุรี หรือศูนย์บรรณสารฯ",
        "สอบถามลักษณะเฉพาะที่ไม่ได้ลงไว้ในรูปก่อนส่งมอบ และหลีกเลี่ยงการโอนเงินล่วงหน้า",
      ],
      clickToZoom: "คลิกเพื่อขยายรูป",
    },
    about: {
      title: "เกี่ยวกับ LOFO ของหายได้คืน",
      subtitle: "ระบบแจ้งของหายและของเก็บได้ ศูนย์ส่งเสริมและพัฒนานักศึกษา มหาวิทยาลัยวลัยลักษณ์",
      missionTitle: "แนวคิดของระบบ",
      missionBody:
        "ออกแบบขึ้นเพื่อให้นักศึกษาและบุคลากรมหาวิทยาลัยวลัยลักษณ์ติดตามของหายได้สะดวกขึ้น ผู้เก็บได้สามารถดูแลสิ่งของไว้กับตัวและทิ้งเบอร์ติดต่อกลับโดยไม่ต้องเผยสถานที่เก็บ หรือหากไม่สะดวกถือไว้ก็เลือกฝากไว้กับหน่วยงานในมหาวิทยาลัยและระบุชื่อจุดฝากได้ชัดเจน",
      processTitle: "ขั้นตอนการใช้งาน",
      processSteps: [
        {
          title: "ถ่ายรูปและเบลอข้อมูลสำคัญ",
          desc: "แนบรูปอย่างน้อย 1 รูป และเบลอเลขบัตรหรือชื่อเต็มก่อนเผยแพร่",
        },
        {
          title: "เลือกเก็บไว้กับตัว หรือระบุหน่วยงานที่ฝาก",
          desc: "หากเก็บไว้กับตัวระบบจะไม่แสดงจุดเก็บของบนเว็บ",
        },
        {
          title: "ให้ช่องทางติดต่อกลับ",
          desc: "ข้อมูลติดต่อถูกป้องกันจากบอท และซ่อนอัตโนมัติเมื่อคืนเจ้าของแล้ว",
        },
        {
          title: "ตรวจสอบและนัดรับในจุดปลอดภัย",
          desc: "ยืนยันรายละเอียดเฉพาะตัวก่อนส่งมอบในพื้นที่สาธารณะภายในมหาวิทยาลัย",
        },
      ],
      privacyTitle: "ความเป็นส่วนตัว",
      privacyBody:
        "ช่องทางติดต่อของผู้แจ้งจะไม่แสดงบนหน้าค้นหาสาธารณะ และจะถูกปิดการแสดงผลทันทีเมื่อเจ้าของโพสต์หรือผู้ดูแลระบบเปลี่ยนสถานะเป็นคืนเจ้าของแล้ว",
    },
  },
  en: {
    nav: {
      home: "Home",
      search: "Search Items",
      report: "Report Lost / Found",
      about: "About",
      admin: "Admin",
      toggleTheme: "Toggle Theme",
      switchLang: "Language",
      menu: "Menu",
    },
    hero: {
      subtitle:
        "Report lost or found items across Walailak University. Connect directly with the owner without publishing storage locations.",
      quickSearchPlaceholder: "Search items, e.g. wallet, earbuds, student ID...",
      quickSearchBtn: "Search",
      reportCta: "Report Lost / Found",
    },
    home: {
      howItWorksTitle: "How It Works",
      howItWorksSub: "Straightforward, fast, and private for both owners and finders",
      step1Title: "Post Photos & Details",
      step1Desc:
        "Describe the item and campus zone. Choose to keep a found item privately or name the unit holding it.",
      step2Title: "Search & Verify Contact",
      step2Desc:
        "Filter by zone, category, or date. Complete a quick check to reveal the callback number.",
      step3Title: "Meet Safely & Close Case",
      step3Desc:
        "Verify ownership in a public area, then close the listing with your passcode to hide contact info.",
      latestTitle: "Latest Reports",
      latestSub: "Live updates from students and staff",
      viewAll: "View All",
      viewDetails: "View Details",
      statsTitle: "Statistics",
      statsSub: "Live counts from the current database",
      statTotal: "Total Cases",
      statReturned: "Returned",
      statActive: "Active",
      statLost: "Lost Reports",
      statFound: "Found Reports",
      latestEmptyTitle: "No reports posted yet",
      latestEmptySub: "Lost something or found an item? Publish the first report now.",
      latestEmptyCta: "Report Lost / Found",
    },
    badges: {
      lost: "Lost",
      found: "Found",
      returned: "Returned",
      pending: "Pending",
      archived: "Archived",
      trackable: "Trackable",
      deskReported: "Deposited at Unit",
      keptWithFinder: "Kept with Finder",
      depositedAtUnit: "Deposited at Unit",
      contactProtected: "Contact hidden, verify to view",
      contactHiddenReturned: "Contact closed",
    },
    search: {
      title: "Search Lost & Found",
      subtitle: "Filter by keyword, status, campus zone, date range, category, or tracker",
      keywordPlaceholder: "Item name, brand, color, or traits...",
      locationPlaceholder: "Building or place on campus",
      statusLabel: "Status",
      statusAll: "All",
      statusLost: "Lost",
      statusFound: "Found",
      statusReturned: "Returned",
      advancedToggle: "More Filters",
      hideAdvanced: "Hide Filters",
      dateRange: "Date Range",
      fromDate: "From",
      toDate: "To",
      today: "Today",
      last7Days: "Last 7 Days",
      last30Days: "Last 30 Days",
      lastYear: "Last Year",
      zoneFilter: "Campus Zone",
      allZones: "All WU Zones",
      itemTypes: "Categories",
      onlyTrackable: "Only items with trackers",
      clearFilters: "Clear Filters",
      searchButton: "Search",
      resultsCount: "Results",
      noResultsTitle: "No matching items found",
      noResultsDesc: "Try broader keywords or a wider date range, or publish a lost report.",
      reportInstead: "Report Lost / Found",
      pageInfo: "Page",
      prevPage: "Previous",
      nextPage: "Next",
    },
    report: {
      title: "Report Lost or Found Item",
      subtitle: "Complete 4 short steps in under 2 minutes",
      stepOf: "Step",
      steps: ["Item details", "Photos & category", "Contact info", "Passcode & review"],
      step1Heading: "Item Details & Custody",
      step1Sub: "Choose the report type and fill in the main item information",
      foundCardTitle: "I Found an Item",
      foundCardDesc: "Keep it privately for callback or name the unit holding it.",
      lostCardTitle: "I Lost an Item",
      lostCardDesc: "Share photos and traits so the finder can call you directly.",
      custodyTitle: "Where is the item right now?",
      custodyKeeperTitle: "Keeping it with me",
      custodyKeeperDesc: "Storage location is never asked or shown online. Owners contact you to verify.",
      custodyDepositedTitle: "Deposited at a unit",
      custodyDepositedDesc: "State clearly which campus office or desk holds the item.",
      keeperPrivacyNotice:
        "For safety, the site never stores or shows where you keep the item. Ask the owner to verify unique traits before meeting in public.",
      depositUnitLabel: "Unit or Desk Name",
      depositUnitPlaceholder: "e.g. Thaiburi Reception, Dormitory Office, Security Post",
      deskRefOptionalLabel: "Receiver Name or Reference (optional)",
      deskRefOptionalPlaceholder: "e.g. Afternoon shift staff or desk hours",
      titleLabel: "Item Title",
      titlePlaceholderLost: "e.g. Brown leather wallet, AirPods Pro olive case",
      titlePlaceholderFound: "e.g. Grey laptop sleeve, student ID with purple lanyard",
      descLabel: "Description",
      descPlaceholderLost: "Color, brand, distinctive marks, and approximate time lost",
      descPlaceholderFound: "Brief traits and what the owner should confirm (do not reveal storage spot)",
      zoneLabel: "Walailak University Zone",
      customZoneLabel: "Specify other zone or area",
      customZonePlaceholder: "e.g. Front Gate, Thasala Market, Main Road",
      locationLabelLost: "Likely Building or Spot",
      locationLabelFoundOptional: "General Area Found (optional)",
      locationPlaceholderLost: "e.g. Chorpradu Food Court, Lecture Building 5, Dormitory 13",
      locationPlaceholderFound: "e.g. Library Floor 2, Bus Station",
      dateLostLabel: "Date Lost",
      dateFoundLabel: "Date Found",
      todayBtn: "Today",
      step2Heading: "Photos & Categories",
      step2Sub: "Upload at least 1 photo and select at least 1 category",
      privacyWarningTitle: "Before Uploading",
      privacyWarningItems: [
        "Blur ID numbers, student numbers, passport codes, birthdates, and signatures.",
        "For valuables, show exterior details only and keep unique marks private for verification.",
      ],
      uploadDropTitle: "Click or drop photos here",
      uploadDropSub: "JPG, PNG, WebP up to 5 photos (5 MB max each)",
      uploading: "Uploading...",
      blurToolTitle: "Built-in Blur Tool",
      blurToolDesc: "After uploading, click Blur on any photo to redact sensitive details before posting.",
      openBlurTool: "Blur Details",
      blurModalTitle: "Drag across sensitive areas to blur them",
      blurModalHint: "Hide ID numbers, full names, and barcodes before saving.",
      blurSave: "Save Blurred Photo",
      blurUndo: "Undo",
      blurClear: "Clear",
      cancel: "Cancel",
      categoriesHeading: "Categories",
      categoriesSub: "Select one or more categories to help people find it",
      step3Heading: "Contact Info & Tracker",
      step3Sub: "Provide at least 1 contact channel. Details stay hidden from public listings.",
      privacyShieldNote:
        "Visitors must pass an anti-bot check before seeing contacts, and numbers hide immediately when closed.",
      reporterNameLabel: "Name or Nickname",
      reporterNamePlaceholder: "e.g. Non, May, Year 2 Student",
      phoneLabel: "Phone Number",
      lineLabel: "LINE ID",
      emailLabel: "Email",
      contactHoursLabel: "Best Hours to Reach You",
      contactHoursPlaceholder: "e.g. 09:00-20:00 or evenings",
      verificationHintLabel: "Verification Question (optional)",
      verificationHintPlaceholder: "e.g. Case color inside, device name, or contents",
      preferredLabel: "Preferred Channel",
      contactRequiredNote: "Name and at least 1 contact channel are required.",
      trackingLabel: "Electronic Tracker (optional)",
      trackingNoteLabel: "Tracker Note",
      trackingNotePlaceholder: "e.g. Last ping near Chorpradu Food Court",
      step4Heading: "Case Passcode & Final Review",
      step4Sub: "Set a short passcode so you can close or reopen your post anytime",
      managePinTitle: "Case Management Passcode",
      managePinLabel: "Passcode (4-20 characters)",
      managePinPlaceholder: "e.g. 2569 or an easy-to-remember phrase",
      managePinHelp:
        "Keep this passcode to mark the item Returned and hide your contact info immediately.",
      reviewTitle: "Summary Before Publishing",
      reviewType: "Type",
      reviewCustody: "Custody",
      reviewDate: "Date",
      reviewPhotos: "Photos",
      reviewCategories: "Categories",
      reviewTracker: "Tracker",
      photosCountUnit: "photo(s)",
      backBtn: "Back",
      nextBtn: "Next",
      publishBtn: "Publish Report",
      publishing: "Publishing...",
      validationRequired: "Please fill in the title, description, and required fields.",
      validationCustomZoneRequired: "Please specify the zone or area when selecting Other",
      validationDepositUnitRequired: "Please state which office or unit holds the item.",
      validationPhotoRequired: "Please upload at least 1 photo.",
      validationCategoryRequired: "Please select at least 1 category.",
      validationContactRequired: "Please enter your name and at least 1 contact channel.",
      validationPinRequired: "Please set a passcode between 4 and 20 characters.",
    },
    item: {
      backToSearch: "Back to Search",
      share: "Copy Link",
      copied: "Copied",
      createdBanner: "Report published. Save your passcode to close the case once returned.",
      description: "Description",
      detailsTitle: "Details",
      zoneLabel: "Zone",
      locationLabel: "Likely Location Lost",
      locationFoundLabel: "Area Found",
      dateLabel: "Date Lost",
      dateFoundLabel: "Date Found",
      custodyTitle: "Custody Status",
      keptPrivateBanner: "Kept privately by the finder. Storage location is not shown online; call back to verify and arrange pickup.",
      depositedUnitLabel: "Deposited At",
      deskRefLabel: "Receiver / Reference",
      verificationHintTitle: "Verification Details to Prepare",
      categoriesLabel: "Categories",
      trackingLabel: "Tracker",
      handoverNote: "Handover Note",
      contactSectionTitle: "Contact the Reporter",
      contactProtectedDesc: "Contact info is protected against scrapers. Complete a quick check to reveal it.",
      contactChannelsHint: "Available channels",
      revealBtn: "Verify to Reveal Contact",
      returnedContactHidden: "This item has been returned. Contact details are now closed.",
      verifyModalTitle: "Anti-bot Check",
      verifyModalDesc: "Select the correct answer to reveal contact details.",
      verifySubmit: "Verify & Show",
      verifyWrong: "Incorrect answer. Please try again.",
      reporter: "Reporter",
      phone: "Phone",
      lineId: "LINE ID",
      email: "Email",
      contactHoursLabel: "Available Hours",
      manageCaseBtn: "Close / Reopen Case",
      manageCaseDesc: "For the original poster using the passcode set during submission",
      manageModalTitle: "Manage Case Status",
      managePinInput: "Case Passcode",
      manageHandoverPlaceholder: "Handover note (optional)",
      manageCloseBtn: "Mark as Returned",
      manageReopenBtn: "Reopen Case",
      manageWrongPin: "Invalid passcode",
      manageSuccessClosed: "Case closed. Contact details are now hidden.",
      manageSuccessReopened: "Case reopened.",
      safetyTitle: "Safety Tips",
      safetyTips: [
        "Meet in a public campus area with CCTV, such as Thaiburi Building or the Library.",
        "Confirm details not visible in photos before handover, and never send money in advance.",
      ],
      clickToZoom: "Click to zoom",
    },
    about: {
      title: "About LOFO Lost & Found",
      subtitle: "Online Lost & Found Service, Division of Student Support and Development, Walailak University",
      missionTitle: "Purpose",
      missionBody:
        "Built for Walailak University students and staff to reunite lost items quickly. Finders may hold items privately with a callback number instead of exposing storage locations, or deposit them at any campus office and state the unit clearly.",
      processTitle: "Process",
      processSteps: [
        {
          title: "Upload & redact photos",
          desc: "Add at least 1 photo and blur sensitive ID numbers before posting.",
        },
        {
          title: "Choose custody mode",
          desc: "Keep it privately (location stays off the site) or name the deposit unit.",
        },
        {
          title: "Share callback info safely",
          desc: "Contacts are anti-bot protected and hide automatically once returned.",
        },
        {
          title: "Verify & hand over safely",
          desc: "Check unique traits before meeting in a staffed campus area.",
        },
      ],
      privacyTitle: "Privacy",
      privacyBody:
        "Contact details never appear on public search cards and are closed immediately once marked Returned by the poster or an admin.",
    },
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.th;
}
