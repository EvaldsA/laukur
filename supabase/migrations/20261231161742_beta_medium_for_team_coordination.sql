-- Communication / coordination is medium effort even without movement.
alter table public.laukur_beta_tasks drop constraint beta_task_difficulty_consistency;
update public.laukur_beta_tasks set difficulty=2 where difficulty=1 and participants_required>1;
alter table public.laukur_beta_tasks add constraint beta_task_difficulty_consistency check (
(id='X01' and difficulty is null and participants_required is null)
or (id<>'X01' and difficulty is not null and participants_required is not null and difficulty between 1 and 3 and participants_required between 1 and 3 and ((difficulty=1 and participants_required=1) or difficulty=2 or (difficulty=3 and participants_required>=2)))
);
