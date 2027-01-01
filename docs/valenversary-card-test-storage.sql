begin;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('valenversary-digital-test','valenversary-digital-test',false,5242880,array['application/pdf','image/png']);
create policy "valenversary_digital_test_private" on storage.objects
as restrictive for all to anon, authenticated
using (bucket_id <> 'valenversary-digital-test')
with check (bucket_id <> 'valenversary-digital-test');
create table public.valenversary_digital_test_orders (
  id uuid primary key,
  card_id text not null check (card_id in ('automatic-renewal','both-days-yes')),
  format text not null check (format in ('printable','email')),
  recipient text not null default '',
  to_name text not null default '',
  message text not null default '',
  signature text not null default '',
  buyer_token text not null check (buyer_token ~ '^[A-Za-z0-9_-]{43}$'),
  recipient_token text not null check (recipient_token ~ '^[A-Za-z0-9_-]{43}$'),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  session_id text unique check (session_id is null or session_id like 'cs_test_%'),
  state text not null default 'pending' check (state in ('pending','paid')),
  sent boolean not null default false,
  email_first_attempt_at timestamptz,
  email_accepted_at timestamptz,
  buyer_email text,
  check (char_length(recipient)<=254 and char_length(to_name)<=80 and char_length(message)<=700 and char_length(signature)<=80)
);
alter table public.valenversary_digital_test_orders enable row level security;
revoke all on table public.valenversary_digital_test_orders from public, anon, authenticated;
grant select,insert,update,delete on table public.valenversary_digital_test_orders to service_role;
create index valenversary_digital_test_orders_expiry_idx on public.valenversary_digital_test_orders (expires_at);
commit;