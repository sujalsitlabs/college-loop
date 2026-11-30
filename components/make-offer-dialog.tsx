"use client";

import { useState } from "react";
import { BadgePercent, Check, Copy, MapPin, MessageSquareQuote, Send, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CAMPUS_LANDMARKS } from "@/lib/constants";
import { formatINR } from "@/lib/utils";

export function MakeOfferDialog({
  listingId,
  title,
  price,
  sellerName,
  sellerPhone,
}: {
  listingId: string;
  title: string;
  price: number;
  sellerName?: string;
  sellerPhone?: string;
}) {
  const [open, setOpen] = useState(false);
  const [offerPrice, setOfferPrice] = useState<number>(Math.round(price * 0.85));
  const [landmark, setLandmark] = useState<string>(CAMPUS_LANDMARKS[0]);
  const [note, setNote] = useState<string>("Can pick it up today on campus!");
  const [copied, setCopied] = useState(false);

  const discountPercent = Math.round(((price - offerPrice) / price) * 100);

  const offerMessage = `Hi ${sellerName ?? "there"}! I saw your "${title}" on College Loop (listed for ${formatINR(price)}). Would you consider an offer of *${formatINR(offerPrice)}*? I can meet you at *${landmark}* on SIT campus. Let me know if that works!`;

  const handleWhatsApp = () => {
    const encoded = encodeURIComponent(offerMessage);
    if (sellerPhone) {
      const cleanPhone = sellerPhone.replace(/\D/g, "");
      const phoneWithCountry = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
      window.open(`https://wa.me/${phoneWithCountry}?text=${encoded}`, "_blank");
    } else {
      window.open(`https://api.whatsapp.com/send?text=${encoded}`, "_blank");
    }
  };

  const handleCopy = () => {
    void navigator.clipboard.writeText(offerMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="gap-1.5 rounded-xl font-semibold border-primary/30 text-primary hover:bg-primary/10 shadow-sm"
        >
          <BadgePercent className="h-4 w-4 text-primary" />
          <span>Make an Offer</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md rounded-2xl p-6">
        <DialogHeader className="space-y-1.5 pb-2">
          <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
            <Sparkles className="h-4 w-4" /> Campus Price Bargain
          </div>
          <DialogTitle className="text-xl font-bold">Make an Offer</DialogTitle>
          <DialogDescription className="text-xs">
            Propose a fair counter-offer directly to {sellerName ?? "the seller"} for this item.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Item & Price summary */}
          <div className="rounded-xl border border-border/70 bg-muted/30 p-3.5 flex items-center justify-between">
            <div>
              <p className="font-semibold text-sm line-clamp-1 text-foreground">{title}</p>
              <p className="text-xs text-muted-foreground">Original Listed Price</p>
            </div>
            <span className="text-base font-bold text-foreground line-through opacity-70">
              {formatINR(price)}
            </span>
          </div>

          {/* Offer Price Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="offerPrice">Your Proposed Price (₹)</Label>
              {discountPercent > 0 && (
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {discountPercent}% below listing
                </span>
              )}
            </div>
            <Input
              id="offerPrice"
              type="number"
              min={1}
              max={price * 2}
              value={offerPrice}
              onChange={(e) => setOfferPrice(Number(e.target.value) || 0)}
              className="text-lg font-bold text-primary rounded-xl"
            />
          </div>

          {/* Quick Discount Chips */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-medium">Quick options:</span>
            {[0.9, 0.8, 0.7].map((pct) => {
              const val = Math.round(price * pct);
              const label = `${Math.round((1 - pct) * 100)}% off`;
              return (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setOfferPrice(val)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition border ${
                    offerPrice === val
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-muted text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  {label} ({formatINR(val)})
                </button>
              );
            })}
          </div>

          {/* Preferred Landmark Pickup Spot */}
          <div className="space-y-1.5">
            <Label className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-blue-500" />
              <span>Preferred SIT Meeting Spot</span>
            </Label>
            <select
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-xs font-semibold text-foreground outline-none cursor-pointer"
            >
              {CAMPUS_LANDMARKS.map((spot) => (
                <option key={spot} value={spot}>
                  📍 {spot}
                </option>
              ))}
            </select>
          </div>

          {/* Live Message Preview */}
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground flex items-center gap-1">
              <MessageSquareQuote className="h-3.5 w-3.5" /> Message to Seller
            </Label>
            <div className="rounded-xl border border-border/80 bg-muted/40 p-3 text-xs text-foreground/90 leading-relaxed italic">
              &ldquo;{offerMessage}&rdquo;
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleCopy}
              className="rounded-xl font-semibold gap-1.5"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? "Copied" : "Copy Message"}</span>
            </Button>

            <Button
              type="button"
              onClick={handleWhatsApp}
              className="rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 shadow-md shadow-emerald-500/20"
            >
              <Send className="h-4 w-4" />
              <span>Send via WhatsApp</span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
