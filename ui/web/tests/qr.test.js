import test from "node:test";
import assert from "node:assert/strict";
import jsQR from "jsqr";
import { encodeQR, qrGeometry } from "../src/qr.js";

// Decode the encoder's output with an independent QR implementation.
function decode(matrix) {
  const { extent, offset } = qrGeometry(matrix);
  const scale = 8;
  const side = extent * scale;
  const pixels = new Uint8ClampedArray(side * side * 4).fill(255);
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const row = Math.floor(y / scale) - offset;
      const col = Math.floor(x / scale) - offset;
      if (matrix[row]?.[col]) {
        const i = (y * side + x) * 4;
        pixels[i] = pixels[i + 1] = pixels[i + 2] = 0;
      }
    }
  }
  return jsQR(pixels, side, side, { inversionAttempts: "dontInvert" })?.data;
}

for (const value of [
  "https://figranium.dev",
  "otpauth://totp/Example:demo?secret=JBSWY3DPEHPK3PXP&issuer=Example",
  "Bubblgum — مرحباً 🌷",
]) {
  test(`QR round trip: ${value.split("?")[0]}`, () => {
    for (const level of ["L", "M", "Q", "H"]) {
      const matrix = encodeQR(value, level);
      assert.ok(matrix?.length >= 21);
      assert.equal(decode(matrix), value);
      const { extent, offset, path } = qrGeometry(matrix);
      assert.equal(extent, matrix.length + 8);
      assert.equal(offset, 4);
      assert.ok(path.startsWith("M") && path.endsWith("Z"));
    }
  });
}

test("empty, unsupported and over-capacity values fail safely", () => {
  assert.equal(encodeQR(""), null);
  assert.equal(encodeQR(null), null);
  assert.equal(encodeQR("hello", "Z"), null);
  assert.equal(encodeQR("x".repeat(2954), "L"), null);
  assert.equal(encodeQR("x".repeat(1500), "H"), null);
});

test("rounded geometry preserves joined edges and four-module quiet zone", () => {
  const { path, extent, offset } = qrGeometry([[true, true], [false, false]]);
  assert.equal(extent, 10);
  assert.equal(offset, 4);
  assert.match(path, /^M0\.22 0H1Q1 0 1 0V1Q1 1 1 1/);
  assert.match(path, /M1 0H1\.78/);
});
