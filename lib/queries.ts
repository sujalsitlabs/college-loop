import { createClient } from "@/lib/supabase/server";
import type {
  Category,
  ChatMessage,
  Conversation,
  ConversationWithRelations,
  Listing,
  ListingWithRelations,
  OrderWithRelations,
  Profile,
  PublicProfile,
  SupportTicket,
} from "@/lib/types";

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("categories").select("*").order("name");
  if (error) throw error;
  return data ?? [];
}

async function attachSellers(listings: Listing[]): Promise<ListingWithRelations[]> {
  if (listings.length === 0) return [];
  const supabase = await createClient();
  const ids = [...new Set(listings.map((l) => l.seller_id))];
  const categoryIds = [...new Set(listings.map((l) => l.category_id))];

  const [{ data: sellers }, { data: categories }] = await Promise.all([
    supabase.from("public_profiles").select("*").in("id", ids),
    supabase.from("categories").select("*").in("id", categoryIds),
  ]);

  const sellerMap = new Map((sellers as PublicProfile[] | null)?.map((s) => [s.id, s]));
  const catMap = new Map((categories as Category[] | null)?.map((c) => [c.id, c]));

  return listings.map((listing) => ({
    ...listing,
    seller: sellerMap.get(listing.seller_id) ?? null,
    category: catMap.get(listing.category_id) ?? null,
  }));
}

export async function getListings(filters?: {
  category?: string;
  q?: string;
  min?: number;
  max?: number;
  condition?: string;
  sort?: string;
  status?: string;
  sellerId?: string;
}): Promise<ListingWithRelations[]> {
  const supabase = await createClient();
  let query = supabase.from("listings").select("*");

  // Sorting
  if (filters?.sort === "price_asc") {
    query = query.order("price", { ascending: true });
  } else if (filters?.sort === "price_desc") {
    query = query.order("price", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  if (filters?.status) query = query.eq("status", filters.status);
  else if (!filters?.sellerId) query = query.eq("status", "available");

  if (filters?.condition) query = query.eq("condition", filters.condition);
  if (filters?.sellerId) query = query.eq("seller_id", filters.sellerId);
  if (filters?.q) query = query.or(`title.ilike.%${filters.q}%,description.ilike.%${filters.q}%`);
  if (filters?.min != null) query = query.gte("price", filters.min);
  if (filters?.max != null) query = query.lte("price", filters.max);

  if (filters?.category) {
    const { data: cat } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", filters.category)
      .maybeSingle();
    if (cat) query = query.eq("category_id", cat.id);
  }

  const { data, error } = await query;
  if (error) throw error;
  return attachSellers((data as Listing[]) ?? []);
}

export async function getListingById(id: string): Promise<ListingWithRelations | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("listings").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const [attached] = await attachSellers([data as Listing]);
  return attached ?? null;
}

export async function getWishlistIds(userId: string): Promise<string[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("wishlists").select("listing_id").eq("user_id", userId);
  return (data ?? []).map((row) => row.listing_id as string);
}

export async function getWishlistListings(userId: string): Promise<ListingWithRelations[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("wishlists").select("listing_id").eq("user_id", userId);
  if (error) throw error;
  const ids = (data ?? []).map((row) => row.listing_id as string);
  if (ids.length === 0) return [];
  const { data: listings } = await supabase.from("listings").select("*").in("id", ids);
  return attachSellers((listings as Listing[]) ?? []);
}

export async function getOrdersForUser(userId: string): Promise<OrderWithRelations[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
    .order("created_at", { ascending: false });
  if (error) throw error;
  const orders = data ?? [];
  if (orders.length === 0) return [];

  const listingIds = [...new Set(orders.map((o) => o.listing_id))];
  const profileIds = [...new Set(orders.flatMap((o) => [o.buyer_id, o.seller_id]))];

  const [{ data: listings }, { data: profiles }] = await Promise.all([
    supabase.from("listings").select("*").in("id", listingIds),
    supabase.from("public_profiles").select("*").in("id", profileIds),
  ]);

  const listingMap = new Map((listings as Listing[] | null)?.map((l) => [l.id, l]));
  const profileMap = new Map((profiles as PublicProfile[] | null)?.map((p) => [p.id, p]));

  return orders.map((order) => ({
    ...order,
    listing: listingMap.get(order.listing_id) ?? null,
    buyer: profileMap.get(order.buyer_id) ?? null,
    seller: profileMap.get(order.seller_id) ?? null,
  })) as OrderWithRelations[];
}

export async function getMyTickets(userId: string): Promise<SupportTicket[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("support_tickets")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as SupportTicket[]) ?? [];
}

export async function getAllTickets(): Promise<(SupportTicket & { user?: PublicProfile | null })[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("support_tickets")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  const tickets = (data as SupportTicket[]) ?? [];
  const ids = [...new Set(tickets.map((t) => t.user_id))];
  const { data: profiles } = await supabase.from("public_profiles").select("*").in("id", ids);
  const map = new Map((profiles as PublicProfile[] | null)?.map((p) => [p.id, p]));
  return tickets.map((t) => ({ ...t, user: map.get(t.user_id) ?? null }));
}

export async function getAllUsers(): Promise<Profile[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data as Profile[]) ?? [];
}

export async function getAllOrders(): Promise<OrderWithRelations[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  const orders = data ?? [];
  if (orders.length === 0) return [];
  const listingIds = [...new Set(orders.map((o) => o.listing_id))];
  const profileIds = [...new Set(orders.flatMap((o) => [o.buyer_id, o.seller_id]))];
  const [{ data: listings }, { data: profiles }] = await Promise.all([
    supabase.from("listings").select("*").in("id", listingIds),
    supabase.from("public_profiles").select("*").in("id", profileIds),
  ]);
  const listingMap = new Map((listings as Listing[] | null)?.map((l) => [l.id, l]));
  const profileMap = new Map((profiles as PublicProfile[] | null)?.map((p) => [p.id, p]));
  return orders.map((order) => ({
    ...order,
    listing: listingMap.get(order.listing_id) ?? null,
    buyer: profileMap.get(order.buyer_id) ?? null,
    seller: profileMap.get(order.seller_id) ?? null,
  })) as OrderWithRelations[];
}

export async function getPendingListings(): Promise<ListingWithRelations[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .in("status", ["pending", "rejected"])
    .order("created_at", { ascending: false });
  if (error) throw error;
  return attachSellers((data as Listing[]) ?? []);
}

export async function getAdminListings(): Promise<ListingWithRelations[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("listings").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return attachSellers((data as Listing[]) ?? []);
}

function isMissingChatTable(message?: string) {
  if (!message) return false;
  return (
    message.includes("conversations") ||
    message.includes("messages") ||
    message.includes("schema cache") ||
    message.includes("does not exist")
  );
}

export async function getConversationsForUser(
  userId: string,
): Promise<{ conversations: ConversationWithRelations[]; schemaMissing: boolean }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
    .order("last_message_at", { ascending: false });

  if (error) {
    if (isMissingChatTable(error.message)) {
      return { conversations: [], schemaMissing: true };
    }
    throw error;
  }

  const rows = (data as Conversation[]) ?? [];
  if (rows.length === 0) return { conversations: [], schemaMissing: false };

  const listingIds = [...new Set(rows.map((c) => c.listing_id))];
  const profileIds = [...new Set(rows.flatMap((c) => [c.buyer_id, c.seller_id]))];
  const convIds = rows.map((c) => c.id);

  const [{ data: listings }, { data: profiles }, { data: unreadRows }] = await Promise.all([
    supabase.from("listings").select("*").in("id", listingIds),
    supabase.from("public_profiles").select("*").in("id", profileIds),
    supabase
      .from("messages")
      .select("conversation_id")
      .in("conversation_id", convIds)
      .neq("sender_id", userId)
      .is("read_at", null),
  ]);

  const listingMap = new Map((listings as Listing[] | null)?.map((l) => [l.id, l]));
  const profileMap = new Map((profiles as PublicProfile[] | null)?.map((p) => [p.id, p]));
  const unreadMap = new Map<string, number>();
  for (const row of unreadRows ?? []) {
    const cid = row.conversation_id as string;
    unreadMap.set(cid, (unreadMap.get(cid) ?? 0) + 1);
  }

  return {
    schemaMissing: false,
    conversations: rows.map((conv) => ({
      ...conv,
      listing: listingMap.get(conv.listing_id) ?? null,
      buyer: profileMap.get(conv.buyer_id) ?? null,
      seller: profileMap.get(conv.seller_id) ?? null,
      unread_count: unreadMap.get(conv.id) ?? 0,
    })),
  };
}

export async function getConversationById(
  conversationId: string,
  userId: string,
): Promise<ConversationWithRelations | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .eq("id", conversationId)
    .maybeSingle();

  if (error) {
    if (isMissingChatTable(error.message)) return null;
    throw error;
  }
  if (!data) return null;

  const conv = data as Conversation;
  if (conv.buyer_id !== userId && conv.seller_id !== userId) return null;

  const [{ data: listing }, { data: profiles }, { data: unreadRows }] = await Promise.all([
    supabase.from("listings").select("*").eq("id", conv.listing_id).maybeSingle(),
    supabase.from("public_profiles").select("*").in("id", [conv.buyer_id, conv.seller_id]),
    supabase
      .from("messages")
      .select("id")
      .eq("conversation_id", conv.id)
      .neq("sender_id", userId)
      .is("read_at", null),
  ]);

  const profileMap = new Map((profiles as PublicProfile[] | null)?.map((p) => [p.id, p]));

  return {
    ...conv,
    listing: (listing as Listing | null) ?? null,
    buyer: profileMap.get(conv.buyer_id) ?? null,
    seller: profileMap.get(conv.seller_id) ?? null,
    unread_count: unreadRows?.length ?? 0,
  };
}

export async function getMessagesForConversation(conversationId: string): Promise<ChatMessage[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  if (error) {
    if (isMissingChatTable(error.message)) return [];
    throw error;
  }
  return (data as ChatMessage[]) ?? [];
}

export async function getUnreadMessageCount(userId: string): Promise<number> {
  try {
    const supabase = await createClient();
    const { data: convs, error: convErr } = await supabase
      .from("conversations")
      .select("id")
      .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`);
    if (convErr || !convs?.length) return 0;

    const convIds = convs.map((c) => c.id as string);
    const { count, error } = await supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .in("conversation_id", convIds)
      .neq("sender_id", userId)
      .is("read_at", null);

    if (error) return 0;
    return count ?? 0;
  } catch {
    return 0;
  }
}

export async function getListingConversationCount(listingId: string, sellerId: string): Promise<number> {
  try {
    const supabase = await createClient();
    const { count, error } = await supabase
      .from("conversations")
      .select("id", { count: "exact", head: true })
      .eq("listing_id", listingId)
      .eq("seller_id", sellerId);
    if (error) return 0;
    return count ?? 0;
  } catch {
    return 0;
  }
}
