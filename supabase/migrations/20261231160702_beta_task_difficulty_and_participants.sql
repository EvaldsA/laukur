-- Test effort is physical movement, independent of the number of participants.
-- Free-form feedback X01 deliberately has no difficulty.
alter table public.laukur_beta_tasks add column difficulty smallint, add column participants_required smallint;
update public.laukur_beta_tasks t set difficulty=v.difficulty,participants_required=v.participants
from (values
('A01',1,2),
('A02',1,1),
('A03',3,2),
('A04',1,2),
('A05',1,2),
('A06',1,2),
('A07',1,2),
('B01',1,1),
('B02',2,1),
('B03',2,1),
('B04',2,1),
('B05',3,2),
('B06',1,1),
('B07',1,1),
('B08',1,2),
('B09',3,2),
('B10',3,3),
('B11',1,3),
('B12',1,2),
('B13',1,3),
('B14',1,2),
('B15',1,2),
('C01',1,1),
('C02',2,1),
('C03',2,1),
('C04',2,1),
('C05',1,1),
('C06',1,1),
('C07',1,2),
('C08',1,1),
('D01',1,2),
('D02',1,2),
('D03',3,2),
('D04',1,1),
('E01',1,1),
('E02',1,1),
('E03',1,1),
('E04',1,1),
('E05',1,1),
('E06',1,2)
) v(id,difficulty,participants) where t.id=v.id;
alter table public.laukur_beta_tasks add constraint beta_task_difficulty_consistency check (
(id='X01' and difficulty is null and participants_required is null)
or (id<>'X01' and difficulty is not null and participants_required is not null and difficulty between 1 and 3 and participants_required between 1 and 3 and (difficulty=1 or (difficulty=2 and participants_required=1) or (difficulty=3 and participants_required>=2)))
);
