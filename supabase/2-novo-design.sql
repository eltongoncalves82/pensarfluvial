-- Já aplicado a 1 de janeiro de 2027, depois de tabelas.sql.

-- ADESÃO: uma por número de sócio
alter table public.adesoes
  add column info_candidatura boolean not null default false,
  add column publicar_socio boolean not null default false,
  add column repetida boolean not null default false; -- mesmo número com outro e-mail: para rever à mão

create unique index adesoes_um_por_socio on public.adesoes (socio) where not repetida;
create unique index adesoes_socio_email on public.adesoes (socio, lower(email));

-- O site chama esta função em vez de escrever na tabela. Responde sempre o mesmo,
-- para ninguém descobrir se um número de sócio já aderiu.
create function public.aderir(
  nome text, email text, socio text, perfil text[] default '{}', ajuda text[] default '{}',
  mensagem text default null, publicar_nome boolean default false, publicar_socio boolean default false,
  info_candidatura boolean default false
) returns void language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  n text := ltrim(regexp_replace(coalesce(aderir.socio, ''), '[^0-9]', '', 'g'), '0');
begin
  if n = '' or length(n) > 7 then
    raise exception 'Número de sócio inválido' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('aderir:' || n));
  insert into public.adesoes as a (nome, email, socio, perfil, ajuda, mensagem, publicar_nome, publicar_socio, info_candidatura, repetida)
  values (trim(aderir.nome), trim(aderir.email), n, aderir.perfil, aderir.ajuda, aderir.mensagem,
          coalesce(aderir.publicar_nome, false), coalesce(aderir.publicar_socio, false), coalesce(aderir.info_candidatura, false),
          exists (select 1 from public.adesoes x where x.socio = n and not x.repetida))
  on conflict do nothing;
end $$;
revoke all on function public.aderir from public, authenticated;
grant execute on function public.aderir to anon;

-- HISTÓRIAS
create table public.historias (
  id uuid primary key,
  recebida_em timestamptz not null default now(),
  estado text not null default 'por rever' check (estado in ('por rever', 'aprovada', 'recusada')),
  nome text not null check (length(nome) between 1 and 120),
  email text not null check (length(email) between 5 and 200),
  epoca text check (length(epoca) <= 100),
  historia text not null check (length(historia) between 20 and 1500),
  fotos smallint not null default 0 check (fotos between 0 and 3),
  direitos_fotos boolean not null default false,
  publicar boolean not null default false,
  check (fotos = 0 or direitos_fotos)
);
alter table public.historias enable row level security;
revoke all on public.historias from anon, authenticated;
grant insert (id, nome, email, epoca, historia, fotos, direitos_fotos, publicar) on public.historias to anon;
create policy "O site pode enviar histórias" on public.historias for insert to anon with check (true);

-- FOTOGRAFIAS: espaço privado, só envio
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('historias', 'historias', false, 1048576, '{image/jpeg}');
create policy "O site pode enviar fotografias" on storage.objects for insert to anon
  with check (bucket_id = 'historias' and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[1-3]\.jpg$');

-- QUESTIONÁRIO: passa a haver seis opções de ligação ao clube (nova: «Outra»)
alter table public.respostas drop constraint respostas_perfil_check;
alter table public.respostas add constraint respostas_perfil_check
  check (cardinality(perfil) <= 6 and length(array_to_string(perfil, ',')) <= 200);
