"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { seedDemoListingsAction } from "@/lib/actions/admin";

export function SeedDemoButton() {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          const result = await seedDemoListingsAction();
          if (result.error) toast.error(result.error);
          else toast.success("Demo listings added.");
        });
      }}
    >
      {pending ? "Seeding…" : "Seed demo listings"}
    </Button>
  );
}
