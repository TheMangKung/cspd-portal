import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { hashPassword, verifyPassword } from "@/lib/auth";

export type ItemType = "lost" | "found";
export type ItemStatus = "active" | "returned" | "pending" | "archived";
export type CustodyMode = "none" | "keeper" | "deposited";

export interface ItemRecord {
  id: number;
  slug: string;
  type: ItemType;
  status: ItemStatus;
  custodyMode: CustodyMode;
  depositUnit: string;
  title: string;
  description: string;
  zone: string;
  location: string;
  eventDate: string;
  categories: string[];
  images: string[];
  trackingService: string;
  trackingNote: string;
  reportedToDesk: boolean;
  deskReference: string;
  reporterName: string;
  contactPhone: string;
  contactLine: string;
  contactEmail: string;
  contactHours: string;
  verificationHint: string;
  preferredContact: string;
  managePinHash: string;
  handoverNote: string;
  createdAt: string;
  updatedAt: string;
  returnedAt: string | null;
}

export interface PublicItemRecord
  extends Omit<
    ItemRecord,
    "contactPhone" | "contactLine" | "contactEmail" | "managePinHash"
  > {
  hasPhone: boolean;
  hasLine: boolean;
  hasEmail: boolean;
  hasManagePin: boolean;
  maskedHint: string;
}

export interface SuccessStoryRecord {
  id: number;
  slug: string;
  titleTh: string;
  titleEn: string;
  summaryTh: string;
  summaryEn: string;
  bodyTh: string;
  bodyEn: string;
  locationTh: string;
  locationEn: string;
  tags: string[];
  images: string[];
  storyDate: string;
  createdAt: string;
}

export interface PlatformStats {
  totalCases: number;
  successfulReturns: number;
  activeCases: number;
  lostItems: number;
  foundItems: number;
  successStories: number;
  pendingCases: number;
}

export interface AdminUserRow {
  id: number;
  username: string;
  display_name: string;
  role: string;
  password_hash: string;
}

interface RawItemRow {
  id: number;
  slug: string;
  type: string;
  status: string;
  custody_mode?: string;
  deposit_unit?: string;
  title: string;
  description: string;
  zone: string;
  location: string;
  event_date: string;
  categories_json: string;
  images_json: string;
  tracking_service: string;
  tracking_note: string;
  reported_to_desk: number;
  desk_reference: string;
  reporter_name: string;
  contact_phone: string;
  contact_line: string;
  contact_email: string;
  contact_hours?: string;
  verification_hint?: string;
  preferred_contact: string;
  manage_pin_hash?: string;
  handover_note: string;
  created_at: string;
  updated_at: string;
  returned_at: string | null;
}

interface RawStoryRow {
  id: number;
  slug: string;
  title_th: string;
  title_en: string;
  summary_th: string;
  summary_en: string;
  body_th: string;
  body_en: string;
  location_th: string;
  location_en: string;
  tags_json: string;
  images_json: string;
  story_date: string;
  created_at: string;
}

const globalForDb = globalThis as unknown as { __lofoDb?: DatabaseSync };

function safeJsonArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function normalizeCustodyMode(type: ItemType, raw?: string): CustodyMode {
  if (type === "lost") return "none";
  if (raw === "deposited") return "deposited";
  return "keeper";
}

function mapItemRow(row: RawItemRow): ItemRecord {
  const type: ItemType = row.type === "found" ? "found" : "lost";
  const custodyMode = normalizeCustodyMode(type, row.custody_mode);
  return {
    id: row.id,
    slug: row.slug,
    type,
    status: (row.status as ItemStatus) || "active",
    custodyMode,
    depositUnit: row.deposit_unit || "",
    title: row.title,
    description: row.description,
    zone: row.zone,
    location: row.location,
    eventDate: row.event_date,
    categories: safeJsonArray(row.categories_json),
    images: safeJsonArray(row.images_json),
    trackingService: row.tracking_service || "none",
    trackingNote: row.tracking_note || "",
    reportedToDesk: custodyMode === "deposited" || Boolean(row.reported_to_desk),
    deskReference: row.desk_reference || "",
    reporterName: row.reporter_name,
    contactPhone: row.contact_phone || "",
    contactLine: row.contact_line || "",
    contactEmail: row.contact_email || "",
    contactHours: row.contact_hours || "",
    verificationHint: row.verification_hint || "",
    preferredContact: row.preferred_contact || "phone",
    managePinHash: row.manage_pin_hash || "",
    handoverNote: row.handover_note || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    returnedAt: row.returned_at,
  };
}

export function toPublicItem(item: ItemRecord): PublicItemRecord {
  const channels: string[] = [];
  if (item.contactPhone) channels.push("Phone");
  if (item.contactLine) channels.push("LINE");
  if (item.contactEmail) channels.push("Email");

  return {
    id: item.id,
    slug: item.slug,
    type: item.type,
    status: item.status,
    custodyMode: item.custodyMode,
    depositUnit: item.depositUnit,
    title: item.title,
    description: item.description,
    zone: item.zone,
    location: item.location,
    eventDate: item.eventDate,
    categories: item.categories,
    images: item.images,
    trackingService: item.trackingService,
    trackingNote: item.trackingNote,
    reportedToDesk: item.reportedToDesk,
    deskReference: item.deskReference,
    reporterName: item.reporterName,
    contactHours: item.contactHours,
    verificationHint: item.verificationHint,
    preferredContact: item.preferredContact,
    handoverNote: item.handoverNote,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    returnedAt: item.returnedAt,
    hasPhone: Boolean(item.contactPhone),
    hasLine: Boolean(item.contactLine),
    hasEmail: Boolean(item.contactEmail),
    hasManagePin: Boolean(item.managePinHash),
    maskedHint: channels.join(" / "),
  };
}

function mapStoryRow(row: RawStoryRow): SuccessStoryRecord {
  return {
    id: row.id,
    slug: row.slug,
    titleTh: row.title_th,
    titleEn: row.title_en,
    summaryTh: row.summary_th,
    summaryEn: row.summary_en,
    bodyTh: row.body_th,
    bodyEn: row.body_en,
    locationTh: row.location_th,
    locationEn: row.location_en,
    tags: safeJsonArray(row.tags_json),
    images: safeJsonArray(row.images_json),
    storyDate: row.story_date,
    createdAt: row.created_at,
  };
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('lost', 'found')),
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'returned', 'pending', 'archived')),
      custody_mode TEXT NOT NULL DEFAULT 'none' CHECK(custody_mode IN ('none', 'keeper', 'deposited')),
      deposit_unit TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      zone TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL,
      event_date TEXT NOT NULL,
      categories_json TEXT NOT NULL DEFAULT '[]',
      images_json TEXT NOT NULL DEFAULT '[]',
      tracking_service TEXT NOT NULL DEFAULT 'none',
      tracking_note TEXT NOT NULL DEFAULT '',
      reported_to_desk INTEGER NOT NULL DEFAULT 0,
      desk_reference TEXT NOT NULL DEFAULT '',
      reporter_name TEXT NOT NULL,
      contact_phone TEXT NOT NULL DEFAULT '',
      contact_line TEXT NOT NULL DEFAULT '',
      contact_email TEXT NOT NULL DEFAULT '',
      contact_hours TEXT NOT NULL DEFAULT '',
      verification_hint TEXT NOT NULL DEFAULT '',
      preferred_contact TEXT NOT NULL DEFAULT 'phone',
      manage_pin_hash TEXT NOT NULL DEFAULT '',
      handover_note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      returned_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_items_status_date ON items(status, event_date DESC);
    CREATE INDEX IF NOT EXISTS idx_items_type ON items(type);
    CREATE INDEX IF NOT EXISTS idx_items_zone ON items(zone);

    CREATE TABLE IF NOT EXISTS success_stories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title_th TEXT NOT NULL,
      title_en TEXT NOT NULL,
      summary_th TEXT NOT NULL,
      summary_en TEXT NOT NULL,
      body_th TEXT NOT NULL,
      body_en TEXT NOT NULL,
      location_th TEXT NOT NULL,
      location_en TEXT NOT NULL,
      tags_json TEXT NOT NULL DEFAULT '[]',
      images_json TEXT NOT NULL DEFAULT '[]',
      story_date TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'officer',
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS claim_reveals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id INTEGER NOT NULL,
      ip_hint TEXT NOT NULL DEFAULT '',
      revealed_at TEXT NOT NULL
    );
  `);

  // Idempotent migration for existing databases created before Keeper/Drop-off update
  const cols = db
    .prepare("PRAGMA table_info(items)")
    .all() as unknown as { name: string }[];
  const colSet = new Set(cols.map((c) => c.name));
  const addColumnIfMissing = (name: string, ddl: string) => {
    if (!colSet.has(name)) {
      db.exec(`ALTER TABLE items ADD COLUMN ${ddl};`);
    }
  };
  addColumnIfMissing("custody_mode", "custody_mode TEXT NOT NULL DEFAULT 'none'");
  addColumnIfMissing("deposit_unit", "deposit_unit TEXT NOT NULL DEFAULT ''");
  addColumnIfMissing("contact_hours", "contact_hours TEXT NOT NULL DEFAULT ''");
  addColumnIfMissing("verification_hint", "verification_hint TEXT NOT NULL DEFAULT ''");
  addColumnIfMissing("manage_pin_hash", "manage_pin_hash TEXT NOT NULL DEFAULT ''");
}

function seedDatabase(db: DatabaseSync): void {
  const nowIso = new Date().toISOString();

  // Seed default Officer account
  const adminCount = (
    db.prepare("SELECT COUNT(*) as c FROM admin_users").get() as { c: number }
  ).c;
  if (adminCount === 0) {
    db.prepare(
      "INSERT INTO admin_users (username, display_name, role, password_hash, created_at) VALUES (?, ?, ?, ?, ?)"
    ).run("admin", "Central Desk Officer", "admin", hashPassword("lofo2026"), nowIso);
  }

  // Seed realistic Lost & Found items
  const itemCount = (
    db.prepare("SELECT COUNT(*) as c FROM items").get() as { c: number }
  ).c;

  if (itemCount === 0) {
    const today = new Date();
    const daysAgo = (d: number) => {
      const dt = new Date(today.getTime() - d * 86400000);
      return dt.toISOString().slice(0, 10);
    };
    const isoAgo = (d: number) => new Date(today.getTime() - d * 86400000).toISOString();

    const defaultSeedPinHash = hashPassword("1234");
    const sampleItems = [
      {
        slug: "airpods-pro-olive-case-a1f2",
        type: "found",
        status: "active",
        custodyMode: "keeper",
        depositUnit: "",
        title: "AirPods Pro 2 เคสซิลิโคนสีเขียวมะกอก / AirPods Pro in Olive Case",
        description:
          "พบวางลืมไว้บนโต๊ะอ่านหนังสือ โซนปลั๊กไฟติดหน้าต่าง ผมเก็บไว้กับตัวเรียบร้อยครับ (ไม่ระบุสถานที่เก็บบนเว็บ) เจ้าของสามารถติดต่อกลับเพื่อยืนยันและนัดรับคืนในจุดสาธารณะได้เลย",
        zone: "library",
        location: "ห้องสมุด ชั้น 3 โซนเงียบ",
        eventDate: daysAgo(0),
        categories: ["earbuds"],
        images: ["/sample-items/airpods-case.svg"],
        trackingService: "apple_find_my",
        trackingNote: "ผู้เก็บได้เปิดดูแลรักษาไว้กับตัว — ติดต่อกลับเพื่อยืนยันความเป็นเจ้าของ",
        reportedToDesk: 0,
        deskReference: "",
        reporterName: "คุณต้น (Ton)",
        contactPhone: "086-555-1160",
        contactLine: "ton.finder",
        contactEmail: "",
        contactHours: "09:00 – 20:30 น.",
        verificationHint: "กรุณาแจ้งชื่ออุปกรณ์ที่ขึ้นตอนเชื่อมต่อ Bluetooth หรือพวงกุญแจที่ห้อยไว้",
        preferredContact: "phone",
        handoverNote: "",
        createdAt: isoAgo(0),
        returnedAt: null,
      },
      {
        slug: "brown-leather-wallet-c8e4",
        type: "lost",
        status: "active",
        custodyMode: "none",
        depositUnit: "",
        title: "กระเป๋าสตางค์หนังสีน้ำตาลเข้ม (มีบัตรประจำตัวและคีย์การ์ด)",
        description:
          "ทำหล่นระหว่างเดินจากศูนย์อาหารชั้น 2 ไปอาคารจอดรถ ด้านในมีคีย์การ์ดอาคาร บัตรสมาชิก และเงินสดจำนวนหนึ่ง หากผู้ใดเก็บไว้กับตัวหรือนำไปฝากไว้ที่ใด รบกวนติดต่อกลับด่วนครับ มีสินน้ำใจให้",
        zone: "food-court",
        location: "ทางเชื่อมศูนย์อาหารชั้น 2 ไปลิฟต์ฝั่งอาคารจอดรถ",
        eventDate: daysAgo(1),
        categories: ["wallet", "key_card", "student_staff_id"],
        images: ["/sample-items/leather-wallet.svg"],
        trackingService: "none",
        trackingNote: "",
        reportedToDesk: 0,
        deskReference: "",
        reporterName: "คุณณัฐพล (Natthaphon)",
        contactPhone: "089-555-2418",
        contactLine: "nat.k_99",
        contactEmail: "natthaphon@example.org",
        contactHours: "ตลอดเวลา / Anytime 08:00 – 22:00 น.",
        verificationHint: "",
        preferredContact: "phone",
        handoverNote: "",
        createdAt: isoAgo(1),
        returnedAt: null,
      },
      {
        slug: "macbook-air-sleeve-grey-9d31",
        type: "found",
        status: "active",
        custodyMode: "deposited",
        depositUnit: "ห้องประชาสัมพันธ์ อาคารหอประชุมใหญ่ ชั้น 1",
        title: "ซองใส่โน้ตบุ๊กสีเทา พร้อมสายชาร์จ USB-C / Grey Laptop Sleeve & Charger",
        description:
          "พบวางไว้ใต้เก้าอี้หลังจบงานสัมมนาช่วงบ่าย เนื่องจากไม่สะดวกถือไว้กับตัว จึงนำไปฝากไว้ที่ห้องประชาสัมพันธ์อาคารหอประชุมใหญ่ ชั้น 1 เรียบร้อยแล้วครับ",
        zone: "auditorium",
        location: "หอประชุมใหญ่ แถวที่นั่ง G ฝั่งขวา",
        eventDate: daysAgo(2),
        categories: ["laptop", "tablet", "charger_powerbank"],
        images: ["/sample-items/laptop-sleeve.svg"],
        trackingService: "apple_find_my",
        trackingNote: "มีแจ้งเตือนโหมดสูญหายบนหน้าจอ",
        reportedToDesk: 1,
        deskReference: "รับฝากโดย พี่สมชาย (08:30–17:30 น.)",
        reporterName: "คุณเมย์ (May)",
        contactPhone: "082-000-1155",
        contactLine: "may.event",
        contactEmail: "",
        contactHours: "08:30 – 17:30 น.",
        verificationHint: "",
        preferredContact: "phone",
        handoverNote: "",
        createdAt: isoAgo(2),
        returnedAt: null,
      },
      {
        slug: "car-key-airtag-fob-4b20",
        type: "lost",
        status: "active",
        custodyMode: "none",
        depositUnit: "",
        title: "พวงกุญแจรถยนต์ Honda พร้อมเคส AirTag สีน้ำเงิน",
        description:
          "ทำหล่นบริเวณลานจอดรถชั้น B1 ช่องจอดใกล้ทางเข้าลิฟต์ ตัวพวงกุญแจห้อย AirTag เคสซิลิโคนสีกรมท่าและคีย์การ์ดไม้กั้นรถ ใครเจอเก็บไว้รบกวนโทรแจ้งกลับได้เลยครับ",
        zone: "parking",
        location: "อาคารจอดรถชั้น B1 โซนเสา C4",
        eventDate: daysAgo(2),
        categories: ["car_key", "keys"],
        images: ["/sample-items/car-key-airtag.svg"],
        trackingService: "apple_find_my",
        trackingNote: "ตำแหน่ง Find My ล่าสุดขึ้นใกล้อาคารจอดรถฝั่งเหนือ",
        reportedToDesk: 0,
        deskReference: "",
        reporterName: "คุณพิมพ์ชนก (Pim)",
        contactPhone: "081-442-8910",
        contactLine: "pimchanok.p",
        contactEmail: "",
        contactHours: "08:00 – 21:00 น.",
        verificationHint: "",
        preferredContact: "line",
        handoverNote: "",
        createdAt: isoAgo(2),
        returnedAt: null,
      },
      {
        slug: "id-card-blue-lanyard-7e11",
        type: "found",
        status: "active",
        custodyMode: "deposited",
        depositUnit: "ป้อม รปภ. ประตูหลักฝั่งตะวันตก (เปิด 24 ชม.)",
        title: "บัตรประจำตัวพร้อมสายคล้องคอสีน้ำเงิน (เบลอข้อมูลส่วนตัวแล้ว)",
        description:
          "เก็บได้บริเวณจุดรอรถรับส่งหน้าประตูใหญ่ ใช้เครื่องมือเบลอเลขบัตรและชื่อในภาพเรียบร้อยแล้ว นำไปฝากไว้ที่ป้อม รปภ. ประตูหลักฝั่งตะวันตก เจ้าของสามารถนำหลักฐานไปติดต่อรับได้ครับ",
        zone: "shuttle",
        location: "ป้ายรอรถรับส่งภายใน หน้าประตูหลักฝั่งตะวันตก",
        eventDate: daysAgo(3),
        categories: ["student_staff_id", "lanyard", "key_card"],
        images: ["/sample-items/blurred-id-card.svg"],
        trackingService: "none",
        trackingNote: "",
        reportedToDesk: 1,
        deskReference: "ฝากไว้กับ รปภ. เวรบ่าย (Ref #G-084)",
        reporterName: "ผู้พบเห็น (Passerby)",
        contactPhone: "02-000-1910",
        contactLine: "",
        contactEmail: "",
        contactHours: "ติดต่อป้อม รปภ. ได้ตลอด 24 ชม.",
        verificationHint: "",
        preferredContact: "phone",
        handoverNote: "",
        createdAt: isoAgo(3),
        returnedAt: null,
      },
      {
        slug: "titanium-glasses-case-3c55",
        type: "lost",
        status: "active",
        custodyMode: "none",
        depositUnit: "",
        title: "แว่นสายตากรอบไทเทเนียมสีเงินในกล่องสีดำ / Rimless Glasses",
        description:
          "ลืมไว้ในห้องเปลี่ยนเสื้อผ้าหรือริมสนามแบดมินตันหลังเล่นกีฬาเสร็จ กล่องแว่นทรงแข็งสีดำด้าน มีผ้าเช็ดแว่นสีฟ้าด้านใน รบกวนติดต่อกลับทางอีเมลหรือโทรได้เลยครับ",
        zone: "sports",
        location: "ศูนย์กีฬา สนามในร่มคอร์ต 2 / ห้องล็อกเกอร์ชาย",
        eventDate: daysAgo(4),
        categories: ["glasses"],
        images: ["/sample-items/eyeglasses.svg"],
        trackingService: "none",
        trackingNote: "",
        reportedToDesk: 0,
        deskReference: "",
        reporterName: "Alex Rivera",
        contactPhone: "092-310-7745",
        contactLine: "",
        contactEmail: "alex.rivera@example.org",
        contactHours: "10:00 – 20:00",
        verificationHint: "",
        preferredContact: "email",
        handoverNote: "",
        createdAt: isoAgo(4),
        returnedAt: null,
      },
      {
        slug: "navy-backpack-tile-88af",
        type: "found",
        status: "returned",
        custodyMode: "keeper",
        depositUnit: "",
        title: "กระเป๋าเป้สีกรมท่า พร้อมขวดน้ำสแตนเลสและสมุดบันทึก",
        description:
          "ผู้พบเก็บกระเป๋าเป้ไว้ดูแลกับตัวและลงประกาศในระบบพร้อมเบอร์ติดต่อกลับ เจ้าของโทรกลับมายืนยันรายละเอียดและนัดรับคืนในโถงอาคารหลักเรียบร้อยแล้วครับ",
        zone: "main-lobby",
        location: "โถงต้อนรับชั้น 1 โซนที่นั่งพักคอย",
        eventDate: daysAgo(6),
        categories: ["backpack", "water_bottle", "books"],
        images: ["/sample-items/navy-backpack.svg"],
        trackingService: "tile",
        trackingNote: "ส่งคืนเรียบร้อยแล้ว",
        reportedToDesk: 0,
        deskReference: "",
        reporterName: "คุณนนท์ (Non)",
        contactPhone: "085-000-1155",
        contactLine: "@lofohub",
        contactEmail: "",
        contactHours: "09:00 – 19:00 น.",
        verificationHint: "แจ้งสีขวดน้ำและชื่อบนปกสมุด",
        preferredContact: "phone",
        handoverNote: "เจ้าของยืนยันรายการของด้านในและนัดรับคืนที่โถงกลางชั้น 1 เรียบร้อยแล้ว",
        createdAt: isoAgo(6),
        returnedAt: isoAgo(5),
      },
      {
        slug: "smartwatch-black-band-5d90",
        type: "found",
        status: "returned",
        custodyMode: "deposited",
        depositUnit: "โต๊ะต้อนรับอาคารพักอาศัยฝั่งตะวันออก",
        title: "สมาร์ทวอทช์สายซิลิโคนสีดำ / Black Silicone Smartwatch",
        description:
          "พบตกอยู่ใกล้เครื่องชงกาแฟโซนล็อบบี้หอพัก จึงนำไปฝากไว้ที่โต๊ะต้อนรับอาคารพักอาศัยฝั่งตะวันออก เจ้าของไปยืนยันปลดล็อกหน้าจอและรับคืนเรียบร้อยแล้ว",
        zone: "residence",
        location: "ล็อบบี้อาคารพักอาศัยฝั่งตะวันออก",
        eventDate: daysAgo(9),
        categories: ["smartwatch"],
        images: ["/sample-items/smartwatch.svg"],
        trackingService: "samsung_smarttag",
        trackingNote: "",
        reportedToDesk: 1,
        deskReference: "RES-2026-021",
        reporterName: "ผู้พักอาศัยชั้น 4",
        contactPhone: "084-000-1180",
        contactLine: "",
        contactEmail: "",
        contactHours: "10:00 – 21:00 น.",
        verificationHint: "",
        preferredContact: "phone",
        handoverNote: "ยืนยันหน้าจอและปลดล็อกอุปกรณ์รับคืนที่โต๊ะต้อนรับเรียบร้อย",
        createdAt: isoAgo(9),
        returnedAt: isoAgo(8),
      },
    ];

    const insertItem = db.prepare(`
      INSERT INTO items (
        slug, type, status, custody_mode, deposit_unit, title, description, zone, location, event_date,
        categories_json, images_json, tracking_service, tracking_note,
        reported_to_desk, desk_reference, reporter_name,
        contact_phone, contact_line, contact_email, contact_hours, verification_hint,
        preferred_contact, manage_pin_hash, handover_note, created_at, updated_at, returned_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?
      )
    `);

    for (const s of sampleItems) {
      insertItem.run(
        s.slug,
        s.type,
        s.status,
        s.custodyMode,
        s.depositUnit,
        s.title,
        s.description,
        s.zone,
        s.location,
        s.eventDate,
        JSON.stringify(s.categories),
        JSON.stringify(s.images),
        s.trackingService,
        s.trackingNote,
        s.reportedToDesk,
        s.deskReference,
        s.reporterName,
        s.contactPhone,
        s.contactLine,
        s.contactEmail,
        s.contactHours,
        s.verificationHint,
        s.preferredContact,
        defaultSeedPinHash,
        s.handoverNote,
        s.createdAt,
        s.createdAt,
        s.returnedAt
      );
    }
  }

  // Seed Success Stories
  const storyCount = (
    db.prepare("SELECT COUNT(*) as c FROM success_stories").get() as { c: number }
  ).c;

  if (storyCount === 0) {
    const today = new Date();
    const daysAgo = (d: number) =>
      new Date(today.getTime() - d * 86400000).toISOString().slice(0, 10);

    const sampleStories = [
      {
        slug: "backpack-returned-within-3-hours",
        titleTh: "เก็บไว้กับตัวแล้วเจ้าของโทรกลับมารับคืนใน 3 ชั่วโมง",
        titleEn: "Kept With Finder & Returned by Direct Callback in 3 Hours",
        summaryTh:
          "ผู้พบเก็บกระเป๋าเป้สีกรมท่าไว้ดูแลกับตัวเองโดยไม่ระบุสถานที่เก็บ บนเว็บลงแค่ภาพคร่าวๆ และเบอร์ติดต่อกลับ จนเจ้าของโทรกลับมายืนยันและนัดรับคืนได้ในบ่ายวันเดียวกัน",
        summaryEn:
          "A helpful finder kept an unattended navy backpack safe without exposing where it was stored, posted a callback number, and reunited it with the owner that afternoon.",
        bodyTh:
          "เมื่อช่วงสายของวันอังคาร มีผู้หวังดีพบกระเป๋าเป้สีกรมท่าถูกวางทิ้งไว้บริเวณโซนที่นั่งพักคอยชั้น 1 จึงเก็บไว้ดูแลกับตัวชั่วคราวโดยไม่ต้องขนไปกองรวมที่เคาน์เตอร์กลาง และลงประกาศใน LOFO Hub โดยตั้งคำถามยืนยันเจ้าของและระบุช่วงเวลาสะดวกรับสายไว้\n\nเพียง 2 ชั่วโมงต่อมา เจ้าของกระเป๋าได้เข้ามาค้นหาในหน้า Search Items และกดยืนยันดูเบอร์ติดต่อกลับ จากนั้นโทรยืนยันสิ่งของด้านในและนัดรับคืนที่โถงอาคารหลักได้อย่างปลอดภัย ก่อนที่ผู้พบจะใช้รหัสเปิด/ปิดเคสกดปิดประกาศและซ่อนเบอร์โทรทันที",
        bodyEn:
          "On Tuesday morning, a helpful passerby found an unattended navy backpack in the Main Lobby. Rather than adding to a pile at one counter, they kept it safely, posted a listing without exposing the storage spot, and left a callback number with preferred hours.\n\nTwo hours later, the owner spotted the listing, unlocked the callback number after the quick anti-bot check, confirmed the contents inside, and met in a staffed public lobby. The finder then closed the case with their own passcode to hide their phone number immediately.",
        locationTh: "โถงต้อนรับ / อาคารหลัก",
        locationEn: "Main Lobby / Central Building",
        tags: ["keeper-mode", "direct-callback", "same-day"],
        images: ["/sample-items/story-handover.svg", "/sample-items/navy-backpack.svg"],
        storyDate: daysAgo(5),
      },
      {
        slug: "laptop-and-thesis-files-saved",
        titleTh: "ฝากไว้ที่ห้องประชาสัมพันธ์แล้วแจ้งจุดรับไว้ชัดเจน",
        titleEn: "Deposited at Reception Desk With Clear Pickup Note",
        summaryTh:
          "เมื่อไม่สะดวกเก็บซองโน้ตบุ๊กไว้กับตัว ผู้พบเลือกโหมด 'ฝากไว้ที่หน่วยงานแล้ว' พร้อมเขียนระบุชื่อหน่วยงานชัดเจน เจ้าของจึงไปยืนยันรับคืนได้ทันก่อนขึ้นนำเสนอผลงาน",
        summaryEn:
          "Unable to hold a laptop sleeve personally, the finder selected 'Deposited at Unit' and noted the exact reception office so the owner recovered it before presenting.",
        bodyTh:
          "หลังเสร็จสิ้นการสัมมนาช่วงเย็น ผู้เข้าร่วมงานพบซองใส่โน้ตบุ๊กวางอยู่ใต้เก้าอี้แถวหลัง เนื่องจากต้องรีบเดินทางต่อจึงนำไปฝากไว้ที่ห้องประชาสัมพันธ์อาคารหอประชุมใหญ่ และเลือกโหมด 'นำไปฝากไว้ที่หน่วยงานแล้ว' ใน LOFO Hub พร้อมเขียนชื่อห้องและช่วงเวลาทำการชัดเจน\n\nเช้าวันรุ่งขึ้นเจ้าของที่เพิ่งรู้ตัวได้ตรวจสอบผ่านหน้าค้นหาและตรงไปยังห้องประชาสัมพันธ์พร้อมหลักฐานซีเรียลนัมเบอร์เพื่อรับคืนได้ทันเวลา",
        bodyEn:
          "After an evening seminar, an attendee noticed a laptop sleeve beneath a rear seat. Since they had to leave right away, they dropped it at the Auditorium Reception Office and used LOFO Hub's 'Deposited at Unit' mode to record the exact office name.\n\nThe next morning, the owner found the post, verified the device serial number directly with reception staff, and recovered their presentation files on schedule.",
        locationTh: "หอประชุม / ห้องสัมมนา",
        locationEn: "Auditorium / Conference Hall",
        tags: ["deposited-unit", "electronics", "fast-recovery"],
        images: ["/sample-items/story-laptop.svg", "/sample-items/laptop-sleeve.svg"],
        storyDate: daysAgo(11),
      },
      {
        slug: "international-guest-passport-reunited",
        titleTh: "เบลอข้อมูลบัตรก่อนโพสต์ ช่วยแขกต่างชาติได้เอกสารคืนก่อนขึ้นเครื่อง",
        titleEn: "Privacy-Blurred Photo Reunited Overseas Guest With Passport",
        summaryTh:
          "ด้วยเครื่องมือเบลอข้อมูลสำคัญในตัวและระบบสองภาษาไทย–อังกฤษ ผู้พบเก็บพาสปอร์ตไว้กับตัวแล้วเปิดเบอร์ติดต่อกลับ ช่วยส่งคืนทันเวลาก่อนเดินทางไปสนามบิน",
        summaryEn:
          "Using the built-in photo blur tool and bilingual TH/EN interface, a finder safely held a lost passport and arranged a quick callback before airport check-in.",
        bodyTh:
          "แขกชาวต่างชาติที่มาเข้าร่วมงานประชุมทำซองใส่หนังสือเดินทางหล่นบริเวณโซนคาเฟ่ พนักงานเก็บไว้กับตัวและใช้เครื่องมือเบลอข้อมูลในตัวของ LOFO Hub ปิดเลขพาสปอร์ตและรูปถ่ายก่อนลงประกาศเป็นสองภาษา\n\nผู้ทำหายใช้มือถือเปิดเว็บ เปลี่ยนภาษาเป็น English และโทรติดต่อกลับได้โดยตรง ทำให้สามารถนัดรับเอกสารคืนในโถงกลางได้ภายในเวลาไม่ถึง 90 นาทีก่อนเดินทางไปสนามบิน",
        bodyEn:
          "An international guest attending a workshop misplaced their passport pouch at the café. Staff kept it secure and used LOFO Hub's built-in privacy blur tool to redact the passport number and photo before posting bilingually.\n\nSwitching the site to English on their phone, the guest called back directly and picked up their passport in the main lobby in under 90 minutes before heading to the airport.",
        locationTh: "ศูนย์อาหาร / คาเฟ่",
        locationEn: "Food Court / Cafeteria",
        tags: ["bilingual", "privacy-blur", "keeper-mode"],
        images: ["/sample-items/story-bilingual.svg"],
        storyDate: daysAgo(18),
      },
    ];

    const insertStory = db.prepare(`
      INSERT INTO success_stories (
        slug, title_th, title_en, summary_th, summary_en,
        body_th, body_en, location_th, location_en,
        tags_json, images_json, story_date, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const st of sampleStories) {
      insertStory.run(
        st.slug,
        st.titleTh,
        st.titleEn,
        st.summaryTh,
        st.summaryEn,
        st.bodyTh,
        st.bodyEn,
        st.locationTh,
        st.locationEn,
        JSON.stringify(st.tags),
        JSON.stringify(st.images),
        st.storyDate,
        nowIso
      );
    }
  }
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__lofoDb) {
    const dataDir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const dbPath = path.join(dataDir, "lofo.sqlite");
    const db = new DatabaseSync(dbPath);
    initSchema(db);
    seedDatabase(db);
    globalForDb.__lofoDb = db;
  }
  return globalForDb.__lofoDb;
}

export function getPlatformStats(): PlatformStats {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT
        COUNT(*) as totalCases,
        SUM(CASE WHEN status = 'returned' THEN 1 ELSE 0 END) as successfulReturns,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as activeCases,
        SUM(CASE WHEN type = 'lost' AND status != 'archived' THEN 1 ELSE 0 END) as lostItems,
        SUM(CASE WHEN type = 'found' AND status != 'archived' THEN 1 ELSE 0 END) as foundItems,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pendingCases
      FROM items
      WHERE status != 'archived'
    `
    )
    .get() as Record<string, number | null>;

  const storiesRow = db
    .prepare("SELECT COUNT(*) as c FROM success_stories")
    .get() as { c: number };

  return {
    totalCases: Number(row.totalCases ?? 0),
    successfulReturns: Number(row.successfulReturns ?? 0),
    activeCases: Number(row.activeCases ?? 0),
    lostItems: Number(row.lostItems ?? 0),
    foundItems: Number(row.foundItems ?? 0),
    pendingCases: Number(row.pendingCases ?? 0),
    successStories: Number(storiesRow.c ?? 0),
  };
}

export interface SearchItemsParams {
  q?: string;
  type?: string; // lost | found | all
  status?: string; // active | returned | all | pending | archived
  zone?: string;
  location?: string;
  from?: string;
  to?: string;
  categories?: string[];
  trackable?: boolean;
  page?: number;
  limit?: number;
  includePrivate?: boolean;
}

export function queryItems(params: SearchItemsParams): {
  items: ItemRecord[];
  total: number;
  page: number;
  totalPages: number;
} {
  const db = getDb();
  const conditions: string[] = [];
  const values: (string | number)[] = [];

  if (params.includePrivate) {
    if (params.status && params.status !== "all") {
      conditions.push("status = ?");
      values.push(params.status);
    }
  } else {
    if (params.status === "returned") {
      conditions.push("status = 'returned'");
    } else if (params.status === "active") {
      conditions.push("status = 'active'");
    } else {
      // Public search defaults to active + returned (hides pending/archived)
      conditions.push("status IN ('active', 'returned')");
    }
  }

  if (params.type === "lost" || params.type === "found") {
    conditions.push("type = ?");
    values.push(params.type);
  }

  if (params.zone && params.zone !== "all") {
    conditions.push("zone = ?");
    values.push(params.zone);
  }

  if (params.location && params.location.trim()) {
    conditions.push("(location LIKE ? OR zone LIKE ?)");
    const like = `%${params.location.trim()}%`;
    values.push(like, like);
  }

  if (params.q && params.q.trim()) {
    conditions.push("(title LIKE ? OR description LIKE ? OR location LIKE ? OR reporter_name LIKE ?)");
    const like = `%${params.q.trim()}%`;
    values.push(like, like, like, like);
  }

  if (params.from && /^\d{4}-\d{2}-\d{2}$/.test(params.from)) {
    conditions.push("event_date >= ?");
    values.push(params.from);
  }

  if (params.to && /^\d{4}-\d{2}-\d{2}$/.test(params.to)) {
    conditions.push("event_date <= ?");
    values.push(params.to);
  }

  if (params.trackable) {
    conditions.push("tracking_service != 'none' AND tracking_service != ''");
  }

  if (params.categories && params.categories.length > 0) {
    const catClauses: string[] = [];
    for (const cat of params.categories) {
      if (/^[a-z0-9_]+$/i.test(cat)) {
        catClauses.push("categories_json LIKE ?");
        values.push(`%"${cat}"%`);
      }
    }
    if (catClauses.length > 0) {
      conditions.push(`(${catClauses.join(" OR ")})`);
    }
  }

  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.limit) || 12));
  const offset = (page - 1) * limit;

  const countRow = db
    .prepare(`SELECT COUNT(*) as c FROM items ${whereSql}`)
    .get(...values) as { c: number };
  const total = Number(countRow.c ?? 0);

  const rows = db
    .prepare(
      `SELECT * FROM items ${whereSql} ORDER BY CASE WHEN status = 'active' THEN 0 WHEN status = 'pending' THEN 1 ELSE 2 END, created_at DESC LIMIT ? OFFSET ?`
    )
    .all(...values, limit, offset) as unknown as RawItemRow[];

  return {
    items: rows.map(mapItemRow),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export function getItemBySlug(slug: string): ItemRecord | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM items WHERE slug = ?")
    .get(slug) as unknown as RawItemRow | undefined;
  return row ? mapItemRow(row) : null;
}

export function getItemById(id: number): ItemRecord | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM items WHERE id = ?")
    .get(id) as unknown as RawItemRow | undefined;
  return row ? mapItemRow(row) : null;
}

export interface CreateItemInput {
  type: ItemType;
  custodyMode: CustodyMode;
  depositUnit: string;
  title: string;
  description: string;
  zone: string;
  location: string;
  eventDate: string;
  categories: string[];
  images: string[];
  trackingService: string;
  trackingNote: string;
  reportedToDesk: boolean;
  deskReference: string;
  reporterName: string;
  contactPhone: string;
  contactLine: string;
  contactEmail: string;
  contactHours: string;
  verificationHint: string;
  preferredContact: string;
  managePin: string;
}

function makeSlug(title: string): string {
  const ascii = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);
  const rand = crypto.randomBytes(4).toString("hex");
  return `${ascii || "item"}-${rand}`;
}

export function createItem(input: CreateItemInput): ItemRecord {
  const db = getDb();
  const slug = makeSlug(input.title);
  const now = new Date().toISOString();
  const custodyMode = normalizeCustodyMode(input.type, input.custodyMode);
  const depositUnit = custodyMode === "deposited" ? input.depositUnit.trim() : "";
  const reportedToDesk = custodyMode === "deposited" ? 1 : 0;
  const verificationHint =
    custodyMode === "keeper" ? input.verificationHint.trim() : "";
  const managePinHash = hashPassword(input.managePin.trim());

  const result = db
    .prepare(
      `
      INSERT INTO items (
        slug, type, status, custody_mode, deposit_unit, title, description, zone, location, event_date,
        categories_json, images_json, tracking_service, tracking_note,
        reported_to_desk, desk_reference, reporter_name,
        contact_phone, contact_line, contact_email, contact_hours, verification_hint,
        preferred_contact, manage_pin_hash, handover_note, created_at, updated_at, returned_at
      ) VALUES (
        ?, ?, 'active', ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, '', ?, ?, NULL
      )
    `
    )
    .run(
      slug,
      input.type,
      custodyMode,
      depositUnit,
      input.title.trim(),
      input.description.trim(),
      input.zone.trim(),
      input.location.trim(),
      input.eventDate,
      JSON.stringify(input.categories),
      JSON.stringify(input.images),
      input.trackingService || "none",
      input.trackingNote.trim(),
      reportedToDesk,
      input.deskReference.trim(),
      input.reporterName.trim(),
      input.contactPhone.trim(),
      input.contactLine.trim(),
      input.contactEmail.trim(),
      input.contactHours.trim(),
      verificationHint,
      input.preferredContact || "phone",
      managePinHash,
      now,
      now
    );

  const created = getItemById(Number(result.lastInsertRowid));
  if (!created) {
    throw new Error("Failed to read created item.");
  }
  return created;
}

export function manageItemByPin(
  slug: string,
  pin: string,
  action: "close" | "reopen",
  handoverNote?: string
):
  | { ok: true; item: ItemRecord }
  | { ok: false; code: 400 | 403 | 404; error: string } {
  const existing = getItemBySlug(slug);
  if (!existing || existing.status === "archived") {
    return { ok: false, code: 404, error: "Item not found." };
  }
  const trimmedPin = pin.trim();
  if (!trimmedPin || !existing.managePinHash || !verifyPassword(trimmedPin, existing.managePinHash)) {
    return { ok: false, code: 403, error: "Invalid case passcode." };
  }
  if (action !== "close" && action !== "reopen") {
    return { ok: false, code: 400, error: "Invalid action." };
  }

  const db = getDb();
  const now = new Date().toISOString();
  if (action === "close") {
    const note = handoverNote?.trim() || existing.handoverNote;
    db.prepare(
      `
      UPDATE items
      SET status = 'returned', handover_note = ?, updated_at = ?, returned_at = ?
      WHERE id = ?
    `
    ).run(note, now, existing.returnedAt || now, existing.id);
  } else {
    db.prepare(
      `
      UPDATE items
      SET status = 'active', updated_at = ?, returned_at = NULL
      WHERE id = ?
    `
    ).run(now, existing.id);
  }

  const updated = getItemById(existing.id);
  if (!updated) {
    return { ok: false, code: 404, error: "Item not found." };
  }
  return { ok: true, item: updated };
}

export function updateItemAdmin(
  id: number,
  updates: {
    status?: ItemStatus;
    handoverNote?: string;
    reportedToDesk?: boolean;
    deskReference?: string;
    custodyMode?: CustodyMode;
    depositUnit?: string;
  }
): ItemRecord | null {
  const existing = getItemById(id);
  if (!existing) return null;

  const db = getDb();
  const nextStatus = updates.status ?? existing.status;
  const nextHandover = updates.handoverNote ?? existing.handoverNote;
  const nextCustody = updates.custodyMode
    ? normalizeCustodyMode(existing.type, updates.custodyMode)
    : existing.custodyMode;
  const nextDepositUnit =
    updates.depositUnit !== undefined ? updates.depositUnit.trim() : existing.depositUnit;
  const nextReported =
    nextCustody === "deposited"
      ? 1
      : updates.reportedToDesk !== undefined
        ? updates.reportedToDesk
          ? 1
          : 0
        : existing.reportedToDesk
          ? 1
          : 0;
  const nextDeskRef = updates.deskReference ?? existing.deskReference;
  const now = new Date().toISOString();
  const returnedAt =
    nextStatus === "returned"
      ? existing.returnedAt || now
      : nextStatus === "active"
        ? null
        : existing.returnedAt;

  db.prepare(
    `
    UPDATE items
    SET status = ?, custody_mode = ?, deposit_unit = ?, handover_note = ?, reported_to_desk = ?, desk_reference = ?, updated_at = ?, returned_at = ?
    WHERE id = ?
  `
  ).run(
    nextStatus,
    nextCustody,
    nextDepositUnit,
    nextHandover,
    nextReported,
    nextDeskRef,
    now,
    returnedAt,
    id
  );

  return getItemById(id);
}

export function deleteItemById(id: number): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM items WHERE id = ?").run(id);
  return Number(result.changes) > 0;
}

export function recordClaimReveal(itemId: number, ipHint = ""): void {
  const db = getDb();
  db.prepare(
    "INSERT INTO claim_reveals (item_id, ip_hint, revealed_at) VALUES (?, ?, ?)"
  ).run(itemId, ipHint, new Date().toISOString());
}

export function getStories(tag?: string): SuccessStoryRecord[] {
  const db = getDb();
  let rows: RawStoryRow[];
  if (tag && /^[a-z0-9-]+$/i.test(tag)) {
    rows = db
      .prepare(
        "SELECT * FROM success_stories WHERE tags_json LIKE ? ORDER BY story_date DESC, id DESC"
      )
      .all(`%"${tag}"%`) as unknown as RawStoryRow[];
  } else {
    rows = db
      .prepare("SELECT * FROM success_stories ORDER BY story_date DESC, id DESC")
      .all() as unknown as RawStoryRow[];
  }
  return rows.map(mapStoryRow);
}

export function getStoryBySlug(slug: string): SuccessStoryRecord | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM success_stories WHERE slug = ?")
    .get(slug) as unknown as RawStoryRow | undefined;
  return row ? mapStoryRow(row) : null;
}

export interface CreateStoryInput {
  titleTh: string;
  titleEn: string;
  summaryTh: string;
  summaryEn: string;
  bodyTh: string;
  bodyEn: string;
  locationTh: string;
  locationEn: string;
  tags: string[];
  images: string[];
  storyDate: string;
}

export function createStory(input: CreateStoryInput): SuccessStoryRecord {
  const db = getDb();
  const slug = makeSlug(input.titleEn || input.titleTh);
  const now = new Date().toISOString();

  const res = db
    .prepare(
      `
      INSERT INTO success_stories (
        slug, title_th, title_en, summary_th, summary_en,
        body_th, body_en, location_th, location_en,
        tags_json, images_json, story_date, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
    )
    .run(
      slug,
      input.titleTh.trim(),
      input.titleEn.trim(),
      input.summaryTh.trim(),
      input.summaryEn.trim(),
      input.bodyTh.trim(),
      input.bodyEn.trim(),
      input.locationTh.trim(),
      input.locationEn.trim(),
      JSON.stringify(input.tags),
      JSON.stringify(input.images),
      input.storyDate,
      now
    );

  const row = db
    .prepare("SELECT * FROM success_stories WHERE id = ?")
    .get(Number(res.lastInsertRowid)) as unknown as RawStoryRow;
  return mapStoryRow(row);
}

export function deleteStoryById(id: number): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM success_stories WHERE id = ?").run(id);
  return Number(res.changes) > 0;
}

export function getAdminByUsername(username: string): AdminUserRow | null {
  const db = getDb();
  const row = db
    .prepare("SELECT id, username, display_name, role, password_hash FROM admin_users WHERE username = ?")
    .get(username.trim()) as unknown as AdminUserRow | undefined;
  return row ?? null;
}

export function updateAdminPassword(id: number, newPassword: string): void {
  const db = getDb();
  db.prepare("UPDATE admin_users SET password_hash = ? WHERE id = ?").run(
    hashPassword(newPassword),
    id
  );
}
