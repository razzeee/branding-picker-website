import { useEffect, useRef, useState } from "react";
import { Color } from "@/lib/types";
import { hexToRgb, rgbToOklch, oklchToRgb } from "@/lib/colorUtils";

const sliders = [
  ["l", "Lightness", 1, 0.001],
  ["c", "Chroma", 0.4, 0.001],
  ["h", "Hue", 360, 1],
] as const;

export default function OklchColorPicker({
  color,
  apply,
  close,
}: {
  color: Color;
  apply: (c: Color) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tone, setTone] = useState(() => rgbToOklch(color));
  const [hex, setHex] = useState(color.hex);
  const preview = hexToRgb(hex);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  function change(value: string) {
    setHex(value);
    const rgb = hexToRgb(value);
    if (rgb) setTone(rgbToOklch(rgb));
  }
  return (
    <dialog ref={dialog} onCancel={close} aria-label="Edit color">
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (preview) {
            apply(preview);
            close();
          }
        }}
      >
        <h2>Edit color</h2>
        <div className="flex overflow-hidden rounded-xl h-20">
          <div
            className="flex-1"
            title="Original"
            style={{ background: color.hex }}
          />
          <div
            className="flex-1"
            title="Preview"
            style={{ background: preview?.hex }}
          />
        </div>
        <label className="flex items-center gap-3">
          Hex{" "}
          <input
            className="w-28 font-mono"
            value={hex}
            aria-invalid={!preview}
            onChange={(e) => change(e.target.value)}
          />
          <small>
            {preview
              ? `RGB ${preview.r}, ${preview.g}, ${preview.b}`
              : "Enter six hex digits."}
          </small>
        </label>
        {sliders.map(([key, label, max, step]) => (
          <label key={key} className="block">
            <span className="flex justify-between">
              {label}
              <span>{tone[key].toFixed(key === "h" ? 0 : 3)}</span>
            </span>
            <input
              type="range"
              aria-label={label}
              className="mt-2 h-3 w-full appearance-none rounded-full"
              style={{
                background: `linear-gradient(to right, ${Array.from(
                  { length: 13 },
                  (_, i) => oklchToRgb({ ...tone, [key]: (max * i) / 12 }).hex,
                ).join(",")})`,
                direction: "ltr",
              }}
              min="0"
              max={max}
              step={step}
              value={tone[key]}
              onChange={(e) => {
                const next = { ...tone, [key]: Number(e.target.value) };
                setTone(next);
                setHex(oklchToRgb(next).hex);
              }}
            />
          </label>
        ))}
        <div className="flex gap-2">
          <button
            type="button"
            className="me-auto"
            onClick={() => change(color.hex)}
          >
            Reset
          </button>
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button className="primary" disabled={!preview}>
            Apply
          </button>
        </div>
      </form>
    </dialog>
  );
}
