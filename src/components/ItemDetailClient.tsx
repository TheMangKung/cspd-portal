"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Hand,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Radio,
  RotateCcw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  User,
  X,
  ZoomIn,
} from "lucide-react";
import { SITE_CONFIG, type Locale } from "@/config/site";
import {
  getSubCategoryEmoji,
  getSubCategoryLabel,
  getTrackingLabel,
} from "@/lib/categories";
import type { PublicItemRecord } from "@/lib/db";
import { getDictionary } from "@/lib/i18n";

interface ChallengeData {
  token: string;
  promptTh: string;
  promptEn: string;
  options: number[];
}

interface RevealedContact {
  reporterName: string;
  phone: string;
  line: string;
  email: string;
  contactHours: string;
  preferredContact: string;
}

function formatDate(isoDate: string, locale: Locale): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  return locale === "th" ? `${d}/${m}/${Number(y) + 543}` : `${d}/${m}/${y}`;
}

export function ItemDetailClient({
  item: initialItem,
  locale,
  justCreated,
}: {
  item: PublicItemRecord;
  locale: Locale;
  justCreated?: boolean;
}) {
  const t = getDictionary(locale);
  const [item, setItem] = useState<PublicItemRecord>(initialItem);
  const [activeImg, setActiveImg] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const [challengeOpen, setChallengeOpen] = useState(false);
  const [challenge, setChallenge] = useState<ChallengeData | null>(null);
  const [selectedAns, setSelectedAns] = useState<number | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const [contact, setContact] = useState<RevealedContact | null>(null);

  // Reporter self-manage modal (Close / Reopen with user-defined passcode)
  const [manageOpen, setManageOpen] = useState(false);
  const [managePin, setManagePin] = useState("");
  const [handoverNoteInput, setHandoverNoteInput] = useState(item.handoverNote || "");
  const [managing, setManaging] = useState(false);
  const [manageError, setManageError] = useState("");
  const [manageNotice, setManageNotice] = useState("");

  const images = item.images;
  const zoneObj = SITE_CONFIG.defaultZones.find((z) => z.id === item.zone);
  const hasTracking = item.trackingService && item.trackingService !== "none";
  const isKeeper = item.type === "found" && item.custodyMode === "keeper";
  const isDeposited = item.type === "found" && item.custodyMode === "deposited";

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const openVerification = async () => {
    setVerifyError("");
    setSelectedAns(null);
    setChallengeOpen(true);
    setChallenge(null);
    const res = await fetch("/api/verify-challenge");
    const json = (await res.json()) as ChallengeData;
    setChallenge(json);
  };

  const submitVerification = async () => {
    if (!challenge || selectedAns === null) return;
    setVerifying(true);
    setVerifyError("");
    try {
      const res = await fetch(`/api/items/${item.slug}/reveal`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: challenge.token, answer: selectedAns }),
      });
      const json = await res.json();
      if (res.status === 410) {
        setVerifyError(t.item.returnedContactHidden);
        setChallengeOpen(false);
        return;
      }
      if (!res.ok) {
        setVerifyError(t.item.verifyWrong);
        const nextRes = await fetch("/api/verify-challenge");
        setChallenge((await nextRes.json()) as ChallengeData);
        setSelectedAns(null);
        return;
      }
      setContact(json.contact as RevealedContact);
      setChallengeOpen(false);
    } finally {
      setVerifying(false);
    }
  };

  const submitManageCase = async (action: "close" | "reopen") => {
    if (!managePin.trim()) {
      setManageError(t.item.manageWrongPin);
      return;
    }
    setManaging(true);
    setManageError("");
    try {
      const res = await fetch(`/api/items/${item.slug}/manage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pin: managePin.trim(),
          action,
          handoverNote: action === "close" ? handoverNoteInput.trim() : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setManageError(t.item.manageWrongPin);
        return;
      }
      setItem(json.item as PublicItemRecord);
      if (action === "close") {
        setContact(null);
        setManageNotice(t.item.manageSuccessClosed);
      } else {
        setManageNotice(t.item.manageSuccessReopened);
      }
      setManagePin("");
      setManageOpen(false);
    } finally {
      setManaging(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <Link
          href={`/lofo/${locale}/search`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.item.backToSearch}
        </Link>

        <button
          type="button"
          onClick={() => void handleShare()}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-500 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-500" />
              <span>{t.item.copied}</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5" />
              <span>{t.item.share}</span>
            </>
          )}
        </button>
      </div>

      {/* Created confirmation toast */}
      {justCreated && (
        <div className="mb-6 rounded-2xl border border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/30 p-4 flex items-center gap-3 text-sm text-emerald-900 dark:text-emerald-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            {locale === "th"
              ? "เผยแพร่ประกาศเรียบร้อยแล้ว! คุณสามารถใช้รหัสที่ตั้งไว้กดเปิด/ปิดเคสได้จากปุ่มด้านล่างขวาเมื่อส่งคืนสำเร็จ"
              : "Your report is now live! Use the passcode you set to close or reopen this case anytime."}
          </span>
        </div>
      )}

      {/* Manage action notice */}
      {manageNotice && (
        <div className="mb-6 rounded-2xl border border-blue-300 dark:border-blue-500/40 bg-blue-50 dark:bg-blue-950/30 p-4 flex items-center justify-between gap-3 text-sm text-blue-900 dark:text-blue-200">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
            <span>{manageNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setManageNotice("")}
            className="text-blue-500 hover:text-blue-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Returned Banner */}
      {item.status === "returned" && (
        <div className="mb-6 rounded-2xl border border-emerald-400/60 bg-emerald-50 dark:bg-emerald-950/35 p-5 flex items-start gap-3.5">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-bold text-emerald-900 dark:text-emerald-200">
              {t.item.returnedBannerTitle}
            </h2>
            <p className="text-sm text-emerald-800/90 dark:text-emerald-300/90 mt-0.5">
              {item.handoverNote || t.item.returnedBannerDesc}
            </p>
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Left: Images + Description + Safety */}
        <div className="lg:col-span-7 space-y-6">
          {/* Status + Title */}
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              {item.status === "returned" ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white">
                  {t.badges.returned}
                </span>
              ) : item.type === "lost" ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-600 text-white">
                  {t.badges.lost}
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white">
                  {t.badges.found}
                </span>
              )}

              {isKeeper && item.status !== "returned" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35">
                  <Hand className="w-3 h-3" />
                  {t.badges.keptWithFinder}
                </span>
              )}

              {isDeposited && item.status !== "returned" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/35">
                  <Building2 className="w-3 h-3" />
                  {t.badges.depositedAtUnit}
                </span>
              )}

              {hasTracking && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30">
                  <Radio className="w-3 h-3" />
                  {t.badges.trackable}
                </span>
              )}

              <span className="text-xs text-slate-500 dark:text-slate-400">
                {t.item.postedOn} {formatDate(item.createdAt.slice(0, 10), locale)}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-snug">
              {item.title}
            </h1>
          </div>

          {/* Image Viewer */}
          <div className="space-y-3">
            {images.length > 0 ? (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="group relative w-full aspect-[16/10] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 block cursor-zoom-in"
              >
                <img
                  src={images[activeImg]}
                  alt={item.title}
                  className="w-full h-full object-contain"
                />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-950/75 text-white border border-white/15">
                  <ZoomIn className="w-3.5 h-3.5" />
                  {t.item.clickToZoom}
                </span>
              </button>
            ) : (
              <div className="w-full aspect-[16/10] rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900/70 flex items-center justify-center text-slate-500">
                <Package className="w-12 h-12" />
              </div>
            )}

            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((url, idx) => (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    onClick={() => setActiveImg(idx)}
                    className={`w-20 h-14 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                      idx === activeImg
                        ? "border-blue-500"
                        : "border-slate-300 dark:border-slate-700 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-2.5">
              {t.item.description}
            </h2>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
              {item.description}
            </p>
          </div>

          {/* Safety Tips */}
          <div className="rounded-2xl border border-amber-300/70 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-950/20 p-5 sm:p-6">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-sm mb-3">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{t.item.safetyTitle}</span>
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
              {t.item.safetyTips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: Custody Status, Details, Callback Contact & Self-Manage */}
        <div className="lg:col-span-5 space-y-5">
          {/* Custody Status Card for Found Items */}
          {isKeeper && (
            <div className="rounded-2xl border border-amber-300/80 dark:border-amber-500/35 bg-amber-50/70 dark:bg-amber-950/20 p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-800 dark:text-amber-300">
                <Hand className="w-4 h-4 shrink-0" />
                <span>{t.item.keeperStatusTitle}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {t.item.keeperStatusDesc}
              </p>
              {item.verificationHint && (
                <div className="pt-2.5 border-t border-amber-300/60 dark:border-amber-500/25">
                  <div className="text-xs font-bold text-slate-900 dark:text-white mb-1">
                    {t.item.verificationHintTitle}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                    {item.verificationHint}
                  </p>
                </div>
              )}
            </div>
          )}

          {isDeposited && (
            <div className="rounded-2xl border border-blue-300/80 dark:border-blue-500/40 bg-blue-50/70 dark:bg-blue-950/25 p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-blue-800 dark:text-blue-300">
                <Building2 className="w-4 h-4 shrink-0" />
                <span>{t.item.depositedStatusTitle}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {t.item.depositedStatusDesc}
              </p>
              <div className="rounded-xl bg-white/80 dark:bg-slate-900/80 border border-blue-200 dark:border-blue-500/30 p-3">
                <div className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                  {t.item.depositUnitLabel}
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                  {item.depositUnit}
                </div>
                {item.deskReference && (
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    {t.item.deskRef}: {item.deskReference}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Area & Date Card */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.item.details}
            </h2>

            <dl className="space-y-3 text-sm">
              {zoneObj && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      {t.item.zone}
                    </dt>
                    <dd className="font-semibold text-slate-900 dark:text-white">
                      {locale === "th" ? zoneObj.th : zoneObj.en}
                    </dd>
                  </div>
                </div>
              )}

              {item.location && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      {t.item.location}
                    </dt>
                    <dd className="font-medium text-slate-800 dark:text-slate-200">
                      {item.location}
                    </dd>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">
                    {item.type === "lost" ? t.item.eventDateLost : t.item.eventDateFound}
                  </dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">
                    {formatDate(item.eventDate, locale)}
                  </dd>
                </div>
              </div>
            </dl>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                {t.item.categories}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.categories.map((cat) => (
                  <span
                    key={cat}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
                  >
                    <span>{getSubCategoryEmoji(cat)}</span>
                    <span>{getSubCategoryLabel(cat, locale)}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Electronic Tracking Block */}
          {hasTracking && (
            <div className="rounded-2xl border border-sky-300/70 dark:border-sky-500/35 bg-sky-50/70 dark:bg-sky-950/25 p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-sky-800 dark:text-sky-300">
                <Radio className="w-4 h-4" />
                <span>{t.item.trackingSection}</span>
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.item.trackingService}: {getTrackingLabel(item.trackingService, locale)}
              </p>
              {item.trackingNote && (
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  {item.trackingNote}
                </p>
              )}
            </div>
          )}

          {/* Privacy-Protected Callback Contact Card */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Lock className="w-4 h-4 text-amber-500" />
              <span>{t.item.contactTitle}</span>
            </div>

            {item.status === "returned" ? (
              <div className="rounded-xl border border-emerald-300/60 dark:border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/20 p-4 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{t.item.returnedContactHidden}</span>
              </div>
            ) : !contact ? (
              <>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t.item.contactProtectedDesc}
                </p>
                {item.maskedHint && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {locale === "th" ? "ช่องทางที่มี: " : "Available channels: "}
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {item.maskedHint}
                    </span>
                  </p>
                )}
                {item.contactHours && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    <span>
                      {t.item.contactHoursLabel}: {item.contactHours}
                    </span>
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => void openVerification()}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-sm cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  {t.item.revealBtn}
                </button>
              </>
            ) : (
              <div className="space-y-3 rounded-xl border border-emerald-300/70 dark:border-emerald-500/35 bg-emerald-50/60 dark:bg-emerald-950/25 p-4 text-sm">
                <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  {t.item.revealedTitle}
                </div>

                <div className="flex items-center gap-2.5 text-slate-900 dark:text-white">
                  <User className="w-4 h-4 text-slate-400" />
                  <span className="font-semibold">{contact.reporterName}</span>
                </div>

                {contact.phone && (
                  <a
                    href={`tel:${contact.phone}`}
                    className="flex items-center gap-2.5 text-blue-700 dark:text-blue-300 font-semibold hover:underline"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{contact.phone}</span>
                  </a>
                )}

                {contact.line && (
                  <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-300 font-semibold">
                    <MessageCircle className="w-4 h-4" />
                    <span>LINE: {contact.line}</span>
                  </div>
                )}

                {contact.email && (
                  <a
                    href={`mailto:${contact.email}`}
                    className="flex items-center gap-2.5 text-blue-700 dark:text-blue-300 font-medium hover:underline break-all"
                  >
                    <Mail className="w-4 h-4 shrink-0" />
                    <span>{contact.email}</span>
                  </a>
                )}

                {contact.contactHours && (
                  <div className="pt-2 border-t border-emerald-300/50 dark:border-emerald-500/25 flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200">
                    <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>
                      {t.item.contactHoursLabel}: {contact.contactHours}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Reporter Self-Manage Case Card */}
          {item.hasManagePin && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                <KeyRound className="w-4 h-4 text-blue-500" />
                <span>{t.item.manageCaseBtn}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t.item.manageCaseDesc}
              </p>
              <button
                type="button"
                onClick={() => {
                  setManageError("");
                  setManagePin("");
                  setManageOpen(true);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-blue-500 cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                {item.status === "returned"
                  ? t.item.manageReopenBtn
                  : t.item.manageCloseBtn}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Anti-Bot Verification Modal */}
      {challengeOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <ShieldCheck className="w-5 h-5 text-blue-500" />
                <span>{t.item.verifyModalTitle}</span>
              </div>
              <button
                type="button"
                onClick={() => setChallengeOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!challenge ? (
              <div className="py-8 flex justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
              </div>
            ) : (
              <>
                <p className="text-sm text-slate-700 dark:text-slate-200 font-medium">
                  {locale === "th" ? challenge.promptTh : challenge.promptEn}
                </p>

                <div className="grid grid-cols-4 gap-2.5">
                  {challenge.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedAns(opt)}
                      className={`py-3 rounded-xl text-base font-bold border-2 transition-all cursor-pointer ${
                        selectedAns === opt
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white hover:border-blue-400"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                {verifyError && (
                  <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {verifyError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={selectedAns === null || verifying}
                  onClick={() => void submitVerification()}
                  className="w-full py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white flex items-center justify-center gap-2 cursor-pointer"
                >
                  {verifying && <Loader2 className="w-4 h-4 animate-spin" />}
                  {t.item.verifySubmit}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Reporter Self-Manage (Close / Reopen) Modal */}
      {manageOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <KeyRound className="w-5 h-5 text-blue-500" />
                <span>{t.item.manageModalTitle}</span>
              </div>
              <button
                type="button"
                onClick={() => setManageOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t.item.managePinInput}
              </label>
              <input
                type="password"
                value={managePin}
                onChange={(e) => setManagePin(e.target.value)}
                placeholder="••••"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {item.status !== "returned" && (
              <div>
                <textarea
                  rows={2}
                  value={handoverNoteInput}
                  onChange={(e) => setHandoverNoteInput(e.target.value)}
                  placeholder={t.item.manageHandoverPlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                />
              </div>
            )}

            {manageError && (
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                {manageError}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              {item.status !== "returned" ? (
                <button
                  type="button"
                  disabled={managing}
                  onClick={() => void submitManageCase("close")}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white cursor-pointer"
                >
                  {managing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  {t.item.manageCloseBtn}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={managing}
                  onClick={() => void submitManageCase("reopen")}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white cursor-pointer"
                >
                  {managing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RotateCcw className="w-4 h-4" />
                  )}
                  {t.item.manageReopenBtn}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Full-Size Lightbox */}
      {lightboxOpen && images.length > 0 && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/92 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-slate-900 text-white border border-slate-700 flex items-center justify-center cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={images[activeImg]}
            alt={item.title}
            className="max-w-full max-h-[88vh] rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
