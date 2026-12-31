# Rezervācijas apstiprināšanas aizsardzība (2026-12-31)

## Noteikumi
- Apstiprināšana un maksājuma atbrīvošanas pieprasījums izmanto vienas rezervācijas rindas bloķēšanu. Ja atbrīvošanas pieprasījums jau saglabāts, apstiprināšana tiek noraidīta arī tad, ja maksājuma statuss vēl ir autorizēts.
- Termiņa pārbaude serverī izmanto esošo expiry policy un faktisko laiku pēc bloķējuma iegūšanas; apstiprināšanai nav jāgaida cron. Pārbauda iepriekšējo saņemšanas termiņu, lai vienlaicīga lauka maiņa neapietu pārbaudi.
- Saglabā iepriekšējo politikas spēkā stāšanās robežu, demo plūsmu, krājumu pārbaudi, maksājuma atkopšanas rindu un atcelšanas nosacījumus. Pircējam un pārdevējam paredzētās atcelšanas tiesības nav mainītas.
- Saskarne parāda konkrētu iemeslu, ja apstiprināšana noraidīta, un atjauno rezervāciju datus.

## SQL secība
1. `laukur-reservation-approval-guard.sql`
2. `laukur-reservation-approval-guard-pickup-regression.sql`

Abi SQL skripti satur regresijas pārbaudes; otrā skripta izolētās tabulas neizmanto reālus rezervāciju datus. Otrā skripta termiņa testa priekšnosacījums ir, ka esošā expiry policy ir aktīva vismaz vienu apstiprināšanas termiņu.

## Pārbaudes
- 13 deterministiski servera noteikumu testi.
- Izolēts trigeris ar derīgu autorizāciju, anulēšanas marķieri, beigušos termiņu un noslēgtu atcelšanu.
- `node --test tests/reservation-approval.test.cjs` (7 testi), iekļauts Finance regression tests darbplūsmā.
- Šie testi nepārbauda reālu paralēlu Stripe HTTP pieprasījumu izpildi; šāda integrācijas pārbaude veicama tikai Sandbox vidē.
