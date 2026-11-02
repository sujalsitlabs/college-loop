"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function UpiQr({ value }: { value: string }) {
  const [src, setSrc] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(value, { width: 280, margin: 1 })
      .then((url) => {
        if (!cancelled) setSrc(url);
      })
      .catch(() => {
        if (!cancelled) setSrc("");
      });
    return () => {
      cancelled = true;
    };
  }, [value]);

  if (!src) return <div className="h-[280px] w-[280px] animate-pulse rounded-lg bg-muted" />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="UPI QR code" className="mx-auto h-[280px] w-[280px] rounded-lg border bg-white p-2" />
  );
}
