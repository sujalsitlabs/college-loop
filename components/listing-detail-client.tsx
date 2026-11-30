"use client";

import { useState } from "react";
import { Check, Copy, Share2, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ListingGallery({
  images,
  title,
  categoryName,
}: {
  images: string[];
  title: string;
  categoryName?: string;
}) {
  const validImages = images.filter(Boolean);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeImage = validImages[selectedIndex] || "";

  return (
    <div className="space-y-3">
      {/* Main Large Display */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border/80 bg-muted/30 shadow-sm">
        {activeImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={activeImage}
            alt={`${title} - Photo ${selectedIndex + 1}`}
            className="h-full w-full object-contain bg-black/5 dark:bg-black/20"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <Tag className="h-10 w-10 text-muted-foreground/30" />
            <p className="text-sm font-medium">No photo provided</p>
            <span className="text-xs text-muted-foreground/70">{categoryName ?? "Campus Item"}</span>
          </div>
        )}

        {validImages.length > 1 && (
          <div className="absolute bottom-3 right-3 rounded-md bg-black/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
            {selectedIndex + 1} / {validImages.length}
          </div>
        )}
      </div>

      {/* Thumbnail Bar */}
      {validImages.length > 1 && (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {validImages.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                selectedIndex === idx
                  ? "border-primary ring-2 ring-primary/20 scale-105"
                  : "border-border/80 opacity-70 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`Thumbnail ${idx + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ShareButtons({ title, price }: { title: string; price: number }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof window !== "undefined") {
      void navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleWhatsApp = () => {
    if (typeof window !== "undefined") {
      const text = `Hey! Check out this campus deal on College Loop:\n*${title}* for ₹${price} at SIT Tumakuru.\n${window.location.href}`;
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, "_blank");
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleCopy}
        className="h-8 gap-1.5 rounded-lg text-xs font-medium"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
        <span>{copied ? "Link Copied!" : "Copy Link"}</span>
      </Button>

      <Button
        variant="outline"
        size="sm"
        onClick={handleWhatsApp}
        className="h-8 gap-1.5 rounded-lg text-xs font-medium text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10"
      >
        <Share2 className="h-3.5 w-3.5" />
        <span>Share to WhatsApp Group</span>
      </Button>
    </div>
  );
}
