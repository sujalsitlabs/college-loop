"use client";

import { useTransition } from "react";
import { ShoppingBag, Store } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { setPreferredMode } from "@/lib/actions/auth";

export default function ChooseModePage() {
  const [pending, startTransition] = useTransition();

  function choose(mode: "buy" | "sell") {
    startTransition(async () => {
      const result = await setPreferredMode(mode);
      if (result?.error) toast.error(result.error);
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 text-center">
      <div>
        <h1 className="text-3xl font-semibold">What do you want to do?</h1>
        <p className="mt-2 text-muted-foreground">You can switch anytime from the menu.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Button
          variant="outline"
          className="h-auto flex-col gap-3 py-10"
          disabled={pending}
          onClick={() => choose("buy")}
        >
          <ShoppingBag className="h-8 w-8 text-primary" />
          <span className="text-lg">I want to Buy</span>
          <span className="font-normal text-muted-foreground">Browse campus listings and pay sellers on UPI.</span>
        </Button>
        <Button
          variant="outline"
          className="h-auto flex-col gap-3 py-10"
          disabled={pending}
          onClick={() => choose("sell")}
        >
          <Store className="h-8 w-8 text-primary" />
          <span className="text-lg">I want to Sell</span>
          <span className="font-normal text-muted-foreground">List used items. Admin approves before they go live.</span>
        </Button>
      </div>
    </div>
  );
}
