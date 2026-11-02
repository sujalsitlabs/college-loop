-- Categories (safe to re-run)
insert into public.categories (slug, name, icon) values
  ('textbooks', 'Textbooks', 'BookOpen'),
  ('electronics', 'Electronics', 'Laptop'),
  ('furniture', 'Furniture', 'Armchair'),
  ('clothing', 'Clothing', 'Shirt'),
  ('lab-equipment', 'Lab Equipment', 'FlaskConical'),
  ('sports', 'Sports', 'Dumbbell'),
  ('miscellaneous', 'Miscellaneous', 'Boxes')
on conflict (slug) do update set name = excluded.name, icon = excluded.icon;

-- ---------------------------------------------------------------------------
-- Admin user
-- Sign up in the app with:
--   Email:    admin@collegeloop.sit
--   Password: Admin@SIT123
--   USN:      1SI00AD000
--   Name:     College Loop Admin
--   Phone:    9999999999
-- The handle_new_user trigger promotes this email to role = admin.
--
-- If you already created the account with another email:
--   update public.profiles set role = 'admin' where email = 'you@sit.ac.in';
-- ---------------------------------------------------------------------------

-- Demo listings are inserted after at least one student account exists.
-- 1. Sign up a demo seller (example USN 1SI22CS012).
-- 2. Copy their profile id from Table Editor → profiles.
-- 3. Replace the UUID below and run the block.

-- do $$
-- declare
--   seller uuid := '00000000-0000-0000-0000-000000000000'; -- replace
--   cat_books uuid;
--   cat_elec uuid;
--   cat_furn uuid;
--   cat_cloth uuid;
--   cat_lab uuid;
--   cat_sports uuid;
--   cat_misc uuid;
-- begin
--   select id into cat_books from public.categories where slug = 'textbooks';
--   select id into cat_elec from public.categories where slug = 'electronics';
--   select id into cat_furn from public.categories where slug = 'furniture';
--   select id into cat_cloth from public.categories where slug = 'clothing';
--   select id into cat_lab from public.categories where slug = 'lab-equipment';
--   select id into cat_sports from public.categories where slug = 'sports';
--   select id into cat_misc from public.categories where slug = 'miscellaneous';
--
--   insert into public.listings (seller_id, category_id, title, description, price, condition, status, images)
--   values
--     (seller, cat_books, 'Engineering Mathematics-III (SIT notes + textbook)', 'Well-kept VTU textbook with solved examples and class notes from 5th sem IS.', 280, 'good', 'available', '{}'),
--     (seller, cat_elec, 'Used Dell Inspiron laptop (8GB / 256GB)', 'Perfect for lab submissions. Charger included. Battery ~4 hours.', 18500, 'good', 'available', '{}'),
--     (seller, cat_furn, 'Study table + folding chair', 'Hostel Block C. Pickup only. Solid wood table.', 1200, 'fair', 'available', '{}'),
--     (seller, cat_cloth, 'SIT college blazer — size 40', 'Worn twice for fest. Dry cleaned.', 700, 'like_new', 'available', '{}'),
--     (seller, cat_lab, 'Analog electronics lab kit', 'Breadboard, jumper wires, few ICs. Used for EC/TE labs.', 450, 'good', 'available', '{}'),
--     (seller, cat_sports, 'Yonex badminton racket + shuttle pack', 'Good tension. Grip replaced last month.', 900, 'good', 'available', '{}'),
--     (seller, cat_misc, 'Scientific calculator (Casio fx-991ES)', 'Allowed in most SIT internals. Works perfectly.', 350, 'like_new', 'available', '{}'),
--     (seller, cat_books, 'Data Structures using C — sold copy', 'This one is already sold to demo the Recently Sold section.', 200, 'good', 'sold', '{}');
-- end $$;
