"use client";

import { useState } from "react";
import { toast } from "sonner";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LISTING_IMAGE_BUCKET, MAX_LISTING_IMAGES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";

export function ImageUploader({
  userId,
  value,
  onChange,
}: {
  userId: string;
  value: string[];
  onChange: (urls: string[]) => void;
}) {
  const [uploading, setUploading] = useState(false);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    if (value.length + files.length > MAX_LISTING_IMAGES) {
      toast.error(`You can upload up to ${MAX_LISTING_IMAGES} images.`);
      return;
    }
    setUploading(true);
    const supabase = createClient();
    const uploaded: string[] = [];
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          toast.error(`${file.name} is not an image.`);
          continue;
        }
        const path = `${userId}/${crypto.randomUUID()}-${file.name.replace(/\s+/g, "-")}`;
        const { error } = await supabase.storage.from(LISTING_IMAGE_BUCKET).upload(path, file, {
          upsert: false,
        });
        if (error) {
          toast.error(error.message);
          continue;
        }
        const { data } = supabase.storage.from(LISTING_IMAGE_BUCKET).getPublicUrl(path);
        uploaded.push(data.publicUrl);
      }
      onChange([...value, ...uploaded]);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {value.map((url) => (
          <div key={url} className="relative overflow-hidden rounded-lg border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="h-24 w-full object-cover" />
            <button
              type="button"
              className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white"
              onClick={() => onChange(value.filter((item) => item !== url))}
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
      <div>
        <input
          type="file"
          accept="image/*"
          multiple
          disabled={uploading || value.length >= MAX_LISTING_IMAGES}
          onChange={(e) => void onFiles(e.target.files)}
        />
        <p className="mt-1 text-xs text-muted-foreground">
          {uploading ? "Uploading…" : `Up to ${MAX_LISTING_IMAGES} photos. First image is the cover.`}
        </p>
      </div>
      {value.length === 0 ? (
        <Button type="button" variant="outline" size="sm" disabled>
          At least 1 image required
        </Button>
      ) : null}
    </div>
  );
}
