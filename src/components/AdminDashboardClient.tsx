"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Archive,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  HeartHandshake,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Moon,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { SessionOfficer } from "@/lib/auth";
import type { ItemRecord, ItemStatus, PlatformStats, SuccessStoryRecord } from "@/lib/db";
import { useTheme } from "@/components/ThemeProvider";

export function AdminDashboardClient({
  initialOfficer,
}: {
  initialOfficer: SessionOfficer | null;
}) {
  const { theme, toggleTheme } = useTheme();
  const [officer, setOfficer] = useState<SessionOfficer | null>(initialOfficer);

  // Login state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Tabs
  const [tab, setTab] = useState<"cases" | "stories" | "security">("cases");

  // Cases state
  const [items, setItems] = useState<ItemRecord[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [loadingItems, setLoadingItems] = useState(false);

  // Handover modal
  const [handoverItem, setHandoverItem] = useState<ItemRecord | null>(null);
  const [handoverNote, setHandoverNote] = useState("");
  const [deskRef, setDeskRef] = useState("");
  const [savingHandover, setSavingHandover] = useState(false);

  // Stories state
  const [stories, setStories] = useState<SuccessStoryRecord[]>([]);
  const [storyTitleTh, setStoryTitleTh] = useState("");
  const [storyTitleEn, setStoryTitleEn] = useState("");
  const [storySummaryTh, setStorySummaryTh] = useState("");
  const [storySummaryEn, setStorySummaryEn] = useState("");
  const [storyBodyTh, setStoryBodyTh] = useState("");
  const [storyBodyEn, setStoryBodyEn] = useState("");
  const [storyLocTh, setStoryLocTh] = useState("ศูนย์แจ้งของหายกลาง");
  const [storyLocEn, setStoryLocEn] = useState("Central Lost & Found Desk");
  const [storyTags, setStoryTags] = useState("central-desk, fast-recovery");
  const [storyImage, setStoryImage] = useState("");
  const [uploadingStoryImg, setUploadingStoryImg] = useState(false);
  const [savingStory, setSavingStory] = useState(false);
  const [storyMessage, setStoryMessage] = useState("");

  // Password change state
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwStatus, setPwStatus] = useState<{ ok?: boolean; msg: string } | null>(null);

  const loadItems = useCallback(async () => {
    setLoadingItems(true);
    try {
      const sp = new URLSearchParams();
      if (q.trim()) sp.set("q", q.trim());
      if (statusFilter !== "all") sp.set("status", statusFilter);
      if (typeFilter !== "all") sp.set("type", typeFilter);
      sp.set("limit", "50");
      const res = await fetch(`/api/admin/items?${sp.toString()}`);
      if (res.status === 401) {
        setOfficer(null);
        return;
      }
      const data = await res.json();
      setItems(data.items || []);
      setStats(data.stats || null);
    } finally {
      setLoadingItems(false);
    }
  }, [q, statusFilter, typeFilter]);

  const loadStories = useCallback(async () => {
    const res = await fetch("/api/admin/stories");
    if (res.ok) {
      const data = await res.json();
      setStories(data.stories || []);
    }
  }, []);

  useEffect(() => {
    if (officer) {
      void loadItems();
      void loadStories();
    }
  }, [officer, loadItems, loadStories]);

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
        setLoginError(data.error || "Invalid credentials");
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

  const updateStatus = async (id: number, status: ItemStatus) => {
    await fetch(`/api/admin/items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await loadItems();
  };

  const confirmHandover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handoverItem) return;
    setSavingHandover(true);
    try {
      await fetch(`/api/admin/items/${handoverItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "returned",
          handoverNote,
          reportedToDesk: true,
          deskReference: deskRef,
        }),
      });
      setHandoverItem(null);
      setHandoverNote("");
      setDeskRef("");
      await loadItems();
    } finally {
      setSavingHandover(false);
    }
  };

  const deleteItem = async (id: number) => {
    if (!window.confirm("ต้องการลบรายการนี้ออกจากฐานข้อมูลใช่หรือไม่? / Delete this item permanently?")) {
      return;
    }
    await fetch(`/api/admin/items/${id}`, { method: "DELETE" });
    await loadItems();
  };

  const uploadStoryCover = async (file: File | undefined) => {
    if (!file) return;
    setUploadingStoryImg(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/uploads", { method: "POST", body: form });
      const data = await res.json();
      if (res.ok && data.url) {
        setStoryImage(data.url);
      }
    } finally {
      setUploadingStoryImg(false);
    }
  };

  const publishStory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStory(true);
    setStoryMessage("");
    try {
      const res = await fetch("/api/admin/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titleTh: storyTitleTh,
          titleEn: storyTitleEn || storyTitleTh,
          summaryTh: storySummaryTh,
          summaryEn: storySummaryEn || storySummaryTh,
          bodyTh: storyBodyTh || storySummaryTh,
          bodyEn: storyBodyEn || storySummaryEn || storySummaryTh,
          locationTh: storyLocTh,
          locationEn: storyLocEn,
          tags: storyTags
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          images: storyImage ? [storyImage] : [],
        }),
      });
      if (res.ok) {
        setStoryTitleTh("");
        setStoryTitleEn("");
        setStorySummaryTh("");
        setStorySummaryEn("");
        setStoryBodyTh("");
        setStoryBodyEn("");
        setStoryImage("");
        setStoryMessage("เผยแพร่เรื่องราวความสำเร็จเรียบร้อยแล้ว / Published!");
        await loadStories();
        await loadItems();
      }
    } finally {
      setSavingStory(false);
    }
  };

  const deleteStory = async (id: number) => {
    if (!window.confirm("ลบเรื่องราวนี้ใช่หรือไม่? / Delete this story?")) return;
    await fetch(`/api/admin/stories/${id}`, { method: "DELETE" });
    await loadStories();
    await loadItems();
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
      setPwStatus({ ok: false, msg: data.error || "Failed" });
      return;
    }
    setCurPw("");
    setNewPw("");
    setPwStatus({ ok: true, msg: "เปลี่ยนรหัสผ่านเรียบร้อยแล้ว / Password updated." });
  };

  // LOGIN SCREEN
  if (!officer) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 thai-lattice-bg">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-7 sm:p-8 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto shadow-md shadow-blue-600/30">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              LOFO Officer Admin
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              เข้าสู่ระบบสำหรับเจ้าหน้าที่จัดการเคสของหาย-เก็บได้
            </p>
          </div>

          <form onSubmit={(e) => void handleLogin(e)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {loginError && (
              <div className="rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/35 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white flex items-center justify-center gap-2 cursor-pointer"
            >
              {loggingIn && <Loader2 className="w-4 h-4 animate-spin" />}
              เข้าสู่ระบบ / Sign In
            </button>
          </form>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-3.5 text-xs text-slate-600 dark:text-slate-400">
            <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
              บัญชีเจ้าหน้าที่เริ่มต้น (Default Local Officer):
            </div>
            <div>
              Username: <code className="font-mono text-blue-600 dark:text-blue-400">admin</code> · Password:{" "}
              <code className="font-mono text-blue-600 dark:text-blue-400">lofo2026</code>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/lofo"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-500"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              กลับหน้าเว็บไซต์หลัก / Back to Public Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // AUTHENTICATED DASHBOARD
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#020617]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#050b18]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-tight">
                LOFO Officer Console
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {officer.displayName} ({officer.username})
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/lofo"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-500"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              หน้าเว็บหลัก
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="w-9 h-9 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-rose-600/10 text-rose-700 dark:text-rose-300 border border-rose-500/30 hover:bg-rose-600/20 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              ออก
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Live KPIs */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: "เคสทั้งหมด", val: stats.totalCases, cls: "text-blue-600 dark:text-blue-400" },
              { label: "กำลังดำเนินการ", val: stats.activeCases, cls: "text-amber-600 dark:text-amber-400" },
              { label: "คืนสำเร็จแล้ว", val: stats.successfulReturns, cls: "text-emerald-600 dark:text-emerald-400" },
              { label: "แจ้งของหาย", val: stats.lostItems, cls: "text-rose-600 dark:text-rose-400" },
              { label: "แจ้งเก็บได้", val: stats.foundItems, cls: "text-sky-600 dark:text-sky-400" },
              { label: "Success Stories", val: stats.successStories, cls: "text-fuchsia-600 dark:text-fuchsia-400" },
            ].map((k) => (
              <div
                key={k.label}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-4"
              >
                <div className={`text-2xl font-extrabold tabular-nums ${k.cls}`}>{k.val}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{k.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          {[
            { id: "cases", label: "จัดการเคสของหาย-เก็บได้ (Cases)", icon: Archive },
            { id: "stories", label: "จัดการ Success Stories", icon: HeartHandshake },
            { id: "security", label: "ความปลอดภัย / รหัสผ่าน", icon: KeyRound },
          ].map((tb) => {
            const Icon = tb.icon;
            const active = tab === tb.id;
            return (
              <button
                key={tb.id}
                type="button"
                onClick={() => setTab(tb.id as "cases" | "stories" | "security")}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white"
                    : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tb.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: CASES */}
        {tab === "cases" && (
          <div className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void loadItems();
              }}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-4 flex flex-wrap gap-3"
            >
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="ค้นหาชื่อสิ่งของ ผู้แจ้ง หรือสถานที่..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
              >
                <option value="all">ทุกประเภท (Lost + Found)</option>
                <option value="lost">ของหาย (Lost)</option>
                <option value="found">เก็บได้ (Found)</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
              >
                <option value="all">ทุกสถานะ</option>
                <option value="active">กำลังดำเนินการ (Active)</option>
                <option value="returned">คืนเจ้าของแล้ว (Returned)</option>
                <option value="pending">รอตรวจสอบ (Pending)</option>
                <option value="archived">ซ่อน / เก็บคลัง (Archived)</option>
              </select>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${loadingItems ? "animate-spin" : ""}`} />
                รีเฟรช
              </button>
            </form>

            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-4 sm:p-5 flex flex-col lg:flex-row gap-4 justify-between"
                >
                  <div className="flex gap-4">
                    <img
                      src={item.images[0] || "/sample-items/navy-backpack.svg"}
                      alt={item.title}
                      className="w-24 h-20 rounded-xl object-cover bg-slate-950 shrink-0 border border-slate-200 dark:border-slate-800"
                    />
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold text-white ${
                            item.type === "lost" ? "bg-rose-600" : "bg-emerald-600"
                          }`}
                        >
                          {item.type.toUpperCase()}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                            item.status === "returned"
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                              : item.status === "archived"
                                ? "bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/30"
                                : "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30"
                          }`}
                        >
                          {item.status}
                        </span>
                        {item.type === "found" && item.custodyMode === "keeper" && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                            เก็บไว้กับผู้พบ
                          </span>
                        )}
                        {item.type === "found" && item.custodyMode === "deposited" && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30">
                            ฝากไว้ที่หน่วยงาน
                          </span>
                        )}
                        <span className="text-xs text-slate-500">#{item.id} · {item.eventDate}</span>
                        {item.deskReference && (
                          <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                            Ref: {item.deskReference}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </h3>

                      {item.type === "found" && item.custodyMode === "deposited" && item.depositUnit && (
                        <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                          หน่วยงานที่ฝากไว้: {item.depositUnit}
                        </p>
                      )}

                      {item.location && (
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          บริเวณที่ระบุ: {item.location}
                        </p>
                      )}

                      {item.verificationHint && (
                        <p className="text-xs text-amber-700 dark:text-amber-300">
                          คำถามยืนยันเจ้าของ: {item.verificationHint}
                        </p>
                      )}

                      {/* Unmasked Officer-Only Contact Row */}
                      <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-700 dark:text-slate-300">
                        <span className="font-semibold">ผู้แจ้ง: {item.reporterName}</span>
                        {item.contactPhone && (
                          <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
                            <Phone className="w-3 h-3" />
                            {item.contactPhone}
                          </span>
                        )}
                        {item.contactLine && (
                          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                            <MessageCircle className="w-3 h-3" />
                            {item.contactLine}
                          </span>
                        )}
                        {item.contactEmail && (
                          <span className="inline-flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {item.contactEmail}
                          </span>
                        )}
                        {item.contactHours && (
                          <span className="text-slate-500 dark:text-slate-400">
                            เวลาสะดวก: {item.contactHours}
                          </span>
                        )}
                      </div>

                      {item.handoverNote && (
                        <p className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-2.5 py-1 rounded-lg inline-block">
                          บันทึกส่งมอบ: {item.handoverNote}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Officer Action Controls */}
                  <div className="flex flex-wrap lg:flex-col items-end justify-start gap-2 shrink-0">
                    {item.status !== "returned" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setHandoverItem(item);
                          setHandoverNote(item.handoverNote || "");
                          setDeskRef(item.deskReference || "");
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        บันทึกส่งคืนแล้ว
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void updateStatus(item.id, "active")}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 cursor-pointer"
                      >
                        เปิดเคสอีกครั้ง
                      </button>
                    )}

                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/lofo/th/item/${item.slug}`}
                        target="_blank"
                        className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-500"
                      >
                        ดูหน้าเว็บ
                      </Link>
                      {item.status !== "archived" && (
                        <button
                          type="button"
                          onClick={() => void updateStatus(item.id, "archived")}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-amber-500 cursor-pointer"
                        >
                          ซ่อน
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void deleteItem(item.id)}
                        className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                        aria-label="Delete item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: SUCCESS STORIES */}
        {tab === "stories" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={(e) => void publishStory(e)}
              className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-5 space-y-4 h-fit"
            >
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-500" />
                เพิ่ม Success Story ใหม่
              </h2>

              <input
                type="text"
                required
                value={storyTitleTh}
                onChange={(e) => setStoryTitleTh(e.target.value)}
                placeholder="หัวข้อภาษาไทย *"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={storyTitleEn}
                onChange={(e) => setStoryTitleEn(e.target.value)}
                placeholder="English Title (optional)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
              />
              <textarea
                rows={2}
                required
                value={storySummaryTh}
                onChange={(e) => setStorySummaryTh(e.target.value)}
                placeholder="สรุปย่อภาษาไทย *"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
              />
              <textarea
                rows={2}
                value={storySummaryEn}
                onChange={(e) => setStorySummaryEn(e.target.value)}
                placeholder="English Summary (optional)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
              />
              <textarea
                rows={3}
                value={storyBodyTh}
                onChange={(e) => setStoryBodyTh(e.target.value)}
                placeholder="เนื้อหาฉบับเต็มภาษาไทย"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
              />
              <textarea
                rows={3}
                value={storyBodyEn}
                onChange={(e) => setStoryBodyEn(e.target.value)}
                placeholder="Full Story (English)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
              />

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={storyLocTh}
                  onChange={(e) => setStoryLocTh(e.target.value)}
                  placeholder="สถานที่ (ไทย)"
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={storyLocEn}
                  onChange={(e) => setStoryLocEn(e.target.value)}
                  placeholder="Location (EN)"
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <input
                type="text"
                value={storyTags}
                onChange={(e) => setStoryTags(e.target.value)}
                placeholder="Tags (comma-separated)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
              />

              <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-slate-400 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer hover:border-blue-500">
                <Upload className="w-4 h-4 text-blue-500" />
                <span>
                  {uploadingStoryImg
                    ? "กำลังอัปโหลดรูป..."
                    : storyImage
                      ? "อัปโหลดรูปปกแล้ว (คลิกเพื่อเปลี่ยน)"
                      : "อัปโหลดรูปปกประกอบเรื่องราว (ไม่บังคับ)"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void uploadStoryCover(e.target.files?.[0])}
                />
              </label>

              {storyMessage && (
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {storyMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={savingStory}
                className="w-full py-2.5 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white cursor-pointer"
              >
                {savingStory ? "กำลังบันทึก..." : "เผยแพร่เรื่องราวความสำเร็จ"}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {stories.map((st) => (
                <div
                  key={st.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-4 flex items-start justify-between gap-4"
                >
                  <div className="flex gap-3.5">
                    <img
                      src={st.images[0] || "/sample-items/story-handover.svg"}
                      alt={st.titleTh}
                      className="w-20 h-16 rounded-lg object-cover bg-slate-950 shrink-0"
                    />
                    <div>
                      <div className="text-xs text-slate-500">{st.storyDate}</div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {st.titleTh}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                        {st.summaryTh}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Link
                      href={`/lofo/th/success-stories/${st.slug}`}
                      target="_blank"
                      className="px-2.5 py-1.5 rounded-lg text-xs border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                    >
                      ดูหน้า
                    </Link>
                    <button
                      type="button"
                      onClick={() => void deleteStory(st.id)}
                      className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SECURITY */}
        {tab === "security" && (
          <div className="max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              เปลี่ยนรหัสผ่านเจ้าหน้าที่ (Change Officer Password)
            </h2>
            <form onSubmit={(e) => void changePassword(e)} className="space-y-3">
              <input
                type="password"
                required
                value={curPw}
                onChange={(e) => setCurPw(e.target.value)}
                placeholder="รหัสผ่านปัจจุบัน / Current Password"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
              />
              <input
                type="password"
                required
                minLength={6}
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder="รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร) / New Password"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
              />
              {pwStatus && (
                <p
                  className={`text-xs font-semibold ${
                    pwStatus.ok ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {pwStatus.msg}
                </p>
              )}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
              >
                อัปเดตรหัสผ่าน
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Mark Returned Modal */}
      {handoverItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={(e) => void confirmHandover(e)}
            className="w-full max-w-md rounded-2xl border border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                บันทึกการส่งมอบคืนเจ้าของ
              </h3>
              <button
                type="button"
                onClick={() => setHandoverItem(null)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
              {handoverItem.title}
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                เลขอ้างอิงจุดรับฝาก (ถ้ามี)
              </label>
              <input
                type="text"
                value={deskRef}
                onChange={(e) => setDeskRef(e.target.value)}
                placeholder="เช่น MAIN-2026-415"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                บันทึกการยืนยันและส่งมอบ (แสดงบนหน้าประกาศ)
              </label>
              <textarea
                rows={3}
                value={handoverNote}
                onChange={(e) => setHandoverNote(e.target.value)}
                placeholder="เช่น เจ้าของแสดงบัตรประจำตัวและรับคืนที่เคาน์เตอร์ชั้น 1 เรียบร้อย"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setHandoverItem(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={savingHandover}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
              >
                {savingHandover && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                ยืนยันส่งคืนแล้ว
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
