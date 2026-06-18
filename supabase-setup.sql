-- এই SQL Supabase ড্যাশবোর্ডের "SQL Editor"-এ পেস্ট করে "Run" চাপুন

create table students (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  student_id text not null unique,
  department text not null,
  phone text not null,
  session text default '—',
  created_at timestamp with time zone default now()
);

-- সবাইকে পড়তে, লিখতে, আপডেট ও ডিলিট করতে অনুমতি দেওয়া হচ্ছে
-- (এটি একটি সাধারণ অভ্যন্তরীণ টিচার-টুল, তাই উন্মুক্ত অ্যাক্সেস রাখা হলো)
alter table students enable row level security;

create policy "Allow public read" on students
  for select using (true);

create policy "Allow public insert" on students
  for insert with check (true);

create policy "Allow public update" on students
  for update using (true);

create policy "Allow public delete" on students
  for delete using (true);
