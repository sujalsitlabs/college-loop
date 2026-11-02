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
  const search = new URLSearchParams({
    pa: params.pa,
    pn: params.pn || "College Loop Seller",
    am: String(params.am),
    cu: "INR",
    tn: params.tn || "College Loop purchase",
  });
  return `upi://pay?${search.toString()}`;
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
