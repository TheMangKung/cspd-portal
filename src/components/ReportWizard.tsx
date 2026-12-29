"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Hand,
  ImagePlus,
  KeyRound,
  Loader2,
  Lock,
  Radio,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
} from "lucide-react";
import { SITE_CONFIG, type Locale } from "@/config/site";
import { WU_CAMPUS_PLACES } from "@/lib/campus-places";
import {
  CATEGORY_GROUPS,
  TRACKING_SERVICES,
  getSubCategoryLabel,
  getTrackingLabel,
} from "@/lib/categories";
import type { CustodyMode } from "@/lib/db";
import { getDictionary } from "@/lib/i18n";
import { PrivacyBlurModal } from "@/components/PrivacyBlurModal";

const MAX_IMAGES = 5;

export function ReportWizard({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const todayIso = new Date().toISOString().slice(0, 10);

  const [step, setStep] = useState<number>(1);
  const [type, setType] = useState<"lost" | "found">("found");
  const [custodyMode, setCustodyMode] = useState<CustodyMode>("keeper");
  const [depositUnit, setDepositUnit] = useState("");
  const [deskReference, setDeskReference] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [zone, setZone] = useState<string>(SITE_CONFIG.defaultZones[0].id);
  const [customZone, setCustomZone] = useState("");
  const [location, setLocation] = useState("");
  const [eventDate, setEventDate] = useState(todayIso);

  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [blurTargetIndex, setBlurTargetIndex] = useState<number | null>(null);

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    documents: true,
    electronics: true,
    personal: true,
  });

  const [reporterName, setReporterName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactLine, setContactLine] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactHours, setContactHours] = useState("");
  const [verificationHint, setVerificationHint] = useState("");
  const [preferredContact, setPreferredContact] = useState("phone");

  const [trackingService, setTrackingService] = useState("none");
  const [trackingNote, setTrackingNote] = useState("");
  const [managePin, setManagePin] = useState("");
  const [showPin, setShowPin] = useState(false);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isFound = type === "found";
  const effectiveCustody: CustodyMode = isFound ? custodyMode : "none";
  const isKeeper = effectiveCustody === "keeper";
  const isDeposited = effectiveCustody === "deposited";

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleCategory = (id: string) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) return;

    const files = Array.from(fileList).slice(0, remaining);
    setUploading(true);
    setError("");
    try {
      const uploaded: string[] = [];
      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/uploads", { method: "POST", body: formData });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Upload failed");
        }
        uploaded.push(data.url);
      }
      setImages((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const validateStep = (currentStep: number): string | null => {
    if (currentStep === 1) {
      if (!title.trim() || !description.trim() || !eventDate) {
        return t.report.validationRequired;
      }
      if (zone === "other" && !customZone.trim()) {
        return t.report.validationCustomZoneRequired;
      }
      if (!isFound && !location.trim()) {
        return t.report.validationRequired;
      }
      if (isDeposited && !depositUnit.trim()) {
        return t.report.validationDepositUnitRequired;
      }
    }
    if (currentStep === 2) {
      if (images.length === 0) {
        return t.report.validationPhotoRequired;
      }
      if (selectedCategories.length === 0) {
        return t.report.validationCategoryRequired;
      }
    }
    if (currentStep === 3) {
      if (
        !reporterName.trim() ||
        (!contactPhone.trim() && !contactLine.trim() && !contactEmail.trim())
      ) {
        return t.report.validationContactRequired;
      }
    }
    if (currentStep === 4) {
      const trimmedPin = managePin.trim();
      if (trimmedPin.length < 4 || trimmedPin.length > 20) {
        return t.report.validationPinRequired;
      }
    }
    return null;
  };

  const goNext = () => {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError("");
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goBack = () => {
    setError("");
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePublish = async () => {
    for (let s = 1; s <= 4; s++) {
      const err = validateStep(s);
      if (err) {
        setStep(s);
        setError(err);
        return;
      }
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          custodyMode: effectiveCustody,
          depositUnit: isDeposited ? depositUnit.trim() : "",
          deskReference: isDeposited ? deskReference.trim() : "",
          title,
          description,
          zone: zone === "other" ? customZone.trim() : zone,
          location: location.trim(),
          eventDate,
          categories: selectedCategories,
          images,
          trackingService,
          trackingNote,
          reporterName,
          contactPhone,
          contactLine,
          contactEmail,
          contactHours: contactHours.trim(),
          verificationHint: isKeeper ? verificationHint.trim() : "",
          preferredContact,
          managePin: managePin.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to publish report.");
      }
      router.push(`/lofo/${locale}/item/${data.slug}?created=1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish report.");
      setSubmitting(false);
    }
  };

  const progressPct = Math.round((step / 4) * 100);
  const currentZoneObj = SITE_CONFIG.defaultZones.find((z) => z.id === zone);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-7">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {t.report.title}
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {t.report.subtitle}
        </p>
      </div>

      {/* Campus Places Datalist (105 WU locations) */}
      <datalist id="wu-campus-places-report">
        {WU_CAMPUS_PLACES.map((p) => (
          <option key={p.th} value={locale === "th" ? p.th : p.en} />
        ))}
      </datalist>

      {/* 4-Step Progress Bar */}
      <div className="mb-6 rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-4">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2.5">
          <span>
            {t.report.stepOf} {step} / 4 : {t.report.steps[step - 1]}
          </span>
          <span className="text-[#5B3FA0] dark:text-[#C4B5FD] tabular-nums">
            {progressPct}%
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-[#ECE8F5] dark:bg-[#252A3D] overflow-hidden mb-3.5">
          <div
            className="h-full bg-[#5B3FA0] dark:bg-[#A78BFA] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-4 gap-2">
          {t.report.steps.map((label, idx) => {
            const num = idx + 1;
            const done = num < step;
            const active = num === step;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (num < step) {
                    setError("");
                    setStep(num);
                  }
                }}
                disabled={num > step}
                className={`flex items-center justify-center sm:justify-start gap-2 py-1 px-1.5 rounded-md text-left ${
                  num < step ? "cursor-pointer hover:bg-[#F3F1F8] dark:hover:bg-[#1A1F33]" : "cursor-default"
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                    done
                      ? "bg-[#0F766E] text-white"
                      : active
                        ? "bg-[#5B3FA0] text-white"
                        : "bg-[#F3F1F8] dark:bg-[#1A1F33] text-slate-500"
                  }`}
                >
                  {done ? <Check className="w-3.5 h-3.5" /> : num}
                </span>
                <span
                  className={`hidden sm:block text-xs truncate ${
                    active
                      ? "font-semibold text-[#5B3FA0] dark:text-[#C4B5FD]"
                      : done
                        ? "text-[#0F766E] dark:text-teal-300 font-medium"
                        : "text-slate-500"
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Card */}
      <div className="rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-5 sm:p-7">
        {/* STEP 1: Item Type, Custody & Details */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {t.report.step1Heading}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {t.report.step1Sub}
              </p>
            </div>

            {/* Type Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setType("found");
                  if (custodyMode === "none") setCustodyMode("keeper");
                }}
                className={`text-left p-4 rounded-xl border-2 transition-colors cursor-pointer flex items-start gap-3 ${
                  type === "found"
                    ? "border-[#0F766E] bg-[#0F766E]/5 dark:bg-teal-950/25"
                    : "border-[#E5E2EE] dark:border-[#252A3D] hover:border-[#0F766E]/50"
                }`}
              >
                <div className="w-9 h-9 rounded-lg bg-[#0F766E]/10 text-[#0F766E] dark:text-teal-300 flex items-center justify-center shrink-0">
                  <Hand className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {t.report.foundCardTitle}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {t.report.foundCardDesc}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setType("lost")}
                className={`text-left p-4 rounded-xl border-2 transition-colors cursor-pointer flex items-start gap-3 ${
                  type === "lost"
                    ? "border-[#C81E3A] bg-[#C81E3A]/5 dark:bg-rose-950/25"
                    : "border-[#E5E2EE] dark:border-[#252A3D] hover:border-[#C81E3A]/50"
                }`}
              >
                <div className="w-9 h-9 rounded-lg bg-[#C81E3A]/10 text-[#C81E3A] dark:text-rose-300 flex items-center justify-center shrink-0">
                  <Search className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {t.report.lostCardTitle}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {t.report.lostCardDesc}
                  </p>
                </div>
              </button>
            </div>

            {/* Custody Mode for Found */}
            {isFound && (
              <div className="pt-4 border-t border-[#E5E2EE] dark:border-[#252A3D] space-y-3">
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t.report.custodyTitle}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCustodyMode("keeper")}
                    className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer flex items-start gap-2.5 ${
                      custodyMode === "keeper"
                        ? "border-[#5B3FA0] bg-[#5B3FA0]/5 dark:border-[#A78BFA] dark:bg-[#A78BFA]/10"
                        : "border-[#E5E2EE] dark:border-[#252A3D] hover:border-[#5B3FA0]/50"
                    }`}
                  >
                    <Hand className="w-4 h-4 text-[#5B3FA0] dark:text-[#C4B5FD] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {t.report.custodyKeeperTitle}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        {t.report.custodyKeeperDesc}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCustodyMode("deposited")}
                    className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer flex items-start gap-2.5 ${
                      custodyMode === "deposited"
                        ? "border-[#223B99] bg-[#223B99]/5 dark:border-indigo-400 dark:bg-indigo-950/30"
                        : "border-[#E5E2EE] dark:border-[#252A3D] hover:border-[#223B99]/50"
                    }`}
                  >
                    <Building2 className="w-4 h-4 text-[#223B99] dark:text-indigo-300 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {t.report.custodyDepositedTitle}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        {t.report.custodyDepositedDesc}
                      </p>
                    </div>
                  </button>
                </div>

                {isKeeper && (
                  <div className="rounded-lg border border-[#E5E2EE] dark:border-[#252A3D] bg-[#F8F7FB] dark:bg-[#0C0F1A] p-3 flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                    <Lock className="w-4 h-4 shrink-0 mt-0.5 text-[#0F766E] dark:text-teal-300" />
                    <span>{t.report.keeperPrivacyNotice}</span>
                  </div>
                )}

                {isDeposited && (
                  <div className="rounded-lg border border-[#223B99]/30 dark:border-indigo-500/40 bg-[#223B99]/5 dark:bg-indigo-950/20 p-4 space-y-3">
                    <div>
                      <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-1">
                        {t.report.depositUnitLabel}{" "}
                        <span className="text-[#C81E3A]">*</span>
                      </label>
                      <input
                        type="text"
                        list="wu-campus-places-report"
                        value={depositUnit}
                        onChange={(e) => setDepositUnit(e.target.value)}
                        placeholder={t.report.depositUnitPlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-white dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {t.report.deskRefOptionalLabel}
                      </label>
                      <input
                        type="text"
                        value={deskReference}
                        onChange={(e) => setDeskReference(e.target.value)}
                        placeholder={t.report.deskRefOptionalPlaceholder}
                        className="w-full px-3.5 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-white dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="pt-4 border-t border-[#E5E2EE] dark:border-[#252A3D] space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {t.report.titleLabel} <span className="text-[#C81E3A]">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    isFound ? t.report.titlePlaceholderFound : t.report.titlePlaceholderLost
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {t.report.descLabel} <span className="text-[#C81E3A]">*</span>
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    isFound ? t.report.descPlaceholderFound : t.report.descPlaceholderLost
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    {t.report.zoneLabel}
                  </label>
                  <select
                    value={zone}
                    onChange={(e) => {
                      const val = e.target.value;
                      setZone(val);
                      if (val !== "other") setCustomZone("");
                    }}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
                  >
                    {SITE_CONFIG.defaultZones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {locale === "th" ? z.th : z.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    {isFound ? t.report.dateFoundLabel : t.report.dateLostLabel}{" "}
                    <span className="text-[#C81E3A]">*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="date"
                      max={todayIso}
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="flex-1 px-3 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
                    />
                    <button
                      type="button"
                      onClick={() => setEventDate(todayIso)}
                      className="px-3 py-2 rounded-lg text-xs font-semibold border border-[#D8D3E6] dark:border-[#323852] bg-[#F3F1F8] dark:bg-[#1A1F33] hover:border-[#5B3FA0] text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
                    >
                      {t.report.todayBtn}
                    </button>
                  </div>
                </div>
              </div>

              {zone === "other" && (
                <div>
                  <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    {t.report.customZoneLabel} <span className="text-[#C81E3A]">*</span>
                  </label>
                  <input
                    type="text"
                    value={customZone}
                    onChange={(e) => setCustomZone(e.target.value)}
                    placeholder={t.report.customZonePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#5B3FA0]/60 dark:border-[#A78BFA]/60 bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {isFound ? t.report.locationLabelFoundOptional : t.report.locationLabelLost}{" "}
                  {!isFound && <span className="text-[#C81E3A]">*</span>}
                </label>
                <input
                  type="text"
                  list="wu-campus-places-report"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={
                    isFound
                      ? t.report.locationPlaceholderFound
                      : t.report.locationPlaceholderLost
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Photos + Privacy Blur + Categories */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {t.report.step2Heading}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {t.report.step2Sub}
              </p>
            </div>

            <div className="rounded-lg border border-amber-300 dark:border-amber-500/40 bg-amber-50/80 dark:bg-amber-950/20 p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-semibold text-xs sm:text-sm">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{t.report.privacyWarningTitle}</span>
              </div>
              <ul className="list-disc pl-5 text-xs text-amber-900/90 dark:text-amber-200/90 space-y-1">
                {t.report.privacyWarningItems.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                void handleFiles(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`rounded-xl border-2 border-dashed p-7 text-center transition-colors cursor-pointer ${
                images.length >= MAX_IMAGES
                  ? "border-slate-300 dark:border-slate-700 opacity-60 pointer-events-none"
                  : "border-[#5B3FA0]/40 dark:border-[#A78BFA]/40 bg-[#F3EFFB]/50 dark:bg-[#1A1F33]/60 hover:border-[#5B3FA0]"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                className="hidden"
                onChange={(e) => void handleFiles(e.target.files)}
              />
              {uploading ? (
                <div className="flex flex-col items-center gap-2 text-[#5B3FA0] dark:text-[#C4B5FD]">
                  <Loader2 className="w-7 h-7 animate-spin" />
                  <p className="text-sm font-semibold">{t.report.uploading}</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Upload className="w-6 h-6 text-[#5B3FA0] dark:text-[#C4B5FD]" />
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {t.report.uploadDropTitle}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.report.uploadDropSub} ({images.length} / {MAX_IMAGES})
                  </p>
                </div>
              )}
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {images.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="rounded-lg border border-[#E5E2EE] dark:border-[#252A3D] overflow-hidden bg-[#F8F7FB] dark:bg-[#0C0F1A]"
                  >
                    <div className="aspect-[16/10] bg-slate-900">
                      <img src={url} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="p-2 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setBlurTargetIndex(idx)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#5B3FA0]/10 text-[#5B3FA0] dark:bg-[#A78BFA]/15 dark:text-[#C4B5FD] hover:bg-[#5B3FA0]/20 cursor-pointer"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        {t.report.openBlurTool}
                      </button>
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-1.5 rounded-md text-[#C81E3A] hover:bg-[#C81E3A]/10 cursor-pointer"
                        aria-label="Remove image"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Categories */}
            <div className="pt-5 border-t border-[#E5E2EE] dark:border-[#252A3D] space-y-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {t.report.categoriesHeading} <span className="text-[#C81E3A]">*</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {t.report.categoriesSub}
                </p>
              </div>

              {selectedCategories.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedCategories.map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleCategory(id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#5B3FA0] text-white cursor-pointer"
                    >
                      <span>{getSubCategoryLabel(id, locale)}</span>
                      <span>×</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                {CATEGORY_GROUPS.map((group) => {
                  const isOpen = Boolean(openGroups[group.id]);
                  const selectedInGroup = group.items.filter((i) =>
                    selectedCategories.includes(i.id)
                  ).length;

                  return (
                    <div
                      key={group.id}
                      className="rounded-lg border border-[#E5E2EE] dark:border-[#252A3D] overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => toggleGroup(group.id)}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between bg-[#F8F7FB] dark:bg-[#1A1F33] cursor-pointer"
                      >
                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                          <span>{locale === "th" ? group.th : group.en}</span>
                          {selectedInGroup > 0 && (
                            <span className="px-2 py-0.5 rounded-full text-[11px] bg-[#5B3FA0] text-white">
                              {selectedInGroup}
                            </span>
                          )}
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-500 transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                          {group.items.map((sub) => {
                            const checked = selectedCategories.includes(sub.id);
                            return (
                              <label
                                key={sub.id}
                                className={`flex items-center gap-2 px-2.5 py-2 rounded-md border text-xs sm:text-sm cursor-pointer transition-colors ${
                                  checked
                                    ? "border-[#5B3FA0] bg-[#5B3FA0]/10 text-[#5B3FA0] dark:border-[#A78BFA] dark:text-[#C4B5FD] font-medium"
                                    : "border-[#E5E2EE] dark:border-[#252A3D] text-slate-700 dark:text-slate-300"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleCategory(sub.id)}
                                  className="rounded border-slate-400 text-[#5B3FA0] focus:ring-[#5B3FA0]"
                                />
                                <span>{locale === "th" ? sub.th : sub.en}</span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Contact Info + Tracker */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {t.report.step3Heading}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {t.report.step3Sub}
              </p>
            </div>

            <div className="flex items-start gap-2.5 rounded-lg border border-[#E5E2EE] dark:border-[#252A3D] bg-[#F8F7FB] dark:bg-[#0C0F1A] p-3 text-xs text-slate-700 dark:text-slate-300">
              <Lock className="w-4 h-4 shrink-0 mt-0.5 text-[#0F766E] dark:text-teal-300" />
              <span>{t.report.privacyShieldNote}</span>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                {t.report.reporterNameLabel} <span className="text-[#C81E3A]">*</span>
              </label>
              <input
                type="text"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder={t.report.reporterNamePlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {t.report.phoneLabel}
                </label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="08x-xxx-xxxx"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {t.report.lineLabel}
                </label>
                <input
                  type="text"
                  value={contactLine}
                  onChange={(e) => setContactLine(e.target.value)}
                  placeholder="LINE ID"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {t.report.emailLabel}
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="name@wu.ac.th"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {t.report.preferredLabel}
                </label>
                <select
                  value={preferredContact}
                  onChange={(e) => setPreferredContact(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
                >
                  <option value="phone">{t.report.phoneLabel}</option>
                  <option value="line">{t.report.lineLabel}</option>
                  <option value="email">{t.report.emailLabel}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                <Clock className="w-4 h-4 inline mr-1.5 text-[#5B3FA0] dark:text-[#C4B5FD]" />
                {t.report.contactHoursLabel}
              </label>
              <input
                type="text"
                value={contactHours}
                onChange={(e) => setContactHours(e.target.value)}
                placeholder={t.report.contactHoursPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
              />
            </div>

            {isKeeper && (
              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {t.report.verificationHintLabel}
                </label>
                <textarea
                  rows={2}
                  value={verificationHint}
                  onChange={(e) => setVerificationHint(e.target.value)}
                  placeholder={t.report.verificationHintPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
                />
              </div>
            )}

            <div className="pt-4 border-t border-[#E5E2EE] dark:border-[#252A3D] grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  <Radio className="w-4 h-4 inline mr-1.5 text-slate-500" />
                  {t.report.trackingLabel}
                </label>
                <select
                  value={trackingService}
                  onChange={(e) => setTrackingService(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm"
                >
                  {TRACKING_SERVICES.map((ts) => (
                    <option key={ts.id} value={ts.id}>
                      {locale === "th" ? ts.th : ts.en}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {t.report.trackingNoteLabel}
                </label>
                <input
                  type="text"
                  value={trackingNote}
                  onChange={(e) => setTrackingNote(e.target.value)}
                  disabled={trackingService === "none"}
                  placeholder={t.report.trackingNotePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm disabled:opacity-50"
                />
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.report.contactRequiredNote}
            </p>
          </div>
        )}

        {/* STEP 4: Passcode & Review */}
        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {t.report.step4Heading}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {t.report.step4Sub}
              </p>
            </div>

            <div className="rounded-xl border border-[#5B3FA0]/30 dark:border-[#A78BFA]/30 bg-[#F3EFFB] dark:bg-[#1A1F33] p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#5B3FA0] dark:text-[#C4B5FD]">
                <KeyRound className="w-4 h-4" />
                <span>{t.report.managePinTitle}</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.report.managePinLabel} <span className="text-[#C81E3A]">*</span>
                </label>
                <div className="relative max-w-sm">
                  <input
                    type={showPin ? "text" : "password"}
                    value={managePin}
                    onChange={(e) => setManagePin(e.target.value)}
                    maxLength={20}
                    placeholder={t.report.managePinPlaceholder}
                    className="w-full pl-3.5 pr-11 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-white dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40 focus:border-[#5B3FA0]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((v) => !v)}
                    aria-label={showPin ? "Hide passcode" : "Show passcode"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                  >
                    {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300">
                {t.report.managePinHelp}
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-[#F8F7FB] dark:bg-[#0C0F1A] p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <CheckCircle2 className="w-4 h-4 text-[#0F766E] dark:text-teal-300" />
                <span>{t.report.reviewTitle}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">
                    {t.report.reviewType}:{" "}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {isFound ? t.badges.found : t.badges.lost}
                  </span>
                </div>
                <div>
                  <Calendar className="w-3.5 h-3.5 inline mr-1 text-slate-400" />
                  <span className="text-slate-500 dark:text-slate-400">
                    {t.report.reviewDate}:{" "}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {eventDate}
                  </span>
                </div>
                {isFound && (
                  <div className="sm:col-span-2">
                    <span className="text-slate-500 dark:text-slate-400">
                      {t.report.reviewCustody}:{" "}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {isKeeper
                        ? t.badges.keptWithFinder
                        : `${t.badges.depositedAtUnit} (${depositUnit})`}
                    </span>
                  </div>
                )}
                <div className="sm:col-span-2">
                  <span className="text-slate-500 dark:text-slate-400">
                    {t.report.titleLabel}:{" "}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {title}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500 dark:text-slate-400">
                    {t.report.zoneLabel}:{" "}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {zone === "other"
                      ? customZone.trim()
                      : currentZoneObj
                        ? locale === "th"
                          ? currentZoneObj.th
                          : currentZoneObj.en
                        : zone}
                    {location.trim() ? `, ${location.trim()}` : ""}
                  </span>
                </div>
                <div>
                  <ImagePlus className="w-3.5 h-3.5 inline mr-1 text-slate-400" />
                  <span className="text-slate-500 dark:text-slate-400">
                    {t.report.reviewPhotos}:{" "}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {images.length} {t.report.photosCountUnit}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">
                    {t.report.reviewTracker}:{" "}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {getTrackingLabel(trackingService, locale)}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500 dark:text-slate-400">
                    {t.report.reviewCategories}:{" "}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {selectedCategories.map((id) => getSubCategoryLabel(id, locale)).join(", ")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-5 rounded-lg border border-[#C81E3A]/30 bg-[#C81E3A]/10 px-4 py-2.5 text-sm text-[#C81E3A] dark:text-rose-300 font-medium">
            {error}
          </div>
        )}

        <div className="mt-7 pt-5 border-t border-[#E5E2EE] dark:border-[#252A3D] flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold border border-[#D8D3E6] dark:border-[#323852] text-slate-700 dark:text-slate-200 hover:bg-[#F3F1F8] dark:hover:bg-[#1A1F33] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              {t.report.backBtn}
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#5B3FA0] hover:bg-[#4C328B] text-white cursor-pointer"
            >
              {t.report.nextBtn}
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handlePublish()}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#0F766E] hover:bg-[#0D625C] disabled:opacity-60 text-white cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t.report.publishing}
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  {t.report.publishBtn}
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {blurTargetIndex !== null && images[blurTargetIndex] && (
        <PrivacyBlurModal
          imageUrl={images[blurTargetIndex]}
          locale={locale}
          onClose={() => setBlurTargetIndex(null)}
          onSave={(newUrl) => {
            setImages((prev) =>
              prev.map((u, i) => (i === blurTargetIndex ? newUrl : u))
            );
            setBlurTargetIndex(null);
          }}
        />
      )}
    </div>
  );
}
