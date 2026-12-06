"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  startOrOpenConversationAction,
  startOrOpenOrderConversationAction,
} from "@/lib/actions/chat";

export function ChatWithSellerButton({
  listingId,
  buyerId,
  label = "Chat with Seller",
  variant = "outline",
  size = "default",
  className = "",
}: {
  listingId: string;
  buyerId?: string;
  label?: string;
  variant?: "default" | "outline" | "secondary" | "ghost";
  size?: "default" | "sm" | "lg";
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const handleClick = () => {
    startTransition(async () => {
      const result = buyerId
        ? await startOrOpenOrderConversationAction(listingId, buyerId)
        : await startOrOpenConversationAction(listingId);

      if (result.error) {
        toast.error(result.error);
        return;
      }
      if (result.conversationId) {
        router.push(`/messages/${result.conversationId}`);
      }
    });
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={pending}
      onClick={handleClick}
      className={`gap-1.5 rounded-xl font-semibold ${className}`}
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
      <span>{pending ? "Opening..." : label}</span>
    </Button>
  );
}
