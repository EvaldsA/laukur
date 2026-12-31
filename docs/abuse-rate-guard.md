# KlauKur — automatizētu pieprasījumu ierobežošana

**31.12.2026 — pirmā servera aizsardzības kārta.**

- Datubāzes migrācija: `laukur-abuse-rate-guard.sql`. Tā jau ir piemērota projekta Supabase datubāzei, tāpēc to nevajag atkārtoti izpildīt tajā pašā vidē.
- Izmaiņas skar jaunu čata ziņu, sarunu, rezervāciju, produktu, darījumu problēmu ziņojumu un atsauksmju ierakstīšanu. Pieprasījumi ir uzskaitīti atsevišķi katram autentificētajam kontam un darbībai. Esošais Beta ziņojumu ierobežojums nav mainīts.
- Limita pārsniegšanas gadījumā ieraksts tiek noraidīts ar HTTP 429; skaitītāja atjaunināšana ir atomāra. Datu un API piekļuves politikas paliek spēkā.
- Adrešu meklētāja Edge funkcija izmanto atsevišķu servera kvotu pirms ārējā servisa izsaukšanas. Funkcija jau publicēta; JWT pārbaude paliek ieslēgta.
- Skaitītāji glabā tikai īslaicīgu konta/darbības identifikatoru un skaitu. Ikdienas tīrīšanas uzdevums dzēš vecos ierakstus.
- Izolētie SQL testi: limita pārsniegšana, citu kontu un darbību neatkarība, nākamā laika loga darbība, noraidīta ieraksta atkāpšana, privata pieeja skaitītājiem, adreses RPC piekļuves tiesības un kvota — sekmīgi. Testa dati atcelti.
- Pēc izvietošanas jāveic parasta lietotāja pārlūka pārbaude: čats, rezervācija, produkta publicēšana un adreses meklēšana. Nav veikts slodzes/DDoS tests.
- Turpmāk: pārskatīt kvotas pēc reālas Beta lietošanas; pievienot saprotamu 429 paziņojumu lietotāja saskarnē; izvērtēt CAPTCHA/Turnstile risinājumu, publisko lasīšanas pieprasījumu aizsardzību un tīkla līmeņa kontroli. Šis papildinājums neaizstāj tīkla līmeņa DDoS aizsardzību.

## Izolēta pārbaude

Izpildāma ar datubāzes administratora tiesībām testa vidē. Sintētiskie ieraksti un testa tabula tiek atcelti. Nedrīkst izmantot reālu lietotāju identifikatorus.
```sql
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  t timestamptz := '2026-01-01 10:00:00+00';
  i integer;
  prior_sub text := current_setting('request.jwt.claim.sub',true);
  prior_claims text := current_setting('request.jwt.claims',true);
begin
  begin
    for i in 1..20 loop
      if not laukur_private.consume_abuse_budget(a,'problem_reports',t) then raise exception 'early denial';end if;
    end loop;
    if laukur_private.consume_abuse_budget(a,'problem_reports',t) then raise exception 'quota bypass';end if;
    if not laukur_private.consume_abuse_budget(b,'problem_reports',t) then raise exception 'actor isolation';end if;
    if not laukur_private.consume_abuse_budget(a,'reviews',t) then raise exception 'action isolation';end if;
    if not laukur_private.consume_abuse_budget(a,'problem_reports',t+interval '5 minutes') then raise exception 'window reset';end if;
    if laukur_private.consume_abuse_budget(a,'unknown',t) then raise exception 'unknown allowed';end if;
    perform set_config('request.jwt.claim.sub',a::text,true);
    perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'role','authenticated')::text,true);
    if auth.uid() is distinct from a then raise exception 'JWT fixture failed';end if;
    create temporary table abuse_guard_fixture(n integer) on commit drop;
    create trigger abuse_guard_fixture_trigger after insert on abuse_guard_fixture
      for each row execute function laukur_private.guard_abuse_insert('problem_reports');
    insert into abuse_guard_fixture select generate_series(1,20);
    begin
      insert into abuse_guard_fixture values(21);
      raise exception 'trigger failed to deny';
    exception when sqlstate 'PT429' then null;
    end;
    if (select count(*) from abuse_guard_fixture)<>20 then raise exception 'denied row persisted';end if;
    raise sqlstate 'PZ001' using message='rollback test fixture';
  exception when sqlstate 'PZ001' then null;
  end;
  perform set_config('request.jwt.claim.sub',coalesce(prior_sub,''),true);
  perform set_config('request.jwt.claims',coalesce(prior_claims,''),true);
  if exists(select 1 from laukur_private.abuse_rate_buckets where actor in(a,b)) then raise exception 'fixture leaked';end if;
end $$;
select jsonb_build_object('test','PASS','guarded_tables',(select jsonb_agg(event_object_table order by event_object_table) from information_schema.triggers where trigger_name='abuse_guard_insert'),'private_table_auth_access',has_table_privilege('authenticated','laukur_private.abuse_rate_buckets','select,insert,update,delete'),'rpc_auth_access',has_function_privilege('authenticated','public.laukur_address_rate_allow(uuid)','execute'),'rpc_anon_access',has_function_privilege('anon','public.laukur_address_rate_allow(uuid)','execute'),'rpc_service_access',has_function_privilege('service_role','public.laukur_address_rate_allow(uuid)','execute'),'retention_active',(select active from cron.job where jobname='laukur-abuse-bucket-retention')) as checks;
```

## 31.12.2026 — otrā aizsardzības kārta

**Ieviests:**

- `laukur-abuse-monitor.sql` un `laukur-abuse-monitor-consecutive.sql` ir piemērotas Supabase. Ik pēc 5 minūtēm tiek apkopota anonīmo un autentificēto lomu datubāzes vaicājumu aktivitāte, izpildlaiks un sasniegto darbību kvotu skaits. Glabā tikai apkopojumu 7 dienas. Reset/eviction gadījumā mērījums tiek uzskatīts par jaunu bāzes līniju. Tas nav precīzs HTTP pieprasījumu skaits un signāls pats par sevi nepierāda uzbrukumu.
- Administratora pārskata sadaļa “Servera aizsardzība” saņem datus tikai pēc esošās administratora dalības un AAL2/TOTP pārbaudes serverī. Parāda statusu, pēdējo pārbaudi un 24 h signālus; nav ārēja push/e-pasta paziņojumu kanāla.
- Lietotāja saskarne parāda HTTP 429 paziņojumu tikai KlauKur Supabase API atbildēm. Netiek atkārtoti izsūtīts pieprasījums vai mainīta tā atbilde. Atkārtoti brīdinājumi ir ierobežoti.
- Publiskajiem anonīmajiem vaicājumiem jau ir 3 sekunžu un autentificētajiem 8 sekunžu izpildes ierobežojums. Publiskās lasīšanas tabulām jau ir atbilstošie indeksi. Šie ierobežojumi **nav** publisko GET pieprasījumu biežuma ierobežojums; to nevar ar DB rakstīšanas skaitītājiem droši uzlikt lasīšanas transakcijām.

**Turnstile sagatavots, nav aktivizēts:** `security-turnstile.js` un Auth e-pasta reģistrācijas, pierakstīšanās, paroles atiestatīšanas integrācija. Tukša sitekey vērtība nodrošina, ka pašreizējā pierakstīšanās nemainās un Cloudflare skripts netiek ielādēts. Aktivizēšanai vajadzīgs Cloudflare konts, Managed widget ar apstiprinātu hostu `evaldsa.github.io` un reāla sitekey. Secret key ievadāma tikai Supabase Auth Bot and Abuse Protection konfigurācijā; nekad klienta failā. Pirms ieslēgšanas jāizmēģina testa vidē e-pasta plūsmas un jānodrošina, ka lietotājs, kas izmanto Google OAuth, netiek bloķēts. Google OAuth nav aizsargāts ar šo e-pasta Auth integrāciju; tam jāizstrādā serverī pārbaudāma atsevišķa plūsma. Neizmantot testa atslēgas produkcijā. Cloudflare konta autentifikācija un tīkla līmeņa aizsardzība paliek neaktivizētas; pašu domēna DNS un API piekļuves arhitektūra jāapstiprina pirms proxy/WAF izvietošanas. GitHub Pages proxy vien nenosegs tiešos Supabase API pieprasījumus.

**Pārbaudes:** SQL klasifikācijas scenāriji, piekļuves liegums bez admin MFA, privāto tabulu atļaujas, aktīvs cron; 1000 sintētiskas kvotas pārbaudes (200 atļautas, 800 noraidītas, visi dati atcelti). JS sintakse, izolēts paziņojuma tests un Turnstile tests ar simulētu API: sekmīgi. Pilna autentificēta pārlūka un lielas slodzes/DDoS pārbaude vēl nav veikta; to nedrīkst veikt ar nekontrolētu slodzi aktīvajā projekta vidē.
