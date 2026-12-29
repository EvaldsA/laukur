# KlauKur — finanšu uzskaites pamati (Sandbox)

## Apjoms
- `klaukur_finance` ir privāta shēma; `anon` un `authenticated` nesaņem piekļuvi. `service_role` ir tikai lasīšanas tiesības jaunajiem objektiem.
- Esošā Stripe autorizācijas, iekasēšanas, pārskaitījumu un atmaksu plūsma netiek mainīta. Nekādas komisijas netiek sāktas ieturēt automātiski.
- `payment_overview` ir uzskaites skats, nevis nemaināms grāmatvedības žurnāls. Faktiskās naudas kustības avots ir esošās servera uzturētās testa maksājumu un atmaksu tabulas.
- Summas tiek glabātas centos; 500 bāzes punkti = 5%, fiksēti 40 centi. Komisijas prognoze tiek rēķināta no iekasētās summas, noapaļojot līdz centam un nepārsniedzot summu. Likmes versija tiek izraudzīta pēc maksājuma izveides datuma. Pirmais noteikums stājas spēkā migrācijas datumā; vecajiem maksājumiem plānotā komisija ir NULL.
- Noteikumu labošana notiek tikai ar jaunu nākotnes spēkā stāšanās versiju, pēc administratora apstiprinājuma; esošās rindas nemaina. Administratora saskarne vēl nav izstrādāta.
- Faktiskā Stripe apstrādes maksa/PVN nav pieņemama pēc cenrāža; trūkstošie dati ir NULL. Bankas izmaksu un izņemamā atlikuma dati nav pieejami un netiek aizstāti ar Stripe transfer summām.

## Pārbaudes
Pirms migrācijas tika izpildīts lasīšanas vaicājums ar skata loģiku pret esošo Sandbox datu kopu un sintētiski scenāriji: atcelšana, pilns maksājums, atmaksa un reversals, nepabeigts reversals, neveiksmīgs pārskaitījums, samazināta gala summa, minimāls kartes maksājums. Neviena klienta rinda netika mainīta.

## Pēc migrācijas
1. Pārbaudīt piekļuves tiesības un RLS; pārliecināties, ka skats atgriež vienu rindu uz atbilstošo testa maksājumu un vēsturiskie darījumi nav mainīti.
2. Pārbaudīt nākamās rezerves kopijas saturu, ieskaitot jauno shēmu.
3. Ieviest Stripe bilances darījumu apstiprinātu maksu un izmaksu importēšanu, drošu un auditējamu komisijas konfigurāciju un maksājumu notikumu žurnālu; tikai tad izveidot pārdevēja/admina pārskatus. Izmaksas uz banku nav tas pats, kas pārskaitījums uz Stripe kontu.
4. Pirms faktiskas komisijas ieturēšanas jāpielāgo un atsevišķi jāpārbauda Stripe capture/transfer/refund/reversal plūsmas, tostarp korekcijas un atmaksu komisiju politika. Nekāda pāreja uz live režīmu bez atsevišķas saskaņošanas.
