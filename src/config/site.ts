export type Locale = "th" | "en";

export interface ServiceDesk {
  id: string;
  nameTh: string;
  nameEn: string;
  zoneTh: string;
  zoneEn: string;
  locationTh: string;
  locationEn: string;
  hoursTh: string;
  hoursEn: string;
  phone: string;
  is24h?: boolean;
  isPrimary?: boolean;
  mapUrl: string;
  servicesTh: string[];
  servicesEn: string[];
}

export interface EmergencyContact {
  id: string;
  labelTh: string;
  labelEn: string;
  number: string;
  descTh: string;
  descEn: string;
  tone: "blue" | "red" | "emerald" | "amber";
}

export interface CoordinationUnit {
  id: string;
  abbr: string;
  nameTh: string;
  nameEn: string;
  roleTh: string;
  roleEn: string;
  tone: "blue" | "emerald" | "amber" | "sky";
}

export interface MessagingChannel {
  id: string;
  name: string;
  handle: string;
  url: string;
  descTh: string;
  descEn: string;
  color: string;
}

/**
 * Centralized site configuration.
 * Adapt this file for any university, school, mall, hotel, or organization.
 */
export const SITE_CONFIG = {
  brandShort: "LOFO",
  brandHighlightTh: "ของหายได้คืน",
  brandHighlightEn: "Hub",
  orgNameTh: "ศูนย์ประสานงานของหาย-เก็บได้ (LOFO Hub)",
  orgNameEn: "LOFO Lost & Found Hub",
  orgTaglineTh:
    "เก็บของไว้กับตัว ไม่ต้องกองรวม ไม่เปิดเผยจุดเก็บ — หรือฝากหน่วยงานแล้วระบุชื่อชัดเจน พร้อมเบอร์ติดต่อกลับโดยตรง",
  orgTaglineEn:
    "Keep found items safe without piling up or exposing storage spots — or log which unit you deposited them with for direct callback",
  domainLabel: "lofo-hub.local",
  contactEmail: "dssd@wu.ac.th",
  supportPhone: "075-673158",
  wuSupportLabel: "075-673158 (WU Support Center)",
  facebookLabelTh: "ศูนย์ส่งเสริมและพัฒนานักศึกษา",
  facebookLabelEn: "Center for Student Promotion & Development",
  facebookUrl: "https://www.facebook.com/cspdwu",
  supportHoursTh: "ผู้ดูแลระบบตอบกลับทุกวัน 08:00 – 20:00 น. (เหตุฉุกเฉินติดต่อ รปภ. 24 ชม.)",
  supportHoursEn: "Admin support daily 08:00 – 20:00 (Emergency Security 24/7)",
  defaultZones: [
    { id: "main-lobby", th: "โถงต้อนรับ / อาคารหลัก", en: "Main Lobby / Central Building" },
    { id: "library", th: "ห้องสมุด / ศูนย์การเรียนรู้", en: "Library / Learning Center" },
    { id: "food-court", th: "ศูนย์อาหาร / คาเฟ่", en: "Food Court / Cafeteria" },
    { id: "auditorium", th: "หอประชุม / ห้องสัมมนา", en: "Auditorium / Conference Hall" },
    { id: "parking", th: "อาคารจอดรถ / จุดรับส่ง", en: "Parking Deck / Drop-off Zone" },
    { id: "sports", th: "ศูนย์กีฬา / พื้นที่กิจกรรม", en: "Sports Complex / Activity Plaza" },
    { id: "residence", th: "โซนหอพัก / ห้องพักแขก", en: "Residence / Guest Rooms Wing" },
    { id: "shuttle", th: "รถรับส่งภายใน / ป้ายจอดรถ", en: "Internal Shuttle / Transit Stop" },
  ],
  emergencyContacts: [
    {
      id: "campus-security",
      labelTh: "ศูนย์รักษาความปลอดภัย (24 ชม.)",
      labelEn: "Security Operations Center (24/7)",
      number: "02-000-1910",
      descTh: "ประสานงานกรณีฉุกเฉิน ขอดูกล้อง CCTV หรือเป็นพยานนัดรับของมีค่า",
      descEn: "24/7 urgent assistance, CCTV checks, and safe witness for high-value handovers",
      tone: "blue",
    },
    {
      id: "central-desk",
      labelTh: "ผู้ดูแลระบบ / ช่วยปิดเคส",
      labelEn: "Site Admin / Case Support",
      number: "02-000-1155",
      descTh: "กรณีลืมรหัสเปิด/ปิดเคส แจ้งสแปม หรือสอบถามการใช้งานเว็บไซต์",
      descEn: "Reset forgotten passcodes, report spam, or get help using the platform",
      tone: "emerald",
    },
    {
      id: "first-aid",
      labelTh: "หน่วยปฐมพยาบาล / แพทย์ฉุกเฉิน",
      labelEn: "First Aid & Medical Support",
      number: "1669",
      descTh: "เหตุเจ็บป่วยฉุกเฉินและประสานงานหน่วยกู้ชีพ",
      descEn: "Emergency medical assistance and ambulance dispatch",
      tone: "red",
    },
    {
      id: "police",
      labelTh: "แจ้งเหตุด่วนตำรวจ / ตำรวจท่องเที่ยว",
      labelEn: "National Police / Tourist Police",
      number: "191 / 1155",
      descTh: "กรณีเอกสารราชการสูญหายหรือสงสัยการลักทรัพย์",
      descEn: "For missing official IDs, passports, or suspected theft",
      tone: "amber",
    },
  ] satisfies EmergencyContact[],
  messagingChannels: [
    {
      id: "line",
      name: "LINE Official",
      handle: "@lofohub",
      url: "https://line.me",
      descTh: "แจ้งปัญหาการใช้งาน หรือขอลบ/ปิดเคสกรณีลืมรหัสผ่าน",
      descEn: "Report technical issues or ask an admin to close a case",
      color: "#06C755",
    },
    {
      id: "messenger",
      name: "Facebook Messenger",
      handle: "fb.me/lofohub",
      url: "https://m.me",
      descTh: "ติดต่อทีมดูแลระบบและแชร์ประกาศเพิ่มเติม",
      descEn: "Reach the site moderators and share community updates",
      color: "#0084FF",
    },
    {
      id: "whatsapp",
      name: "WhatsApp",
      handle: "+66 2 000 1155",
      url: "https://wa.me/6620001155",
      descTh: "ช่องทางช่วยเหลือสำหรับแขกต่างชาติและผู้มาติดต่อต่างประเทศ",
      descEn: "Quick chat support for international guests and visitors",
      color: "#25D366",
    },
    {
      id: "email",
      name: "Email Support",
      handle: "lostandfound@lofo-hub.org",
      url: "mailto:lostandfound@lofo-hub.org",
      descTh: "ส่งเรื่องขอแก้ไขข้อมูล แจ้งลบเบอร์ หรือข้อเสนอแนะ",
      descEn: "Request listing edits, contact removal, or share feedback",
      color: "#3B82F6",
    },
  ] satisfies MessagingChannel[],
  coordinationUnits: [
    {
      id: "keeper-no-pileup",
      abbr: "KEEP",
      nameTh: "เก็บไว้กับตัว ไม่ต้องกองรวม",
      nameEn: "Keep With Finder",
      roleTh: "ผู้เก็บได้เก็บสิ่งของไว้ดูแลเองชั่วคราว ลดของค้างสะสมที่จุดเดียว",
      roleEn: "Hold found items temporarily instead of piling them at one counter",
      tone: "emerald",
    },
    {
      id: "private-storage",
      abbr: "PRIV",
      nameTh: "ไม่เปิดเผยจุดเก็บของบนเว็บ",
      nameEn: "Private Storage Location",
      roleTh: "ระบบไม่ถามและไม่แสดงที่เก็บของ ให้เจ้าของติดต่อกลับเพื่อยืนยันก่อนเท่านั้น",
      roleEn: "Storage location stays strictly off the website for safety and anti-fraud",
      tone: "blue",
    },
    {
      id: "unit-dropoff",
      abbr: "UNIT",
      nameTh: "หรือฝากหน่วยงานแล้วระบุชื่อ",
      nameEn: "Optional Unit Drop-off",
      roleTh: "หากไม่สะดวกถือไว้ นำไปฝากหน่วยงานใดก็ได้แล้วเขียนระบุชื่อจุดฝากบนโพสต์",
      roleEn: "If unable to keep it, drop it at any office and state clearly which unit",
      tone: "amber",
    },
    {
      id: "self-close",
      abbr: "LOCK",
      nameTh: "ตั้งรหัสปิดเคสและซ่อนเบอร์ได้เอง",
      nameEn: "Self-Close & Hide Number",
      roleTh: "ใช้รหัสที่ตั้งไว้เปิด/ปิดเคสเองทันที และซ่อนเบอร์ติดต่อกลับอัตโนมัติเมื่อคืนแล้ว",
      roleEn: "Close or reopen anytime with your own passcode; numbers hide once returned",
      tone: "sky",
    },
  ] satisfies CoordinationUnit[],
  serviceDesks: [
    {
      id: "desk-central",
      nameTh: "โถงต้อนรับ / ประชาสัมพันธ์อาคารหลัก",
      nameEn: "Main Lobby / Central Reception",
      zoneTh: "โถงต้อนรับ / อาคารหลัก",
      zoneEn: "Main Lobby / Central Building",
      locationTh: "ชั้น 1 มีแสงสว่าง กล้อง CCTV และเจ้าหน้าที่ประจำจุด เหมาะสำหรับนัดรับคืน",
      locationEn: "Floor 1, well-lit public lobby with CCTV — ideal for safe meetups",
      hoursTh: "ทุกวัน 08:00 – 20:00 น.",
      hoursEn: "Daily 08:00 – 20:00",
      phone: "02-000-1155",
      isPrimary: true,
      mapUrl: "https://maps.google.com/?q=Bangkok+Thailand",
      servicesTh: ["จุดนัดรับคืนที่แนะนำ", "ฝากไว้ได้กรณีไม่สะดวกเก็บ", "มีกล้อง CCTV"],
      servicesEn: ["Recommended meetup spot", "Optional unit drop-off", "CCTV monitored"],
    },
    {
      id: "desk-security",
      nameTh: "ป้อม รปภ. / ศูนย์รักษาความปลอดภัย",
      nameEn: "Security Post / 24/7 Command",
      zoneTh: "อาคารจอดรถ / จุดรับส่ง",
      zoneEn: "Parking Deck / Drop-off Zone",
      locationTh: "ชั้น G ประตูทางเข้าฝั่งเหนือ เหมาะสำหรับนัดรับของมีค่าหรือฝากนอกเวลา",
      locationEn: "Ground Floor, North Gate — great for valuables or after-hours drop-off",
      hoursTh: "เปิดบริการตลอด 24 ชั่วโมง",
      hoursEn: "Open 24/7",
      phone: "02-000-1910",
      is24h: true,
      isPrimary: true,
      mapUrl: "https://maps.google.com/?q=Bangkok+Thailand",
      servicesTh: ["นัดรับนอกเวลาทำการ", "ช่วยเป็นพยานส่งมอบ", "รับฝากกรณีฉุกเฉิน"],
      servicesEn: ["After-hours meetup", "Witnessed handover", "Urgent drop-off option"],
    },
    {
      id: "desk-library",
      nameTh: "โต๊ะบรรณารักษ์ ห้องสมุดชั้น 1",
      nameEn: "Library Circulation Desk (1F)",
      zoneTh: "ห้องสมุด / ศูนย์การเรียนรู้",
      zoneEn: "Library / Learning Center",
      locationTh: "ชั้น 1 ฝั่งทางเข้าหลัก เหมาะสำหรับนัดส่งคืนของที่พบบริเวณห้องสมุด",
      locationEn: "Floor 1, main entrance — convenient for library-area handovers",
      hoursTh: "จันทร์–เสาร์ 08:30 – 21:00 น.",
      hoursEn: "Mon–Sat 08:30 – 21:00",
      phone: "02-000-1160",
      mapUrl: "https://maps.google.com/?q=Bangkok+Thailand",
      servicesTh: ["จุดนัดรับคืนสาธารณะ", "รับฝากของโซนห้องสมุด", "มีเจ้าหน้าที่ดูแล"],
      servicesEn: ["Public meetup spot", "Library-zone drop-off", "Staffed counter"],
    },
    {
      id: "desk-foodcourt",
      nameTh: "จุดแลกบัตร ศูนย์อาหารชั้น 2",
      nameEn: "Food Court Card Counter (2F)",
      zoneTh: "ศูนย์อาหาร / คาเฟ่",
      zoneEn: "Food Court / Cafeteria",
      locationTh: "โถงกลางชั้น 2 พื้นที่เปิดโล่ง มีผู้คนพลุกพล่าน",
      locationEn: "Level 2 central open area with high foot traffic",
      hoursTh: "ทุกวัน 07:00 – 21:00 น.",
      hoursEn: "Daily 07:00 – 21:00",
      phone: "02-000-1165",
      mapUrl: "https://maps.google.com/?q=Bangkok+Thailand",
      servicesTh: ["จุดนัดรับคืนสาธารณะ", "ฝากแจ้งกับเจ้าหน้าที่ได้", "พื้นที่เปิดโล่ง"],
      servicesEn: ["Public meetup spot", "Optional staff handover", "Well-lit open area"],
    },
    {
      id: "desk-sports",
      nameTh: "สำนักงานศูนย์กีฬาและลานกิจกรรม",
      nameEn: "Sports Complex Office",
      zoneTh: "ศูนย์กีฬา / พื้นที่กิจกรรม",
      zoneEn: "Sports Complex / Activity Plaza",
      locationTh: "ชั้น 1 ข้างห้องล็อกเกอร์และสนามในร่ม",
      locationEn: "Floor 1, beside Lockers & Indoor Court",
      hoursTh: "ทุกวัน 06:00 – 21:30 น.",
      hoursEn: "Daily 06:00 – 21:30",
      phone: "02-000-1172",
      mapUrl: "https://maps.google.com/?q=Bangkok+Thailand",
      servicesTh: ["จุดนัดรับโซนกีฬา", "ฝากของไว้กับสำนักงานได้", "ใกล้สนามในร่ม"],
      servicesEn: ["Sports-zone meetup", "Optional office drop-off", "Near indoor courts"],
    },
    {
      id: "desk-residence",
      nameTh: "ล็อบบี้อาคารพักอาศัย / Concierge",
      nameEn: "Residence Lobby & Concierge",
      zoneTh: "โซนหอพัก / ห้องพักแขก",
      zoneEn: "Residence / Guest Rooms Wing",
      locationTh: "ล็อบบี้อาคารพักอาศัยฝั่งตะวันออก",
      locationEn: "East Wing Residence Lobby",
      hoursTh: "เปิดบริการตลอด 24 ชั่วโมง",
      hoursEn: "Open 24/7",
      phone: "02-000-1180",
      is24h: true,
      mapUrl: "https://maps.google.com/?q=Bangkok+Thailand",
      servicesTh: ["นัดรับคืน 24 ชม.", "รับฝากคีย์การ์ด/กุญแจ", "มีเจ้าหน้าที่ต้อนรับ"],
      servicesEn: ["24/7 meetup spot", "Key-card drop-off option", "Front desk staffed"],
    },
  ] satisfies ServiceDesk[],
} as const;
