"use client";

import React, { useEffect, useRef, useState } from "react";
import { RotateCcw, Save, ShieldAlert, X } from "lucide-react";
import type { Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function PrivacyBlurModal({
  imageUrl,
  locale,
  onClose,
  onSave,
}: {
  imageUrl: string;
  locale: Locale;
  onClose: () => void;
  onSave: (newUrl: string) => void;
}) {
  const t = getDictionary(locale);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [rects, setRects] = useState<Rect[]>([]);
  const [draft, setDraft] = useState<Rect | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const startPtRef = useRef<{ x: number; y: number } | null>(null);

  const renderCanvas = (boxes: Rect[], currentDraft: Rect | null) => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    // Apply strong pixelation mosaic on each confirmed blur box
    const pixelateBox = (r: Rect) => {
      const rx = Math.max(0, Math.round(r.w >= 0 ? r.x : r.x + r.w));
      const ry = Math.max(0, Math.round(r.h >= 0 ? r.y : r.y + r.h));
      const rw = Math.min(canvas.width - rx, Math.round(Math.abs(r.w)));
      const rh = Math.min(canvas.height - ry, Math.round(Math.abs(r.h)));
      if (rw < 4 || rh < 4) return;

      const blockSize = Math.max(10, Math.round(Math.min(canvas.width, canvas.height) / 42));
      const off = document.createElement("canvas");
      const sw = Math.max(2, Math.round(rw / blockSize));
      const sh = Math.max(2, Math.round(rh / blockSize));
      off.width = sw;
      off.height = sh;
      const octx = off.getContext("2d");
      if (!octx) return;
      octx.drawImage(canvas, rx, ry, rw, rh, 0, 0, sw, sh);

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0, sw, sh, rx, ry, rw, rh);
      ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
      ctx.fillRect(rx, ry, rw, rh);
      ctx.restore();
    };

    for (const r of boxes) {
      pixelateBox(r);
    }

    if (currentDraft) {
      const rx = currentDraft.w >= 0 ? currentDraft.x : currentDraft.x + currentDraft.w;
      const ry = currentDraft.h >= 0 ? currentDraft.y : currentDraft.y + currentDraft.h;
      const rw = Math.abs(currentDraft.w);
      const rh = Math.abs(currentDraft.h);
      ctx.save();
      ctx.fillStyle = "rgba(59, 130, 246, 0.25)";
      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.restore();
    }
  };

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgRef.current = img;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const maxDim = 1100;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 800, img.naturalHeight || 600));
      canvas.width = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
      canvas.height = Math.max(1, Math.round((img.naturalHeight || 600) * scale));
      renderCanvas([], null);
    };
    img.onerror = () => setError("Unable to load image for editing.");
    img.src = imageUrl;
  }, [imageUrl]);

  useEffect(() => {
    renderCanvas(rects, draft);
  }, [rects, draft]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const bounds = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - bounds.left) / bounds.width) * canvas.width,
      y: ((e.clientY - bounds.top) / bounds.height) * canvas.height,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    startPtRef.current = pt;
    setDraft({ x: pt.x, y: pt.y, w: 0, h: 0 });
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!startPtRef.current) return;
    const pt = getCanvasPoint(e);
    setDraft({
      x: startPtRef.current.x,
      y: startPtRef.current.y,
      w: pt.x - startPtRef.current.x,
      h: pt.y - startPtRef.current.y,
    });
  };

  const onPointerUp = () => {
    if (draft && Math.abs(draft.w) > 6 && Math.abs(draft.h) > 6) {
      setRects((prev) => [...prev, draft]);
    }
    startPtRef.current = null;
    setDraft(null);
  };

  const handleSave = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setSaving(true);
    setError("");
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png", 0.92)
      );
      if (!blob) throw new Error("Failed to export redacted image.");
      const form = new FormData();
      form.append("file", new File([blob], "redacted.png", { type: "image/png" }));
      const res = await fetch("/api/uploads", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      onSave(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save image");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <h3 className="text-base font-bold">{t.report.blurModalTitle}</h3>
              <p className="text-xs text-slate-400">{t.report.blurModalHint}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 flex-1 overflow-auto flex items-center justify-center bg-slate-950">
          <canvas
            ref={canvasRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            className="max-w-full max-h-[58vh] rounded-lg border border-slate-700 cursor-crosshair touch-none"
          />
        </div>

        {error && (
          <div className="px-5 py-2 text-xs text-rose-300 bg-rose-950/60 border-t border-rose-800">
            {error}
          </div>
        )}

        <div className="px-5 py-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setRects([])}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border border-slate-700 text-slate-300 hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {t.report.blurReset}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-700 text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              {t.report.blurCancel}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? t.report.uploading : t.report.blurSave}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
