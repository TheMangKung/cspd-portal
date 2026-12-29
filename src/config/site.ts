export type Locale = "th" | "en";

export interface CampusZone {
  id: string;
  th: string;
  en: string;
}

/**
 * Walailak University — Division of Student Support and Development (CSPD)
 */
export const SITE_CONFIG = {
  brandShort: "LOFO",
  brandHighlightTh: "ของหายได้คืน",
  brandHighlightEn: "Lost & Found",
  orgNameTh: "ศูนย์ส่งเสริมและพัฒนานักศึกษา มหาวิทยาลัยวลัยลักษณ์",
  orgNameEn: "Division of Student Support and Development, Walailak University",
  orgTaglineTh:
    "บริการแจ้งของหายและของเก็บได้ออนไลน์สำหรับนักศึกษาและบุคลากรมหาวิทยาลัยวลัยลักษณ์",
  orgTaglineEn:
    "Online Lost & Found Service for Walailak University students and staff",
  domainLabel: "cspd.wusab.net",
  contactEmail: "dssd@wu.ac.th",
  supportPhone: "075-673158",
  wuSupportLabel: "075-673158 (WU Support Center)",
  facebookLabelTh: "ศูนย์ส่งเสริมและพัฒนานักศึกษา",
  facebookLabelEn: "Division of Student Support and Development",
  facebookUrl: "https://www.facebook.com/cspdwu",
  pdpaUrl:
    "https://dssd.wu.ac.th/wp-content/uploads/2025/01/%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%81%E0%B8%B2%E0%B8%A8_%E0%B8%A1%E0%B8%A7%E0%B8%A5.%E0%B8%A7%E0%B9%88%E0%B8%B2%E0%B8%94%E0%B9%89%E0%B8%A7%E0%B8%A2%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7%E0%B8%AA%E0%B8%B2%E0%B8%A3%E0%B8%82%E0%B8%AD%E0%B8%87%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%81%E0%B8%B2%E0%B8%A3-PDPA-2567.pdf",
  defaultZones: [
    {
      id: "thaiburi-admin",
      th: "อาคารไทยบุรี / อาคารบริหาร / อาคารกิจกรรม",
      en: "Thaiburi, Administration & Activity Buildings",
    },
    {
      id: "lecture-buildings",
      th: "อาคารเรียนรวม 3, 5, 7 / อาคาร ST / Next Gen",
      en: "Lecture Buildings 3, 5, 7, ST & Next Gen",
    },
    {
      id: "academic-buildings",
      th: "อาคารวิชาการ 1-9 / อาคารวิจัย / อาคาร AD / สารสนเทศฯ",
      en: "Academic Buildings 1-9, Research, AD & Informatics",
    },
    {
      id: "science-labs",
      th: "อาคารเครื่องมือวิทย์ (B2-B8) / อุทยานวิทยาศาสตร์ฯ",
      en: "Science Labs (B2-B8) & Science Park",
    },
    {
      id: "library-learning",
      th: "ศูนย์บรรณสารฯ (ห้องสมุด) / ดิจิทัล / ศูนย์ติว",
      en: "Library, Digital Technology & Tutor Center",
    },
    {
      id: "food-retail",
      th: "ศูนย์อาหารช่อประดู่ / ท็อปส์ เดลี่ / 7-Eleven / BOTA Market",
      en: "Chorpradu Food Court, Tops Daily, 7-Eleven & BOTA Market",
    },
    {
      id: "student-dorms",
      th: "หอพักลักษณานิเวศ (หอ 1-18) / WU Residence A-C",
      en: "Laksananivet Dormitories 1-18 & WU Residence A-C",
    },
    {
      id: "staff-housing",
      th: "หอพัก-บ้านพักบุคลากร วลัยนิวาส / บ้านพักรับรอง",
      en: "Walainivas Staff Housing & Guest House",
    },
    {
      id: "hospital-health",
      th: "รพ.ศูนย์การแพทย์ มวล. / ER / รพ.แพทย์แผนไทย / รพ.สัตว์เล็ก",
      en: "Walailak University Hospital, ER & Animal Hospital",
    },
    {
      id: "sports-park",
      th: "ศูนย์กีฬา / สนามกีฬากลาง / สระว่ายน้ำ / สวนวลัยลักษณ์",
      en: "Sports Complex, Main Stadium & Walailak Park",
    },
    {
      id: "botanic-park",
      th: "อุทยานพฤกษศาสตร์ / Bota Sky Tower / พิพิธภัณฑ์ธรรมชาติวิทยาฯ",
      en: "WU Botanic Park, Bota Sky Tower & Museum",
    },
    {
      id: "transit-parking",
      th: "สถานีขนส่ง (Bus Station) / ลานจอดรถ",
      en: "Bus Station & Parking",
    },
    {
      id: "other",
      th: "อื่นๆ",
      en: "Other",
    },
  ] satisfies CampusZone[],
} as const;
