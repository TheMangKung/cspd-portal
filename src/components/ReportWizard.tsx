"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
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
  ShieldAlert,
  Trash2,
  Upload,
} from "lucide-react";
import { SITE_CONFIG, type Locale } from "@/config/site";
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
          throw new Error(data.error || "Failed to upload image.");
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
    if (currentStep === 2) {
      if (!title.trim() || !description.trim() || !eventDate) {
        return t.report.validationRequired;
      }
      if (!isFound && !location.trim()) {
        return t.report.validationRequired;
      }
      if (isDeposited && !depositUnit.trim()) {
        return t.report.validationDepositUnitRequired;
      }
    }
    if (currentStep === 3) {
      if (images.length === 0) {
        return t.report.validationPhotoRequired;
      }
    }
    if (currentStep === 4) {
      if (selectedCategories.length === 0) {
        return t.report.validationCategoryRequired;
      }
    }
    if (currentStep === 5) {
      if (
        !reporterName.trim() ||
        (!contactPhone.trim() && !contactLine.trim() && !contactEmail.trim())
      ) {
        return t.report.validationContactRequired;
      }
    }
    if (currentStep === 6) {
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
    setStep((s) => Math.min(6, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goBack = () => {
    setError("");
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePublish = async () => {
    for (let s = 2; s <= 6; s++) {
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
          zone,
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

  const progressPct = Math.round((step / 6) * 100);
  const currentZoneObj = SITE_CONFIG.defaultZones.find((z) => z.id === zone);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          {t.report.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {t.report.subtitle}
        </p>
      </div>

      {/* Stepper Bar */}
      <div className="mb-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-4 sm:p-5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 mb-3">
          <span>
            {t.report.stepOf} {step} / 6 — {t.report.steps[step - 1]}
          </span>
          <span className="text-blue-600 dark:text-blue-400 tabular-nums">{progressPct}%</span>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mb-4">
          <div
            className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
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
                className={`flex flex-col items-center text-center gap-1.5 py-1.5 px-1 rounded-lg transition-colors ${
                  num < step
                    ? "cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/60"
                    : "cursor-default"
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center border ${
                    done
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : active
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "bg-slate-100 dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-500"
                  }`}
                >
                  {done ? <Check className="w-3.5 h-3.5" /> : num}
                </div>
                <span
                  className={`hidden md:block text-[11px] leading-tight ${
                    active
                      ? "font-semibold text-blue-600 dark:text-blue-400"
                      : done
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-slate-500 dark:text-slate-500"
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Step Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-5 sm:p-8 shadow-sm">
        {/* STEP 1: Type + Found Custody Mode */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {t.report.step1Heading}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {t.report.step1Sub}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => {
                  setType("found");
                  if (custodyMode === "none") setCustodyMode("keeper");
                }}
                className={`text-left p-6 rounded-2xl border-2 transition-all cursor-pointer ${
                  type === "found"
                    ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30 shadow-sm"
                    : "border-slate-200 dark:border-slate-800 hover:border-emerald-400/60"
                }`}
              >
                <div className="text-4xl mb-3">🤝</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white">
                  {t.report.foundCardTitle}
                </div>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  {t.report.foundCardDesc}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setType("lost")}
                className={`text-left p-6 rounded-2xl border-2 transition-all cursor-pointer ${
                  type === "lost"
                    ? "border-rose-500 bg-rose-50/70 dark:bg-rose-950/30 shadow-sm"
                    : "border-slate-200 dark:border-slate-800 hover:border-rose-400/60"
                }`}
              >
                <div className="text-4xl mb-3">😢</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white">
                  {t.report.lostCardTitle}
                </div>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  {t.report.lostCardDesc}
                </p>
              </button>
            </div>

            {/* Custody Mode Picker for Found Items */}
            {isFound && (
              <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t.report.custodyTitle}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <button
                    type="button"
                    onClick={() => setCustodyMode("keeper")}
                    className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer flex items-start gap-3 ${
                      custodyMode === "keeper"
                        ? "border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/25"
                        : "border-slate-200 dark:border-slate-800 hover:border-emerald-400/50"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-lg bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
                      <Hand className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {t.report.custodyKeeperTitle}
                      </div>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {t.report.custodyKeeperDesc}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCustodyMode("deposited")}
                    className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer flex items-start gap-3 ${
                      custodyMode === "deposited"
                        ? "border-blue-500 bg-blue-50/60 dark:bg-blue-950/25"
                        : "border-slate-200 dark:border-slate-800 hover:border-blue-400/50"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-lg bg-blue-600/15 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0 mt-0.5">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {t.report.custodyDepositedTitle}
                      </div>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {t.report.custodyDepositedDesc}
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: Item Details & Custody-Specific Fields */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {t.report.step2Heading}
              </h2>
            </div>

            {isKeeper && (
              <div className="rounded-xl border border-emerald-300/80 dark:border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/25 p-4 flex items-start gap-3 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
                <Lock className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                <span>{t.report.keeperPrivacyNotice}</span>
              </div>
            )}

            {isDeposited && (
              <div className="rounded-xl border border-blue-300 dark:border-blue-500/45 bg-blue-50/70 dark:bg-blue-950/25 p-4 space-y-3">
                <div>
                  <label className="block text-sm font-bold text-blue-900 dark:text-blue-200 mb-1.5">
                    <Building2 className="w-4 h-4 inline mr-1.5" />
                    {t.report.depositUnitLabel}{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={depositUnit}
                    onChange={(e) => setDepositUnit(e.target.value)}
                    placeholder={t.report.depositUnitPlaceholder}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-300 dark:border-blue-500/50 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t.report.deskRefOptionalLabel}
                  </label>
                  <input
                    type="text"
                    value={deskReference}
                    onChange={(e) => setDeskReference(e.target.value)}
                    placeholder={t.report.deskRefOptionalPlaceholder}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                {t.report.titleLabel} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  isFound
                    ? t.report.titlePlaceholderFound
                    : t.report.titlePlaceholderLost
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                {t.report.descLabel} <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  isFound
                    ? t.report.descPlaceholderFound
                    : t.report.descPlaceholderLost
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  {t.report.zoneLabel}
                </label>
                <select
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {SITE_CONFIG.defaultZones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {locale === "th" ? z.th : z.en}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  {isFound ? t.report.dateFoundLabel : t.report.dateLostLabel}{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="date"
                      max={todayIso}
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setEventDate(todayIso)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:border-blue-500 text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
                  >
                    {t.report.todayBtn}
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                {isFound
                  ? t.report.locationLabelFoundOptional
                  : t.report.locationLabelLost}{" "}
                {!isFound && <span className="text-rose-500">*</span>}
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={
                  isFound
                    ? t.report.locationPlaceholderFound
                    : t.report.locationPlaceholderLost
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        )}

        {/* STEP 3: Mandatory Photo Upload + Built-in Privacy Blur Tool */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {t.report.step3Heading}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {t.report.step3Sub}
              </p>
            </div>

            <div className="rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50/80 dark:bg-amber-950/25 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-sm">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{t.report.privacyWarningTitle}</span>
              </div>
              <ul className="list-disc pl-5 text-xs sm:text-sm text-amber-900/90 dark:text-amber-200/90 space-y-1">
                {t.report.privacyWarningItems.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <div className="pt-2 border-t border-amber-300/60 dark:border-amber-500/30 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300 font-medium">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{t.report.deskDocWarning}</span>
              </div>
            </div>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                void handleFiles(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`rounded-2xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer ${
                images.length >= MAX_IMAGES
                  ? "border-slate-300 dark:border-slate-700 opacity-60 pointer-events-none"
                  : "border-blue-400/60 dark:border-blue-500/40 bg-blue-50/40 dark:bg-blue-950/15 hover:border-blue-500"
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
                <div className="flex flex-col items-center gap-2 text-blue-600 dark:text-blue-400">
                  <Loader2 className="w-8 h-8 animate-spin" />
                  <p className="text-sm font-semibold">{t.report.uploading}</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {t.report.uploadDropTitle}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.report.uploadDropSub} ({images.length} / {MAX_IMAGES})
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-blue-200 dark:border-blue-500/30 bg-blue-50/60 dark:bg-blue-950/20 p-3.5 text-xs text-slate-700 dark:text-slate-300">
              <EyeOff className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-900 dark:text-white">
                  {t.report.blurToolTitle}:{" "}
                </span>
                {t.report.blurToolDesc}
              </div>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {images.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-100 dark:bg-slate-900 flex flex-col"
                  >
                    <div className="aspect-[16/10] bg-slate-950 relative">
                      <img src={url} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-2.5 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setBlurTargetIndex(idx)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 cursor-pointer"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        {t.report.openBlurTool}
                      </button>
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                        aria-label="Remove image"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 4: 8 Collapsible Categories */}
        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {t.report.step4Heading}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {t.report.step4Sub}
              </p>
            </div>

            {selectedCategories.length > 0 && (
              <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/25 border border-blue-200 dark:border-blue-500/30">
                {selectedCategories.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleCategory(id)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-600 text-white cursor-pointer"
                  >
                    <span>{getSubCategoryLabel(id, locale)}</span>
                    <span>×</span>
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-2.5">
              {CATEGORY_GROUPS.map((group) => {
                const isOpen = Boolean(openGroups[group.id]);
                const selectedInGroup = group.items.filter((i) =>
                  selectedCategories.includes(i.id)
                ).length;

                return (
                  <div
                    key={group.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.id)}
                      className="w-full px-4 py-3 flex items-center justify-between bg-slate-50 dark:bg-slate-900/70 hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-white">
                        <span>{group.emoji}</span>
                        <span>{locale === "th" ? group.th : group.en}</span>
                        {selectedInGroup > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-xs bg-blue-600 text-white">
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
                      <div className="p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {group.items.map((sub) => {
                          const checked = selectedCategories.includes(sub.id);
                          return (
                            <label
                              key={sub.id}
                              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-sm cursor-pointer transition-colors ${
                                checked
                                  ? "border-blue-500 bg-blue-50 dark:bg-blue-950/35 text-blue-700 dark:text-blue-200 font-medium"
                                  : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleCategory(sub.id)}
                                className="rounded border-slate-400 text-blue-600 focus:ring-blue-500"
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
        )}

        {/* STEP 5: Callback Contact + Hours + Verification Hint */}
        {step === 5 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {t.report.step5Heading}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {t.report.step5Sub}
              </p>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-300/70 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/20 p-3.5 text-xs text-emerald-900 dark:text-emerald-200">
              <Lock className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              <span>{t.report.privacyShieldNote}</span>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                {t.report.reporterNameLabel} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder={t.report.reporterNamePlaceholder}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  {t.report.phoneLabel}
                </label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="08x-xxx-xxxx"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  {t.report.lineLabel}
                </label>
                <input
                  type="text"
                  value={contactLine}
                  onChange={(e) => setContactLine(e.target.value)}
                  placeholder="@lineid"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  {t.report.emailLabel}
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  {t.report.preferredLabel}
                </label>
                <select
                  value={preferredContact}
                  onChange={(e) => setPreferredContact(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="phone">{t.report.phoneLabel}</option>
                  <option value="line">{t.report.lineLabel}</option>
                  <option value="email">{t.report.emailLabel}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                <Clock className="w-4 h-4 inline mr-1.5 text-blue-500" />
                {t.report.contactHoursLabel}
              </label>
              <input
                type="text"
                value={contactHours}
                onChange={(e) => setContactHours(e.target.value)}
                placeholder={t.report.contactHoursPlaceholder}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {isKeeper && (
              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  <ShieldAlert className="w-4 h-4 inline mr-1.5 text-amber-500" />
                  {t.report.verificationHintLabel}
                </label>
                <textarea
                  rows={2}
                  value={verificationHint}
                  onChange={(e) => setVerificationHint(e.target.value)}
                  placeholder={t.report.verificationHintPlaceholder}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.report.contactRequiredNote}
            </p>
          </div>
        )}

        {/* STEP 6: Case Passcode + Tracker + Final Review */}
        {step === 6 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {t.report.step6Heading}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {t.report.step6Sub}
              </p>
            </div>

            {/* User-Defined Case Passcode */}
            <div className="rounded-2xl border border-blue-300 dark:border-blue-500/40 bg-blue-50/70 dark:bg-blue-950/25 p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-blue-900 dark:text-blue-200">
                <KeyRound className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>{t.report.managePinTitle}</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.report.managePinLabel} <span className="text-rose-500">*</span>
                </label>
                <div className="relative max-w-sm">
                  <input
                    type={showPin ? "text" : "password"}
                    value={managePin}
                    onChange={(e) => setManagePin(e.target.value)}
                    maxLength={20}
                    placeholder={t.report.managePinPlaceholder}
                    className="w-full pl-4 pr-11 py-2.5 rounded-xl border border-blue-300 dark:border-blue-500/50 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.report.managePinHelp}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  <Radio className="w-4 h-4 inline mr-1.5 text-sky-500" />
                  {t.report.trackingLabel}
                </label>
                <select
                  value={trackingService}
                  onChange={(e) => setTrackingService(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {TRACKING_SERVICES.map((ts) => (
                    <option key={ts.id} value={ts.id}>
                      {locale === "th" ? ts.th : ts.en}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  {t.report.trackingNoteLabel}
                </label>
                <input
                  type="text"
                  value={trackingNote}
                  onChange={(e) => setTrackingNote(e.target.value)}
                  disabled={trackingService === "none"}
                  placeholder={t.report.trackingNotePlaceholder}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-white text-sm disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Final Review Card */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>{t.report.reviewTitle}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Type: </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {isFound ? t.badges.found : t.badges.lost}
                  </span>
                </div>
                <div>
                  <Calendar className="w-3.5 h-3.5 inline mr-1 text-slate-400" />
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {eventDate}
                  </span>
                </div>
                {isFound && (
                  <div className="sm:col-span-2">
                    <span className="text-slate-500 dark:text-slate-400">Custody: </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {isKeeper
                        ? t.badges.keptWithFinder
                        : `${t.badges.depositedAtUnit} — ${depositUnit}`}
                    </span>
                  </div>
                )}
                <div className="sm:col-span-2">
                  <span className="text-slate-500 dark:text-slate-400">{t.report.titleLabel}: </span>
                  <span className="font-semibold text-slate-900 dark:text-white">{title}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500 dark:text-slate-400">{t.report.zoneLabel}: </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {currentZoneObj
                      ? locale === "th"
                        ? currentZoneObj.th
                        : currentZoneObj.en
                      : zone}
                    {location.trim() ? ` — ${location.trim()}` : ""}
                  </span>
                </div>
                <div>
                  <ImagePlus className="w-3.5 h-3.5 inline mr-1 text-slate-400" />
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {images.length} photo(s)
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Tracker: </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {getTrackingLabel(trackingService, locale)}
                  </span>
                </div>
                {contactHours.trim() && (
                  <div className="sm:col-span-2">
                    <Clock className="w-3.5 h-3.5 inline mr-1 text-slate-400" />
                    <span className="text-slate-500 dark:text-slate-400">
                      {t.item.contactHoursLabel}:{" "}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {contactHours}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Validation / Server Error */}
        {error && (
          <div className="mt-5 rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/35 px-4 py-3 text-sm text-rose-700 dark:text-rose-300 font-medium">
            {error}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              {t.report.backBtn}
            </button>
          ) : (
            <div />
          )}

          {step < 6 ? (
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-sm cursor-pointer"
            >
              {t.report.nextBtn}
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handlePublish()}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white shadow-sm cursor-pointer"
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

      {/* Privacy Blur Modal */}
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
