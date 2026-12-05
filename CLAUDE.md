# turist-app

Platforma koja povezuje turiste sa lokalnim turističkim vodičima i domaćinima u Srbiji. Timski projekat (frontend i backend rade različiti ljudi, ponekad i zajedno na istom računaru).

Korisnici komuniciraju na **srpskom (latinica)**. Odgovaraj na srpskom, radi korak po korak i pokaži rezultat pre sledećeg koraka. Kod, nazivi fajlova, klasa i polja su takođe na srpskom (`Usluga`, `KarticaUsluge`, `ponudjac`).

## Struktura

- `backend/`: Spring Boot (Java 25, Maven), MySQL, port 8080. Paket `com.pasijans.turist`.
- `frontend/`: React 19 + Vite, port 5173. Detalji u `frontend/CLAUDE.md`.
- `docs/API.md`: **ugovor između frontenda i backenda**: endpointi, parametri i tačan oblik JSON odgovora.

## Pokretanje (oba dela)

1. MySQL mora da radi (port 3306). Backend se povezuje kao `root`/`root`; druga lozinka se zadaje kroz promenljivu okruženja `DB_PASSWORD`. Bazu `turist` i demo podatke backend pravi sam pri prvom pokretanju (u praznu bazu).
2. Backend: iz `backend/` pokreni `.\mvnw.cmd spring-boot:run` (treba `JAVA_HOME` na JDK 25), ili Spring Boot Dashboard u VS Code-u. Provera: `http://localhost:8080/api/health`.
3. Frontend: iz `frontend/` pokreni `npm install` (prvi put), pa `npm run dev` i otvori `http://localhost:5173`. Vite prosleđuje `/api` na backend. Ako PowerShell blokira `npm` (execution policy), koristi `npm.cmd`.

Bez pokrenutog backenda frontend prikazuje poruku „Server trenutno ne odgovara“.

## Pravilo za API

`docs/API.md` je jedini dogovor o tome šta backend vraća, a frontend čita.

- Backend endpointi koje frontend koristi prave se po tom dokumentu (putanje, nazivi polja, tipovi).
- Frontend sve podatke čita sa ovih endpointa preko `frontend/src/api/`. Primer svakog polja su demo podaci u `backend/src/main/resources/seed/demo-podaci.json`.
- Promena oblika odgovora bez izmene `docs/API.md` lomi frontend.
- Ako je potreban drugačiji oblik, izmeni `docs/API.md` u istom pull requestu i to napiši u opisu PR-a.

## Rad sa gitom

`main` je zajednička grana. Svaka izmena ide na svoju granu i spaja se preko pull requesta na GitHub-u. Pre nove grane: `git checkout main` i `git pull`.

## Stanje projekta i sledeći koraci

**Gotovo:**
- Javni deo: mapa Srbije, gradovi, opis grada sa Wikipedije, usluge po gradu sa filterima, detalj usluge, profil ponuđača, birač valute. Frontend sve čita sa backenda.
- Backend: entiteti, demo podaci i javni `GET` endpointi iz `docs/API.md`.
- Ugovor za naloge i ponuđače (`docs/API.md`, „Nalozi i prijava“).
- Frontend: prijava, registracija i meni naloga u zaglavlju, u **demo režimu** (vidi ispod).

**Dogovor tima o nalozima** (detaljno u `docs/API.md`):
1. Svako se registruje kao **turista**; pri registraciji se ne bira uloga.
2. Svaki korisnik može da **postane i ponuđač**: popuni profil ponuđača, pa dodaje svoje usluge. Usluga je vezana za njegov profil, a menja i briše samo svoje.
3. Ponuđač se prepoznaje po `korisnik.ponudjac` (slug profila, ili `null`), ne po enum-u `Uloga`. `Uloga` ostaje za `TURISTA` / `ADMIN`; vrednost `PONUDJAC` više nije potrebna.
4. Prijava preko **JWT** tokena (`Authorization: Bearer ...`).

**Privremeno: demo režim prijave.** Backend još nema `/api/auth/*` ni `/api/ja/*`. Zato je u `frontend/src/api/auth.js` uključeno `DEMO_PRIJAVA = true`: nalozi se čuvaju **samo u localStorage tog pretraživača** (lozinka kao SHA-256 heš), a token je oblika `demo.<id>`. Demo nalozi se **ne prenose na drugi računar ni u drugi pretraživač**, pa se na novom računaru nalog pravi ponovo. Kad backend napravi endpointe: postavi `DEMO_PRIJAVA = false` i obriši demo kod u istom fajlu; ništa drugo u frontendu se ne menja.

**Sledeći koraci, redom:**
1. **Backend: prijava i nalozi** po `docs/API.md`: `POST /api/auth/registracija`, `POST /api/auth/prijava`, `GET /api/auth/ja`, JWT filter u `SecurityConfig` (401 bez tokena, 403 za tuđe resurse). Zatim na frontendu isključiti demo režim.
2. **Backend: profil ponuđača i njegove usluge**: `POST`/`PUT /api/ja/ponudjac`, `GET`/`POST /api/ja/usluge`, `PUT`/`DELETE /api/ja/usluge/{slug}`.
3. **Frontend: panel ponuđača** (`/panel`, zaštićena ruta, samo prijavljeni):
   - korisnik bez profila vidi „Postani ponuđač“: forma profila (ime za prikaz, grad, uloga/opis zanimanja, opis, jezici);
   - ponuđač vidi „Moje usluge“: spisak svojih usluga, dugme za dodavanje, izmenu i brisanje;
   - forma usluge: naziv, kategorija (iz `/api/kategorije`), grad, kratak opis, opis (pasusi), trajanje (vrednost, jedinica h/dan/noc, „najmanje“), šta je uključeno, cenovni stepeni (oznaka, od–do osoba, iznos u RSD, po osobi/grupi/noći) sa proverom da se stepeni ne preklapaju;
   - u meni naloga dodati „Panel ponuđača“ / „Postani ponuđač“; posle izmene isprazniti keš (`ocistiKes` u `src/api/klijent.js`) da se nova usluga vidi u javnim listama.
   Ako backend još nije gotov, panel radi u demo režimu kao prijava; tada se nova usluga vidi u panelu, ali **ne u javnoj pretrazi** (javne liste dolaze sa pravog backenda).

**Otvorena pitanja (predlozi čekaju potvrdu tima, pa ih upisati u `docs/API.md`):**
- **Da li je nova usluga odmah javna?** Predlog: **nacrt pa objava**: polje `objavljena: boolean` (podrazumevano `false`); javni `GET /api/usluge` vraća samo objavljene, `/api/ja/usluge` vraća sve. Alternativa: odobravanje od strane admina.
- **Fotografije usluga.** Predlog: **za sada bez otpremanja**; nova usluga ima `slike: []`, a frontend prikazuje zamensku sliku (npr. sliku grada sa Wikipedije). Otpremanje fotografija je posebna, kasnija celina (endpoint za upload i mesto čuvanja fajlova).
- Konačne kategorije usluga (sada `vodic`, `smestaj`, `iskustvo`).
