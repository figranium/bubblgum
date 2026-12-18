import React, { useMemo } from "react";
import { encodeQR, qrGeometry } from "./qr.js";

/**
 * A locally generated, rounded QR image with the standard four-module quiet zone.
 * Keep a readable alternative to the encoded value alongside it when appropriate.
 */
export function QRCode({ value, size = 224, level = "H", label, title }) {
  const accessibleName = label ?? title ?? "QR code";
  const geometry = useMemo(() => {
    const matrix = encodeQR(value, level);
    return matrix && qrGeometry(matrix);
  }, [value, level]);
  const dimension = Number.isFinite(size) && size > 0 ? size : 224;
  if (!geometry) {
    return (
      <span className="bg-qr-error" role="img" aria-label={`${accessibleName}: unavailable`}>
        QR code unavailable
      </span>
    );
  }
  const { extent, offset, path } = geometry;
  return (
    <svg
      className="bg-qr-code"
      role="img"
      aria-label={accessibleName}
      width={dimension}
      height={dimension}
      viewBox={`0 0 ${extent} ${extent}`}
    >
      <rect width={extent} height={extent} fill="#fff" />
      <path className="bg-qr-modules" d={path} fill="#160c15" transform={`translate(${offset} ${offset})`} />
    </svg>
  );
}
