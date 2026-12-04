-- Demo store "Nordlys Coffee" (fictional, sample reviews). Login: demo@reviewme.app / demo1234
INSERT INTO users (id, email, name, password_hash) VALUES ('demouser0000000000000001', 'demo@reviewme.app', 'Demo Owner', '$2b$10$YPUVcG.rHMDV8Ah6BSslT.VUADHugcBSl4T0sQbJvmAUkOfXXX4Na');
INSERT INTO businesses (id, owner_id, name, slug, website, brand_color, auto_publish, min_auto_star)
  VALUES ('demobiz00000000000000001', 'demouser0000000000000001', 'Nordlys Coffee', 'nordlys-coffee', 'https://example.com', '#e8590c', true, 4);
INSERT INTO products (id, business_id, name) VALUES
  ('demoprodesp0000000000001', 'demobiz00000000000000001', 'Espresso blend 1 kg'),
  ('demoprodfil0000000000001', 'demobiz00000000000000001', 'Filter roast Ethiopia 250 g'),
  ('demoprodgri0000000000001', 'demobiz00000000000000001', 'Hand grinder');
INSERT INTO reviews (id, business_id, product_id, rating, title, body, author_name, author_email, status, verified, reply, created_at) VALUES
  ('demorev00000000000000001', 'demobiz00000000000000001', 'demoprodesp0000000000001', 5, 'Best beans I have ordered online', 'Fresh roast date, lovely chocolate notes. Arrived in two days.', 'Ingrid S.', 'ingrid@example.com', 'published', true, 'Thank you Ingrid! Enjoy every cup.', now() - interval '2 days'),
  ('demorev00000000000000002', 'demobiz00000000000000001', 'demoprodfil0000000000001', 4, 'Fast delivery, great grind', 'Very good coffee. Would like a bigger bag option.', 'Marcus L.', 'marcus@example.com', 'published', true, NULL, now() - interval '5 days'),
  ('demorev00000000000000003', 'demobiz00000000000000001', 'demoprodesp0000000000001', 5, 'Our office favourite', 'We go through a kilo a week. Consistent quality.', 'Sara K.', 'sara@example.com', 'published', false, NULL, now() - interval '9 days'),
  ('demorev00000000000000004', 'demobiz00000000000000001', 'demoprodfil0000000000001', 5, 'Bright and fruity', 'Exactly how a light Ethiopian roast should taste.', 'Jonas H.', 'jonas@example.com', 'published', true, NULL, now() - interval '14 days'),
  ('demorev00000000000000005', 'demobiz00000000000000001', 'demoprodgri0000000000001', 3, 'Good grinder, a bit slow', 'Grind is even but it takes a while for a full cup.', 'Eva N.', 'eva@example.com', 'pending', true, NULL, now() - interval '1 day'),
  ('demorev00000000000000006', 'demobiz00000000000000001', NULL, 2, 'Package was damaged', 'Coffee was fine but the box was crushed.', 'Ole P.', 'ole@example.com', 'pending', false, NULL, now() - interval '2 hours'),
  ('demorev00000000000000007', 'demobiz00000000000000001', 'demoprodgri0000000000001', 5, 'Worth the price', 'Solid build and easy to clean.', 'Amir R.', 'amir@example.com', 'published', true, NULL, now() - interval '20 days');
