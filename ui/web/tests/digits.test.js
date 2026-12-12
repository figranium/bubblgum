import test from "node:test";
import assert from "node:assert/strict";
import ot from "opentype.js";
import { fileURLToPath } from "node:url";
import { outlines, places, blend } from "../src/digits.js";
const font = ot.loadSync(
  fileURLToPath(
    new URL(
      "../../../fonts/bubblgum-sans/fonts/variable/BubblgumSans-Variable.ttf",
      import.meta.url,
    ),
  ),
);
const digits = outlines(font);
test("font topology separates upper and lower counters", () => {
  assert.deepEqual(
    digits.map((d) => d.filter(Boolean).length),
    [2, 1, 1, 1, 2, 1, 2, 1, 3, 2],
  );
  assert.equal(digits[6][1], null);
  assert.equal(digits[9][2], undefined);
});
test("exact endpoints and interruptible paths across all ordered glyph pairs", () => {
  for (const [i, a] of digits.entries())
    for (const [j, b] of digits.entries()) {
      if (i === j) continue;
      const path = blend(a, b, "" + i + j);
      assert.equal(path(0), a);
      assert.equal(path(1), b);
      const current = path(0.43);
      assert.doesNotMatch(current.join(""), /NaN|undefined|Infinity/);
      assert.notEqual(current[0], a[0]);
      const redirected = blend(current, digits[8]);
      assert.equal(redirected(0), current);
      assert.equal(redirected(1), digits[8]);
    }
});
test("place value keys survive carries and formatted separators", () => {
  const keys = (s) => places(s).map((o) => o.key);
  assert.deepEqual(keys("999.99%"), keys("1,000.00%").slice(2));
  assert.deepEqual(keys("1,008.90"), keys("1,991.00"));
});
test("reject missing contours to allow native fallback", () =>
  assert.throws(() =>
    outlines({
      charToGlyph() {
        return { index: 0, getPath: () => ({ toPathData: () => "" }) };
      },
    }),
  ));
