-- Já aplicado a 2 de janeiro de 2027, depois de 2-novo-design.sql.
-- Fecha a escrita direta na tabela: a partir daqui a adesão só entra pela função aderir.
drop policy "O site pode enviar adesões" on public.adesoes;
revoke insert on public.adesoes from anon;
revoke insert (nome, email, socio, perfil, ajuda, mensagem, publicar_nome) on public.adesoes from anon;
alter table public.adesoes alter column socio set not null;
