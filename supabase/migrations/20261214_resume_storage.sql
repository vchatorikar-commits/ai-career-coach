-- Private storage for learner resumes. Run after the initial schema migration.
-- The mobile app will upload PDF/DOCX files here once the document picker is enabled.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'career-resumes',
  'career-resumes',
  false,
  10485760,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do nothing;

create policy "Users upload own resumes"
on storage.objects for insert to authenticated
with check (bucket_id = 'career-resumes' and (storage.foldername(name))[1] = (select auth.uid()::text));

create policy "Users read own resumes"
on storage.objects for select to authenticated
using (bucket_id = 'career-resumes' and (storage.foldername(name))[1] = (select auth.uid()::text));

create policy "Users update own resumes"
on storage.objects for update to authenticated
using (bucket_id = 'career-resumes' and (storage.foldername(name))[1] = (select auth.uid()::text))
with check (bucket_id = 'career-resumes' and (storage.foldername(name))[1] = (select auth.uid()::text));

create policy "Users delete own resumes"
on storage.objects for delete to authenticated
using (bucket_id = 'career-resumes' and (storage.foldername(name))[1] = (select auth.uid()::text));
