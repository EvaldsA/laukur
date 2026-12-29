-- KlauKur beta testing: read-only catalog, private append-only reports, administrator review.
create table public.laukur_beta_tasks (
 id text primary key check (id ~ '^[A-Z][0-9]{2}$'),
 group_code text not null check (group_code in ('A','B','C','D','E')),
 title text not null check (char_length(title) between 1 and 130),
 description text not null check (char_length(description) between 1 and 2000),
 position integer not null unique check (position>0),
 active boolean not null default true
);
create table public.laukur_beta_reports (
 id uuid primary key default gen_random_uuid(),
 tester_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 task_id text not null references public.laukur_beta_tasks(id),
 result text not null check (result in ('pass','partial','fail','blocked')),
 rating smallint check (rating between 1 and 5),
 note text not null default '' check (char_length(note)<=1000),
 client_version text not null check (client_version ~ '^[a-zA-Z0-9._-]{1,60}$'),
 section text not null check (section in ('nearby','route','purchases','sell','profile','admin','other')),
 device text not null check (device in ('phone','tablet','desktop','unknown')),
 browser text not null check (browser in ('Edge','Samsung','Firefox','Chrome','Safari','Other')),
 created_at timestamptz not null default now(),
 review_status text not null default 'new' check (review_status in ('new','reviewing','resolved')),
 check (result='pass' or char_length(btrim(note))>=3)
);
create index laukur_beta_reports_tester_task on public.laukur_beta_reports(tester_id,task_id,created_at desc);
create index laukur_beta_reports_task on public.laukur_beta_reports(task_id,created_at desc);
create index laukur_beta_reports_review on public.laukur_beta_reports(review_status,created_at desc);
alter table public.laukur_beta_tasks enable row level security;
alter table public.laukur_beta_reports enable row level security;
revoke all on public.laukur_beta_tasks,public.laukur_beta_reports from public,anon,authenticated;
grant select on public.laukur_beta_tasks,public.laukur_beta_reports to authenticated;
grant insert (id,task_id,result,rating,note,client_version,section,device,browser) on public.laukur_beta_reports to authenticated;
grant update (review_status) on public.laukur_beta_reports to authenticated;
create policy beta_tasks_read on public.laukur_beta_tasks for select to authenticated using (active or (select public.laukur_admin_access()));
create policy beta_reports_own_or_admin on public.laukur_beta_reports for select to authenticated using (tester_id=(select auth.uid()) or (select public.laukur_admin_access()));
create policy beta_reports_submit on public.laukur_beta_reports for insert to authenticated with check (tester_id=(select auth.uid()) and review_status='new' and exists (select 1 from public.laukur_beta_tasks t where t.id=task_id and t.active));
create policy beta_reports_admin_review on public.laukur_beta_reports for update to authenticated using ((select public.laukur_admin_access())) with check ((select public.laukur_admin_access()));
create function public.laukur_beta_report_guard() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if auth.uid() is null or new.tester_id<>auth.uid() then raise exception 'not permitted' using errcode='42501'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('beta-report:'||new.tester_id::text,0));
 if exists(select 1 from public.laukur_beta_reports r where r.tester_id=new.tester_id and r.task_id=new.task_id and r.created_at>now()-interval '10 seconds' and r.id<>new.id) or (select count(*) from public.laukur_beta_reports r where r.tester_id=new.tester_id and r.created_at>now()-interval '1 hour')>=100 then raise exception 'report limit' using errcode='P0001'; end if;
 return new;
end; $$;
revoke all on function public.laukur_beta_report_guard() from public,anon,authenticated;
create trigger laukur_beta_report_guard before insert on public.laukur_beta_reports for each row execute function public.laukur_beta_report_guard();
-- Summaries rely on the same row-level permissions as the reports table.
create function public.laukur_beta_summary() returns table(task_id text,reports bigint,passed bigint,issues bigint,blocked bigint) language sql stable security invoker set search_path='' as $$
 select r.task_id,count(*),count(*) filter(where r.result='pass'),count(*) filter(where r.result in ('partial','fail')),count(*) filter(where r.result='blocked') from public.laukur_beta_reports r where (select public.laukur_admin_access()) group by r.task_id;
$$;
revoke all on function public.laukur_beta_summary() from public,anon,authenticated;
grant execute on function public.laukur_beta_summary() to authenticated;
-- Last report per task for the caller; no other tester data is returned.
create function public.laukur_beta_my_latest() returns table(id uuid,task_id text,result text,rating smallint,created_at timestamptz,client_version text) language sql stable security invoker set search_path='' as $$
 select distinct on (r.task_id) r.id,r.task_id,r.result,r.rating,r.created_at,r.client_version from public.laukur_beta_reports r where r.tester_id=(select auth.uid()) order by r.task_id,r.created_at desc,r.id desc;
$$;
revoke all on function public.laukur_beta_my_latest() from public,anon,authenticated;
grant execute on function public.laukur_beta_my_latest() to authenticated;
insert into public.laukur_beta_tasks(id,group_code,title,description,position) values
('A01','A','Apkārtnē','Apkārtnē: pircējs atrod preci, izveido rezervāciju, pārdevējs to apstiprina, pircējs un pārdevējs redz pareizo statusu.',1),
('A02','A','Pa ceļam','Pa ceļam: izveido maršrutu (vismaz trīs pieturas), atlasa preces, pārbauda pārskatu, izveido rezervācijas; saglabājas secība, daudzumi, cenas un gala mērķis.',2),
('A03','A','Pircējs pirms tikšanās nevar nepamatoti atzīmēt saņemšanu','Pircējs pirms tikšanās nevar nepamatoti atzīmēt saņemšanu; tikšanās laikā saņemšanu var apstiprināt. Abām pusēm redzams pareizs darījuma iznākums.',3),
('A04','A','Pēc sekmīga norēķina abām pusēm (īpaši pārdevējam) parādās atsauksmju logs','Pēc sekmīga norēķina abām pusēm (īpaši pārdevējam) parādās atsauksmju logs; atsauksmi var iesniegt tikai par attiecīgo darījumu.',4),
('A05','A','Pārdevēja atteikums, pircēja atcelšana, termiņa beigas, summas korekcija, daļēja/pilna atmaksa un strīda pl…','Pārdevēja atteikums, pircēja atcelšana, termiņa beigas, summas korekcija, daļēja/pilna atmaksa un strīda plūsma: statusi un atlikumi korekti atjaunojas.',5),
('A06','A','Stripe Sandbox','Stripe Sandbox: maksājuma gatavība, manuāla naudas rezervēšana, iekasēšana, atmaksa un pārskaitījums. Atkārtots klikšķis/tīkla pārtraukums neveido dubultu maksājumu.',6),
('A07','A','Vairāki plānotie braucieni','Vairāki plānotie braucieni: groza cipariņš atbilst atbilstošo braucienu skaitam; Pārdot cipariņš atspoguļo darbības, kas prasa pārdevēja uzmanību.',7),
('B01','B','Pārbaudīt vairākus reālus un atšķirīgus maršrutus, tostarp iepriekš novēroto aplamo Google Maps ceļa izvēli','Pārbaudīt vairākus reālus un atšķirīgus maršrutus, tostarp iepriekš novēroto aplamo Google Maps ceļa izvēli. Salīdzināt KlauKur maršrutu, pieturu secību un Google Maps gala mērķi.',8),
('B02','B','Atvērt Google Maps navigāciju ar visām atlikušajām pieturām vienā maršrutā','Atvērt Google Maps navigāciju ar visām atlikušajām pieturām vienā maršrutā; izpildītās pieturas vairs nav iekļautas. Ja kartes lietotne sadala braucienu, pārbaudīt pārējās pieturas.',9),
('B03','B','Brauciena sākšana, turpināšana, pabeigšana, paneļa sakļaušana un GPS sekošanas atsākšana','Brauciena sākšana, turpināšana, pabeigšana, paneļa sakļaušana un GPS sekošanas atsākšana. Karte un kopsavilkums neizjaucas.',10),
('B04','B','GPS piekrišana/atteikums, brauciens bez GPS, īslaicīgi pazudis signāls, samazināta precizitāte, lēns tīkls','GPS piekrišana/atteikums, brauciens bez GPS, īslaicīgi pazudis signāls, samazināta precizitāte, lēns tīkls; netiek parādīta nepatiesa atrašanās vieta.',11),
('B05','B','Pircēja atrašanās vietas kopīgošana tikai ar apstiprinātās pieturas pārdevēju, paredzētajā laika logā un ar…','Pircēja atrašanās vietas kopīgošana tikai ar apstiprinātās pieturas pārdevēju, paredzētajā laika logā un ar piekrišanu. Pārtraukt kopīgošanu, atteikties un pabeigt darījumu; citam pārdevējam dati nav redzami.',12),
('B06','B','Pirms maršruta apstiprināšanas mazā telefonā sakļaut variantus','Pirms maršruta apstiprināšanas mazā telefonā sakļaut variantus; pārbaudīt Turpināt pogu un maršruta redzamību. Filtru ritināšana ir ērta abos virzienos.',13),
('C01','C','Izveidot divus pārdošanas punktus, pievienot vienu produktu abiem','Izveidot divus pārdošanas punktus, pievienot vienu produktu abiem. Cenai/termiņam var būt atšķirīgas vērtības, bet kopīgais atlikums nav dubultots.',14),
('C02','C','Aktivizēt tuvumā esošo punktu (līdz 500 m), tad otru punktu atļautajā vietā','Aktivizēt tuvumā esošo punktu (līdz 500 m), tad otru punktu atļautajā vietā. Vienlaikus aktīvs tikai viens. Aktivizētais saraksta augšā un izvērsts, iepriekšējais sakļaujas.',15),
('C03','C','Ārpus 500 m vai ar nepietiekamu GPS precizitāti aktivizācija nedrīkst radīt aktīvu piedāvājumu','Ārpus 500 m vai ar nepietiekamu GPS precizitāti aktivizācija nedrīkst radīt aktīvu piedāvājumu. Pārbaudīt arī pārdevēja grafiku un atrašanās vietas atjaunošanu.',16),
('C04','C','Ar GPS ikonu precizēt punkta koordinātes arī nelielā attālumā','Ar GPS ikonu precizēt punkta koordinātes arī nelielā attālumā. Precizēšana pati nepadara neaktīvu punktu aktīvu. Pārbaudīt iepriekš novēroto aktivizācijas problēmu pēc precizēšanas.',17),
('C05','C','Mainīt cenu, daudzumu, datumu','Mainīt cenu, daudzumu, datumu; atzīmēt Bez termiņa (datuma lauks pazūd), noņemt ķeksi (datuma lauks atkal redzams). Saglabāt un pārlādēt lapu. Patiesi beztermiņa piedāvājums nedrīkst kļūt par termiņa beigu piedāvājumu.',18),
('C06','C','Noņemt produktu no viena punkta','Noņemt produktu no viena punkta; citos tas saglabājas. Noņemt no pēdējā punkta; produkts atrodams bez punkta, pircējam paslēpts. Dzēst produktu bez punkta; darījumu vēsture saglabājas.',19),
('C07','C','Izdzēst punktu un pārbaudīt, ka produkti nepazūd citos punktos','Izdzēst punktu un pārbaudīt, ka produkti nepazūd citos punktos. Ja ir neizpildītas rezervācijas, riskantā dzēšana tiek bloķēta.',20),
('C08','C','Atvērt pārdošanas punktus, salīdzināt punktu skaita cipariņu, produktu cenu, atlikumu, termiņu un zīmulīša…','Atvērt pārdošanas punktus, salīdzināt punktu skaita cipariņu, produktu cenu, atlikumu, termiņu un zīmulīša darbību.',21),
('D01','D','Saņemt rezervācijas pieprasījumu, apstiprinājumu, atcelšanu, ziņu, atsauksmes atgādinājumu un citus atļauto…','Saņemt rezervācijas pieprasījumu, apstiprinājumu, atcelšanu, ziņu, atsauksmes atgādinājumu un citus atļautos paziņojumus; pārbaudīt ieslēgšanu/izslēgšanu profila iestatījumos.',22),
('D02','D','Atvērta lietotne, fons, bloķēts telefons, aizvērta lietotne/PWA (ja ierīce to atbalsta)','Atvērta lietotne, fons, bloķēts telefons, aizvērta lietotne/PWA (ja ierīce to atbalsta). Pārbaudīt piekrišanu, atļaujas atteikšanu un abonementa atslēgšanu.',23),
('D03','D','Pircējam tuvojoties, saņemšanas zvaniņš un paziņojums','Pircējam tuvojoties, saņemšanas zvaniņš un paziņojums; pārbaudīt, ka vienam notikumam nerodas lieki dubulti zvani.',24),
('D04','D','Jaunākie paziņojumi','Jaunākie paziņojumi: sānisks swipe pārvieto uz attiecīgo vēsturi; lasītie/neizlasītie un skaitītāji korekti atjaunojas; saraksti var atvērt no kopīgā paziņojumu loga.',25),
('E01','E','Vājš internets, bezsaistes režīms un atkārtota pieslēgšanās','Vājš internets, bezsaistes režīms un atkārtota pieslēgšanās: saglabātie dati/ielādētie elementi pieejami atbilstoši atbalstam, darbība neizveido dublikātus. Skaidri norādīts, kad darījumam vajadzīgs tīkla savienojums.',26),
('E02','E','Salīdzināt mazu telefonu, planšeti un lielu monitoru','Salīdzināt mazu telefonu, planšeti un lielu monitoru; pārbaudīt tumšo režīmu (paziņojumi, 4. soļa piedāvājumi, zīmola spuldzītes teksts), ritināšanu un pogu lietojamību.',27),
('E03','E','Atvērt un aizvērt kartes, maršruta, Pirkumi, Pārdot, Profils un paziņojumu paneļus lielā monitorā','Atvērt un aizvērt kartes, maršruta, Pirkumi, Pārdot, Profils un paziņojumu paneļus lielā monitorā. Animācijas virzās no/uz attiecīgo pogu, gala novietojums un ilgums nemainās.',28),
('E04','E','Atkārtota lapas ielāde, konta maiņa, vairākas cilnes, kļūdas un atkopšanās','Atkārtota lapas ielāde, konta maiņa, vairākas cilnes, kļūdas un atkopšanās. Kļūdu žurnālā jābūt noderīgam ierakstam bez sensitīvas informācijas.',29),
('E05','E','Pārdevēja ienākumu pārskats','Pārdevēja ienākumu pārskats: periodu robežas, saņemtie produkti, atceltie darījumi, atmaksas, testa/īstie maksājumi, CSV un drukas/PDF eksports; salīdzināt ar testa darījumiem.',30),
('E06','E','Moderēšanas ziņojums','Moderēšanas ziņojums: administrators var pārskatīt un apstiprināt darbību; sistēma pati nesoda lietotāju, un citi lietotāji neredz privātus moderēšanas datus.',31),
('X01','E','Cita problēma vai ieteikums','Apraksti problēmu, ko neietver iepriekšējie uzdevumi, vai ieteikumu KlauKur uzlabošanai.',32);

-- One counted report per tester and checklist task. Other issue reports remain repeatable.
create unique index if not exists laukur_beta_reports_one_per_task
 on public.laukur_beta_reports (tester_id, task_id) where task_id <> 'X01';
