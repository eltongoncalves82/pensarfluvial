-- Tabelas dos formulários do Pensar Fluvial.
-- O site só pode ACRESCENTAR linhas. Ler, alterar e apagar só é possível no painel do Supabase.

create table public.respostas (
  id bigint generated always as identity primary key,
  recebida_em timestamptz not null default now(),
  perfil text[] not null default '{}' check (cardinality(perfil) <= 5 and length(array_to_string(perfil, ',')) <= 200),
  prioridade text not null check (length(prioridade) between 1 and 100),
  tema text check (length(tema) <= 100),
  pergunta text check (length(pergunta) <= 300),
  resposta text check (length(resposta) <= 500),
  mudar text check (length(mudar) <= 500),
  permanecer text check (length(permanecer) <= 500),
  nome text check (length(nome) <= 120),
  email text check (length(email) <= 200)
);

create table public.adesoes (
  id bigint generated always as identity primary key,
  recebida_em timestamptz not null default now(),
  nome text not null check (length(nome) between 1 and 120),
  email text not null check (length(email) between 5 and 200),
  socio text check (length(socio) <= 20),
  perfil text[] not null default '{}' check (cardinality(perfil) <= 5 and length(array_to_string(perfil, ',')) <= 200),
  ajuda text[] not null default '{}' check (cardinality(ajuda) <= 5 and length(array_to_string(ajuda, ',')) <= 300),
  mensagem text check (length(mensagem) <= 500),
  publicar_nome boolean not null default false
);

alter table public.respostas enable row level security;
alter table public.adesoes enable row level security;

revoke all on public.respostas, public.adesoes from anon, authenticated;
grant insert (perfil, prioridade, tema, pergunta, resposta, mudar, permanecer, nome, email) on public.respostas to anon;
grant insert (nome, email, socio, perfil, ajuda, mensagem, publicar_nome) on public.adesoes to anon;

create policy "O site pode enviar respostas" on public.respostas for insert to anon with check (true);
create policy "O site pode enviar adesões" on public.adesoes for insert to anon with check (true);

-- Usada pela tarefa diária que evita a pausa do plano gratuito. Só devolve a hora.
create function public.ativo() returns timestamptz language sql stable set search_path = '' as 'select now()';
revoke all on function public.ativo() from public, authenticated;
grant execute on function public.ativo() to anon;
