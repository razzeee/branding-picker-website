import Image from "next/image";
import type { Source } from "@/app/page";
import { Color } from "@/lib/types";
import { Scheme, iconContrast } from "@/lib/colorAnalyzer";
import {
  getContrastColor,
  getContrastRatio,
  getContrastRating,
} from "@/lib/colorUtils";
import { Copy, Icon } from "./Controls";

interface Props {
  scheme: Scheme;
  source: Source;
  color: Color;
  recommended: Color;
  palette: Color[];
  choice?: number | Color;
  choose: (index?: number) => void;
  edit: () => void;
}

export default function ThemePreviewCard({
  scheme,
  source,
  color,
  recommended,
  palette,
  choice,
  choose,
  edit,
}: Props) {
  const text = getContrastColor(color.hex);
  const contrast = getContrastRatio(text, color);
  const icon = iconContrast(color, source.luminances);
  const rating = getContrastRating(contrast);
  const label = scheme === "light" ? "Light" : "Dark";
  return (
    <article aria-label={`${label} theme`}>
      <div
        className="sample"
        style={{ color: text.hex }}
      >
        <h3 className="flex items-center gap-2">
          <Icon name={scheme} />
          {label} theme
        </h3>
        <div className="my-auto text-center py-5">
          <Image
            src={source.url}
            alt=""
            width={124}
            height={124}
            loading="eager"
            unoptimized
            className="size-21 sm:size-31 object-contain mx-auto drop-shadow-lg"
          />
          <strong className="block text-lg sm:text-3xl tracking-tight mt-2 wrap-anywhere">
            {source.name}
          </strong>
          <div className="mt-1 wrap-anywhere">
            {source.app?.summary ||
              (source.url === "/daybreak.svg"
                ? "Track sunrise and sunset"
                : "")}
          </div>
        </div>
      </div>
      <div className="options">
        <h3 className="sm:hidden flex items-center gap-2 mb-1">
          <Icon name={scheme} />
          {label} theme
        </h3>
        <div className="flex items-center gap-1">
          <button onClick={edit} aria-label={`Edit ${scheme} theme color`}>
            <code>{color.hex.toUpperCase()}</code>
            <Icon name="edit" />
          </button>
          <Copy text={color.hex} />
          <button
            className="ms-auto"
            aria-pressed={choice === undefined}
            title={`Use recommended ${recommended.hex}`}
            onClick={() => choose()}
          >
            <Icon name={choice === undefined ? "check" : "reset"} />
            Recommended
          </button>
        </div>
        <div className="swatches">
          {palette.map((c, i) => (
            <button
              key={i}
              style={{ background: c.hex, color: getContrastColor(c.hex).hex }}
              title={c.hex}
              aria-label={`Use ${c.hex} for ${scheme} theme`}
              aria-pressed={choice === i}
              onClick={() => choose(i)}
            >
              {choice === i && <Icon name="check" />}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between">
          Text contrast{" "}
          <strong className="flex gap-2 items-center">
            {contrast.toFixed(2)}:1{" "}
            <span className="grade">{rating.aaa.normal ? "AAA" : "AA"}</span>
          </strong>
        </div>
        <div className="flex items-center justify-between mt-2">
          Icon contrast{" "}
          <strong>
            {icon.toFixed(2)}:1{" "}
            {icon < 3 && <span className="warning">Low</span>}
          </strong>
        </div>
      </div>
    </article>
  );
}
