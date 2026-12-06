export type UserRole = "student" | "admin";
export type PreferredMode = "buy" | "sell";
export type ListingStatus = "pending" | "available" | "sold" | "rejected";
export type ListingCondition = "like_new" | "good" | "fair" | "needs_repair";
export type OrderStatus =
  | "awaiting_payment"
  | "awaiting_confirmation"
  | "completed"
  | "cancelled";
export type TicketStatus = "open" | "replied" | "resolved";

export type Profile = {
  id: string;
  usn: string;
  full_name: string;
  phone: string;
  email: string;
  branch: string | null;
  year: string | null;
  role: UserRole;
  preferred_mode: PreferredMode | null;
  hostel_block: string | null;
  upi_id: string | null;
  account_holder_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type PublicProfile = {
  id: string;
  usn: string;
  full_name: string;
  branch: string | null;
  year: string | null;
  preferred_mode: PreferredMode | null;
  avatar_url: string | null;
  created_at: string;
};

export type Category = {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  created_at: string;
};

export type Listing = {
  id: string;
  seller_id: string;
  category_id: string;
  title: string;
  description: string;
  price: number;
  condition: ListingCondition;
  status: ListingStatus;
  rejection_reason: string | null;
  images: string[];
  created_at: string;
  updated_at: string;
};

export type ListingWithRelations = Listing & {
  category: Category | null;
  seller: PublicProfile | null;
};

export type SellerContact = {
  full_name: string;
  phone: string | null;
  email: string | null;
  hostel_block: string | null;
  upi_id: string | null;
  account_holder_name: string | null;
};

export type Order = {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  amount: number;
  status: OrderStatus;
  buyer_marked_paid_at: string | null;
  seller_confirmed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type OrderWithRelations = Order & {
  listing: Listing | null;
  buyer: PublicProfile | null;
  seller: PublicProfile | null;
};

export type SupportTicket = {
  id: string;
  user_id: string;
  subject: string;
  message: string;
  status: TicketStatus;
  admin_reply: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
};

export type WishlistItem = {
  user_id: string;
  listing_id: string;
  created_at: string;
};

export type MessageType = "text" | "offer";

export type Conversation = {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  last_message_at: string;
  last_message_preview: string | null;
  created_at: string;
};

export type ChatMessage = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  message_type: MessageType;
  offer_amount: number | null;
  pickup_landmark: string | null;
  read_at: string | null;
  created_at: string;
};

export type ConversationWithRelations = Conversation & {
  listing: Listing | null;
  buyer: PublicProfile | null;
  seller: PublicProfile | null;
  unread_count: number;
};
