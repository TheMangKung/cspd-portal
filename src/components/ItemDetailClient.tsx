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
import { getSubCategoryLabel, getTrackingLabel } from "@/lib/categories";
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
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <Link
          href={`/lofo/${locale}/search`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#5B3FA0] dark:hover:text-[#C4B5FD]"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.item.backToSearch}
        </Link>

        <button
          type="button"
          onClick={() => void handleShare()}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#D8D3E6] dark:border-[#323852] bg-white dark:bg-[#141827] text-slate-700 dark:text-slate-200 hover:border-[#5B3FA0] cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#0F766E]" />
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

      {justCreated && (
        <div className="mb-6 rounded-xl border border-[#0F766E]/40 bg-[#0F766E]/10 p-4 flex items-center gap-3 text-sm text-[#0F766E] dark:text-teal-200">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{t.item.createdBanner}</span>
        </div>
      )}

      {manageNotice && (
        <div className="mb-6 rounded-xl border border-[#5B3FA0]/30 bg-[#F3EFFB] dark:bg-[#1A1F33] p-4 flex items-center justify-between gap-3 text-sm text-[#5B3FA0] dark:text-[#C4B5FD]">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{manageNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setManageNotice("")}
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {item.status === "returned" && (
        <div className="mb-6 rounded-xl border border-[#0F766E]/40 bg-[#0F766E]/10 p-5 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#0F766E] dark:text-teal-300 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#0F766E] dark:text-teal-200">
              {t.badges.returned}
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 mt-0.5">
              {item.handoverNote || t.item.returnedContactHidden}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Left column */}
        <div className="lg:col-span-7 space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              {item.status === "returned" ? (
                <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#0F766E] text-white">
                  {t.badges.returned}
                </span>
              ) : item.type === "lost" ? (
                <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#C81E3A] text-white">
                  {t.badges.lost}
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#0F766E] text-white">
                  {t.badges.found}
                </span>
              )}

              {isKeeper && item.status !== "returned" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium bg-amber-500/15 text-amber-800 dark:text-amber-300">
                  <Hand className="w-3 h-3" />
                  {t.badges.keptWithFinder}
                </span>
              )}

              {isDeposited && item.status !== "returned" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium bg-[#223B99] text-white">
                  <Building2 className="w-3 h-3" />
                  {t.badges.depositedAtUnit}
                </span>
              )}

              {hasTracking && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium bg-[#F3F1F8] dark:bg-[#1A1F33] text-slate-700 dark:text-slate-200 border border-[#E5E2EE] dark:border-[#252A3D]">
                  <Radio className="w-3 h-3" />
                  {t.badges.trackable}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-snug">
              {item.title}
            </h1>
          </div>

          {/* Image viewer */}
          <div className="space-y-3">
            {images.length > 0 ? (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="group relative w-full aspect-[16/10] rounded-xl overflow-hidden border border-[#E5E2EE] dark:border-[#252A3D] bg-slate-950 block cursor-zoom-in"
              >
                <img
                  src={images[activeImg]}
                  alt={item.title}
                  className="w-full h-full object-contain"
                />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-950/75 text-white">
                  <ZoomIn className="w-3.5 h-3.5" />
                  {t.item.clickToZoom}
                </span>
              </button>
            ) : (
              <div className="w-full aspect-[16/10] rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-[#F3F1F8] dark:bg-[#1A1F33] flex items-center justify-center text-slate-400">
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
                        ? "border-[#5B3FA0]"
                        : "border-[#E5E2EE] dark:border-[#252A3D] opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-2">
              {t.item.description}
            </h2>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
              {item.description}
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-[#F3EFFB] dark:bg-[#1A1F33] p-5">
            <div className="flex items-center gap-2 text-[#5B3FA0] dark:text-[#C4B5FD] font-bold text-sm mb-2.5">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{t.item.safetyTitle}</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {t.item.safetyTips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right column */}
        <div className="lg:col-span-5 space-y-4">
          {isKeeper && (
            <div className="rounded-xl border border-amber-300/70 dark:border-amber-500/35 bg-amber-50/70 dark:bg-amber-950/20 p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-800 dark:text-amber-300">
                <Hand className="w-4 h-4 shrink-0" />
                <span>{t.badges.keptWithFinder}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {t.item.keptPrivateBanner}
              </p>
              {item.verificationHint && (
                <div className="pt-2.5 border-t border-amber-300/60 dark:border-amber-500/25">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white mb-0.5">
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
            <div className="rounded-xl border border-[#223B99]/30 dark:border-indigo-500/40 bg-[#223B99]/5 dark:bg-indigo-950/20 p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#223B99] dark:text-indigo-300">
                <Building2 className="w-4 h-4 shrink-0" />
                <span>{t.item.depositedUnitLabel}</span>
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {item.depositUnit}
              </div>
              {item.deskReference && (
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  {t.item.deskRefLabel}: {item.deskReference}
                </div>
              )}
            </div>
          )}

          <div className="rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.item.detailsTitle}
            </h2>

            <dl className="space-y-3 text-sm">
              {item.zone && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#5B3FA0] dark:text-[#A78BFA] shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      {t.item.zoneLabel}
                    </dt>
                    <dd className="font-semibold text-slate-900 dark:text-white">
                      {zoneObj
                        ? locale === "th"
                          ? zoneObj.th
                          : zoneObj.en
                        : item.zone}
                    </dd>
                  </div>
                </div>
              )}

              {item.location && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      {item.type === "lost"
                        ? t.item.locationLabel
                        : t.item.locationFoundLabel}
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
                    {item.type === "lost" ? t.item.dateLabel : t.item.dateFoundLabel}
                  </dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">
                    {formatDate(item.eventDate, locale)}
                  </dd>
                </div>
              </div>
            </dl>

            {item.categories.length > 0 && (
              <div className="pt-3 border-t border-[#E5E2EE] dark:border-[#252A3D]">
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                  {t.item.categoriesLabel}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {item.categories.map((cat) => (
                    <span
                      key={cat}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-[#F3F1F8] dark:bg-[#1A1F33] text-slate-700 dark:text-slate-200 border border-[#E5E2EE] dark:border-[#252A3D]"
                    >
                      {getSubCategoryLabel(cat, locale)}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {hasTracking && (
            <div className="rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-5 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#5B3FA0] dark:text-[#C4B5FD]">
                <Radio className="w-4 h-4" />
                <span>{t.item.trackingLabel}</span>
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {getTrackingLabel(item.trackingService, locale)}
              </p>
              {item.trackingNote && (
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {item.trackingNote}
                </p>
              )}
            </div>
          )}

          {/* Protected contact card */}
          <div className="rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-5 space-y-4">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Lock className="w-4 h-4 text-[#5B3FA0] dark:text-[#A78BFA]" />
              <span>{t.item.contactSectionTitle}</span>
            </div>

            {item.status === "returned" ? (
              <div className="rounded-lg border border-[#0F766E]/30 bg-[#0F766E]/10 p-3.5 text-xs sm:text-sm text-[#0F766E] dark:text-teal-200 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{t.item.returnedContactHidden}</span>
              </div>
            ) : !contact ? (
              <>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t.item.contactProtectedDesc}
                </p>
                {item.maskedHint && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.item.contactChannelsHint}:{" "}
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {item.maskedHint}
                    </span>
                  </p>
                )}
                {item.contactHours && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#5B3FA0] dark:text-[#A78BFA] shrink-0" />
                    <span>
                      {t.item.contactHoursLabel}: {item.contactHours}
                    </span>
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => void openVerification()}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#5B3FA0] hover:bg-[#4C328B] text-white cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  {t.item.revealBtn}
                </button>
              </>
            ) : (
              <div className="space-y-2.5 rounded-lg border border-[#0F766E]/35 bg-[#0F766E]/5 dark:bg-teal-950/20 p-4 text-sm">
                <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                  <User className="w-4 h-4 text-slate-400" />
                  <span className="font-semibold">{contact.reporterName}</span>
                </div>

                {contact.phone && (
                  <a
                    href={`tel:${contact.phone}`}
                    className="flex items-center gap-2 text-[#5B3FA0] dark:text-[#C4B5FD] font-semibold hover:underline"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{contact.phone}</span>
                  </a>
                )}

                {contact.line && (
                  <div className="flex items-center gap-2 text-[#0F766E] dark:text-teal-300 font-semibold">
                    <MessageCircle className="w-4 h-4" />
                    <span>LINE: {contact.line}</span>
                  </div>
                )}

                {contact.email && (
                  <a
                    href={`mailto:${contact.email}`}
                    className="flex items-center gap-2 text-[#5B3FA0] dark:text-[#C4B5FD] font-medium hover:underline break-all"
                  >
                    <Mail className="w-4 h-4 shrink-0" />
                    <span>{contact.email}</span>
                  </a>
                )}

                {contact.contactHours && (
                  <div className="pt-2 border-t border-[#0F766E]/20 flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200">
                    <Clock className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                    <span>
                      {t.item.contactHoursLabel}: {contact.contactHours}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {item.hasManagePin && (
            <div className="rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-[#F8F7FB] dark:bg-[#141827] p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                <KeyRound className="w-4 h-4 text-[#5B3FA0] dark:text-[#A78BFA]" />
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
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border border-[#D8D3E6] dark:border-[#323852] bg-white dark:bg-[#0C0F1A] text-slate-800 dark:text-slate-200 hover:border-[#5B3FA0] cursor-pointer"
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

      {/* Verification modal */}
      {challengeOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <ShieldCheck className="w-5 h-5 text-[#5B3FA0] dark:text-[#A78BFA]" />
                <span>{t.item.verifyModalTitle}</span>
              </div>
              <button
                type="button"
                onClick={() => setChallengeOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-[#F3F1F8] dark:hover:bg-[#1A1F33] flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!challenge ? (
              <div className="py-8 flex justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-[#5B3FA0]" />
              </div>
            ) : (
              <>
                <p className="text-sm text-slate-700 dark:text-slate-200 font-medium">
                  {locale === "th" ? challenge.promptTh : challenge.promptEn}
                </p>

                <div className="grid grid-cols-4 gap-2">
                  {challenge.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedAns(opt)}
                      className={`py-2.5 rounded-lg text-base font-bold border transition-colors cursor-pointer ${
                        selectedAns === opt
                          ? "border-[#5B3FA0] bg-[#5B3FA0] text-white"
                          : "border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white hover:border-[#5B3FA0]"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                {verifyError && (
                  <p className="text-xs font-semibold text-[#C81E3A] dark:text-rose-400">
                    {verifyError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={selectedAns === null || verifying}
                  onClick={() => void submitVerification()}
                  className="w-full py-2.5 rounded-lg text-sm font-semibold bg-[#5B3FA0] hover:bg-[#4C328B] disabled:opacity-50 text-white flex items-center justify-center gap-2 cursor-pointer"
                >
                  {verifying && <Loader2 className="w-4 h-4 animate-spin" />}
                  {t.item.verifySubmit}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Self-manage modal */}
      {manageOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <KeyRound className="w-5 h-5 text-[#5B3FA0] dark:text-[#A78BFA]" />
                <span>{t.item.manageModalTitle}</span>
              </div>
              <button
                type="button"
                onClick={() => setManageOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-[#F3F1F8] dark:hover:bg-[#1A1F33] flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.item.managePinInput}
              </label>
              <input
                type="password"
                value={managePin}
                onChange={(e) => setManagePin(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#5B3FA0]/40"
              />
            </div>

            {item.status !== "returned" && (
              <textarea
                rows={2}
                value={handoverNoteInput}
                onChange={(e) => setHandoverNoteInput(e.target.value)}
                placeholder={t.item.manageHandoverPlaceholder}
                className="w-full px-3.5 py-2 rounded-lg border border-[#D8D3E6] dark:border-[#323852] bg-[#F8F7FB] dark:bg-[#0C0F1A] text-slate-900 dark:text-white text-sm"
              />
            )}

            {manageError && (
              <p className="text-xs font-semibold text-[#C81E3A] dark:text-rose-400">
                {manageError}
              </p>
            )}

            {item.status !== "returned" ? (
              <button
                type="button"
                disabled={managing}
                onClick={() => void submitManageCase("close")}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold bg-[#0F766E] hover:bg-[#0D625C] disabled:opacity-60 text-white cursor-pointer"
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
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold bg-[#5B3FA0] hover:bg-[#4C328B] disabled:opacity-60 text-white cursor-pointer"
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
      )}

      {lightboxOpen && images.length > 0 && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4 cursor-zoom-out"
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
            className="max-w-full max-h-[88vh] rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
