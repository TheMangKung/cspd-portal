import type { Locale } from "@/config/site";

export interface SubCategory {
  id: string;
  th: string;
  en: string;
}

export interface CategoryGroup {
  id: string;
  th: string;
  en: string;
  items: SubCategory[];
}

export const CATEGORY_GROUPS: CategoryGroup[] = [
  {
    id: "documents",
    th: "เอกสารและบัตรสำคัญ",
    en: "Documents & IDs",
    items: [
      { id: "student_staff_id", th: "บัตรนักศึกษา / บัตรบุคลากร", en: "Student / Staff ID" },
      { id: "national_id", th: "บัตรประชาชน", en: "National ID Card" },
      { id: "passport", th: "หนังสือเดินทาง", en: "Passport" },
      { id: "driver_license", th: "ใบขับขี่", en: "Driver's License" },
      { id: "credit_card", th: "บัตรเครดิต / เดบิต", en: "Credit / Debit Card" },
      { id: "parking_ticket", th: "บัตรจอดรถ / เอกสารอื่นๆ", en: "Parking Ticket / Paper" },
    ],
  },
  {
    id: "electronics",
    th: "อุปกรณ์อิเล็กทรอนิกส์",
    en: "Electronics",
    items: [
      { id: "phone", th: "โทรศัพท์มือถือ", en: "Smartphone" },
      { id: "laptop", th: "โน้ตบุ๊ก", en: "Laptop" },
      { id: "tablet", th: "แท็บเล็ต / iPad", en: "Tablet / iPad" },
      { id: "earbuds", th: "หูฟังไร้สาย", en: "Wireless Earbuds" },
      { id: "headphones", th: "หูฟังครอบหู", en: "Headphones" },
      { id: "camera", th: "กล้องถ่ายรูป", en: "Camera" },
      { id: "charger_powerbank", th: "สายชาร์จ / พาวเวอร์แบงก์", en: "Charger / Power Bank" },
      { id: "smartwatch", th: "สมาร์ทวอทช์", en: "Smartwatch" },
    ],
  },
  {
    id: "personal",
    th: "กระเป๋าและของใช้ส่วนตัว",
    en: "Bags & Personal Items",
    items: [
      { id: "wallet", th: "กระเป๋าสตางค์", en: "Wallet" },
      { id: "backpack", th: "กระเป๋าเป้", en: "Backpack" },
      { id: "handbag", th: "กระเป๋าถือ / สะพาย", en: "Handbag / Tote" },
      { id: "glasses", th: "แว่นตา / แว่นกันแดด", en: "Glasses / Sunglasses" },
      { id: "umbrella", th: "ร่ม", en: "Umbrella" },
      { id: "water_bottle", th: "ขวดน้ำ / แก้วเก็บความเย็น", en: "Bottle / Tumbler" },
    ],
  },
  {
    id: "valuables",
    th: "ของมีค่า",
    en: "Valuables",
    items: [
      { id: "cash", th: "เงินสด", en: "Cash" },
      { id: "jewelry", th: "เครื่องประดับ", en: "Jewelry" },
      { id: "watch", th: "นาฬิกาข้อมือ", en: "Wristwatch" },
    ],
  },
  {
    id: "keys",
    th: "กุญแจและคีย์การ์ด",
    en: "Keys & Access Cards",
    items: [
      { id: "keys", th: "พวงกุญแจ / กุญแจห้อง", en: "Keys / Keychain" },
      { id: "key_card", th: "คีย์การ์ดหอพัก / อาคาร", en: "Access Key Card" },
      { id: "car_key", th: "กุญแจรถ / รีโมทรถ", en: "Car / Bike Key Fob" },
      { id: "lanyard", th: "สายคล้องบัตร", en: "Lanyard" },
    ],
  },
  {
    id: "apparel",
    th: "เสื้อผ้าและเครื่องแต่งกาย",
    en: "Apparel & Gear",
    items: [
      { id: "jacket", th: "เสื้อคลุม / เสื้อกันหนาว", en: "Jacket / Hoodie" },
      { id: "hat", th: "หมวก", en: "Hat / Cap" },
      { id: "shoes", th: "รองเท้า", en: "Shoes" },
      { id: "sports_gear", th: "อุปกรณ์กีฬา", en: "Sports Equipment" },
    ],
  },
  {
    id: "vehicles",
    th: "ยานพาหนะและอุปกรณ์ขับขี่",
    en: "Vehicles & Mobility",
    items: [
      { id: "helmet", th: "หมวกกันน็อก", en: "Helmet" },
      { id: "bicycle", th: "จักรยาน", en: "Bicycle" },
      { id: "motorcycle", th: "รถจักรยานยนต์", en: "Motorcycle" },
      { id: "scooter", th: "สกู๊ตเตอร์ไฟฟ้า", en: "E-Scooter" },
    ],
  },
  {
    id: "other",
    th: "อื่นๆ",
    en: "Other",
    items: [
      { id: "books", th: "หนังสือ / สมุด / แฟ้ม", en: "Books / Notebooks / Folder" },
      { id: "stationery", th: "ปากกา / อุปกรณ์การเรียน", en: "Stylus / Stationery" },
      { id: "pet", th: "สัตว์เลี้ยง", en: "Pet" },
      { id: "other", th: "สิ่งของอื่นๆ", en: "Other Item" },
    ],
  },
];

export interface TrackingServiceOption {
  id: string;
  th: string;
  en: string;
}

export const TRACKING_SERVICES: TrackingServiceOption[] = [
  { id: "none", th: "ไม่มีอุปกรณ์ติดตาม", en: "No electronic tracker" },
  { id: "apple_find_my", th: "Apple Find My / AirTag", en: "Apple Find My / AirTag" },
  { id: "samsung_smarttag", th: "Samsung SmartThings Find / SmartTag", en: "Samsung SmartThings / SmartTag" },
  { id: "google_find_hub", th: "Google Find My Device", en: "Google Find My Device" },
  { id: "tile", th: "Tile Tracker", en: "Tile Tracker" },
  { id: "gps_other", th: "GPS / ตัวติดตามอื่นๆ", en: "Other GPS Tracker" },
];

const SUBCATEGORY_MAP = new Map<string, { item: SubCategory; group: CategoryGroup }>();
for (const group of CATEGORY_GROUPS) {
  for (const item of group.items) {
    SUBCATEGORY_MAP.set(item.id, { item, group });
  }
}

export function getSubCategoryLabel(id: string, locale: Locale): string {
  const entry = SUBCATEGORY_MAP.get(id);
  if (!entry) return id;
  return locale === "th" ? entry.item.th : entry.item.en;
}

export function getSubCategoryGroupId(id: string): string {
  return SUBCATEGORY_MAP.get(id)?.group.id ?? "other";
}

export function getTrackingLabel(id: string, locale: Locale): string {
  const found = TRACKING_SERVICES.find((t) => t.id === id);
  if (!found) return id;
  return locale === "th" ? found.th : found.en;
}
