-- Dias sem aula: só admin e coordenação cadastram (professor só vê)
drop policy ssa_gerir on public.semanas_sem_aula;
create policy ssa_gerir on public.semanas_sem_aula for all to authenticated
  using (is_admin() or (papel_atual() = 'diretor' and escola_id = escola_atual()))
  with check (is_admin() or (papel_atual() = 'diretor' and escola_id = escola_atual()));
