import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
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

export interface PlatformStats {
  totalCases: number;
  successfulReturns: number;
  activeCases: number;
  lostItems: number;
  foundItems: number;
  pendingCases: number;
}

export interface AdminUserRow {
  id: number;
  username: string;
  display_name: string;
  role: string;
  password_hash: string;
  created_at?: string;
}

export interface AdminUserPublic {
  id: number;
  username: string;
  displayName: string;
  role: string;
  createdAt: string;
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

type SqlParam = string | number | null;

const globalForDb = globalThis as unknown as {
  __lofoSqlite?: DatabaseSync;
  __lofoMysqlPool?: Pool;
  __lofoDbInit?: Promise<void>;
  __lofoDbEngine?: "mysql" | "sqlite";
};

function isMysqlConfigured(): boolean {
  return Boolean(
    (process.env.MYSQL_HOST && process.env.MYSQL_HOST.trim() !== "") ||
      (process.env.DATABASE_URL && process.env.DATABASE_URL.trim() !== "")
  );
}

export function getDatabaseEngine(): { engine: "mysql" | "sqlite"; label: string } {
  if (isMysqlConfigured()) {
    const dbName = process.env.MYSQL_DATABASE?.trim() || "wusab_cspd";
    return { engine: "mysql", label: `MySQL (${dbName})` };
  }
  return { engine: "sqlite", label: "SQLite (local)" };
}

function getMysqlPool(): Pool {
  if (!globalForDb.__lofoMysqlPool) {
    const dbUrl = process.env.DATABASE_URL?.trim();
    if (dbUrl) {
      globalForDb.__lofoMysqlPool = mysql.createPool({
        uri: dbUrl,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        charset: "utf8mb4",
        enableKeepAlive: true,
      });
    } else {
      globalForDb.__lofoMysqlPool = mysql.createPool({
        host: process.env.MYSQL_HOST?.trim() || "127.0.0.1",
        port: Number(process.env.MYSQL_PORT || 3306),
        user: process.env.MYSQL_USER?.trim() || "wusab_cspd_user",
        password: process.env.MYSQL_PASSWORD ?? "",
        database: process.env.MYSQL_DATABASE?.trim() || "wusab_cspd",
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        charset: "utf8mb4",
        enableKeepAlive: true,
      });
    }
  }
  return globalForDb.__lofoMysqlPool;
}

function getSqliteDb(): DatabaseSync {
  if (!globalForDb.__lofoSqlite) {
    const dataDir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const dbPath = path.join(dataDir, "lofo.sqlite");
    globalForDb.__lofoSqlite = new DatabaseSync(dbPath);
  }
  return globalForDb.__lofoSqlite;
}

async function initMysqlSchema(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      slug VARCHAR(191) UNIQUE NOT NULL,
      type VARCHAR(16) NOT NULL,
      status VARCHAR(16) NOT NULL DEFAULT 'active',
      custody_mode VARCHAR(16) NOT NULL DEFAULT 'none',
      deposit_unit VARCHAR(255) NOT NULL DEFAULT '',
      title VARCHAR(500) NOT NULL,
      description TEXT NOT NULL,
      zone VARCHAR(100) NOT NULL DEFAULT '',
      location VARCHAR(500) NOT NULL DEFAULT '',
      event_date VARCHAR(32) NOT NULL,
      categories_json TEXT NOT NULL,
      images_json TEXT NOT NULL,
      tracking_service VARCHAR(64) NOT NULL DEFAULT 'none',
      tracking_note TEXT NOT NULL,
      reported_to_desk TINYINT(1) NOT NULL DEFAULT 0,
      desk_reference VARCHAR(255) NOT NULL DEFAULT '',
      reporter_name VARCHAR(255) NOT NULL DEFAULT '',
      contact_phone VARCHAR(100) NOT NULL DEFAULT '',
      contact_line VARCHAR(100) NOT NULL DEFAULT '',
      contact_email VARCHAR(255) NOT NULL DEFAULT '',
      contact_hours VARCHAR(255) NOT NULL DEFAULT '',
      verification_hint TEXT NOT NULL,
      preferred_contact VARCHAR(32) NOT NULL DEFAULT 'phone',
      manage_pin_hash VARCHAR(255) NOT NULL DEFAULT '',
      handover_note TEXT NOT NULL,
      created_at VARCHAR(64) NOT NULL,
      updated_at VARCHAR(64) NOT NULL,
      returned_at VARCHAR(64) NULL,
      INDEX idx_items_status_date (status, event_date),
      INDEX idx_items_type (type),
      INDEX idx_items_zone (zone)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(100) UNIQUE NOT NULL,
      display_name VARCHAR(255) NOT NULL,
      role VARCHAR(50) NOT NULL DEFAULT 'officer',
      password_hash VARCHAR(255) NOT NULL,
      created_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS claim_reveals (
      id INT AUTO_INCREMENT PRIMARY KEY,
      item_id INT NOT NULL,
      ip_hint VARCHAR(255) NOT NULL DEFAULT '',
      revealed_at VARCHAR(64) NOT NULL,
      INDEX idx_reveals_item (item_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

function initSqliteSchema(db: DatabaseSync): void {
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

async function ensureInitialized(): Promise<"mysql" | "sqlite"> {
  const targetEngine: "mysql" | "sqlite" = isMysqlConfigured() ? "mysql" : "sqlite";
  if (globalForDb.__lofoDbEngine !== targetEngine) {
    globalForDb.__lofoDbInit = undefined;
    globalForDb.__lofoDbEngine = targetEngine;
  }

  if (!globalForDb.__lofoDbInit) {
    globalForDb.__lofoDbInit = (async () => {
      const nowIso = new Date().toISOString();
      if (targetEngine === "mysql") {
        const pool = getMysqlPool();
        await initMysqlSchema(pool);
        const [rows] = await pool.query<RowDataPacket[]>(
          "SELECT COUNT(*) AS c FROM admin_users"
        );
        const adminCount = Number(rows[0]?.c ?? 0);
        if (adminCount === 0) {
          await pool.query(
            "INSERT INTO admin_users (username, display_name, role, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
            ["admin", "Central Desk Officer", "admin", hashPassword("lofo2026"), nowIso]
          );
        }
      } else {
        const db = getSqliteDb();
        initSqliteSchema(db);
        const adminCount = Number(
          (db.prepare("SELECT COUNT(*) AS c FROM admin_users").get() as { c: number }).c ?? 0
        );
        if (adminCount === 0) {
          db.prepare(
            "INSERT INTO admin_users (username, display_name, role, password_hash, created_at) VALUES (?, ?, ?, ?, ?)"
          ).run("admin", "Central Desk Officer", "admin", hashPassword("lofo2026"), nowIso);
        }
      }
    })().catch((err) => {
      globalForDb.__lofoDbInit = undefined;
      throw err;
    });
  }

  await globalForDb.__lofoDbInit;
  return targetEngine;
}

async function queryRows<T>(sql: string, params: SqlParam[] = []): Promise<T[]> {
  const engine = await ensureInitialized();
  if (engine === "mysql") {
    const [rows] = await getMysqlPool().query<RowDataPacket[]>(sql, params);
    return rows as unknown as T[];
  }
  return getSqliteDb()
    .prepare(sql)
    .all(...params) as unknown as T[];
}

async function queryOne<T>(sql: string, params: SqlParam[] = []): Promise<T | null> {
  const rows = await queryRows<T>(sql, params);
  return rows[0] ?? null;
}

async function execWrite(
  sql: string,
  params: SqlParam[] = []
): Promise<{ insertId: number; affectedRows: number }> {
  const engine = await ensureInitialized();
  if (engine === "mysql") {
    const [result] = await getMysqlPool().query<ResultSetHeader>(sql, params);
    return {
      insertId: Number(result.insertId || 0),
      affectedRows: Number(result.affectedRows || 0),
    };
  }
  const result = getSqliteDb()
    .prepare(sql)
    .run(...params);
  return {
    insertId: Number(result.lastInsertRowid || 0),
    affectedRows: Number(result.changes || 0),
  };
}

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
    id: Number(row.id),
    slug: row.slug,
    type,
    status: (row.status as ItemStatus) || "active",
    custodyMode,
    depositUnit: row.deposit_unit || "",
    title: row.title,
    description: row.description,
    zone: row.zone || "",
    location: row.location || "",
    eventDate: row.event_date,
    categories: safeJsonArray(row.categories_json),
    images: safeJsonArray(row.images_json),
    trackingService: row.tracking_service || "none",
    trackingNote: row.tracking_note || "",
    reportedToDesk: custodyMode === "deposited" || Boolean(row.reported_to_desk),
    deskReference: row.desk_reference || "",
    reporterName: row.reporter_name || "",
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
    returnedAt: row.returned_at || null,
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

export async function getPlatformStats(): Promise<PlatformStats> {
  const row = await queryOne<Record<string, number | string | null>>(
    `
    SELECT
      COUNT(*) AS totalCases,
      SUM(CASE WHEN status = 'returned' THEN 1 ELSE 0 END) AS successfulReturns,
      SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS activeCases,
      SUM(CASE WHEN type = 'lost' AND status != 'archived' THEN 1 ELSE 0 END) AS lostItems,
      SUM(CASE WHEN type = 'found' AND status != 'archived' THEN 1 ELSE 0 END) AS foundItems,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pendingCases
    FROM items
    WHERE status != 'archived'
  `
  );

  return {
    totalCases: Number(row?.totalCases ?? 0),
    successfulReturns: Number(row?.successfulReturns ?? 0),
    activeCases: Number(row?.activeCases ?? 0),
    lostItems: Number(row?.lostItems ?? 0),
    foundItems: Number(row?.foundItems ?? 0),
    pendingCases: Number(row?.pendingCases ?? 0),
  };
}

export interface SearchItemsParams {
  q?: string;
  type?: string; // lost | found | all
  status?: string; // active | returned | all | pending | archived
  custodyMode?: string; // none | keeper | deposited | all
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

export async function queryItems(params: SearchItemsParams): Promise<{
  items: ItemRecord[];
  total: number;
  page: number;
  totalPages: number;
}> {
  const conditions: string[] = [];
  const values: SqlParam[] = [];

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
      conditions.push("status IN ('active', 'returned')");
    }
  }

  if (params.type === "lost" || params.type === "found") {
    conditions.push("type = ?");
    values.push(params.type);
  }

  if (
    params.custodyMode === "none" ||
    params.custodyMode === "keeper" ||
    params.custodyMode === "deposited"
  ) {
    conditions.push("custody_mode = ?");
    values.push(params.custodyMode);
  }

  if (params.zone && params.zone !== "all") {
    conditions.push("zone = ?");
    values.push(params.zone);
  }

  if (params.location && params.location.trim()) {
    conditions.push("(location LIKE ? OR zone LIKE ? OR deposit_unit LIKE ?)");
    const like = `%${params.location.trim()}%`;
    values.push(like, like, like);
  }

  if (params.q && params.q.trim()) {
    conditions.push(
      "(title LIKE ? OR description LIKE ? OR location LIKE ? OR reporter_name LIKE ? OR deposit_unit LIKE ? OR desk_reference LIKE ?)"
    );
    const like = `%${params.q.trim()}%`;
    values.push(like, like, like, like, like, like);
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
  const maxLimit = params.includePrivate ? 100 : 50;
  const limit = Math.min(maxLimit, Math.max(1, Number(params.limit) || 12));
  const offset = (page - 1) * limit;

  const countRow = await queryOne<{ c: number | string }>(
    `SELECT COUNT(*) AS c FROM items ${whereSql}`,
    values
  );
  const total = Number(countRow?.c ?? 0);

  const rows = await queryRows<RawItemRow>(
    `SELECT * FROM items ${whereSql} ORDER BY CASE WHEN status = 'active' THEN 0 WHEN status = 'pending' THEN 1 ELSE 2 END, created_at DESC LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );

  return {
    items: rows.map(mapItemRow),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getAllItemsForExport(): Promise<ItemRecord[]> {
  const rows = await queryRows<RawItemRow>(
    "SELECT * FROM items ORDER BY created_at DESC"
  );
  return rows.map(mapItemRow);
}

export async function getItemBySlug(slug: string): Promise<ItemRecord | null> {
  const row = await queryOne<RawItemRow>("SELECT * FROM items WHERE slug = ?", [slug]);
  return row ? mapItemRow(row) : null;
}

export async function getItemById(id: number): Promise<ItemRecord | null> {
  const row = await queryOne<RawItemRow>("SELECT * FROM items WHERE id = ?", [id]);
  return row ? mapItemRow(row) : null;
}

export interface CreateItemInput {
  type: ItemType;
  status?: ItemStatus;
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
  handoverNote?: string;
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

export async function createItem(input: CreateItemInput): Promise<ItemRecord> {
  const slug = makeSlug(input.title);
  const now = new Date().toISOString();
  const status: ItemStatus = input.status ?? "active";
  const custodyMode = normalizeCustodyMode(input.type, input.custodyMode);
  const depositUnit = custodyMode === "deposited" ? input.depositUnit.trim() : "";
  const reportedToDesk = custodyMode === "deposited" || input.reportedToDesk ? 1 : 0;
  const verificationHint =
    custodyMode === "keeper" ? input.verificationHint.trim() : "";
  const trimmedPin = (input.managePin || "").trim();
  const managePinHash = trimmedPin ? hashPassword(trimmedPin) : "";
  const handoverNote = (input.handoverNote || "").trim();
  const returnedAt = status === "returned" ? now : null;

  const result = await execWrite(
    `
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
  `,
    [
      slug,
      input.type,
      status,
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
      handoverNote,
      now,
      now,
      returnedAt,
    ]
  );

  const created = await getItemById(result.insertId);
  if (!created) {
    throw new Error("Failed to read created item.");
  }
  return created;
}

export async function manageItemByPin(
  slug: string,
  pin: string,
  action: "close" | "reopen",
  handoverNote?: string
): Promise<
  | { ok: true; item: ItemRecord }
  | { ok: false; code: 400 | 403 | 404; error: string }
> {
  const existing = await getItemBySlug(slug);
  if (!existing || existing.status === "archived") {
    return { ok: false, code: 404, error: "Item not found." };
  }
  const trimmedPin = pin.trim();
  if (
    !trimmedPin ||
    !existing.managePinHash ||
    !verifyPassword(trimmedPin, existing.managePinHash)
  ) {
    return { ok: false, code: 403, error: "Invalid case passcode." };
  }
  if (action !== "close" && action !== "reopen") {
    return { ok: false, code: 400, error: "Invalid action." };
  }

  const now = new Date().toISOString();
  if (action === "close") {
    const note = handoverNote?.trim() || existing.handoverNote;
    await execWrite(
      `
      UPDATE items
      SET status = 'returned', handover_note = ?, updated_at = ?, returned_at = ?
      WHERE id = ?
    `,
      [note, now, existing.returnedAt || now, existing.id]
    );
  } else {
    await execWrite(
      `
      UPDATE items
      SET status = 'active', updated_at = ?, returned_at = NULL
      WHERE id = ?
    `,
      [now, existing.id]
    );
  }

  const updated = await getItemById(existing.id);
  if (!updated) {
    return { ok: false, code: 404, error: "Item not found." };
  }
  return { ok: true, item: updated };
}

export interface AdminUpdateItemInput {
  type?: ItemType;
  status?: ItemStatus;
  custodyMode?: CustodyMode;
  depositUnit?: string;
  title?: string;
  description?: string;
  zone?: string;
  location?: string;
  eventDate?: string;
  categories?: string[];
  images?: string[];
  trackingService?: string;
  trackingNote?: string;
  reportedToDesk?: boolean;
  deskReference?: string;
  reporterName?: string;
  contactPhone?: string;
  contactLine?: string;
  contactEmail?: string;
  contactHours?: string;
  verificationHint?: string;
  preferredContact?: string;
  handoverNote?: string;
  newManagePin?: string;
  clearManagePin?: boolean;
}

export async function updateItemAdmin(
  id: number,
  updates: AdminUpdateItemInput
): Promise<ItemRecord | null> {
  const existing = await getItemById(id);
  if (!existing) return null;

  const nextType: ItemType = updates.type ?? existing.type;
  const nextStatus: ItemStatus = updates.status ?? existing.status;
  const rawCustody =
    updates.custodyMode !== undefined ? updates.custodyMode : existing.custodyMode;
  const nextCustody = normalizeCustodyMode(nextType, rawCustody);
  const nextDepositUnit =
    nextCustody === "deposited"
      ? (updates.depositUnit ?? existing.depositUnit).trim()
      : "";
  const nextReported =
    nextCustody === "deposited"
      ? 1
      : updates.reportedToDesk !== undefined
        ? updates.reportedToDesk
          ? 1
          : 0
        : existing.reportedToDesk && nextType === "found"
          ? 1
          : 0;
  const nextTitle = updates.title !== undefined ? updates.title.trim() : existing.title;
  const nextDescription =
    updates.description !== undefined ? updates.description.trim() : existing.description;
  const nextZone = updates.zone !== undefined ? updates.zone.trim() : existing.zone;
  const nextLocation =
    updates.location !== undefined ? updates.location.trim() : existing.location;
  const nextEventDate =
    updates.eventDate !== undefined ? updates.eventDate.trim() : existing.eventDate;
  const nextCategories = updates.categories ?? existing.categories;
  const nextImages = updates.images ?? existing.images;
  const nextTrackingService =
    updates.trackingService !== undefined
      ? updates.trackingService.trim() || "none"
      : existing.trackingService;
  const nextTrackingNote =
    updates.trackingNote !== undefined
      ? updates.trackingNote.trim()
      : existing.trackingNote;
  const nextDeskRef =
    updates.deskReference !== undefined
      ? updates.deskReference.trim()
      : existing.deskReference;
  const nextReporterName =
    updates.reporterName !== undefined
      ? updates.reporterName.trim()
      : existing.reporterName;
  const nextContactPhone =
    updates.contactPhone !== undefined
      ? updates.contactPhone.trim()
      : existing.contactPhone;
  const nextContactLine =
    updates.contactLine !== undefined ? updates.contactLine.trim() : existing.contactLine;
  const nextContactEmail =
    updates.contactEmail !== undefined
      ? updates.contactEmail.trim()
      : existing.contactEmail;
  const nextContactHours =
    updates.contactHours !== undefined
      ? updates.contactHours.trim()
      : existing.contactHours;
  const nextVerificationHint =
    nextCustody === "keeper"
      ? (updates.verificationHint ?? existing.verificationHint).trim()
      : "";
  const nextPreferredContact =
    updates.preferredContact !== undefined
      ? updates.preferredContact.trim() || "phone"
      : existing.preferredContact;
  const nextHandover =
    updates.handoverNote !== undefined
      ? updates.handoverNote.trim()
      : existing.handoverNote;

  let nextPinHash = existing.managePinHash;
  if (updates.clearManagePin) {
    nextPinHash = "";
  } else if (typeof updates.newManagePin === "string" && updates.newManagePin.trim()) {
    nextPinHash = hashPassword(updates.newManagePin.trim());
  }

  const now = new Date().toISOString();
  const returnedAt =
    nextStatus === "returned"
      ? existing.returnedAt || now
      : nextStatus === "active"
        ? null
        : existing.returnedAt;

  await execWrite(
    `
    UPDATE items
    SET
      type = ?,
      status = ?,
      custody_mode = ?,
      deposit_unit = ?,
      title = ?,
      description = ?,
      zone = ?,
      location = ?,
      event_date = ?,
      categories_json = ?,
      images_json = ?,
      tracking_service = ?,
      tracking_note = ?,
      reported_to_desk = ?,
      desk_reference = ?,
      reporter_name = ?,
      contact_phone = ?,
      contact_line = ?,
      contact_email = ?,
      contact_hours = ?,
      verification_hint = ?,
      preferred_contact = ?,
      manage_pin_hash = ?,
      handover_note = ?,
      updated_at = ?,
      returned_at = ?
    WHERE id = ?
  `,
    [
      nextType,
      nextStatus,
      nextCustody,
      nextDepositUnit,
      nextTitle,
      nextDescription,
      nextZone,
      nextLocation,
      nextEventDate,
      JSON.stringify(nextCategories),
      JSON.stringify(nextImages),
      nextTrackingService,
      nextTrackingNote,
      nextReported,
      nextDeskRef,
      nextReporterName,
      nextContactPhone,
      nextContactLine,
      nextContactEmail,
      nextContactHours,
      nextVerificationHint,
      nextPreferredContact,
      nextPinHash,
      nextHandover,
      now,
      returnedAt,
      id,
    ]
  );

  return getItemById(id);
}

export async function deleteItemById(id: number): Promise<boolean> {
  await execWrite("DELETE FROM claim_reveals WHERE item_id = ?", [id]);
  const res = await execWrite("DELETE FROM items WHERE id = ?", [id]);
  return res.affectedRows > 0;
}

export async function deleteItemsByIds(ids: number[]): Promise<number> {
  const validIds = Array.from(
    new Set(ids.filter((n) => Number.isInteger(n) && n > 0))
  );
  if (validIds.length === 0) return 0;
  const placeholders = validIds.map(() => "?").join(", ");
  await execWrite(`DELETE FROM claim_reveals WHERE item_id IN (${placeholders})`, validIds);
  const res = await execWrite(
    `DELETE FROM items WHERE id IN (${placeholders})`,
    validIds
  );
  return res.affectedRows;
}

export async function deleteAllItems(): Promise<number> {
  await execWrite("DELETE FROM claim_reveals");
  const res = await execWrite("DELETE FROM items");
  return res.affectedRows;
}

export async function recordClaimReveal(itemId: number, ipHint = ""): Promise<void> {
  await execWrite(
    "INSERT INTO claim_reveals (item_id, ip_hint, revealed_at) VALUES (?, ?, ?)",
    [itemId, ipHint, new Date().toISOString()]
  );
}

function mapAdminPublic(row: AdminUserRow): AdminUserPublic {
  return {
    id: Number(row.id),
    username: row.username,
    displayName: row.display_name,
    role: row.role,
    createdAt: row.created_at || "",
  };
}

export async function getAdminByUsername(username: string): Promise<AdminUserRow | null> {
  return queryOne<AdminUserRow>(
    "SELECT id, username, display_name, role, password_hash, created_at FROM admin_users WHERE username = ?",
    [username.trim()]
  );
}

export async function getAdminById(id: number): Promise<AdminUserRow | null> {
  return queryOne<AdminUserRow>(
    "SELECT id, username, display_name, role, password_hash, created_at FROM admin_users WHERE id = ?",
    [id]
  );
}

export async function listAdminUsers(): Promise<AdminUserPublic[]> {
  const rows = await queryRows<AdminUserRow>(
    "SELECT id, username, display_name, role, password_hash, created_at FROM admin_users ORDER BY id ASC"
  );
  return rows.map(mapAdminPublic);
}

export async function createAdminUser(input: {
  username: string;
  displayName: string;
  role: string;
  password: string;
}): Promise<AdminUserPublic> {
  const nowIso = new Date().toISOString();
  const res = await execWrite(
    "INSERT INTO admin_users (username, display_name, role, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
    [
      input.username.trim(),
      input.displayName.trim(),
      input.role === "admin" ? "admin" : "officer",
      hashPassword(input.password),
      nowIso,
    ]
  );
  const created = await getAdminById(res.insertId);
  if (!created) {
    throw new Error("Failed to read created admin user.");
  }
  return mapAdminPublic(created);
}

export async function updateAdminUser(
  id: number,
  updates: { displayName?: string; role?: string; password?: string }
): Promise<AdminUserPublic | null> {
  const existing = await getAdminById(id);
  if (!existing) return null;

  const nextDisplay =
    updates.displayName !== undefined && updates.displayName.trim()
      ? updates.displayName.trim()
      : existing.display_name;
  const nextRole =
    updates.role === "admin" || updates.role === "officer"
      ? updates.role
      : existing.role;
  const nextHash =
    typeof updates.password === "string" && updates.password.length >= 6
      ? hashPassword(updates.password)
      : existing.password_hash;

  await execWrite(
    "UPDATE admin_users SET display_name = ?, role = ?, password_hash = ? WHERE id = ?",
    [nextDisplay, nextRole, nextHash, id]
  );
  const updated = await getAdminById(id);
  return updated ? mapAdminPublic(updated) : null;
}

export async function updateAdminPassword(id: number, newPassword: string): Promise<void> {
  await execWrite("UPDATE admin_users SET password_hash = ? WHERE id = ?", [
    hashPassword(newPassword),
    id,
  ]);
}

export async function deleteAdminUser(
  id: number
): Promise<{ ok: boolean; error?: string }> {
  const countRow = await queryOne<{ c: number | string }>(
    "SELECT COUNT(*) AS c FROM admin_users"
  );
  if (Number(countRow?.c ?? 0) <= 1) {
    return { ok: false, error: "Cannot delete the last remaining admin account." };
  }
  const res = await execWrite("DELETE FROM admin_users WHERE id = ?", [id]);
  if (res.affectedRows === 0) {
    return { ok: false, error: "User not found." };
  }
  return { ok: true };
}
