# turist-app

Platforma koja povezuje turiste sa lokalnim turističkim vodičima i domaćinima u Srbiji. Timski projekat u repou `pivnickivladimir/turist-app`.

**Način rada:** frontend i backend se sada rade **zajedno, u istom chatu** (nema više podele „frontend tim / backend tim“). Jedna celina (npr. prijava) se radi kroz oba dela odjednom: backend endpoint, `docs/API.md` i frontend u istoj grani i istom PR-u. Kad je chat predugačak, pređi u novi; ovaj fajl je mesto gde se upisuje stanje da novi chat zna gde smo stali.

Korisnici komuniciraju na **srpskom (latinica)**. Odgovaraj na srpskom, radi korak po korak i pokaži rezultat pre sledećeg koraka. Kod, nazivi fajlova, klasa i polja su takođe na srpskom (`Usluga`, `KarticaUsluge`, `ponudjac`).

## Struktura

- `backend/`: Spring Boot (Java 25, Maven), MySQL, port 8080. Paket `com.pasijans.turist`.
- `frontend/`: React 19 + Vite, port 5173. Detalji u `frontend/CLAUDE.md`.
- `docs/API.md`: **ugovor između frontenda i backenda**: endpointi, parametri i tačan oblik JSON odgovora.

## Backend: struktura i konvencije

Spring Boot **4.2**, Java 25, Hibernate 7, Jackson **3** (paket `tools.jackson.*`, ne `com.fasterxml.jackson.databind`; bean je `JsonMapper`), Lombok. Paket `com.pasijans.turist`:

- `entity/`: `BaseEntity` (`id`, `createdAt`, `updatedAt`; `createdAt` se ne prepisuje ako je već postavljen) i `Grad`, `Kategorija`, `Korisnik`, `Ponudjac`, `Usluga`, `Trajanje` (`@Embeddable`, kolone u tabeli `usluga`), `CenovniStepen`, `Slika`, `Recenzija`. Enum-i u `entity/enums/`: `Uloga`, `JedinicaTrajanja` (`SAT`/`DAN`/`NOC`), `JedinicaCene` (`OSOBA`/`GRUPA`/`NOC`).
  - Gradovi, kategorije, ponuđači i usluge imaju jedinstven `slug` (za URL), a veze u bazi idu preko `id`.
  - `Ponudjac.korisnik` i `Recenzija.korisnik` smeju biti `null` (demo podaci nemaju naloge).
  - Liste (`opis`, `ukljuceno`, `jezici`) su `@ElementCollection` sa `@OrderColumn`. `cene`, `slike`, `recenzije` su `OneToMany` sa cascade; dodaju se kroz `usluga.dodajCenu(...)` itd.
  - Prosečna ocena i početna cena se **ne čuvaju**, računaju se (ocena upitom, početnu cenu računa frontend).
- `repository/`: Spring Data repozitorijumi. Liste kartica se pune **bez N+1**: `UslugaRepository.pretraga(grad, kategorija, ponudjac)` (null = bez filtera) + po jedan upit za sve cene, naslovne slike (`SlikaRepository.naslovneSlike`) i ocene (`RecenzijaRepository.oceneUsluga`, vraća record `Ocena`). Hibernate ne dozvoljava fetch više listi odjednom, zato se slike i recenzije detalja učitavaju posebno.
- `dto/ApiDto.java`: **svi oblici odgovora API-ja** kao recordi, tačno po `docs/API.md` (i `KorisnikDto`, `PrijavaDto`). `dto/ZahtevDto.java`: tela zahteva (POST/PUT) sa validacijom i porukama na srpskom (`RegistracijaZahtev`, `PrijavaZahtev`). `dto/ApiError.java`: oblik greške.
- `mapper/ApiMapper.java`: entitet → DTO. Ovde se prevode imena koja se razlikuju između baze i API-ja: `wikiNaslov` → `wiki`, `zanimanje` → `uloga`, `Kategorija.slug` → `id`, `SAT` → `"h"`, `OSOBA` → `"osoba"`, `BigDecimal` cena → ceo broj, trajanje `3.0` → `3`, `clanOd` iz `createdAt`.
- `service/`: `KatalogService` (gradovi, kategorije), `UslugaService` (lista i detalj), `PonudjacService`, `AuthService` (registracija, prijava, ja). Svi su `@Transactional(readOnly = true)` jer je `spring.jpa.open-in-view=false` (lenje veze se učitavaju samo u servisu); metode koje pišu imaju svoj `@Transactional`.
- `controller/`: `KatalogController`, `UslugaController`, `PonudjacController`, `AuthController`, `HealthController`. Prijavljeni korisnik u kontroleru: `@AuthenticationPrincipal Jwt token`, a `Long.valueOf(token.getSubject())` je `id` korisnika.
- `exception/`: `GlobalExceptionHandler` (`ResourceNotFoundException` → 404, `IllegalArgumentException` i neispravan JSON → 400, validacija → 400 sa `fieldErrors`, `NeovlascenException` → 401, `KonfliktException` → 409, opciono sa poljem u `fieldErrors`).
- `security/`: `JwtServis` (izdaje i proverava HS256 tokene; ključ `app.jwt.tajna` / `JWT_TAJNA`, najmanje 32 znaka, trajanje `JWT_TRAJANJE_DANA`) i `GreskaPristupa` (401/403 iz Spring Security-ja u obliku `ApiError`).
- `config/SecurityConfig.java`: stateless JWT (`spring-boot-starter-security-oauth2-resource-server`), CORS za `localhost:5173`. Lista `JAVNO` (javni `GET`-ovi, registracija, prijava, health) je `permitAll`, sve ostalo traži token. Na javnim putanjama `BearerTokenResolver` **ignoriše token**, da istekao token ne bi dao 401 na javnim stranicama. Novi javni endpoint se dodaje u `JAVNO`.
- `seed/`: `DemoPodaciSeeder` pri pokretanju upisuje `resources/seed/demo-podaci.json` **samo u praznu bazu** (ako nema nijedne usluge). Isključuje se sa `app.demo-podaci.ucitaj=false` ili `DEMO_PODACI=false`. JSON je kopija nekadašnjih frontend demo podataka i više ne zavisi od frontenda.

**Provera backenda:** `.\mvnw.cmd test` (test pokreće ceo kontekst uz lokalni MySQL, pa Spring proverava i sve upite). Za endpointe: pokreni backend i pozovi ih sa `curl` (npr. `curl http://localhost:8080/api/usluge?grad=beograd`). Kad se dodaje endpoint iz `docs/API.md`, uporedi odgovor sa ugovorom polje po polje.

## Zamke (već naučeno, Windows računar)

- U Git Bash-u heredoc sa više fajlova u jednoj komandi ume da pukne („unexpected EOF“). Java fajlove piši alatom za pisanje fajlova, ne kroz shell.
- Konzola (Maven izlaz) prikazuje `č`, `ć`, `š`, ćirilicu i emoji kao `?`, ali se u MySQL **ispravno čuvaju** (provereno). Ne „popravljaj“ bazu zbog toga.
- Na računaru nema `mysql` klijenta ni `gh` CLI-ja. Bazu proveravaj kroz test ili API, PR otvaraj preko sajta GitHub-a.
- Posle `spring-boot:run` u pozadini proveri da je port 8080 zaista oslobođen (`Get-NetTCPConnection -LocalPort 8080`), inače sledeće pokretanje pada.
- Commitovi idu pod imenom korisnika (git je podešen: Vladimir Pivnicki).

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
- Backend (PR #3): entiteti, repozitorijumi, demo podaci (seeder) i svih 6 javnih `GET` endpointa iz `docs/API.md` (`/api/gradovi`, `/api/gradovi/{slug}`, `/api/kategorije`, `/api/usluge?grad=&kategorija=&ponudjac=`, `/api/usluge/{slug}`, `/api/ponudjaci/{slug}`). Odgovor `GET /api/usluge` je upoređen sa starim frontend podacima: 0 razlika. Nepostojeći slug vraća 404, zaštićeni zahtevi bez prijave 401.
- Frontend (PR #4): čita sve podatke sa backenda preko `src/api/` (keš, stanja učitavanja i greške), Vite proxy `/api` → `localhost:8080`.
- Ugovor za naloge i ponuđače (`docs/API.md`, „Nalozi i prijava“).
- Prijava i nalozi (grana `backend-prijava`): `POST /api/auth/registracija`, `POST /api/auth/prijava`, `GET /api/auth/ja`, JWT umesto `httpBasic`, `Uloga.PONUDJAC` uklonjen. Frontend (prijava, registracija, meni naloga) radi sa pravim backendom; demo režim je obrisan. Provereno `curl`-om (201, 400, 409, 401, `/ja` sa i bez tokena) i u pretraživaču.

**Dogovor tima o nalozima** (detaljno u `docs/API.md`):
1. Svako se registruje kao **turista**; pri registraciji se ne bira uloga.
2. Svaki korisnik može da **postane i ponuđač**: popuni profil ponuđača, pa dodaje svoje usluge. Usluga je vezana za njegov profil, a menja i briše samo svoje.
3. Ponuđač se prepoznaje po `korisnik.ponudjac` (slug profila, ili `null`), ne po enum-u `Uloga`. `Uloga` ostaje za `TURISTA` / `ADMIN`; vrednost `PONUDJAC` više nije potrebna.
4. Prijava preko **JWT** tokena (`Authorization: Bearer ...`).

**Nalozi u lokalnoj bazi:** nalozi se sada čuvaju u MySQL-u svakog računara. Stari demo nalozi iz localStorage-a ne važe (token `demo.<id>` backend odbija sa 401, pa frontend sam odjavi korisnika); nalog treba napraviti ponovo kroz registraciju.

**Sledeći koraci, redom:**
1. **Backend: profil ponuđača i njegove usluge**: `POST`/`PUT /api/ja/ponudjac`, `GET`/`POST /api/ja/usluge`, `PUT`/`DELETE /api/ja/usluge/{slug}`. 403 za tuđu uslugu: proveriti vlasnika u servisu i baciti `AccessDeniedException` (ili novi exception → 403 u `GlobalExceptionHandler`).
2. **Frontend: zamenska slika za uslugu bez fotografija** (pre panela): `Galerija.jsx` puca na `slike: []` (`glavna.url`), a `KarticaUsluge.jsx` prikazuje sliku bez adrese.
3. **Frontend: panel ponuđača** (`/panel`, zaštićena ruta, samo prijavljeni):
   - korisnik bez profila vidi „Postani ponuđač“: forma profila (ime za prikaz, grad, uloga/opis zanimanja, opis, jezici);
   - ponuđač vidi „Moje usluge“: spisak svojih usluga, dugme za dodavanje, izmenu i brisanje;
   - forma usluge: naziv, kategorija (iz `/api/kategorije`), grad, kratak opis, opis (pasusi), trajanje (vrednost, jedinica h/dan/noc, „najmanje“), šta je uključeno, cenovni stepeni (oznaka, od–do osoba, iznos u RSD, po osobi/grupi/noći) sa proverom da se stepeni ne preklapaju;
   - u meni naloga dodati „Panel ponuđača“ / „Postani ponuđač“; posle izmene isprazniti keš (`ocistiKes` u `src/api/klijent.js`) da se nova usluga vidi u javnim listama.
   Panel se pravi na pravom backendu iz koraka 1, bez demo režima.

**Otvorena pitanja (predlozi čekaju potvrdu tima, pa ih upisati u `docs/API.md`):**
- **Da li je nova usluga odmah javna?** Predlog: **nacrt pa objava**: polje `objavljena: boolean` (podrazumevano `false`); javni `GET /api/usluge` vraća samo objavljene, `/api/ja/usluge` vraća sve. Alternativa: odobravanje od strane admina.
- **Fotografije usluga.** Predlog: **za sada bez otpremanja**; nova usluga ima `slike: []`, a frontend prikazuje zamensku sliku (npr. sliku grada sa Wikipedije). Otpremanje fotografija je posebna, kasnija celina (endpoint za upload i mesto čuvanja fajlova).
- Konačne kategorije usluga (sada `vodic`, `smestaj`, `iskustvo`).
