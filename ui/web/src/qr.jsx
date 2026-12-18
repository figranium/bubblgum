import React, { useMemo } from "react";
import { encodeQR, qrGeometry } from "./qr.js";

/**
 * A locally generated, rounded QR image with the standard four-module quiet zone.
 * Keep a readable alternative to the encoded value alongside it when appropriate.
 */
export function QRCode({ value, size = 192, level = "M", label = "QR code" }) {
  const geometry = useMemo(() => {
    const matrix = encodeQR(value, level);
    return matrix && qrGeometry(matrix);
  }, [value, level]);
  const dimension = Number.isFinite(size) && size > 0 ? size : 192;
  if (!geometry) {
    return (
      <span className="bg-qr-error" role="img" aria-label={`${label}: unavailable`}>
        QR code unavailable
      </span>
    );
  }
  const { extent, offset, path } = geometry;
  return (
    <svg
      className="bg-qr-code"
      role="img"
      aria-label={label}
      width={dimension}
      height={dimension}
      viewBox={`0 0 ${extent} ${extent}`}
    >
      <rect width={extent} height={extent} fill="#fff" />
      <path d={path} fill="#000" transform={`translate(${offset} ${offset})`} />
    </svg>
  );
}
