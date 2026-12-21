import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  ALGORITHMS,
  extractColors,
  recommend,
  iconContrast,
} from "./colorAnalyzer";
import {
  getContrastColor,
  getContrastRatio,
  getLuminance,
  hexToRgb,
} from "./colorUtils";

for (const { id } of ALGORITHMS) {
  test(`${id} handles a single gray pixel`, () => {
    const pixels = [hexToRgb("#808080")!];
    const palette = extractColors(pixels, id);
    assert.ok(palette.length);
    const luminances = pixels.map(getLuminance);
    const light = recommend(palette, luminances, "light");
    const dark = recommend(palette, luminances, "dark");
    assert.equal(getContrastColor(light.hex).hex, "#000000");
    assert.equal(getContrastColor(dark.hex).hex, "#ffffff");
    for (const color of [light, dark]) {
      assert.ok(iconContrast(color, luminances) >= 3);
      assert.ok(getContrastRatio(color, getContrastColor(color.hex)) >= 7);
    }
  });
}
test("the preview uses the higher contrast text for red", () => {
  assert.equal(getContrastColor("#ff0000").hex, "#000000");
});
test("similar shades do not crowd out a second hue", () => {
  const colors = ["#202080", "#222280", "#ffcc00"].map((hex) => hexToRgb(hex)!);
  assert.deepEqual(
    extractColors(colors, "dominant").map((c) => c.hex),
    ["#202080", "#ffcc00"],
  );
});
