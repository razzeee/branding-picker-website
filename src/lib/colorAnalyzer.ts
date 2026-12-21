import { Algorithm, AlgorithmInfo, Color } from "./types";
import {
  colorDistance,
  getContrastRatio,
  getLuminance,
  getContrastColor,
  oklchToRgb,
  rgbToOklch,
} from "./colorUtils";
import { kmeansColors } from "./algorithms/kmeans";
import { medianCutColors } from "./algorithms/mediancut";
import { vibrantColors } from "./algorithms/vibrant";
import { dominantColors } from "./algorithms/dominant";
import { histogramColors } from "./algorithms/histogram";
import { paletteColors } from "./algorithms/palette";

export const ALGORITHMS: AlgorithmInfo[] = [
  {
    id: "palette",
    name: "Balanced palette",
    description: "Mix common colors with light and dark accents.",
  },
  {
    id: "vibrant",
    name: "Saturated colors",
    description: "Favor strong colors over muted tones.",
  },
  {
    id: "dominant",
    name: "Dominant colors",
    description: "Find the most common exact colors.",
  },
  {
    id: "mediancut",
    name: "Median cut",
    description: "Split the image into groups of similar size.",
  },
  {
    id: "kmeans",
    name: "K-means",
    description: "Group pixels around their nearest color.",
  },
  {
    id: "histogram",
    name: "Histogram",
    description: "Count nearby shades together.",
  },
];

export function extractColors(pixels: Color[], algorithm: Algorithm) {
  const extractors = {
    kmeans: kmeansColors,
    mediancut: medianCutColors,
    vibrant: vibrantColors,
    dominant: dominantColors,
    histogram: histogramColors,
    palette: paletteColors,
  };
  const candidates = extractors[algorithm](
    pixels,
    algorithm === "mediancut" ? 4 : 32,
  );
  const colors: Color[] = [];
  for (const candidate of candidates.length
    ? candidates
    : dominantColors(pixels, 6)) {
    if (colors.every((c) => colorDistance(c, candidate) > 36))
      colors.push(candidate);
    if (colors.length === 6) break;
  }
  return colors;
}

export type Scheme = "light" | "dark";

export function iconContrast(color: Color, luminances: number[]) {
  const background = getLuminance(color) + 0.05;
  let total = 0;
  for (const luminance of luminances) {
    const value = luminance + 0.05;
    total += Math.max(value, background) / Math.min(value, background);
  }
  return total / luminances.length;
}

export function recommend(
  colors: Color[],
  luminances: number[],
  scheme: Scheme,
) {
  const light = scheme === "light";
  const levels = light ? [0.88, 0.96, 0.72, 0.64] : [0.33, 0.22, 0.43, 0.49];
  const ranked = colors.flatMap((color, index) => {
    const tone = rgbToOklch(color);
    const shades = levels.map((l) =>
      oklchToRgb({ ...tone, l, c: Math.min(tone.c, 0.095) }),
    );
    return [color, ...shades].flatMap((background, variant) => {
      const text = getContrastColor(background.hex);
      if (text.hex !== (light ? "#000000" : "#ffffff")) return [];
      const contrast = getContrastRatio(background, text);
      const visibility = iconContrast(background, luminances);
      const meetsTargets = contrast >= 7 && visibility >= 3;
      const score =
        (meetsTargets ? 1 : 0) +
        Math.min(3, visibility) / 3 +
        Math.min(rgbToOklch(background).c, 0.12) * 2 -
        index * 0.045 -
        variant * 0.04;
      return [{ background, score }];
    });
  });
  return ranked.sort((a, b) => b.score - a.score)[0].background;
}
