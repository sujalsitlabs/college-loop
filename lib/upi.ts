import { UPI_PATTERN } from "@/lib/constants";

export function isValidUpiId(upi: string) {
  return UPI_PATTERN.test(upi.trim());
}

export function buildUpiUri(params: {
  pa: string;
  pn: string;
  am: number | string;
  tn?: string;
}) {
  const cleanPa = params.pa.trim();
  const cleanPn = (params.pn || "College Loop Seller").replace(/[^a-zA-Z0-9 ]/g, "").slice(0, 30).trim();
  const cleanTn = (params.tn || "College Loop purchase").replace(/[^a-zA-Z0-9 ]/g, "").slice(0, 30).trim();
  const numAm = Number(params.am);
  const formattedAm = !isNaN(numAm) && numAm > 0 ? numAm.toFixed(2) : String(params.am);

  // Standard NPCI UPI URI with %20 encoding for spaces (not + which breaks some UPI switch parsers)
  const query = [
    `pa=${encodeURIComponent(cleanPa)}`,
    `pn=${encodeURIComponent(cleanPn)}`,
    `am=${encodeURIComponent(formattedAm)}`,
    `cu=INR`,
    `tn=${encodeURIComponent(cleanTn)}`,
  ].join("&");

  return `upi://pay?${query}`;
}

export function paymentAppLinks(upiUri: string) {
  const encoded = encodeURIComponent(upiUri);
  return {
    gpay: upiUri,
    phonepe: upiUri,
    paytm: upiUri,
    intent: upiUri,
    encoded,
  };
}
