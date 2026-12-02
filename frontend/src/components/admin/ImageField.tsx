"use client";

import { useId, useRef, useState } from "react";
import { logoSrc } from "@/data/clients";

const TYPES = ["image/svg+xml", "image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_BYTES = 5 * 1024 * 1024;

interface Props {
  id: string;
  label: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  /** Called after an upload with the image's width ÷ height. */
  onSize?: (ratio: number) => void;
  /** Called after an upload with the colour at the picture's top-left corner (its border), as #rrggbb. */
  onColor?: (hex: string) => void;
  /** Upload only: no URL tab. */
  uploadOnly?: boolean;
  /** Client logo: value may be a file name in /assets/logos; previewed in one colour, as on the site. */
  logo?: boolean;
  help?: string;
  error?: string;
  placeholder?: string;
}

/** Width ÷ height of an image file, read in the browser (SVG from its viewBox or width/height). */
async function imageRatio(file: File): Promise<number | null> {
  try {
    if (file.type === "image/svg+xml") {
      const svg = new DOMParser().parseFromString(await file.text(), "image/svg+xml").documentElement;
      const box = svg.getAttribute("viewBox")?.trim().split(/[\s,]+/).map(Number);
      if (box?.length === 4 && box[2] > 0 && box[3] > 0) return box[2] / box[3];
      const w = parseFloat(svg.getAttribute("width") ?? ""), h = parseFloat(svg.getAttribute("height") ?? "");
      return w > 0 && h > 0 ? w / h : null;
    }
    const bmp = await createImageBitmap(file);
    const r = bmp.width / bmp.height;
    bmp.close();
    return r;
  } catch {
    return null;
  }
}

/** Colour of the picture's top-left corner as #rrggbb (raster images only). */
async function edgeColor(file: File): Promise<string | null> {
  if (file.type === "image/svg+xml") return null;
  try {
    const bmp = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(bmp, Math.min(2, bmp.width - 1), Math.min(2, bmp.height - 1), 1, 1, 0, 0, 1, 1);
    bmp.close();
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
  } catch {
    return null;
  }
}

/** Image picker: upload a file (stored in the database) or, unless upload-only, type the image's address. */
export function ImageField({ id, label, value, onChange, onSize, onColor, uploadOnly, logo, help, error, placeholder }: Props) {
  const [tab, setTab] = useState<"upload" | "url">(uploadOnly || !value || value.startsWith("/media/") ? "upload" : "url");
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const tabsId = useId();

  const types = logo ? TYPES : TYPES.filter((t) => t !== "image/svg+xml");
  const typeNames = logo ? "SVG, PNG, JPG, WebP or GIF" : "JPG, PNG, WebP or GIF";
  const src = value ? (logo ? logoSrc(value) : value) : "";

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setUploadError("");
    if (!types.includes(file.type)) return setUploadError(`Please choose a ${typeNames.replace(/, (\w+)$/, " or $1")} image.`);
    if (file.size > MAX_BYTES) return setUploadError("Images must be 5 MB or smaller.");

    setBusy(true);
    try {
      const ratio = onSize ? await imageRatio(file) : null;
      const color = onColor ? await edgeColor(file) : null;
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/admin/upload", { method: "POST", body });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Upload failed. Please try again.");
      onChange(json.url);
      if (ratio && Number.isFinite(ratio)) onSize?.(Math.round(ratio * 1000) / 1000);
      if (color) onColor?.(color);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed. Please try again.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  const tabButton = (key: "upload" | "url", text: string) => (
    <button
      type="button"
      role="tab"
      id={`${tabsId}-${key}`}
      aria-selected={tab === key}
      aria-controls={`${tabsId}-${key}-panel`}
      className={`adm-tabs__tab${tab === key ? " is-active" : ""}`}
      onClick={() => setTab(key)}
    >
      {text}
    </button>
  );

  const dropZone = (
    <label
      className={`adm-drop${drag ? " is-drag" : ""}${busy ? " is-busy" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        upload(e.dataTransfer.files[0]);
      }}
    >
      <input ref={input} id={id} type="file" accept={types.join(",")} disabled={busy} onChange={(e) => upload(e.target.files?.[0])} />
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
      </svg>
      <span className="adm-drop__text">
        {busy ? "Uploading…" : value ? `Replace ${logo ? "logo" : "image"}: drop a file or browse` : `Drop ${logo ? "a logo" : "an image"} here or browse`}
      </span>
      <span className="adm-drop__hint">{typeNames}, up to 5 MB</span>
    </label>
  );

  return (
    <div className={`adm-field adm-field--wide${error ? " has-error" : ""}`}>
      <span className="adm-field__label">{label}</span>

      <div className="adm-image">
        <div className={`adm-image__preview${logo ? " adm-image__preview--logo" : ""}`}>
          {!src ? (
            <span className="adm-muted">No {logo ? "logo" : "image"}</span>
          ) : logo ? (
            <span className="adm-logo" role="img" aria-label="Current logo" style={{ "--logo": `url("${src}")` } as React.CSSProperties} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="Current image" />
          )}
        </div>

        <div className="adm-image__controls">
          {uploadOnly ? (
            dropZone
          ) : (
            <>
              <div className="adm-tabs" role="tablist" aria-label="Image source">
                {tabButton("upload", "Upload")}
                {tabButton("url", "URL")}
              </div>
              {tab === "upload" ? (
                <div role="tabpanel" id={`${tabsId}-upload-panel`} aria-labelledby={`${tabsId}-upload`}>
                  {dropZone}
                </div>
              ) : (
                <div role="tabpanel" id={`${tabsId}-url-panel`} aria-labelledby={`${tabsId}-url`}>
                  <input id={id} type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-invalid={Boolean(error)} />
                </div>
              )}
            </>
          )}

          {help && <span className="adm-field__help">{help}</span>}
          {value && !uploadOnly && (
            <button type="button" className="adm-link-btn" onClick={() => onChange("")}>
              Remove image
            </button>
          )}
          {uploadError && (
            <span className="adm-field__error" role="alert">
              {uploadError}
            </span>
          )}
          {error && <span className="adm-field__error">{error}</span>}
        </div>
      </div>
    </div>
  );
}
