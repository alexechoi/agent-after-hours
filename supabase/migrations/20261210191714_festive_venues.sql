insert into public.lah_venues (id, name, activity, verb, lng, lat) values
 ('leicester-market', 'Leicester Square Market', 'Gift shopping', 'shopping for gifts', -0.1301, 51.5101),
 ('southbank-market', 'Southbank Winter Market', 'Mulled wine', 'sipping mulled wine', -0.1164, 51.5059),
 ('trafalgar-tree', 'Trafalgar Square Tree', 'Christmas carols', 'singing carols', -0.1278, 51.5082),
 ('christmas-at-kew', 'Christmas at Kew', 'Light trail', 'walking the light trail', -0.286, 51.4785)
on conflict (id) do nothing;
