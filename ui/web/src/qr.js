import qrcode from "qrcode-generator";

const QUIET_ZONE = 4;
const ROUNDNESS = 0.22;
const levels = new Set(["L", "M", "Q", "H"]);

// Keep encoding local, including sensitive values such as authenticator setup URIs.
// The encoder's default byte conversion accepts binary strings.
export function encodeQR(value, level = "M") {
  if (typeof value !== "string" || value.length === 0 || !levels.has(level)) {
    return null;
  }
  const bytes = new TextEncoder().encode(value);
  // Even a version 40-L QR code cannot encode more than 2953 bytes in byte mode.
  if (bytes.length > 2953) return null;
  const code = qrcode(0, level);
  try {
    code.addData(String.fromCharCode(...bytes), "Byte");
    code.make();
    const count = code.getModuleCount();
    return Array.from({ length: count }, (_, y) =>
      Array.from({ length: count }, (_, x) => code.isDark(y, x)),
    );
  } catch {
    // Over-capacity values must not crash the surrounding UI.
    return null;
  }
}

// Round only exposed corners. Adjacent dark modules remain connected, and
// each module keeps its full center and edges where it touches its neighbors.
export function qrGeometry(matrix) {
  const count = matrix.length;
  const dark = (x, y) => matrix[y]?.[x] === true;
  const paths = [];
  for (let y = 0; y < count; y++) {
    for (let x = 0; x < count; x++) {
      if (!dark(x, y)) continue;
      const a = !dark(x - 1, y) && !dark(x, y - 1) ? ROUNDNESS : 0;
      const b = !dark(x + 1, y) && !dark(x, y - 1) ? ROUNDNESS : 0;
      const c = !dark(x + 1, y) && !dark(x, y + 1) ? ROUNDNESS : 0;
      const d = !dark(x - 1, y) && !dark(x, y + 1) ? ROUNDNESS : 0;
      paths.push(
        `M${x + a} ${y}H${x + 1 - b}Q${x + 1} ${y} ${x + 1} ${y + b}V${y + 1 - c}Q${x + 1} ${y + 1} ${x + 1 - c} ${y + 1}H${x + d}Q${x} ${y + 1} ${x} ${y + 1 - d}V${y + a}Q${x} ${y} ${x + a} ${y}Z`,
      );
    }
  }
  return { extent: count + 2 * QUIET_ZONE, offset: QUIET_ZONE, path: paths.join("") };
}
