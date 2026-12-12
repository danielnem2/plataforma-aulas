-- "Despertador": consulta mínima chamada 1x por dia pela Vercel (rota /api/manter-ativo)
-- para o plano gratuito do Supabase não pausar o projeto por inatividade.
-- Não lê nenhuma tabela.
create or replace function public.ping()
returns integer language sql stable as $$ select 1 $$;

revoke execute on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;
