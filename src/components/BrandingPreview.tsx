import { useMemo, useState } from "react";
import type { Source } from "@/app/page";
import { Algorithm, Color } from "@/lib/types";
import {
  ALGORITHMS,
  extractColors,
  recommend,
  Scheme,
} from "@/lib/colorAnalyzer";
import { colorDistance, hexToRgb } from "@/lib/colorUtils";
import ThemePreviewCard from "./ThemePreviewCard";
import OklchColorPicker from "./OklchColorPicker";
import { Copy, Icon } from "./Controls";

export default function BrandingPreview({ source }: { source: Source }) {
  const [algorithm, setAlgorithm] = useState<Algorithm>("palette");
  const { pixels, app, luminances } = source;
  const extracted = useMemo(
    () => extractColors(pixels, algorithm),
    [pixels, algorithm],
  );
  const recommended = useMemo(
    () => ({
      light: recommend(extracted, luminances, "light"),
      dark: recommend(extracted, luminances, "dark"),
    }),
    [luminances, extracted],
  );
  const [edits, setEdits] = useState<Record<number, Color>>({});
  const [choices, setChoices] = useState<
    Partial<Record<Scheme, number | Color>>
  >({});
  const [editing, setEditing] = useState<number | Scheme>();
  const palette = extracted.map((c, i) => edits[i] ?? c);
  function selected(scheme: Scheme) {
    const choice = choices[scheme];
    return typeof choice === "number"
      ? palette[choice]
      : (choice ?? recommended[scheme]);
  }
  const published =
    app?.branding?.flatMap((b) => {
      const color = hexToRgb(b.value);
      return color ? [{ ...b, color }] : [];
    }) ?? [];
  function publishedColor(scheme: Scheme) {
    const primary = published.filter((b) => b.type === "primary");
    return (
      primary.find((b) => b.scheme_preference === scheme) ??
      primary.find((b) => !b.scheme_preference)
    )?.color;
  }
  const xml = `  <branding>
    <color type="primary" scheme_preference="light">${selected("light").hex}</color>
    <color type="primary" scheme_preference="dark">${selected("dark").hex}</color>
  </branding>`;
  return (
    <>
      <section className="palette">
        <div className="heading">
          <h2>Icon palette</h2>
          {Object.keys(edits).length > 0 && (
            <button onClick={() => setEdits({})}>Reset edits</button>
          )}
        </div>
        <select
          aria-label="Extraction method"
          value={algorithm}
          onChange={(e) => {
            setAlgorithm(e.target.value as Algorithm);
            setEdits({});
            setChoices({});
          }}
        >
          {ALGORITHMS.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <small className="block mt-2 mb-4">
          {ALGORITHMS.find((a) => a.id === algorithm)?.description}
        </small>
        {palette.map((color, i) => {
          const match = published
            .map((b) => ({ ...b, distance: colorDistance(color, b.color) }))
            .sort((a, b) => a.distance - b.distance)[0];
          return (
            <div key={i} className="pigment flex items-center gap-1">
              <div className="chip me-2" style={{ background: color.hex }} />
              <div className="flex-1">
                <code>{color.hex.toUpperCase()}</code>
                <small className="block">
                  RGB {color.r},{color.g},{color.b}
                  {color.count ? ` · ${color.count}px` : ""}
                </small>
                {match && (
                  <small className="block">
                    {Math.round(
                      100 * (1 - match.distance / Math.sqrt(3 * 255 ** 2)),
                    )}
                    % match to {match.type} {match.scheme_preference}{" "}
                    {match.value}
                  </small>
                )}
              </div>
              <button
                aria-label={`Edit ${color.hex}`}
                title="Edit color"
                onClick={() => setEditing(i)}
              >
                <Icon name="edit" />
              </button>
              <Copy text={color.hex} />
            </div>
          );
        })}
        {published.length > 0 && (
          <div className="mt-5 space-y-2">
            <h3>Flathub colors</h3>
            {published.map((b, i) => (
              <div key={i} className="flex gap-2 items-center">
                <span
                  className="size-5 rounded"
                  style={{ background: b.color.hex }}
                />
                <code>{b.color.hex}</code> {b.type} {b.scheme_preference}
                <Copy text={b.color.hex} />
              </div>
            ))}
            {(publishedColor("light") || publishedColor("dark")) && (
              <button
                className="secondary"
                onClick={() =>
                  setChoices({
                    light: publishedColor("light"),
                    dark: publishedColor("dark"),
                  })
                }
              >
                Use Flathub colors
              </button>
            )}
          </div>
        )}
      </section>
      <div className="results space-y-8">
        <section className="preview">
          <div className="heading">
            <h2>Theme preview</h2>
            <button
              disabled={
                choices.light === undefined && choices.dark === undefined
              }
              onClick={() => setChoices({})}
            >
              <Icon name="reset" />
              Use recommended
            </button>
          </div>
          <div className="comparison">
            <svg
              aria-hidden="true"
              className="backdrop"
              viewBox="0 0 800 300"
              preserveAspectRatio="none"
            >
              <rect x="300" width="500" height="300" fill={selected("dark").hex} />
              <path
                d="M0 0H453C453 120 347 180 347 300H0Z"
                fill={selected("light").hex}
              />
            </svg>
            {(["light", "dark"] as const).map((scheme) => (
              <ThemePreviewCard
                key={scheme}
                scheme={scheme}
                source={source}
                color={selected(scheme)}
                palette={palette}
                recommended={recommended[scheme]}
                choice={choices[scheme]}
                choose={(value) => setChoices({ ...choices, [scheme]: value })}
                edit={() => setEditing(scheme)}
              />
            ))}
          </div>
          <details className="mt-4">
            <summary>How are colors recommended?</summary>
            <p>
              The picker compares icon colors and their lighter and darker
              shades. It favors backgrounds with at least 7:1 text contrast and
              3:1 average contrast across icon pixels. Check the preview for
              details that blend into the background.
            </p>
            <p>
              WCAG AA requires 4.5:1 for normal text and 3:1 for large text. AAA
              requires 7:1 and 4.5:1 respectively. The icon average is an
              estimate.
            </p>
          </details>
        </section>
        <section className="export">
          <div className="heading">
            <h2 className="flex gap-2 items-center">
              <Icon name="code" />
              AppStream XML
            </h2>
            <Copy text={xml} xml />
          </div>
          <pre>
            <code>
              {xml.split(/(#[\da-fA-F]{6})/).map((part, i) =>
                part.startsWith("#") ? (
                  <b key={i} style={{ borderBottom: `3px solid ${part}` }}>
                    {part}
                  </b>
                ) : (
                  part
                ),
              )}
            </code>
          </pre>
          <p className="mt-3">
            Paste this inside <code>&lt;component&gt;</code> in your metainfo
            file.
          </p>
          {app && (
            <div className="mt-6 space-y-2">
              <h3>{app.name}</h3>
              <p>{app.summary}</p>
              <div className="flex flex-wrap gap-4">
                <a href={`https://flathub.org/apps/${app.id}`}>Flathub</a>
                {Object.entries(app.urls ?? {}).map(
                  ([label, url]) =>
                    /^https?:\/\//.test(url) && (
                      <a key={label} href={url}>
                        {label.replaceAll("_", " ")}
                      </a>
                    ),
                )}
              </div>
            </div>
          )}
        </section>
      </div>
      {editing !== undefined && (
        <OklchColorPicker
          color={
            typeof editing === "number" ? palette[editing] : selected(editing)
          }
          close={() => setEditing(undefined)}
          apply={(color) => {
            if (typeof editing === "number")
              setEdits({ ...edits, [editing]: color });
            else setChoices({ ...choices, [editing]: color });
          }}
        />
      )}
    </>
  );
}
