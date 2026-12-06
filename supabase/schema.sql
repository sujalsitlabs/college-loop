-- College Loop — SIT Tumakuru student marketplace
-- Run this in the Supabase SQL editor (or via CLI) after creating the project.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  usn text not null unique,
  full_name text not null,
  phone text not null,
  email text not null,
  branch text,
  year text,
  role text not null default 'student' check (role in ('student', 'admin')),
  preferred_mode text check (preferred_mode in ('buy', 'sell')),
  hostel_block text,
  upi_id text,
  account_holder_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  icon text,
  created_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid not null references public.categories(id),
  title text not null,
  description text not null,
  price numeric(10, 2) not null check (price >= 0),
  condition text not null check (condition in ('like_new', 'good', 'fair', 'needs_repair')),
  status text not null default 'pending' check (status in ('pending', 'available', 'sold', 'rejected')),
  rejection_reason text,
  images text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.wishlists (
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id),
  buyer_id uuid not null references public.profiles(id),
  seller_id uuid not null references public.profiles(id),
  amount numeric(10, 2) not null,
  status text not null default 'awaiting_payment'
    check (status in ('awaiting_payment', 'awaiting_confirmation', 'completed', 'cancelled')),
  buyer_marked_paid_at timestamptz,
  seller_confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (listing_id, buyer_id)
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'replied', 'resolved')),
  admin_reply text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- ---------------------------------------------------------------------------
-- Public profile view (hides contact + UPI)
-- ---------------------------------------------------------------------------

-- Runs as owner so buyers can see names without UPI / phone / email.
create or replace view public.public_profiles as
select
  id,
  usn,
  full_name,
  branch,
  year,
  preferred_mode,
  avatar_url,
  created_at
from public.profiles;

alter view public.public_profiles set (security_invoker = false);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists listings_updated_at on public.listings;
create trigger listings_updated_at
before update on public.listings
for each row execute function public.set_updated_at();

drop trigger if exists orders_updated_at on public.orders;
create trigger orders_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

drop trigger if exists support_tickets_updated_at on public.support_tickets;
create trigger support_tickets_updated_at
before update on public.support_tickets
for each row execute function public.set_updated_at();

-- New auth user → profile
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  incoming_email text;
  incoming_role text;
begin
  incoming_email := coalesce(new.email, new.raw_user_meta_data->>'email', '');
  incoming_role := case
    when lower(incoming_email) = 'admin@collegeloop.sit' then 'admin'
    when coalesce(new.raw_user_meta_data->>'role', '') = 'admin' then 'admin'
    else 'student'
  end;

  insert into public.profiles (
    id, usn, full_name, phone, email, branch, year, role
  ) values (
    new.id,
    upper(coalesce(new.raw_user_meta_data->>'usn', '')),
    coalesce(new.raw_user_meta_data->>'full_name', 'SIT Student'),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    incoming_email,
    nullif(new.raw_user_meta_data->>'branch', ''),
    nullif(new.raw_user_meta_data->>'year', ''),
    incoming_role
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Buyer marks UPI transfer as done
create or replace function public.mark_order_paid(p_order_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  rec public.orders;
begin
  select * into rec from public.orders where id = p_order_id;
  if rec.id is null then
    raise exception 'Order not found';
  end if;
  if rec.buyer_id <> auth.uid() then
    raise exception 'Only the buyer can mark this paid';
  end if;
  if rec.status <> 'awaiting_payment' then
    raise exception 'Order is not waiting for payment';
  end if;

  update public.orders
  set status = 'awaiting_confirmation', buyer_marked_paid_at = now()
  where id = p_order_id
  returning * into rec;

  return rec;
end;
$$;

-- Seller confirms money received → listing sold
create or replace function public.confirm_order_payment(p_order_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  rec public.orders;
begin
  select * into rec from public.orders where id = p_order_id;
  if rec.id is null then
    raise exception 'Order not found';
  end if;
  if rec.seller_id <> auth.uid() and not public.is_admin() then
    raise exception 'Only the seller can confirm payment';
  end if;
  if rec.status <> 'awaiting_confirmation' then
    raise exception 'Buyer has not marked this as paid yet';
  end if;

  update public.orders
  set status = 'completed', seller_confirmed_at = now()
  where id = p_order_id
  returning * into rec;

  update public.listings
  set status = 'sold'
  where id = rec.listing_id;

  update public.orders
  set status = 'cancelled'
  where listing_id = rec.listing_id
    and id <> rec.id
    and status in ('awaiting_payment', 'awaiting_confirmation');

  return rec;
end;
$$;

-- Seller contact is visible only to signed-in users looking at a real listing
create or replace function public.get_seller_contact(p_listing_id uuid)
returns table (
  full_name text,
  phone text,
  email text,
  hostel_block text,
  upi_id text,
  account_holder_name text
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  if not exists (
    select 1 from public.listings l
    where l.id = p_listing_id
      and (
        l.seller_id = auth.uid()
        or public.is_admin()
        or l.status in ('available', 'sold', 'pending')
      )
  ) then
    raise exception 'Listing not found';
  end if;

  return query
  select
    p.full_name,
    case when public.is_admin() or l.seller_id = auth.uid() then p.phone else null end,
    case when public.is_admin() or l.seller_id = auth.uid() then p.email else null end,
    p.hostel_block,
    p.upi_id,
    p.account_holder_name
  from public.listings l
  join public.profiles p on p.id = l.seller_id
  where l.id = p_listing_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index if not exists listings_status_idx on public.listings (status);
create index if not exists listings_category_idx on public.listings (category_id);
create index if not exists listings_seller_idx on public.listings (seller_id);
create index if not exists listings_created_idx on public.listings (created_at desc);
create index if not exists orders_buyer_idx on public.orders (buyer_id);
create index if not exists orders_seller_idx on public.orders (seller_id);
create index if not exists support_user_idx on public.support_tickets (user_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.listings enable row level security;
alter table public.wishlists enable row level security;
alter table public.orders enable row level security;
alter table public.support_tickets enable row level security;

-- Profiles
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
on public.profiles for select
using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles for update
using (id = auth.uid())
with check (id = auth.uid());

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    new.role := old.role;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role
before update on public.profiles
for each row execute function public.protect_profile_role();

drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update"
on public.profiles for update
using (public.is_admin());

-- Categories
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read"
on public.categories for select
using (true);

drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write"
on public.categories for all
using (public.is_admin())
with check (public.is_admin());

-- Listings
drop policy if exists "listings_public_available" on public.listings;
create policy "listings_public_available"
on public.listings for select
using (
  status in ('available', 'sold')
  or seller_id = auth.uid()
  or public.is_admin()
  or exists (
    select 1 from public.orders o
    where o.listing_id = listings.id and o.buyer_id = auth.uid()
  )
);

drop policy if exists "listings_insert_own" on public.listings;
create policy "listings_insert_own"
on public.listings for insert
with check (
  seller_id = auth.uid()
  and (status = 'pending' or public.is_admin())
);

drop policy if exists "listings_update_own_pending" on public.listings;
create policy "listings_update_own_pending"
on public.listings for update
using (seller_id = auth.uid())
with check (seller_id = auth.uid() and status in ('pending', 'rejected'));

drop policy if exists "listings_admin_update" on public.listings;
create policy "listings_admin_update"
on public.listings for update
using (public.is_admin());

drop policy if exists "listings_delete_own_or_admin" on public.listings;
create policy "listings_delete_own_or_admin"
on public.listings for delete
using (seller_id = auth.uid() or public.is_admin());

-- Wishlists
drop policy if exists "wishlists_own" on public.wishlists;
create policy "wishlists_own"
on public.wishlists for all
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Orders
drop policy if exists "orders_select_parties" on public.orders;
create policy "orders_select_parties"
on public.orders for select
using (buyer_id = auth.uid() or seller_id = auth.uid() or public.is_admin());

drop policy if exists "orders_insert_buyer" on public.orders;
create policy "orders_insert_buyer"
on public.orders for insert
with check (buyer_id = auth.uid() and status = 'awaiting_payment');

drop policy if exists "orders_update_parties" on public.orders;
create policy "orders_update_parties"
on public.orders for update
using (buyer_id = auth.uid() or seller_id = auth.uid() or public.is_admin());

-- Support
drop policy if exists "tickets_select_own_or_admin" on public.support_tickets;
create policy "tickets_select_own_or_admin"
on public.support_tickets for select
using (user_id = auth.uid() or public.is_admin());

drop policy if exists "tickets_insert_own" on public.support_tickets;
create policy "tickets_insert_own"
on public.support_tickets for insert
with check (user_id = auth.uid());

drop policy if exists "tickets_admin_update" on public.support_tickets;
create policy "tickets_admin_update"
on public.support_tickets for update
using (public.is_admin());

-- Grants for view
grant select on public.public_profiles to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.get_seller_contact(uuid) to authenticated;
grant execute on function public.mark_order_paid(uuid) to authenticated;
grant execute on function public.confirm_order_payment(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Storage
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('listing-images', 'listing-images', true)
on conflict (id) do nothing;

drop policy if exists "listing_images_public_read" on storage.objects;
create policy "listing_images_public_read"
on storage.objects for select
using (bucket_id = 'listing-images');

drop policy if exists "listing_images_auth_insert" on storage.objects;
create policy "listing_images_auth_insert"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'listing-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "listing_images_own_update" on storage.objects;
create policy "listing_images_own_update"
on storage.objects for update
to authenticated
using (
  bucket_id = 'listing-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "listing_images_own_delete" on storage.objects;
create policy "listing_images_own_delete"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'listing-images'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()
  )
);

-- ---------------------------------------------------------------------------
-- Inbuilt Live Chat (Conversations & Messages)
-- ---------------------------------------------------------------------------

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  last_message_at timestamptz not null default now(),
  last_message_preview text,
  created_at timestamptz not null default now(),
  unique (listing_id, buyer_id),
  check (buyer_id <> seller_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(trim(body)) > 0),
  message_type text not null default 'text' check (message_type in ('text', 'offer')),
  offer_amount numeric(10, 2),
  pickup_landmark text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists conversations_buyer_idx on public.conversations (buyer_id, last_message_at desc);
create index if not exists conversations_seller_idx on public.conversations (seller_id, last_message_at desc);
create index if not exists conversations_listing_idx on public.conversations (listing_id);
create index if not exists messages_conversation_idx on public.messages (conversation_id, created_at asc);
create index if not exists messages_unread_idx on public.messages (conversation_id, sender_id, read_at);

create or replace function public.sync_conversation_last_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.conversations
  set
    last_message_at = new.created_at,
    last_message_preview = case
      when new.message_type = 'offer' and new.offer_amount is not null
        then 'Offer: Rs.' || new.offer_amount::text || ' - ' || left(new.body, 80)
      else left(new.body, 120)
    end
  where id = new.conversation_id;
  return new;
end;
$$;

drop trigger if exists on_message_inserted on public.messages;
create trigger on_message_inserted
after insert on public.messages
for each row execute function public.sync_conversation_last_message();

alter table public.conversations enable row level security;
alter table public.messages enable row level security;

drop policy if exists "conversations_select_parties" on public.conversations;
create policy "conversations_select_parties"
on public.conversations for select
using (buyer_id = auth.uid() or seller_id = auth.uid() or public.is_admin());

drop policy if exists "conversations_insert_buyer" on public.conversations;
create policy "conversations_insert_buyer"
on public.conversations for insert
with check (
  seller_id <> buyer_id
  and (
    buyer_id = auth.uid()
    or (
      seller_id = auth.uid()
      and exists (
        select 1 from public.orders o
        where o.listing_id = conversations.listing_id
          and o.buyer_id = conversations.buyer_id
          and o.seller_id = auth.uid()
      )
    )
  )
);

drop policy if exists "conversations_update_parties" on public.conversations;
create policy "conversations_update_parties"
on public.conversations for update
using (buyer_id = auth.uid() or seller_id = auth.uid());

drop policy if exists "messages_select_parties" on public.messages;
create policy "messages_select_parties"
on public.messages for select
using (
  exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and (c.buyer_id = auth.uid() or c.seller_id = auth.uid() or public.is_admin())
  )
);

drop policy if exists "messages_insert_parties" on public.messages;
create policy "messages_insert_parties"
on public.messages for insert
with check (
  sender_id = auth.uid()
  and exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and (c.buyer_id = auth.uid() or c.seller_id = auth.uid())
  )
);

drop policy if exists "messages_update_read_parties" on public.messages;
create policy "messages_update_read_parties"
on public.messages for update
using (
  exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and (c.buyer_id = auth.uid() or c.seller_id = auth.uid())
  )
);
