export const APP_NAME = "College Loop";
export const CAMPUS_NAME = "Siddaganga Institute of Technology, Tumakuru";
export const PRIMARY_COLOR = "#1E40AF";

export const HOSTEL_BLOCKS = [
  "Lalbahadur Shastri Block",
  "Basaveshwara Block",
  "Allamaprabhu Block",
  "Mahatma Gandhi Block",
  "Akkamahadevi Block",
  "Day Scholar",
] as const;

export const CAMPUS_LANDMARKS = [
  "SIT Main Gate",
  "SIT Back Gate",
  "Anna Shop / Juice Centre",
  "SIT Canteen",
  "SIT Coffee Shop",
] as const;

export const BRANCHES = [
  "CS",
  "IS",
  "CV",
  "ME",
  "EE",
  "EC",
  "TE",
  "AI",
  "AD",
  "BT",
  "CH",
  "IE",
  "AS",
  "AIML",
] as const;

export const YEARS = ["1", "2", "3", "4"] as const;

export const CONDITIONS = [
  { value: "like_new", label: "Like New" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
  { value: "needs_repair", label: "Needs Repair" },
] as const;

export const LISTING_STATUSES = ["pending", "available", "sold", "rejected"] as const;
export const ORDER_STATUSES = [
  "awaiting_payment",
  "awaiting_confirmation",
  "completed",
  "cancelled",
] as const;
export const TICKET_STATUSES = ["open", "replied", "resolved"] as const;

export const MAX_LISTING_IMAGES = 5;
export const LISTING_IMAGE_BUCKET = "listing-images";

export const UPI_PATTERN = /^[\w.\-]{2,256}@[a-zA-Z]{2,64}$/;

export const DEFAULT_CATEGORIES = [
  { slug: "textbooks", name: "Textbooks", icon: "BookOpen" },
  { slug: "electronics", name: "Electronics", icon: "Laptop" },
  { slug: "furniture", name: "Furniture", icon: "Armchair" },
  { slug: "clothing", name: "Clothing", icon: "Shirt" },
  { slug: "lab-equipment", name: "Lab Equipment", icon: "FlaskConical" },
  { slug: "sports", name: "Sports", icon: "Dumbbell" },
  { slug: "miscellaneous", name: "Miscellaneous", icon: "Boxes" },
] as const;
