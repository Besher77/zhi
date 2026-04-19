-- تشغيل مرة واحدة لملء الفروع الافتراضية (إن كان جدول branches فارغاً)
insert into public.branches (id, name_en, name_ar, city_en, city_ar, address_en, address_ar, phone, hours, lat, lng, sort_order, is_active)
values
  ('ryd-olaya', 'Riyadh — Olaya', 'الرياض — العليا', 'Riyadh', 'الرياض',
   'Olaya Street, Al Olaya District', 'شارع العليا، حي العليا', '+966 11 234 5678', 'Daily 7:00 AM – 11:00 PM', 24.6878, 46.6869, 0, true),
  ('ryd-kafd', 'Riyadh — KAFD', 'الرياض — مركز الملك عبدالله', 'Riyadh', 'الرياض',
   'King Abdullah Financial District', 'مركز الملك عبدالله المالي', '+966 11 345 6789', 'Daily 6:30 AM – 12:00 AM', 24.7645, 46.6391, 1, true),
  ('jed-tahlia', 'Jeddah — Tahlia Street', 'جدة — شارع التحلية', 'Jeddah', 'جدة',
   'Tahlia Street, Al Rawdah District', 'شارع التحلية، حي الروضة', '+966 12 456 7890', 'Daily 7:00 AM – 1:00 AM', 21.5816, 39.1698, 2, true),
  ('jed-corniche', 'Jeddah — Corniche', 'جدة — الكورنيش', 'Jeddah', 'جدة',
   'Al Hamra Corniche Road', 'طريق كورنيش الحمراء', '+966 12 567 8901', 'Daily 8:00 AM – 12:00 AM', 21.5433, 39.1728, 3, true),
  ('dmm-corniche', 'Dammam — Corniche', 'الدمام — الكورنيش', 'Dammam', 'الدمام',
   'King Saud Street, Al Shati District', 'شارع الملك سعود، حي الشاطئ', '+966 13 678 9012', 'Daily 7:00 AM – 11:00 PM', 26.4347, 50.1033, 4, true)
on conflict (id) do nothing;
