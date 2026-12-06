-- College Loop Inbuilt Live Chat Migration
-- Run this in Supabase Dashboard -> SQL Editor -> New Query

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

-- Keep conversation metadata updated whenever a new message arrives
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

-- Row Level Security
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

-- Enable Supabase Realtime on messages & conversations
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'conversations'
  ) then
    alter publication supabase_realtime add table public.conversations;
  end if;
end $$;
