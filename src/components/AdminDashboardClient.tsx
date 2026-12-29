"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Hand,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Moon,
  Package,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { WU_CAMPUS_PLACES } from "@/lib/campus-places";
import { CATEGORY_GROUPS, TRACKING_SERVICES } from "@/lib/categories";
import type { SessionOfficer } from "@/lib/auth";
import type {
  AdminUserPublic,
  CustodyMode,
  ItemRecord,
  ItemStatus,
  ItemType,
  PlatformStats,
} from "@/lib/db";
import { useTheme } from "@/components/ThemeProvider";

type AdminItem = Omit<ItemRecord, "managePinHash"> & { hasManagePin?: boolean };

interface CaseFormState {
  type: ItemType;
  status: ItemStatus;
  custodyMode: CustodyMode;
  depositUnit: string;
  title: string;
  description: string;
  zone: string;
  customZone: string;
  location: string;
  eventDate: string;
  categories: string[];
  images: string[];
  trackingService: string;
  trackingNote: string;
  deskReference: string;
  reporterName: string;
  contactPhone: string;
  contactLine: string;
  contactEmail: string;
  contactHours: string;
  verificationHint: string;
  preferredContact: string;
  handoverNote: string;
  managePin: string;
  clearManagePin: boolean;
}

function emptyCaseForm(): CaseFormState {
  return {
    type: "found",
    status: "active",
    custodyMode: "keeper",
    depositUnit: "",
    title: "",
    description: "",
    zone: SITE_CONFIG.defaultZones[0]?.id || "thaiburi-admin",
    customZone: "",
    location: "",
    eventDate: new Date().toISOString().slice(0, 10),
    categories: [],
    images: [],
    trackingService: "none",
    trackingNote: "",
    deskReference: "",
    reporterName: "",
    contactPhone: "",
    contactLine: "",
    contactEmail: "",
    contactHours: "",
    verificationHint: "",
    preferredContact: "phone",
    handoverNote: "",
    managePin: "",
    clearManagePin: false,
  };
}

function itemToForm(item: AdminItem): CaseFormState {
  const knownZone = SITE_CONFIG.defaultZones.some((z) => z.id === item.zone);
  const isCustomZone = Boolean(item.zone) && (!knownZone || item.zone === "other");
  return {
    type: item.type,
    status: item.status,
    custodyMode: item.type === "lost" ? "none" : item.custodyMode,
    depositUnit: item.depositUnit || "",
    title: item.title,
    description: item.description,
    zone: isCustomZone ? "other" : item.zone || "",
    customZone: isCustomZone && item.zone !== "other" ? item.zone : "",
    location: item.location || "",
    eventDate: item.eventDate,
    categories: [...item.categories],
    images: [...item.images],
    trackingService: item.trackingService || "none",
    trackingNote: item.trackingNote || "",
    deskReference: item.deskReference || "",
    reporterName: item.reporterName || "",
    contactPhone: item.contactPhone || "",
    contactLine: item.contactLine || "",
    contactEmail: item.contactEmail || "",
    contactHours: item.contactHours || "",
    verificationHint: item.verificationHint || "",
    preferredContact: item.preferredContact || "phone",
    handoverNote: item.handoverNote || "",
    managePin: "",
    clearManagePin: false,
  };
}

const STATUS_BADGE: Record<ItemStatus, string> = {
  active: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  returned: "bg-[#0F766E]/15 text-[#0F766E] dark:text-teal-300",
  pending: "bg-[#223B99]/15 text-[#223B99] dark:text-indigo-300",
  archived: "bg-slate-500/15 text-slate-600 dark:text-slate-300",
};

const STATUS_LABEL: Record<ItemStatus, string> = {
  active: "กำลังดำเนินการ",
  returned: "คืนเจ้าของแล้ว",
  pending: "รอตรวจสอบ",
  archived: "เก็บเข้าคลัง",
};

export function AdminDashboardClient({
  initialOfficer,
}: {
  initialOfficer: SessionOfficer | null;
}) {
  const { theme, toggleTheme } = useTheme();
  const [officer, setOfficer] = useState<SessionOfficer | null>(initialOfficer);
  const [dbInfo, setDbInfo] = useState<{ engine: "mysql" | "sqlite"; label: string } | null>(
    null
  );

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<"cases" | "users" | "security">("cases");

  const [items, setItems] = useState<AdminItem[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [custodyFilter, setCustodyFilter] = useState("all");
  const [loadingItems, setLoadingItems] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [actionNotice, setActionNotice] = useState<{ ok: boolean; msg: string } | null>(
    null
  );

  const [caseModalMode, setCaseModalMode] = useState<"create" | "edit" | null>(null);
  const [editingItem, setEditingItem] = useState<AdminItem | null>(null);
  const [caseForm, setCaseForm] = useState<CaseFormState>(emptyCaseForm());
  const [uploadingCaseImg, setUploadingCaseImg] = useState(false);
  const [savingCase, setSavingCase] = useState(false);
  const [caseModalError, setCaseModalError] = useState("");

  const [handoverItem, setHandoverItem] = useState<AdminItem | null>(null);
  const [handoverNote, setHandoverNote] = useState("");
  const [deskRef, setDeskRef] = useState("");
  const [savingHandover, setSavingHandover] = useState(false);

  const [wipeModalOpen, setWipeModalOpen] = useState(false);
  const [wipeConfirmText, setWipeConfirmText] = useState("");
  const [wipingAll, setWipingAll] = useState(false);

  const [adminUsers, setAdminUsers] = useState<AdminUserPublic[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [newUserUsername, setNewUserUsername] = useState("");
  const [newUserDisplay, setNewUserDisplay] = useState("");
  const [newUserRole, setNewUserRole] = useState<"admin" | "officer">("officer");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [creatingUser, setCreatingUser] = useState(false);
  const [userNotice, setUserNotice] = useState<{ ok: boolean; msg: string } | null>(null);
  const [editingUser, setEditingUser] = useState<AdminUserPublic | null>(null);
  const [editUserDisplay, setEditUserDisplay] = useState("");
  const [editUserRole, setEditUserRole] = useState<"admin" | "officer">("officer");
  const [editUserPassword, setEditUserPassword] = useState("");
  const [savingUserEdit, setSavingUserEdit] = useState(false);

  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwStatus, setPwStatus] = useState<{ ok?: boolean; msg: string } | null>(null);

  const flashNotice = (ok: boolean, msg: string) => {
    setActionNotice({ ok, msg });
    window.setTimeout(() => {
      setActionNotice((prev) => (prev?.msg === msg ? null : prev));
    }, 4500);
  };

  const loadItems = useCallback(async () => {
    setLoadingItems(true);
    try {
      const sp = new URLSearchParams();
      if (q.trim()) sp.set("q", q.trim());
      if (statusFilter !== "all") sp.set("status", statusFilter);
      if (typeFilter !== "all") sp.set("type", typeFilter);
      if (custodyFilter !== "all") sp.set("custodyMode", custodyFilter);
      sp.set("limit", "100");
      const res = await fetch(`/api/admin/items?${sp.toString()}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        setOfficer(null);
        return;
      }
      const data = await res.json();
      setItems(data.items || []);
      setStats(data.stats || null);
      if (data.db) setDbInfo(data.db);
      setSelectedIds((prev) =>
        prev.filter((id) => (data.items || []).some((it: AdminItem) => it.id === id))
      );
    } finally {
      setLoadingItems(false);
    }
  }, [q, statusFilter, typeFilter, custodyFilter]);

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      if (res.status === 401) {
        setOfficer(null);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setAdminUsers(data.users || []);
      }
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    if (officer) {
      void loadItems();
      void loadUsers();
    }
  }, [officer, loadItems, loadUsers]);

  const allSelected = useMemo(
    () => items.length > 0 && selectedIds.length === items.length,
    [items, selectedIds]
  );

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((it) => it.id));
    }
  };

  const toggleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
        return;
      }
      setOfficer(data.officer);
      setPassword("");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    setOfficer(null);
  };

  const openCreateModal = () => {
    setEditingItem(null);
    setCaseForm(emptyCaseForm());
    setCaseModalError("");
    setCaseModalMode("create");
  };

  const openEditModal = (item: AdminItem) => {
    setEditingItem(item);
    setCaseForm(itemToForm(item));
    setCaseModalError("");
    setCaseModalMode("edit");
  };

  const toggleCaseCategory = (catId: string) => {
    setCaseForm((prev) => ({
      ...prev,
      categories: prev.categories.includes(catId)
        ? prev.categories.filter((c) => c !== catId)
        : [...prev.categories, catId],
    }));
  };

  const uploadCaseImage = async (file: File | undefined) => {
    if (!file || caseForm.images.length >= 5) return;
    setUploadingCaseImg(true);
    setCaseModalError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/uploads", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setCaseModalError(data.error || "อัปโหลดรูปไม่สำเร็จ");
        return;
      }
      setCaseForm((prev) => ({ ...prev, images: [...prev.images, data.url].slice(0, 5) }));
    } finally {
      setUploadingCaseImg(false);
    }
  };

  const saveCaseForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseForm.title.trim()) {
      setCaseModalError("กรุณากรอกชื่อรายการ");
      return;
    }
    if (
      caseForm.managePin.trim() &&
      (caseForm.managePin.trim().length < 4 || caseForm.managePin.trim().length > 20)
    ) {
      setCaseModalError("รหัสปิดเคสต้องยาว 4-20 ตัวอักษร");
      return;
    }

    const resolvedZone =
      caseForm.zone === "other" ? caseForm.customZone.trim() : caseForm.zone;
    if (caseForm.zone === "other" && !resolvedZone) {
      setCaseModalError("กรุณาระบุชื่อโซนเมื่อเลือก อื่นๆ");
      return;
    }

    setSavingCase(true);
    setCaseModalError("");
    try {
      if (caseModalMode === "create") {
        const res = await fetch("/api/admin/items", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...caseForm,
            zone: resolvedZone,
            custodyMode: caseForm.type === "lost" ? "none" : caseForm.custodyMode,
            managePin: caseForm.managePin.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setCaseModalError(data.error || "สร้างเคสไม่สำเร็จ");
          return;
        }
        flashNotice(true, "สร้างเคสใหม่เรียบร้อยแล้ว");
      } else if (caseModalMode === "edit" && editingItem) {
        const res = await fetch(`/api/admin/items/${editingItem.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: caseForm.type,
            status: caseForm.status,
            custodyMode: caseForm.type === "lost" ? "none" : caseForm.custodyMode,
            depositUnit: caseForm.depositUnit,
            title: caseForm.title,
            description: caseForm.description,
            zone: resolvedZone,
            location: caseForm.location,
            eventDate: caseForm.eventDate,
            categories: caseForm.categories,
            images: caseForm.images,
            trackingService: caseForm.trackingService,
            trackingNote: caseForm.trackingNote,
            deskReference: caseForm.deskReference,
            reporterName: caseForm.reporterName,
            contactPhone: caseForm.contactPhone,
            contactLine: caseForm.contactLine,
            contactEmail: caseForm.contactEmail,
            contactHours: caseForm.contactHours,
            verificationHint: caseForm.verificationHint,
            preferredContact: caseForm.preferredContact,
            handoverNote: caseForm.handoverNote,
            newManagePin: caseForm.clearManagePin ? "" : caseForm.managePin.trim(),
            clearManagePin: caseForm.clearManagePin,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setCaseModalError(data.error || "บันทึกการแก้ไขไม่สำเร็จ");
          return;
        }
        flashNotice(true, `อัปเดตเคส #${editingItem.id} เรียบร้อยแล้ว`);
      }
      setCaseModalMode(null);
      setEditingItem(null);
      await loadItems();
    } finally {
      setSavingCase(false);
    }
  };

  const quickUpdateStatus = async (id: number, status: ItemStatus) => {
    const res = await fetch(`/api/admin/items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      flashNotice(true, `เปลี่ยนสถานะเป็น "${STATUS_LABEL[status]}" แล้ว`);
      await loadItems();
    }
  };

  const confirmHandover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handoverItem) return;
    setSavingHandover(true);
    try {
      const res = await fetch(`/api/admin/items/${handoverItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "returned",
          handoverNote,
          deskReference: deskRef,
        }),
      });
      if (res.ok) {
        setHandoverItem(null);
        setHandoverNote("");
        setDeskRef("");
        flashNotice(true, "บันทึกส่งมอบคืนสำเร็จแล้ว");
        await loadItems();
      }
    } finally {
      setSavingHandover(false);
    }
  };

  const deleteSingleItem = async (id: number) => {
    if (!window.confirm("ต้องการลบรายการนี้ออกจากฐานข้อมูลอย่างถาวรใช่หรือไม่?")) {
      return;
    }
    const res = await fetch(`/api/admin/items/${id}`, { method: "DELETE" });
    if (res.ok) {
      flashNotice(true, `ลบเคส #${id} เรียบร้อยแล้ว`);
      await loadItems();
    }
  };

  const deleteSelectedItems = async () => {
    if (selectedIds.length === 0) return;
    if (
      !window.confirm(
        `ต้องการลบรายการที่เลือกทั้งหมด ${selectedIds.length} รายการอย่างถาวรใช่หรือไม่?`
      )
    ) {
      return;
    }
    const res = await fetch("/api/admin/items", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds }),
    });
    const data = await res.json();
    if (res.ok) {
      setSelectedIds([]);
      flashNotice(true, `ลบข้อมูลที่เลือกแล้ว ${data.deleted ?? 0} รายการ`);
      await loadItems();
    }
  };

  const confirmWipeAll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (wipeConfirmText.trim() !== "DELETE") return;
    setWipingAll(true);
    try {
      const res = await fetch("/api/admin/items", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wipeAll: true, confirm: "DELETE_ALL" }),
      });
      const data = await res.json();
      if (res.ok) {
        setWipeModalOpen(false);
        setWipeConfirmText("");
        setSelectedIds([]);
        flashNotice(true, `ล้างข้อมูลเคสทั้งหมดเรียบร้อยแล้ว (${data.deleted ?? 0} รายการ)`);
        await loadItems();
      }
    } finally {
      setWipingAll(false);
    }
  };

  const createNewAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingUser(true);
    setUserNotice(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: newUserUsername,
          displayName: newUserDisplay,
          role: newUserRole,
          password: newUserPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUserNotice({ ok: false, msg: data.error || "เพิ่มผู้ใช้ไม่สำเร็จ" });
        return;
      }
      setNewUserUsername("");
      setNewUserDisplay("");
      setNewUserRole("officer");
      setNewUserPassword("");
      setUserNotice({ ok: true, msg: `เพิ่มบัญชี "${data.user.username}" เรียบร้อยแล้ว` });
      await loadUsers();
    } finally {
      setCreatingUser(false);
    }
  };

  const openUserEdit = (u: AdminUserPublic) => {
    setEditingUser(u);
    setEditUserDisplay(u.displayName);
    setEditUserRole(u.role === "admin" ? "admin" : "officer");
    setEditUserPassword("");
  };

  const saveUserEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setSavingUserEdit(true);
    setUserNotice(null);
    try {
      const res = await fetch(`/api/admin/users/${editingUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: editUserDisplay,
          role: editUserRole,
          password: editUserPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUserNotice({ ok: false, msg: data.error || "อัปเดตผู้ใช้ไม่สำเร็จ" });
        return;
      }
      setEditingUser(null);
      setEditUserPassword("");
      setUserNotice({ ok: true, msg: `อัปเดตบัญชี "${data.user.username}" เรียบร้อยแล้ว` });
      await loadUsers();
    } finally {
      setSavingUserEdit(false);
    }
  };

  const removeAdminUser = async (u: AdminUserPublic) => {
    if (!window.confirm(`ต้องการลบบัญชี "${u.username}" ใช่หรือไม่?`)) return;
    setUserNotice(null);
    const res = await fetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setUserNotice({ ok: false, msg: data.error || "ลบบัญชีไม่สำเร็จ" });
      return;
    }
    setUserNotice({ ok: true, msg: `ลบบัญชี "${u.username}" เรียบร้อยแล้ว` });
    await loadUsers();
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwStatus(null);
    const res = await fetch("/api/admin/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: curPw, newPassword: newPw }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPwStatus({ ok: false, msg: data.error || "เปลี่ยนรหัสผ่านไม่สำเร็จ" });
      return;
    }
    setCurPw("");
    setNewPw("");
    setPwStatus({ ok: true, msg: "เปลี่ยนรหัสผ่านเรียบร้อยแล้ว" });
  };

  // LOGIN SCREEN
  if (!officer) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 bg-[#F8F7FB] dark:bg-[#0C0F1A]">
        <div className="w-full max-w-sm rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-7 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-11 h-11 rounded-lg bg-[#5B3FA0] text-white flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              เข้าสู่ระบบผู้ดูแล LOFO
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              สำหรับเจ้าหน้าที่ศูนย์ส่งเสริมและพัฒนานักศึกษา
            </p>
          </div>

          <form onSubmit={(e) => void handleLogin(e)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                ชื่อผู้ใช้
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ชื่อผู้ใช้ / Username"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                รหัสผ่าน
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
              />
            </div>

            {loginError && (
              <div className="rounded-lg border border-[#C81E3A]/30 bg-[#C81E3A]/10 px-3 py-2 text-xs font-semibold text-[#C81E3A] dark:text-rose-300">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 rounded-lg text-sm font-semibold bg-[#5B3FA0] hover:bg-[#4C328B] disabled:opacity-60 text-white flex items-center justify-center gap-2 cursor-pointer"
            >
              {loggingIn && <Loader2 className="w-4 h-4 animate-spin" />}
              เข้าสู่ระบบ
            </button>
          </form>

          <div className="text-center">
            <Link
              href="/lofo"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#5B3FA0] dark:hover:text-[#C4B5FD]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              กลับหน้าหลัก
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7FB] dark:bg-[#0C0F1A]">
      <datalist id="wu-campus-places-admin">
        {WU_CAMPUS_PLACES.map((p) => (
          <option key={p.th} value={p.th} />
        ))}
      </datalist>

      <header className="sticky top-0 z-30 border-b border-[#E5E2EE] dark:border-[#252A3D] bg-white/95 dark:bg-[#0C0F1A]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#5B3FA0] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 dark:text-white leading-tight truncate">
                ระบบจัดการ LOFO
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {officer.displayName} ({officer.username})
              </div>
            </div>
            {dbInfo && (
              <span
                className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${
                  dbInfo.engine === "mysql"
                    ? "bg-[#0F766E]/10 text-[#0F766E] dark:text-teal-300 border-[#0F766E]/30"
                    : "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/30"
                }`}
              >
                <Database className="w-3 h-3" />
                {dbInfo.label}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/lofo"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#D8D3E6] dark:border-[#323852] text-slate-700 dark:text-slate-200 hover:border-[#5B3FA0]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              ดูหน้าเว็บ
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="w-8 h-8 rounded-lg border border-[#D8D3E6] dark:border-[#323852] flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-[#5B3FA0]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#C81E3A]/10 text-[#C81E3A] dark:text-rose-300 hover:bg-[#C81E3A]/20 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              ออกจากระบบ
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-5">
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { label: "เคสทั้งหมด", val: stats.totalCases, top: "border-t-[#5B3FA0]" },
              { label: "กำลังดำเนินการ", val: stats.activeCases, top: "border-t-amber-500" },
              { label: "คืนสำเร็จแล้ว", val: stats.successfulReturns, top: "border-t-[#0F766E]" },
              { label: "แจ้งของหาย", val: stats.lostItems, top: "border-t-[#C81E3A]" },
              { label: "แจ้งเก็บได้", val: stats.foundItems, top: "border-t-[#223B99]" },
            ].map((k) => (
              <div
                key={k.label}
                className={`rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] border-t-2 ${k.top} bg-white dark:bg-[#141827] p-4`}
              >
                <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {k.val}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {k.label}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-2 border-b border-[#E5E2EE] dark:border-[#252A3D] pb-3">
          {[
            { id: "cases", label: "จัดการเคสทั้งหมด", icon: Archive },
            { id: "users", label: "จัดการบัญชีผู้ดูแล", icon: Users },
            { id: "security", label: "เปลี่ยนรหัสผ่าน", icon: KeyRound },
          ].map((tb) => {
            const Icon = tb.icon;
            const active = tab === tb.id;
            return (
              <button
                key={tb.id}
                type="button"
                onClick={() => setTab(tb.id as "cases" | "users" | "security")}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#5B3FA0] text-white"
                    : "bg-white dark:bg-[#141827] border border-[#E5E2EE] dark:border-[#252A3D] text-slate-700 dark:text-slate-300 hover:border-[#5B3FA0]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tb.label}
              </button>
            );
          })}
        </div>

        {actionNotice && (
          <div
            className={`rounded-lg border px-4 py-2.5 text-sm font-medium ${
              actionNotice.ok
                ? "border-[#0F766E]/35 bg-[#0F766E]/10 text-[#0F766E] dark:text-teal-300"
                : "border-[#C81E3A]/35 bg-[#C81E3A]/10 text-[#C81E3A] dark:text-rose-300"
            }`}
          >
            {actionNotice.msg}
          </div>
        )}

        {tab === "cases" && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-4 space-y-3">
              <div className="flex flex-col lg:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="ค้นหาชื่อสิ่งของ ผู้แจ้ง สถานที่ หรือชื่อหน่วยงานที่ฝาก"
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40"
                  />
                </div>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                >
                  <option value="all">ทุกประเภท</option>
                  <option value="lost">ของหาย</option>
                  <option value="found">เก็บได้</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                >
                  <option value="all">ทุกสถานะ</option>
                  <option value="active">กำลังดำเนินการ</option>
                  <option value="returned">คืนเจ้าของแล้ว</option>
                  <option value="pending">รอตรวจสอบ</option>
                  <option value="archived">เก็บเข้าคลัง</option>
                </select>
                <select
                  value={custodyFilter}
                  onChange={(e) => setCustodyFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                >
                  <option value="all">ทุกรูปแบบการดูแล</option>
                  <option value="keeper">เก็บไว้กับผู้พบ</option>
                  <option value="deposited">ฝากไว้ที่หน่วยงาน</option>
                  <option value="none">ของหาย</option>
                </select>
                <button
                  type="button"
                  onClick={() => void loadItems()}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border border-[#D8D3E6] dark:border-[#323852] text-slate-700 dark:text-slate-200 hover:border-[#5B3FA0] cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingItems ? "animate-spin" : ""}`} />
                  รีเฟรช
                </button>
              </div>

              <div className="pt-3 border-t border-[#E5E2EE] dark:border-[#252A3D] flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-[#5B3FA0] hover:bg-[#4C328B] text-white cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    สร้างเคสใหม่
                  </button>
                  <a
                    href="/api/admin/items/export"
                    download
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-[#D8D3E6] dark:border-[#323852] text-slate-700 dark:text-slate-200 hover:border-[#5B3FA0]"
                  >
                    <Download className="w-4 h-4" />
                    ส่งออก CSV
                  </a>
                  {items.length > 0 && (
                    <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleSelectAll}
                        className="w-4 h-4 rounded border-slate-300 text-[#5B3FA0]"
                      />
                      เลือกทั้งหมด ({items.length})
                    </label>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {selectedIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => void deleteSelectedItems()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-[#C81E3A] hover:bg-[#A61730] text-white cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      ลบที่เลือก ({selectedIds.length})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setWipeConfirmText("");
                      setWipeModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-[#C81E3A]/35 bg-[#C81E3A]/10 text-[#C81E3A] dark:text-rose-300 hover:bg-[#C81E3A]/20 cursor-pointer"
                  >
                    <AlertTriangle className="w-4 h-4" />
                    ล้างข้อมูลทั้งหมด
                  </button>
                </div>
              </div>
            </div>

            {loadingItems ? (
              <div className="py-16 text-center text-sm text-slate-500">
                <Loader2 className="w-5 h-5 animate-spin inline mr-2" />
                กำลังโหลดข้อมูล...
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#D8D3E6] dark:border-[#323852] bg-white dark:bg-[#141827] py-14 px-6 text-center space-y-2">
                <Package className="w-9 h-9 mx-auto text-slate-400" />
                <div className="text-base font-semibold text-slate-800 dark:text-slate-200">
                  ยังไม่มีรายการเคสในฐานข้อมูล
                </div>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  รายการที่ผู้ใช้แจ้งเข้ามาจะแสดงที่นี่ หรือกดปุ่มสร้างเคสใหม่ด้านบน
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item) => {
                  const isChecked = selectedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border bg-white dark:bg-[#141827] p-4 sm:p-5 transition-colors ${
                        isChecked
                          ? "border-[#5B3FA0] ring-1 ring-[#5B3FA0]/30"
                          : "border-[#E5E2EE] dark:border-[#252A3D]"
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row gap-4 justify-between">
                        <div className="flex gap-3.5 min-w-0 flex-1">
                          <div className="pt-1 shrink-0">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleSelectOne(item.id)}
                              aria-label={`Select item ${item.id}`}
                              className="w-4 h-4 rounded border-slate-300 text-[#5B3FA0] cursor-pointer"
                            />
                          </div>

                          <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#F3F1F8] dark:bg-[#1A1F33] shrink-0 hidden sm:flex items-center justify-center text-slate-400">
                            {item.images[0] ? (
                              <img
                                src={item.images[0]}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Package className="w-5 h-5" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[11px] font-mono text-slate-400">
                                #{item.id}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                  item.type === "lost"
                                    ? "bg-[#C81E3A] text-white"
                                    : "bg-[#0F766E] text-white"
                                }`}
                              >
                                {item.type === "lost" ? "ของหาย" : "เก็บได้"}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${STATUS_BADGE[item.status]}`}
                              >
                                {STATUS_LABEL[item.status]}
                              </span>
                              {item.type === "found" && item.custodyMode === "keeper" && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-500/15 text-amber-800 dark:text-amber-300">
                                  <Hand className="w-3 h-3" />
                                  เก็บไว้กับผู้พบ
                                </span>
                              )}
                              {item.type === "found" && item.custodyMode === "deposited" && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#223B99]/10 text-[#223B99] dark:text-indigo-300">
                                  <Building2 className="w-3 h-3" />
                                  {item.depositUnit || "ฝากหน่วยงาน"}
                                </span>
                              )}
                              {item.hasManagePin && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#F3F1F8] dark:bg-[#1A1F33] text-slate-600 dark:text-slate-300">
                                  <KeyRound className="w-3 h-3" />
                                  มีรหัสปิดเคส
                                </span>
                              )}
                              <span className="text-xs text-slate-400">
                                {item.eventDate}
                              </span>
                            </div>

                            <div className="font-semibold text-slate-900 dark:text-white text-sm sm:text-base">
                              {item.title}
                            </div>

                            {item.description && (
                              <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                                {item.description}
                              </p>
                            )}

                            <div className="pt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-700 dark:text-slate-300">
                              {item.reporterName && (
                                <span className="font-semibold">{item.reporterName}</span>
                              )}
                              {item.contactPhone && (
                                <span className="inline-flex items-center gap-1 text-[#5B3FA0] dark:text-[#C4B5FD] font-mono">
                                  <Phone className="w-3 h-3" /> {item.contactPhone}
                                </span>
                              )}
                              {item.contactLine && (
                                <span className="inline-flex items-center gap-1 text-[#0F766E] dark:text-teal-300 font-mono">
                                  <MessageCircle className="w-3 h-3" /> {item.contactLine}
                                </span>
                              )}
                              {item.contactEmail && (
                                <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 font-mono">
                                  <Mail className="w-3 h-3" /> {item.contactEmail}
                                </span>
                              )}
                            </div>

                            {item.verificationHint && (
                              <div className="text-xs text-amber-800 dark:text-amber-300 bg-amber-500/10 rounded-md px-2.5 py-1 inline-block">
                                คำถามยืนยัน: {item.verificationHint}
                              </div>
                            )}

                            {item.handoverNote && (
                              <div className="text-xs text-[#0F766E] dark:text-teal-300 bg-[#0F766E]/10 rounded-md px-2.5 py-1 inline-block ml-1">
                                หมายเหตุส่งมอบ: {item.handoverNote}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap lg:flex-col items-start lg:items-end justify-start gap-2 shrink-0">
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#5B3FA0] hover:bg-[#4C328B] text-white cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              แก้ไขทั้งหมด
                            </button>
                            {item.status !== "returned" && (
                              <button
                                type="button"
                                onClick={() => {
                                  setHandoverItem(item);
                                  setHandoverNote(item.handoverNote || "");
                                  setDeskRef(item.deskReference || "");
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0F766E] hover:bg-[#0D625C] text-white cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                คืนสำเร็จ
                              </button>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <select
                              value={item.status}
                              onChange={(e) =>
                                void quickUpdateStatus(item.id, e.target.value as ItemStatus)
                              }
                              aria-label="Change item status"
                              className="px-2.5 py-1.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-xs text-slate-800 dark:text-slate-200 cursor-pointer"
                            >
                              <option value="active">กำลังดำเนินการ</option>
                              <option value="returned">คืนเจ้าของแล้ว</option>
                              <option value="pending">รอตรวจสอบ</option>
                              <option value="archived">เก็บเข้าคลัง</option>
                            </select>

                            <Link
                              href={`/lofo/th/item/${item.slug}`}
                              target="_blank"
                              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#D8D3E6] dark:border-[#323852] text-slate-600 dark:text-slate-300 hover:border-[#5B3FA0]"
                              title="เปิดหน้าประกาศ"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>

                            <button
                              type="button"
                              onClick={() => void deleteSingleItem(item.id)}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#C81E3A]/30 bg-[#C81E3A]/10 text-[#C81E3A] dark:text-rose-400 hover:bg-[#C81E3A]/20 cursor-pointer"
                              title="ลบถาวร"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === "users" && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            <div className="lg:col-span-3 rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  บัญชีผู้ดูแลทั้งหมด ({adminUsers.length})
                </h2>
                <button
                  type="button"
                  onClick={() => void loadUsers()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#D8D3E6] dark:border-[#323852] text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingUsers ? "animate-spin" : ""}`} />
                  รีเฟรช
                </button>
              </div>

              {userNotice && (
                <div
                  className={`rounded-lg border px-3.5 py-2 text-xs font-semibold ${
                    userNotice.ok
                      ? "border-[#0F766E]/35 bg-[#0F766E]/10 text-[#0F766E] dark:text-teal-300"
                      : "border-[#C81E3A]/35 bg-[#C81E3A]/10 text-[#C81E3A] dark:text-rose-300"
                  }`}
                >
                  {userNotice.msg}
                </div>
              )}

              <div className="space-y-2.5">
                {adminUsers.map((u) => {
                  const isSelf = u.id === officer.id;
                  return (
                    <div
                      key={u.id}
                      className="rounded-lg border border-[#E5E2EE] dark:border-[#252A3D] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900 dark:text-white text-sm">
                            {u.displayName}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#5B3FA0]/10 text-[#5B3FA0] dark:text-[#C4B5FD]">
                            {u.role === "admin" ? "ผู้ดูแลหลัก" : "เจ้าหน้าที่"}
                          </span>
                          {isSelf && (
                            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#0F766E]/10 text-[#0F766E] dark:text-teal-300">
                              กำลังใช้งาน
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                          {u.username}
                          {u.createdAt ? ` สร้างเมื่อ ${u.createdAt.slice(0, 10)}` : ""}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openUserEdit(u)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#D8D3E6] dark:border-[#323852] text-slate-700 dark:text-slate-200 hover:border-[#5B3FA0] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          แก้ไข
                        </button>
                        <button
                          type="button"
                          disabled={isSelf || adminUsers.length <= 1}
                          onClick={() => void removeAdminUser(u)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#C81E3A]/30 bg-[#C81E3A]/10 text-[#C81E3A] dark:text-rose-400 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#C81E3A]/20 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          ลบ
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={(e) => void createNewAdminUser(e)}
              className="lg:col-span-2 rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-5 space-y-4 h-fit"
            >
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-[#5B3FA0] dark:text-[#A78BFA]" />
                เพิ่มบัญชีผู้ดูแลใหม่
              </h2>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  ชื่อผู้ใช้ (ตัวอักษรอังกฤษหรือตัวเลข 3-32 ตัว)
                </label>
                <input
                  type="text"
                  required
                  value={newUserUsername}
                  onChange={(e) => setNewUserUsername(e.target.value)}
                  placeholder="staff_cspd"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  ชื่อที่แสดง
                </label>
                <input
                  type="text"
                  required
                  value={newUserDisplay}
                  onChange={(e) => setNewUserDisplay(e.target.value)}
                  placeholder="เจ้าหน้าที่งานส่งเสริมนักศึกษา"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  ระดับสิทธิ์
                </label>
                <select
                  value={newUserRole}
                  onChange={(e) =>
                    setNewUserRole(e.target.value === "admin" ? "admin" : "officer")
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                >
                  <option value="officer">เจ้าหน้าที่</option>
                  <option value="admin">ผู้ดูแลหลัก</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  รหัสผ่านเริ่มต้น (อย่างน้อย 6 ตัวอักษร)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={creatingUser}
                className="w-full py-2.5 rounded-lg text-sm font-semibold bg-[#5B3FA0] hover:bg-[#4C328B] disabled:opacity-60 text-white cursor-pointer"
              >
                {creatingUser ? "กำลังสร้าง..." : "สร้างบัญชี"}
              </button>
            </form>
          </div>
        )}

        {tab === "security" && (
          <form
            onSubmit={(e) => void changePassword(e)}
            className="max-w-md rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-6 space-y-4"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              เปลี่ยนรหัสผ่าน ({officer.username})
            </h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                รหัสผ่านปัจจุบัน
              </label>
              <input
                type="password"
                required
                value={curPw}
                onChange={(e) => setCurPw(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
              />
            </div>
            {pwStatus && (
              <div
                className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                  pwStatus.ok
                    ? "bg-[#0F766E]/15 text-[#0F766E] dark:text-teal-300"
                    : "bg-[#C81E3A]/15 text-[#C81E3A] dark:text-rose-300"
                }`}
              >
                {pwStatus.msg}
              </div>
            )}
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#5B3FA0] hover:bg-[#4C328B] text-white cursor-pointer"
            >
              บันทึกรหัสผ่านใหม่
            </button>
          </form>
        )}
      </main>

      {/* FULL CREATE / EDIT CASE MODAL */}
      {caseModalMode && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto">
          <form
            onSubmit={(e) => void saveCaseForm(e)}
            className="w-full max-w-3xl my-6 rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-6 space-y-5 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5E2EE] dark:border-[#252A3D] pb-3">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {caseModalMode === "create"
                  ? "สร้างเคสใหม่"
                  : `แก้ไขเคส #${editingItem?.id}`}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setCaseModalMode(null);
                  setEditingItem(null);
                }}
                className="text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {caseModalError && (
              <div className="rounded-lg border border-[#C81E3A]/35 bg-[#C81E3A]/10 px-3.5 py-2 text-xs font-semibold text-[#C81E3A] dark:text-rose-300">
                {caseModalError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  ประเภทประกาศ
                </label>
                <select
                  value={caseForm.type}
                  onChange={(e) => {
                    const nextType: ItemType =
                      e.target.value === "lost" ? "lost" : "found";
                    setCaseForm((prev) => ({
                      ...prev,
                      type: nextType,
                      custodyMode:
                        nextType === "lost"
                          ? "none"
                          : prev.custodyMode === "none"
                            ? "keeper"
                            : prev.custodyMode,
                    }));
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                >
                  <option value="found">เก็บได้</option>
                  <option value="lost">ของหาย</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  สถานะ
                </label>
                <select
                  value={caseForm.status}
                  onChange={(e) =>
                    setCaseForm((prev) => ({
                      ...prev,
                      status: e.target.value as ItemStatus,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                >
                  <option value="active">กำลังดำเนินการ</option>
                  <option value="returned">คืนเจ้าของแล้ว</option>
                  <option value="pending">รอตรวจสอบ</option>
                  <option value="archived">เก็บเข้าคลัง</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  วันที่เกิดเหตุ *
                </label>
                <input
                  type="date"
                  required
                  value={caseForm.eventDate}
                  onChange={(e) =>
                    setCaseForm((prev) => ({ ...prev, eventDate: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                ชื่อรายการ *
              </label>
              <input
                type="text"
                required
                value={caseForm.title}
                onChange={(e) =>
                  setCaseForm((prev) => ({ ...prev, title: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                รายละเอียดลักษณะสิ่งของ
              </label>
              <textarea
                rows={3}
                value={caseForm.description}
                onChange={(e) =>
                  setCaseForm((prev) => ({ ...prev, description: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  โซนในมหาวิทยาลัยวลัยลักษณ์
                </label>
                <select
                  value={caseForm.zone}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCaseForm((prev) => ({
                      ...prev,
                      zone: val,
                      customZone: val === "other" ? prev.customZone : "",
                    }));
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                >
                  <option value="">ไม่ระบุ</option>
                  {SITE_CONFIG.defaultZones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.th}
                    </option>
                  ))}
                </select>
                {caseForm.zone === "other" && (
                  <input
                    type="text"
                    required
                    value={caseForm.customZone}
                    onChange={(e) =>
                      setCaseForm((prev) => ({ ...prev, customZone: e.target.value }))
                    }
                    placeholder="ระบุชื่อโซนหรือสถานที่อื่น"
                    className="mt-2 w-full px-3 py-2 rounded-lg border border-[#5B3FA0]/60 dark:border-[#A78BFA]/60 bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                  />
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  จุดที่พบหรือจุดที่คาดว่าหาย
                </label>
                <input
                  type="text"
                  list="wu-campus-places-admin"
                  value={caseForm.location}
                  onChange={(e) =>
                    setCaseForm((prev) => ({ ...prev, location: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {caseForm.type === "found" && (
              <div className="rounded-lg border border-[#E5E2EE] dark:border-[#252A3D] bg-[#F8F7FB] dark:bg-[#0C0F1A] p-4 space-y-3">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  รูปแบบการดูแลของที่เก็บได้
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCaseForm((prev) => ({ ...prev, custodyMode: "keeper" }))
                    }
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      caseForm.custodyMode === "keeper"
                        ? "bg-[#5B3FA0] text-white border-[#5B3FA0]"
                        : "border-[#D8D3E6] dark:border-[#323852] text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    เก็บไว้กับผู้พบ
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCaseForm((prev) => ({ ...prev, custodyMode: "deposited" }))
                    }
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      caseForm.custodyMode === "deposited"
                        ? "bg-[#223B99] text-white border-[#223B99]"
                        : "border-[#D8D3E6] dark:border-[#323852] text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    ฝากไว้ที่หน่วยงาน
                  </button>
                </div>

                {caseForm.custodyMode === "deposited" ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        ชื่อหน่วยงานหรือจุดที่ฝาก
                      </label>
                      <input
                        type="text"
                        list="wu-campus-places-admin"
                        value={caseForm.depositUnit}
                        onChange={(e) =>
                          setCaseForm((prev) => ({
                            ...prev,
                            depositUnit: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-white dark:bg-[#141827] text-sm text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        เลขอ้างอิงหรือผู้รับฝาก
                      </label>
                      <input
                        type="text"
                        value={caseForm.deskReference}
                        onChange={(e) =>
                          setCaseForm((prev) => ({
                            ...prev,
                            deskReference: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-white dark:bg-[#141827] text-sm text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      คำถามยืนยันความเป็นเจ้าของ
                    </label>
                    <input
                      type="text"
                      value={caseForm.verificationHint}
                      onChange={(e) =>
                        setCaseForm((prev) => ({
                          ...prev,
                          verificationHint: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-white dark:bg-[#141827] text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                หมวดหมู่สิ่งของ ({caseForm.categories.length})
              </div>
              <div className="max-h-36 overflow-y-auto rounded-lg border border-[#E5E2EE] dark:border-[#252A3D] p-3 flex flex-wrap gap-1.5 bg-[#F8F7FB] dark:bg-[#0C0F1A]">
                {CATEGORY_GROUPS.flatMap((g) => g.items).map((cat) => {
                  const active = caseForm.categories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCaseCategory(cat.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium border cursor-pointer ${
                        active
                          ? "bg-[#5B3FA0] text-white border-[#5B3FA0]"
                          : "bg-white dark:bg-[#141827] border-[#D8D3E6] dark:border-[#323852] text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {cat.th}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  อุปกรณ์ติดตาม
                </label>
                <select
                  value={caseForm.trackingService}
                  onChange={(e) =>
                    setCaseForm((prev) => ({
                      ...prev,
                      trackingService: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                >
                  {TRACKING_SERVICES.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.th}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  หมายเหตุตัวติดตาม
                </label>
                <input
                  type="text"
                  value={caseForm.trackingNote}
                  onChange={(e) =>
                    setCaseForm((prev) => ({
                      ...prev,
                      trackingNote: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  รูปภาพสิ่งของ ({caseForm.images.length}/5)
                </span>
                {caseForm.images.length < 5 && (
                  <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium border border-[#D8D3E6] dark:border-[#323852] text-slate-700 dark:text-slate-200 cursor-pointer hover:border-[#5B3FA0]">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingCaseImg ? "กำลังอัปโหลด..." : "เพิ่มรูปภาพ"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => void uploadCaseImage(e.target.files?.[0])}
                    />
                  </label>
                )}
              </div>
              {caseForm.images.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {caseForm.images.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative w-24 h-20 rounded-lg overflow-hidden border border-[#D8D3E6] dark:border-[#323852]"
                    >
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setCaseForm((prev) => ({
                            ...prev,
                            images: prev.images.filter((_, i) => i !== idx),
                          }))
                        }
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#C81E3A] text-white flex items-center justify-center cursor-pointer"
                        title="ลบรูป"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  ชื่อผู้แจ้ง
                </label>
                <input
                  type="text"
                  value={caseForm.reporterName}
                  onChange={(e) =>
                    setCaseForm((prev) => ({ ...prev, reporterName: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  เบอร์โทรศัพท์
                </label>
                <input
                  type="text"
                  value={caseForm.contactPhone}
                  onChange={(e) =>
                    setCaseForm((prev) => ({ ...prev, contactPhone: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  LINE ID
                </label>
                <input
                  type="text"
                  value={caseForm.contactLine}
                  onChange={(e) =>
                    setCaseForm((prev) => ({ ...prev, contactLine: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  อีเมล
                </label>
                <input
                  type="email"
                  value={caseForm.contactEmail}
                  onChange={(e) =>
                    setCaseForm((prev) => ({ ...prev, contactEmail: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  ช่วงเวลาที่สะดวกติดต่อ
                </label>
                <input
                  type="text"
                  value={caseForm.contactHours}
                  onChange={(e) =>
                    setCaseForm((prev) => ({ ...prev, contactHours: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  ช่องทางหลัก
                </label>
                <select
                  value={caseForm.preferredContact}
                  onChange={(e) =>
                    setCaseForm((prev) => ({
                      ...prev,
                      preferredContact: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                >
                  <option value="phone">โทรศัพท์</option>
                  <option value="line">LINE</option>
                  <option value="email">อีเมล</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  หมายเหตุการส่งมอบคืน
                </label>
                <input
                  type="text"
                  value={caseForm.handoverNote}
                  onChange={(e) =>
                    setCaseForm((prev) => ({ ...prev, handoverNote: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {caseModalMode === "create"
                    ? "รหัสปิดเคสผู้แจ้ง (ไม่บังคับ)"
                    : "ตั้งรหัสปิดเคสใหม่ (เว้นว่างเพื่อใช้รหัสเดิม)"}
                </label>
                <input
                  type="text"
                  disabled={caseForm.clearManagePin}
                  value={caseForm.managePin}
                  onChange={(e) =>
                    setCaseForm((prev) => ({ ...prev, managePin: e.target.value }))
                  }
                  placeholder="4-20 ตัวอักษร"
                  className="w-full px-3 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white disabled:opacity-50"
                />
                {caseModalMode === "edit" && editingItem?.hasManagePin && (
                  <label className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-[#C81E3A] dark:text-rose-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={caseForm.clearManagePin}
                      onChange={(e) =>
                        setCaseForm((prev) => ({
                          ...prev,
                          clearManagePin: e.target.checked,
                        }))
                      }
                    />
                    ลบรหัสปิดเคสเดิมทิ้ง
                  </label>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E2EE] dark:border-[#252A3D]">
              <button
                type="button"
                onClick={() => {
                  setCaseModalMode(null);
                  setEditingItem(null);
                }}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-[#D8D3E6] dark:border-[#323852] text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={savingCase}
                className="px-6 py-2 rounded-lg text-sm font-semibold bg-[#5B3FA0] hover:bg-[#4C328B] disabled:opacity-60 text-white cursor-pointer"
              >
                {savingCase
                  ? "กำลังบันทึก..."
                  : caseModalMode === "create"
                    ? "สร้างเคส"
                    : "บันทึกการแก้ไข"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* HANDOVER MODAL */}
      {handoverItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={(e) => void confirmHandover(e)}
            className="w-full max-w-md rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                บันทึกการส่งมอบคืนสำเร็จ
              </h3>
              <button
                type="button"
                onClick={() => setHandoverItem(null)}
                className="text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {handoverItem.title}
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                เลขอ้างอิงหรือผู้รับเรื่อง
              </label>
              <input
                type="text"
                value={deskRef}
                onChange={(e) => setDeskRef(e.target.value)}
                placeholder="เช่น CSPD-2026-001"
                className="w-full px-3.5 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                หมายเหตุการส่งคืน
              </label>
              <textarea
                rows={3}
                value={handoverNote}
                onChange={(e) => setHandoverNote(e.target.value)}
                placeholder="เช่น เจ้าของแสดงบัตรและรับคืนเรียบร้อยแล้ว"
                className="w-full px-3.5 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setHandoverItem(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-[#D8D3E6] dark:border-[#323852] text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={savingHandover}
                className="px-5 py-2 rounded-lg text-sm font-semibold bg-[#0F766E] hover:bg-[#0D625C] text-white cursor-pointer"
              >
                {savingHandover ? "กำลังบันทึก..." : "ยืนยันส่งคืนสำเร็จ"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* WIPE ALL MODAL */}
      {wipeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={(e) => void confirmWipeAll(e)}
            className="w-full max-w-md rounded-xl border border-[#C81E3A]/40 bg-white dark:bg-[#141827] p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#C81E3A] dark:text-rose-400 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                ล้างข้อมูลเคสทั้งหมด
              </h3>
              <button
                type="button"
                onClick={() => setWipeModalOpen(false)}
                className="text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              ระบบจะลบรายการเคสทั้งหมดออกจากฐานข้อมูลอย่างถาวรและกู้คืนไม่ได้ บัญชีผู้ดูแลระบบจะยังอยู่ครบ
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                พิมพ์ <code className="font-mono text-[#C81E3A] dark:text-rose-400">DELETE</code> เพื่อยืนยัน
              </label>
              <input
                type="text"
                required
                value={wipeConfirmText}
                onChange={(e) => setWipeConfirmText(e.target.value)}
                placeholder="DELETE"
                className="w-full px-3.5 py-2 rounded-lg border border-[#C81E3A]/50 bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm font-mono text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setWipeModalOpen(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-[#D8D3E6] dark:border-[#323852] text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={wipingAll || wipeConfirmText.trim() !== "DELETE"}
                className="px-5 py-2 rounded-lg text-sm font-semibold bg-[#C81E3A] hover:bg-[#A61730] disabled:opacity-50 text-white cursor-pointer"
              >
                {wipingAll ? "กำลังล้างข้อมูล..." : "ยืนยันล้างทั้งหมด"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT ADMIN USER MODAL */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={(e) => void saveUserEdit(e)}
            className="w-full max-w-md rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                แก้ไขบัญชี {editingUser.username}
              </h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                ชื่อที่แสดง
              </label>
              <input
                type="text"
                required
                value={editUserDisplay}
                onChange={(e) => setEditUserDisplay(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                ระดับสิทธิ์
              </label>
              <select
                value={editUserRole}
                onChange={(e) =>
                  setEditUserRole(e.target.value === "admin" ? "admin" : "officer")
                }
                className="w-full px-3.5 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
              >
                <option value="officer">เจ้าหน้าที่</option>
                <option value="admin">ผู้ดูแลหลัก</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                รหัสผ่านใหม่ (เว้นว่างเพื่อใช้รหัสเดิม)
              </label>
              <input
                type="password"
                value={editUserPassword}
                onChange={(e) => setEditUserPassword(e.target.value)}
                placeholder="อย่างน้อย 6 ตัวอักษร"
                className="w-full px-3.5 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-[#D8D3E6] dark:border-[#323852] text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={savingUserEdit}
                className="px-5 py-2 rounded-lg text-sm font-semibold bg-[#5B3FA0] hover:bg-[#4C328B] text-white cursor-pointer"
              >
                {savingUserEdit ? "กำลังบันทึก..." : "บันทึก"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
