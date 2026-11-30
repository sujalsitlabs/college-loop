import { createClient } from "@/lib/supabase/server";
import type {
  Category,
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
