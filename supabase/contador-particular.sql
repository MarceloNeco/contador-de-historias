-- Depósito fechado das histórias particulares da conta (v1.32.0, ficha docs/specs/livro-particular.md).
-- Uma pasta por conta: <id da conta>/acervo.json e <id da conta>/<pasta da história>/...
-- A conta autenticada LÊ só a própria pasta. Ninguém escreve pelo app: a carga é feita pela equipe.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('contador-particular', 'contador-particular', false, 31457280, array['application/json','audio/mpeg','image/png','image/jpeg'])
on conflict (id) do nothing;

drop policy if exists contador_particular_ler on storage.objects;
create policy contador_particular_ler on storage.objects for select to authenticated
using (bucket_id = 'contador-particular' and split_part(name, '/', 1) = (select auth.uid())::text);
