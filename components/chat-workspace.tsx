"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  BadgePercent,
  Check,
  CheckCheck,
  Database,
  Loader2,
  MapPin,
  MessageCircle,
  Send,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ListingStatusBadge } from "@/components/status-badge";
import { createClient } from "@/lib/supabase/client";
import { markConversationReadAction, sendMessageAction } from "@/lib/actions/chat";
import { CAMPUS_LANDMARKS } from "@/lib/constants";
import { formatINR, initials } from "@/lib/utils";
import type { ChatMessage, ConversationWithRelations, Profile } from "@/lib/types";

function formatMsgTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatConvDate(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return formatMsgTime(iso);
  }
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

const EMPTY_MESSAGES: ChatMessage[] = [];

export function ChatWorkspace({
  profile,
  conversations: initialConversations,
  activeConversation,
  initialMessages = EMPTY_MESSAGES,
  schemaMissing = false,
}: {
  profile: Profile;
  conversations: ConversationWithRelations[];
  activeConversation: ConversationWithRelations | null;
  initialMessages?: ChatMessage[];
  schemaMissing?: boolean;
}) {
  const activeConvId = activeConversation?.id ?? null;
  const listingPrice = activeConversation?.listing?.price ?? 0;
  const router = useRouter();

  const [conversations, setConversations] = useState<ConversationWithRelations[]>(initialConversations);
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [filter, setFilter] = useState<"all" | "buying" | "selling">("all");
  const [text, setText] = useState("");
  const [showOfferBox, setShowOfferBox] = useState(false);
  const [offerAmount, setOfferAmount] = useState<number>(
    listingPrice > 0 ? Math.round(listingPrice * 0.85) : 0,
  );
  const [offerLandmark, setOfferLandmark] = useState<string>(CAMPUS_LANDMARKS[0]);
  const [sending, startSending] = useTransition();
  const [realtimeLive, setRealtimeLive] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const lastMarkedKeyRef = useRef<string>("");

  useEffect(() => {
    setConversations(initialConversations);
  }, [initialConversations]);

  useEffect(() => {
    setMessages(initialMessages);
    if (listingPrice > 0) {
      setOfferAmount(Math.round(listingPrice * 0.85));
    }
  }, [activeConvId, initialMessages, listingPrice]);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, activeConvId]);

  // Mark incoming messages as read when opening active thread
  useEffect(() => {
    if (!activeConvId) return;
    const unreadIds = messages
      .filter((m) => m.sender_id !== profile.id && !m.read_at)
      .map((m) => m.id);
    if (unreadIds.length === 0) return;

    const markKey = `${activeConvId}:${unreadIds[unreadIds.length - 1]}`;
    if (lastMarkedKeyRef.current === markKey) return;
    lastMarkedKeyRef.current = markKey;

    const nowIso = new Date().toISOString();
    setMessages((prev) =>
      prev.map((m) => (m.sender_id !== profile.id && !m.read_at ? { ...m, read_at: nowIso } : m)),
    );
    setConversations((prev) =>
      prev.map((c) => (c.id === activeConvId ? { ...c, unread_count: 0 } : c)),
    );
    void markConversationReadAction(activeConvId);
  }, [activeConvId, messages, profile.id]);

  // Supabase Realtime subscription for live messages + conversation updates
  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`chat-${activeConvId ?? "inbox"}-${profile.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          ...(activeConvId ? { filter: `conversation_id=eq.${activeConvId}` } : {}),
        },
        (payload) => {
          const incoming = payload.new as ChatMessage;
          if (activeConvId && incoming.conversation_id === activeConvId) {
            setMessages((prev) => {
              if (prev.some((m) => m.id === incoming.id)) return prev;
              return [...prev, incoming];
            });
          }

          setConversations((prev) =>
            prev
              .map((conv) => {
                if (conv.id !== incoming.conversation_id) return conv;
                const isUnread =
                  incoming.sender_id !== profile.id && activeConvId !== conv.id;
                return {
                  ...conv,
                  last_message_at: incoming.created_at,
                  last_message_preview: incoming.body.slice(0, 120),
                  unread_count: isUnread ? conv.unread_count + 1 : conv.unread_count,
                };
              })
              .sort((a, b) => new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime()),
          );
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "messages",
          ...(activeConvId ? { filter: `conversation_id=eq.${activeConvId}` } : {}),
        },
        (payload) => {
          const updated = payload.new as ChatMessage;
          setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
        },
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "conversations",
        },
        () => {
          router.refresh();
        },
      )
      .subscribe((status) => {
        setRealtimeLive(status === "SUBSCRIBED");
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [activeConvId, profile.id, router]);

  // Periodic sync fallback every 5s in case Realtime isn't enabled in Supabase yet
  useEffect(() => {
    if (!activeConvId) return;
    const supabase = createClient();
    const interval = setInterval(async () => {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", activeConvId)
        .order("created_at", { ascending: true });
      if (data) {
        setMessages(data as ChatMessage[]);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [activeConvId]);

  const filteredConversations = useMemo(() => {
    if (filter === "buying") return conversations.filter((c) => c.buyer_id === profile.id);
    if (filter === "selling") return conversations.filter((c) => c.seller_id === profile.id);
    return conversations;
  }, [conversations, filter, profile.id]);

  const isBuyerInActive = activeConversation ? activeConversation.buyer_id === profile.id : false;
  const otherPerson = activeConversation
    ? isBuyerInActive
      ? activeConversation.seller
      : activeConversation.buyer
    : null;

  const quickReplies = isBuyerInActive
    ? [
        "Is this still available?",
        "Can we meet at SIT Canteen?",
        "Can we meet at SIT Main Gate?",
        "What is the final price?",
      ]
    : [
        "Yes, it is still available!",
        "Let's meet at SIT Canteen.",
        "Can meet near Anna Shop / Juice Centre.",
        "Check condition first, then pay via UPI.",
      ];

  const handleSendText = (customText?: string) => {
    if (!activeConversation) return;
    const content = (customText ?? text).trim();
    if (!content) return;

    if (!customText) setText("");
    startSending(async () => {
      const res = await sendMessageAction({
        conversationId: activeConversation.id,
        body: content,
        messageType: "text",
      });
      if (res.error) {
        toast.error(res.error);
        if (!customText) setText(content);
        return;
      }
      if (res.message) {
        setMessages((prev) => (prev.some((m) => m.id === res.message!.id) ? prev : [...prev, res.message!]));
        setConversations((prev) =>
          prev
            .map((c) =>
              c.id === activeConversation.id
                ? {
                    ...c,
                    last_message_at: res.message!.created_at,
                    last_message_preview: res.message!.body.slice(0, 120),
                  }
                : c,
            )
            .sort((a, b) => new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime()),
        );
      }
    });
  };

  const handleSendOffer = () => {
    if (!activeConversation?.listing) return;
    if (!Number.isFinite(offerAmount) || offerAmount <= 0) {
      toast.error("Please enter a valid offer amount.");
      return;
    }
    const listingTitle = activeConversation.listing.title;
    const body = `Sent an offer of ${formatINR(offerAmount)} for "${listingTitle}" (Meet at ${offerLandmark}).`;

    startSending(async () => {
      const res = await sendMessageAction({
        conversationId: activeConversation.id,
        body,
        messageType: "offer",
        offerAmount,
        pickupLandmark: offerLandmark,
      });
      if (res.error) {
        toast.error(res.error);
        return;
      }
      setShowOfferBox(false);
      if (res.message) {
        setMessages((prev) => (prev.some((m) => m.id === res.message!.id) ? prev : [...prev, res.message!]));
      }
      toast.success("Offer sent in live chat!");
    });
  };

  if (schemaMissing) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-amber-500/40 bg-amber-500/5 p-8 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600">
          <Database className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-foreground">Live Chat Database Setup Required</h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Run <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">supabase/chat_migration.sql</code> in
          your Supabase Dashboard &rarr; SQL Editor to enable real-time buyer &amp; seller messaging.
        </p>
      </div>
    );
  }

  return (
    <div className="grid h-[calc(100vh-11rem)] min-h-[540px] overflow-hidden rounded-3xl border border-border/80 bg-card shadow-lg lg:grid-cols-[340px_1fr]">
      {/* ================= LEFT: CONVERSATION LIST ================= */}
      <aside
        className={`flex flex-col border-r border-border/80 bg-muted/20 ${
          activeConversation ? "hidden lg:flex" : "flex"
        }`}
      >
        <div className="border-b border-border/70 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-extrabold tracking-tight text-foreground flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-primary" />
              <span>Campus Chats</span>
            </h1>
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              Inbuilt Live
            </span>
          </div>

          {/* Role Filter Pills */}
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1 text-xs font-semibold">
            {(["all", "buying", "selling"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-lg py-1.5 capitalize transition ${
                  filter === tab
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-border/50">
          {filteredConversations.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <MessageCircle className="mx-auto h-10 w-10 text-muted-foreground/40" />
              <p className="text-sm font-semibold text-foreground">No conversations yet</p>
              <p className="text-xs text-muted-foreground">
                Open any listing and tap <strong>Chat with Seller</strong> or <strong>Make an Offer</strong>.
              </p>
              <Button asChild size="sm" variant="outline" className="rounded-xl">
                <Link href="/browse">Browse Campus Deals</Link>
              </Button>
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const isBuyer = conv.buyer_id === profile.id;
              const partner = isBuyer ? conv.seller : conv.buyer;
              const selected = activeConversation?.id === conv.id;
              const thumb = conv.listing?.images?.[0];

              return (
                <Link
                  key={conv.id}
                  href={`/messages/${conv.id}`}
                  className={`flex items-start gap-3 p-3.5 transition hover:bg-muted/60 ${
                    selected ? "bg-primary/10 border-l-4 border-l-primary" : ""
                  }`}
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border/70 bg-muted">
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb} alt={conv.listing?.title ?? "Item"} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-bold text-primary bg-primary/10">
                        {initials(partner?.full_name ?? "ST")}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold text-foreground">
                        {partner?.full_name ?? "SIT Student"}
                      </span>
                      <span className="shrink-0 text-[10px] text-muted-foreground">
                        {formatConvDate(conv.last_message_at)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px]">
                      <span
                        className={`rounded px-1.5 py-0.2 font-bold uppercase tracking-wide text-[9px] ${
                          isBuyer
                            ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                            : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        }`}
                      >
                        {isBuyer ? "Buying" : "Selling"}
                      </span>
                      <span className="truncate font-medium text-muted-foreground">
                        {conv.listing?.title ?? "Listing"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <p className="truncate text-xs text-muted-foreground">
                        {conv.last_message_preview || "Say hi to start negotiating..."}
                      </p>
                      {conv.unread_count > 0 && (
                        <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
                          {conv.unread_count}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </aside>

      {/* ================= RIGHT: ACTIVE CHAT THREAD ================= */}
      <section
        className={`flex flex-col bg-background/60 ${
          activeConversation ? "flex" : "hidden lg:flex"
        }`}
      >
        {!activeConversation ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center space-y-3">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/10 text-primary">
              <MessageCircle className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-bold text-foreground">SIT Student Live Chat</h2>
            <p className="max-w-sm text-sm text-muted-foreground">
              Select a conversation on the left to negotiate prices, verify item condition, or agree on a campus pickup
              landmark directly inside College Loop.
            </p>
          </div>
        ) : (
          <>
            {/* Top Thread Header */}
            <div className="border-b border-border/80 bg-card px-4 py-3 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Button asChild variant="ghost" size="icon" className="h-8 w-8 shrink-0 lg:hidden">
                    <Link href="/messages" aria-label="All chats">
                      <ArrowLeft className="h-4 w-4" />
                    </Link>
                  </Button>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-sm font-bold text-white shadow-sm">
                    {initials(otherPerson?.full_name ?? "ST")}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate font-bold text-sm text-foreground">
                        {otherPerson?.full_name ?? "SIT Student"}
                      </p>
                      <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-500" />
                      <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
                        {otherPerson?.usn ?? "SIT"}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          realtimeLive ? "bg-emerald-500 animate-pulse" : "bg-blue-500"
                        }`}
                      />
                      <span>{realtimeLive ? "Live sync active" : "Connected"}</span>
                      {otherPerson?.branch && <span>&middot; {otherPerson.branch}</span>}
                      {otherPerson?.year && <span>Year {otherPerson.year}</span>}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {activeConversation.listing && (
                    <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex rounded-xl text-xs">
                      <Link href={`/listings/${activeConversation.listing.id}`}>View Item</Link>
                    </Button>
                  )}
                  {isBuyerInActive && activeConversation.listing?.status === "available" && (
                    <Button
                      asChild
                      size="sm"
                      className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-xs font-bold text-white shadow-sm gap-1"
                    >
                      <Link href={`/listings/${activeConversation.listing.id}/buy`}>
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>Buy Now</span>
                      </Link>
                    </Button>
                  )}
                </div>
              </div>

              {/* Listing Context Bar */}
              {activeConversation.listing && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/40 px-3 py-2 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {activeConversation.listing.images?.[0] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={activeConversation.listing.images[0]}
                        alt={activeConversation.listing.title}
                        className="h-8 w-8 rounded-lg object-cover shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <Link
                        href={`/listings/${activeConversation.listing.id}`}
                        className="truncate font-semibold text-foreground hover:underline block"
                      >
                        {activeConversation.listing.title}
                      </Link>
                      <span className="font-bold text-primary">{formatINR(activeConversation.listing.price)}</span>
                    </div>
                  </div>
                  <ListingStatusBadge status={activeConversation.listing.status} />
                </div>
              )}
            </div>

            {/* Messages Scroll Feed */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="mx-auto my-8 max-w-sm rounded-2xl border border-dashed border-border bg-card/80 p-6 text-center space-y-2">
                  <Sparkles className="mx-auto h-6 w-6 text-primary" />
                  <p className="text-sm font-bold text-foreground">Start the conversation!</p>
                  <p className="text-xs text-muted-foreground">
                    Ask about item condition, negotiate the price, or pick a convenient SIT campus landmark to meet.
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.sender_id === profile.id;
                  const isOffer = msg.message_type === "offer";

                  return (
                    <div key={msg.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[82%] sm:max-w-[70%] rounded-2xl px-3.5 py-2.5 shadow-sm ${
                          isOffer
                            ? isMine
                              ? "border border-emerald-400/50 bg-gradient-to-br from-emerald-600 to-teal-700 text-white"
                              : "border-2 border-emerald-500/40 bg-emerald-500/10 text-foreground"
                            : isMine
                              ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white"
                              : "border border-border/80 bg-card text-foreground"
                        }`}
                      >
                        {isOffer && msg.offer_amount != null && (
                          <div
                            className={`mb-2 rounded-xl p-2.5 text-xs ${
                              isMine ? "bg-white/15 text-white" : "bg-card border border-emerald-500/30"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-4">
                              <span className="font-bold uppercase tracking-wider text-[10px] flex items-center gap-1">
                                <BadgePercent className="h-3.5 w-3.5" /> Campus Offer
                              </span>
                              <span className="text-base font-black">{formatINR(msg.offer_amount)}</span>
                            </div>
                            {msg.pickup_landmark && (
                              <p className="mt-1 flex items-center gap-1 text-[11px] opacity-90">
                                <MapPin className="h-3 w-3 shrink-0" />
                                <span>Pickup: {msg.pickup_landmark}</span>
                              </p>
                            )}
                          </div>
                        )}

                        <p className="whitespace-pre-wrap text-sm leading-relaxed break-words">{msg.body}</p>

                        <div
                          className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                            isMine ? "text-white/75" : "text-muted-foreground"
                          }`}
                        >
                          <span>{formatMsgTime(msg.created_at)}</span>
                          {isMine &&
                            (msg.read_at ? (
                              <CheckCheck className="h-3 w-3 text-sky-200" />
                            ) : (
                              <Check className="h-3 w-3" />
                            ))}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Inline Quick Offer Drawer (for Buyers) */}
            {showOfferBox && isBuyerInActive && activeConversation.listing && (
              <div className="border-t border-emerald-500/30 bg-emerald-500/5 px-4 py-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                    <BadgePercent className="h-4 w-4" /> Send Quick Counter-Offer
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowOfferBox(false)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid gap-2 sm:grid-cols-[140px_1fr_auto]">
                  <Input
                    type="number"
                    min={1}
                    value={offerAmount}
                    onChange={(e) => setOfferAmount(Number(e.target.value) || 0)}
                    placeholder="Offer ₹"
                    className="h-9 rounded-xl font-bold"
                  />
                  <select
                    value={offerLandmark}
                    onChange={(e) => setOfferLandmark(e.target.value)}
                    className="h-9 rounded-xl border border-input bg-background px-2.5 text-xs font-semibold"
                  >
                    {CAMPUS_LANDMARKS.map((spot) => (
                      <option key={spot} value={spot}>
                        {spot}
                      </option>
                    ))}
                  </select>
                  <Button
                    type="button"
                    size="sm"
                    disabled={sending}
                    onClick={handleSendOffer}
                    className="h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                  >
                    Send Offer
                  </Button>
                </div>
              </div>
            )}

            {/* Quick Reply Chips + Composer */}
            <div className="border-t border-border/80 bg-card p-3 space-y-2.5">
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {quickReplies.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    disabled={sending}
                    onClick={() => handleSendText(chip)}
                    className="shrink-0 rounded-full border border-border/80 bg-muted/50 px-3 py-1 text-[11px] font-medium text-foreground hover:border-primary/50 hover:bg-primary/10 transition"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendText();
                }}
                className="flex items-center gap-2"
              >
                {isBuyerInActive && activeConversation.listing?.status === "available" && (
                  <Button
                    type="button"
                    variant={showOfferBox ? "default" : "outline"}
                    size="icon"
                    title="Send Price Offer"
                    onClick={() => setShowOfferBox((v) => !v)}
                    className="h-10 w-10 shrink-0 rounded-xl"
                  >
                    <BadgePercent className="h-4 w-4" />
                  </Button>
                )}

                <Input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Write a message to negotiate or pick a meetup spot..."
                  maxLength={1500}
                  className="h-10 flex-1 rounded-xl"
                />

                <Button
                  type="submit"
                  disabled={sending || !text.trim()}
                  className="h-10 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 font-bold text-white shadow-sm gap-1.5"
                >
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  <span className="hidden sm:inline">Send</span>
                </Button>
              </form>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
