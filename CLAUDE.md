# turist-app

**Kapija**: platforma koja povezuje turiste sa lokalnim turističkim vodičima i domaćinima u Srbiji. Timski projekat u repou `pivnickivladimir/turist-app`.

**Način rada:** frontend i backend se sada rade **zajedno, u istom chatu** (nema više podele „frontend tim / backend tim“). Jedna celina (npr. prijava) se radi kroz oba dela odjednom: backend endpoint, `docs/API.md` i frontend u istoj grani i istom PR-u. Kad je chat predugačak, pređi u novi; ovaj fajl je mesto gde se upisuje stanje da novi chat zna gde smo stali.

Korisnici komuniciraju na **srpskom (latinica)**. Odgovaraj na srpskom, radi korak po korak i pokaži rezultat pre sledećeg koraka. Kod, nazivi fajlova, klasa i polja su takođe na srpskom (`Usluga`, `KarticaUsluge`, `ponudjac`).

## Struktura

- `backend/`: Spring Boot (Java 25, Maven), MySQL, port 8080. Paket `com.pasijans.turist`.
- `frontend/`: React 19 + Vite, port 5173. Detalji u `frontend/CLAUDE.md`.
- `docs/API.md`: **ugovor između frontenda i backenda**: endpointi, parametri i tačan oblik JSON odgovora.

## Backend: struktura i konvencije

Spring Boot **4.2**, Java 25, Hibernate 7, Jackson **3** (paket `tools.jackson.*`, ne `com.fasterxml.jackson.databind`; bean je `JsonMapper`), Lombok. Paket `com.pasijans.turist`:

- `entity/`: `BaseEntity` (`id`, `createdAt`, `updatedAt`; `createdAt` se ne prepisuje ako je već postavljen) i `Grad`, `Kategorija`, `Korisnik`, `Ponudjac`, `Usluga`, `Trajanje` (`@Embeddable`, kolone u tabeli `usluga`), `CenovniStepen`, `Slika`, `Recenzija`, `ZahtevPonudjaca`, `DokumentZahteva`, `Omiljena` (korisnik + usluga, jedinstven par, `@OnDelete(CASCADE)` pa se briše sa uslugom ili nalogom), `Rezervacija` (turista, usluga `@OnDelete(SET_NULL)`, ponuđač; naziv usluge, stepen i iznos se čuvaju pri slanju zahteva), `Promocija` (usluga `@OnDelete(CASCADE)`, tip, dana, cena, `pocetak`/`kraj`; `aktivnaU(t)`). Enum-i u `entity/enums/`: `Uloga` (`TURISTA`/`PONUDJAC`/`ADMIN`), `StatusZahteva`, `TipDokumenta`, `JedinicaTrajanja` (`SAT`/`DAN`/`NOC`), `JedinicaCene` (`OSOBA`/`GRUPA`/`NOC`), `StatusUsluge` (`NA_CEKANJU`/`ODOBRENA`/`ODBIJENA`), `StatusRezervacije` (`NA_CEKANJU`/`PRIHVACENA`/`PLACENA`/`ODBIJENA`/`OTKAZANA`), `TipPromocije` (`LISTA`/`GRAD`), `StatusPromocije` (`NA_CEKANJU`/`UKLJUCENA`/`ODBIJENA`/`OTKAZANA`; u API-ju se `UKLJUCENA` prikazuje kao `AKTIVNA` ili `ISTEKLA` po vremenu).
  - `Usluga.status`: novu uslugu odobrava admin (izmena objavljene ne traži odobrenje, izmena odbijene je ponovo šalje); javno (`pretraga`, detalj) se vide samo `ODOBRENA` i `aktivna`. Kolona sme biti `null` samo za stare usluge, `config/PripremaUsluga` ih pri pokretanju postavlja na `ODOBRENA`.
  - `Korisnik.uloge` je **skup** (`@ElementCollection` EAGER, tabela `korisnik_uloga`); `korisnik.ima(Uloga)`, `dodajUlogu(...)`.
  - Gradovi, kategorije, ponuđači i usluge imaju jedinstven `slug` (za URL), a veze u bazi idu preko `id`.
  - `Ponudjac.korisnik` i `Recenzija.korisnik` smeju biti `null` (demo podaci nemaju naloge).
  - Liste (`opis`, `ukljuceno`, `jezici`) su `@ElementCollection` sa `@OrderColumn`. `cene`, `slike`, `recenzije` su `OneToMany` sa cascade; dodaju se kroz `usluga.dodajCenu(...)` itd.
  - Prosečna ocena i početna cena se **ne čuvaju**, računaju se (ocena upitom, početnu cenu računa frontend).
- `repository/`: Spring Data repozitorijumi. Liste kartica se pune **bez N+1**: `UslugaRepository.pretraga(grad, kategorija, ponudjac)` (null = bez filtera) + po jedan upit za sve cene, naslovne slike (`SlikaRepository.naslovneSlike`) i ocene (`RecenzijaRepository.oceneUsluga`, vraća record `Ocena`). Hibernate ne dozvoljava fetch više listi odjednom, zato se slike i recenzije detalja učitavaju posebno.
- `dto/ApiDto.java`: **svi oblici odgovora API-ja** kao recordi, tačno po `docs/API.md` (i `KorisnikDto`, `PrijavaDto`). `dto/ZahtevDto.java`: tela zahteva (POST/PUT) sa validacijom i porukama na srpskom (`RegistracijaZahtev`, `PrijavaZahtev`). `dto/ApiError.java`: oblik greške.
- `mapper/ApiMapper.java`: entitet → DTO. Ovde se prevode imena koja se razlikuju između baze i API-ja: `wikiNaslov` → `wiki`, `zanimanje` → `uloga`, `Kategorija.slug` → `id`, `SAT` → `"h"`, `OSOBA` → `"osoba"`, `BigDecimal` cena → ceo broj, trajanje `3.0` → `3`, `clanOd` iz `createdAt`.
- `service/`: `KatalogService` (gradovi, kategorije), `UslugaService` (lista i detalj), `PonudjacService`, `AuthService` (registracija, prijava, ja), `ZahtevPonudjacaService` (slanje zahteva, lista/detalj/odobri/odbij za admina; odobrenje pravi `Ponudjac` i dodaje ulogu), `SkladisteDokumenata` (fajlovi na disku u `app.dokumenti.folder` = `DOKUMENTI_FOLDER`, podrazumevano `backend/podaci/dokumenti`, u `.gitignore`; vrsta po prvim bajtovima; brisanje tek posle uspešne transakcije), `UgovorService` (tekst ugovora iz `resources/ugovor/`), `OmiljeneService` (kartice preko `UslugaService.kartice(...)`), `RezervacijeService` (zahtev, otkazivanje, **demo plaćanje** bez podataka kartice, prihvatanje/odbijanje ponuđača; tuđa rezervacija → 404), `PromocijeService` (**cenik i broj mesta su konstante u servisu**: `cena(...)`, `mesta(...)`, `VELIKI_GRADOVI`; mesta se proveravaju pri uključenju; javna lista je nasumična), `UredjivanjeUslugaService` (usluge ponuđača i odobravanje; provera vlasnika → `ZabranjenoException` 403, provera cenovnih stepena). Slug od naziva: `util/Slug.jedinstven(...)`. Svi su `@Transactional(readOnly = true)` jer je `spring.jpa.open-in-view=false` (lenje veze se učitavaju samo u servisu); metode koje pišu imaju svoj `@Transactional`.
- `controller/`: `KatalogController`, `UslugaController`, `PonudjacController`, `AuthController`, `ZahtevPonudjacaController` (ugovor, `/api/ja/zahtev-ponudjaca`, multipart), `AdminZahtevController` (`/api/admin/zahtevi`), `MojeUslugeController` (`/api/ja/usluge`, uloga `PONUDJAC` u `SecurityConfig`), `AdminUslugaController` (`/api/admin/usluge`), `OmiljeneController` (`/api/ja/omiljene`), `RezervacijeController` (`/api/ja/rezervacije`), `RezervacijePonudjacaController` (`/api/ja/ponudjac/rezervacije`, uloga `PONUDJAC` za `/api/ja/ponudjac/**`), `PromocijeController` (javni `GET /api/promocije?grad=`), `MojePromocijeController` (`/api/ja/ponudjac/promocije`), `AdminPromocijaController` (`/api/admin/promocije`), `HealthController`. Prijavljeni korisnik u kontroleru: `@AuthenticationPrincipal Jwt token`, a `Long.valueOf(token.getSubject())` je `id` korisnika.
- `exception/`: `GlobalExceptionHandler` (`ResourceNotFoundException` → 404, `IllegalArgumentException` i neispravan JSON → 400, validacija → 400 sa `fieldErrors`, `NeovlascenException` → 401, `KonfliktException` → 409, opciono sa poljem u `fieldErrors`, `ValidacijaException` → 400 sa više polja (provere u servisu), `ZabranjenoException` → 403, prevelik fajl → 400). Greške ugnežđenih polja imaju ključ putanje (`cene[1].iznos`, `opis[0]`).
- `security/`: `JwtServis` (izdaje i proverava HS256 tokene; ključ `app.jwt.tajna` / `JWT_TAJNA`, najmanje 32 znaka, trajanje `JWT_TRAJANJE_DANA`), `KorisnikJwtKonverter` (uloge iz **baze** pri svakom zahtevu → `ROLE_X`, pa nova uloga važi odmah) i `GreskaPristupa` (401/403 iz Spring Security-ja u obliku `ApiError`).
- `config/PripremaNaloga.java`: pri pokretanju jednokratno prebacuje staru kolonu `korisnik.uloga` u `korisnik_uloga` i daje `ADMIN` nalogu iz `ADMIN_EMAIL` (`app.admin-email`).
- `config/SecurityConfig.java`: stateless JWT (`spring-boot-starter-security-oauth2-resource-server`), CORS za `localhost:5173`. Lista `JAVNO` (javni `GET`-ovi, ugovor, registracija, prijava, health) je `permitAll`, `/api/admin/**` traži `hasRole("ADMIN")`, sve ostalo traži token. Na javnim putanjama `BearerTokenResolver` **ignoriše token**, da istekao token ne bi dao 401 na javnim stranicama. Novi javni endpoint se dodaje u `JAVNO`.
- `seed/`: `DemoPodaciSeeder` pri pokretanju upisuje `resources/seed/demo-podaci.json` **samo u praznu bazu** (ako nema nijedne usluge). Isključuje se sa `app.demo-podaci.ucitaj=false` ili `DEMO_PODACI=false`. JSON je kopija nekadašnjih frontend demo podataka i više ne zavisi od frontenda. `DemoNaloziSeeder` (`@Order(4)`, posle `DemoPodaciSeeder` koji je `@Order(3)`) pravi tri demo naloga za prezentaciju (`turista@`, `ponudjac@`, `admin@kapija.test`, lozinka u `app.demo-nalozi.lozinka`; ponuđač sa odobrenim profilom u Beogradu); podaci i tok prezentacije u **`docs/DEMO-NALOZI.md`**. Isključuje se sa `DEMO_NALOZI=false` (obavezno pre produkcije). `MigracijaKategorija` (pre seedera) jednokratno prebacuje staru bazu sa kategorija `vodic`/`smestaj`/`iskustvo` na nove.

**Provera backenda:** `.\mvnw.cmd test` (test pokreće ceo kontekst uz lokalni MySQL, pa Spring proverava i sve upite). Za endpointe: pokreni backend i pozovi ih sa `curl` (npr. `curl http://localhost:8080/api/usluge?grad=beograd`). Kad se dodaje endpoint iz `docs/API.md`, uporedi odgovor sa ugovorom polje po polje.

## Zamke (već naučeno, Windows računar)

- U Git Bash-u heredoc sa više fajlova u jednoj komandi ume da pukne („unexpected EOF“). Java fajlove piši alatom za pisanje fajlova, ne kroz shell.
- Konzola (Maven izlaz) prikazuje `č`, `ć`, `š`, ćirilicu i emoji kao `?`, ali se u MySQL **ispravno čuvaju** (provereno). Ne „popravljaj“ bazu zbog toga.
- Na računaru nema `mysql` klijenta ni `gh` CLI-ja. Bazu proveravaj kroz test ili API, PR otvaraj preko sajta GitHub-a.
- Posle `spring-boot:run` u pozadini proveri da je port 8080 zaista oslobođen (`Get-NetTCPConnection -LocalPort 8080`), inače sledeće pokretanje pada.
- Commitovi idu pod imenom korisnika (git je podešen: Vladimir Pivnicki).
- `curl` iz Git Bash-a: JSON sa `š`, `đ`... stiže pokvaren ako je u komandnoj liniji (kodna strana), pa ga piši u fajl i šalji sa `--data-binary @fajl` ili `-F "podaci=@fajl;type=application/json"`. Za `-F` sa `;type=` postavi `MSYS_NO_PATHCONV=1` i putanje oblika `C:/...`, inače Git Bash pokvari putanju (curl greška 26).
- Spring devtools restartuje backend kad `mvnw test` prepiše klase; ako restart pukne, stari proces i dalje drži port 8080 i log fajl. Ugasi ga pre novog pokretanja.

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
- Backend (PR #3): entiteti, repozitorijumi, demo podaci (seeder) i svih 6 javnih `GET` endpointa iz `docs/API.md`. Nepostojeći slug vraća 404, zaštićeni zahtevi bez prijave 401.
- Frontend (PR #4): čita sve podatke sa backenda preko `src/api/` (keš, stanja učitavanja i greške), Vite proxy `/api` → `localhost:8080`.
- Prijava i nalozi (grana `backend-prijava`, pushovana, PR se otvara preko sajta): `POST /api/auth/registracija`, `POST /api/auth/prijava`, `GET /api/auth/ja`, JWT umesto `httpBasic`. Frontend bez demo režima.
- Zahtev ponuđača (grana `zahtev-ponudjaca`, napravljena na `backend-prijava`): korisnik aplicira (forma, dokumenti, ugovor), admin odobrava ili odbija, dokumenti se brišu posle odluke. Uloge su skup (`TURISTA`, `PONUDJAC`, `ADMIN`). Provereno `curl`-om (ceo tok, 400/401/403/404/409, brisanje fajlova sa diska) i u pretraživaču (forma, status, admin lista, detalj, odobrenje).
- Kategorije i zamenska slika (grana `kategorije`, napravljena na `zahtev-ponudjaca`): kategorije `priroda`, `znamenitosti`, `sport-rekreacija`; smeštaj je uklonjen. Postojeća baza se sama prebacuje pri pokretanju (`seed/MigracijaKategorija`, `@Order(1)`: briše usluge smeštaja i demo ponuđače bez usluga, ostale usluge dobijaju kategoriju iz `demo-podaci.json`). Usluga bez fotografija prikazuje `ZamenskaSlika` (kartica i galerija).

- Nalog (grana `nalog`, napravljena na `kategorije`): `Korisnik.prezime` i `telefon` (stari nalozi imaju `prezime = null`, `punoIme()`), registracija sa imenom, prezimenom i telefonom, `PUT /api/auth/ja` (profil), `PUT /api/auth/ja/lozinka`, `clanOd`. Frontend: stranica `/nalog` ("Moj nalog" u meniju) sa tabom Profil; tabovi Omiljene i Rezervacije su "uskoro".

- Moje usluge (grana `moje-usluge`, napravljena na `nalog`): ponuđač dodaje, menja i briše svoje usluge (`/nalog/usluge`, forma sa cenovnim stepenima), admin odobrava ili odbija novu uslugu (`/admin/usluge`). Izmena objavljene usluge je odmah javna, bez odobrenja. Provereno `curl`-om (`proba-usluga.sh` tok: 401/403/404/409, validacija, preklapanje i rupe u stepenima) i u pretraživaču (dodavanje, izmena, odobrenje, javna stranica, brisanje).
- Omiljene (grana `omiljene`, napravljena na `moje-usluge`): srce na kartici i stranici usluge (gost ide na prijavu), tab „Omiljene“ u `/nalog`, `GET`/`PUT`/`DELETE /api/ja/omiljene`. Provereno `curl`-om i u pretraživaču.
- Rezervacije (grana `rezervacije`, napravljena na `omiljene`): zahtev sa stranice usluge (datum, broj osoba, napomena), ponuđač prihvata ili odbija (tab „Rezervacije gostiju“), turista plaća u tabu „Rezervacije“. **Plaćanje je demo** (odluka za prikaz): forma kartice je popunjena i prima bilo šta, podaci se ne šalju na server, `POST .../plati` uvek uspeva. Provereno `curl`-om (`proba-rezervacija.sh`: ceo tok, 400/401/403/404/409, brisanje usluge) i u pretraživaču.
- Promocija, faza 1 (grana `promocija`, napravljena na `rezervacije`): ponuđač u „Moje usluge“ → „Promoviši“ bira vrstu i trajanje po ceniku, dobija poziv na broj (`PROMO-000012`) i uplaćuje ručno; admin na `/admin/promocije` posle uplate uključuje (ili odbija, ili ranije isključuje). Javno: blok „Preporučeno“ i red „Promovisano“ na stranici usluga grada (`/usluge/:slug`). Provereno `curl`-om (`proba-promocije.sh`: cenik, validacija, mesta, ceo tok, brisanje usluge) i u pretraživaču.
- Naziv i logo **Kapija** (grana `kapija`, napravljena na `promocija`): logo `frontend/public/logo-kapija.svg` (SVG prepisan iz korisnikovog PNG-a, original `logo-kapija.png` pored) u zaglavlju i kao favicon, naslov kartice „Kapija“. Logo u gornjem levom uglu je okruglo dugme sa samo znakom; na hover (i fokus tastaturom) se širi i pojavljuje se natpis „Kapija“, klik vodi na početnu. Na registraciji je slogan **„Dođeš kao gost, odeš kao prijatelj!“** (ispod naslova, iznad opisa, `.slogan`).
- **Provera celog projekta (5. 12. 2026, grana `kapija`):** `mvnw test` prolazi, svih 7 `curl` proba (prijava, zahtev ponuđača, usluge, izmene, omiljene, rezervacije, promocija) daje očekivane kodove, frontend `lint` i `build` prolaze, glavne stranice rade u pretraživaču. Probe su bile u privremenom scratchpad folderu (nisu u repou); novi chat ih piše ponovo po potrebi. Registracija traži `prezime`, pa ga probe moraju slati.

**Dogovor tima, decembar 2026** (upisano i u `docs/API.md`):
- Kategorije: priroda, znamenitosti, sport i rekreacija. **Nema smeštaja.**
- **Novu uslugu odobrava admin** (javne liste vraćaju samo odobrene). **Izmene objavljene usluge ne odobrava**: odmah su javne.
- **Rezervacije se plaćaju karticom preko platforme** (ne na licu mesta). Treba izabrati platni servis i otvoriti nalog trgovca (pitanje za tim).
- **Plaćena promocija**: u listi 990 RSD / 7 dana, 2.990 RSD / 30 dana (najviše 5 po kategoriji u gradu); u gradu, blok „Preporučeno“, 2.490 / 7.990 RSD (Beograd, Novi Sad, Niš 9.990 RSD za 30 dana), najviše 3 po gradu. Oznaka „Promovisano“, poseban red na vrhu van sortiranja, nasumičan redosled. Faza 1: admin uključuje posle ručne uplate; faza 2: kartica.

**Dogovor tima o nalozima** (detaljno u `docs/API.md`, „Nalozi i prijava“ i „Zahtev ponuđača“):
1. Svako se registruje kao **turista**; pri registraciji se ne bira uloga.
2. Svaki korisnik može da **aplicira da postane davalac usluga**: forma profila, **lična karta**, **uverenje o nekažnjavanju** (ne starije od 6 meseci), za pravno lice još **naziv firme, PIB, matični broj i izvod iz APR-a**, i **prihvatanje ugovora** na sajtu (obavezno polje; čuva se verzija, vreme, IP i nalog). Pravnik je potvrdio da tako može.
3. **Admin odobrava ili odbija.** Posle odobrenja korisnik dobija ulogu `PONUDJAC` i javni profil (verifikovan), i dalje je i turista. Posle odbijanja vidi razlog i može da pošalje nov zahtev.
4. **Posle odluke dokumenti se brišu** (iz baze i sa diska). Trajno ostaje samo zapis o prihvatanju ugovora i ko je i kada odlučio.
5. Uloge su **skup** (`korisnik.uloge`). `ADMIN` dobija nalog sa emailom iz `ADMIN_EMAIL`. Prijava preko **JWT** tokena.

**Demo nalozi (turista, ponuđač, admin):** prave se sami pri pokretanju backenda, vidi `docs/DEMO-NALOZI.md`. Za prezentaciju: tri odvojena prozora (običan, Incognito, drugi pretraživač), jer se prijava čuva po pretraživaču.

**Kako napraviti (drugog) admina lokalno:** pokreni backend sa `ADMIN_EMAIL` (u PowerShell-u `$env:ADMIN_EMAIL='tvoj@email'; .\mvnw.cmd spring-boot:run`), pa se registruj (ili prijavi, ako nalog već postoji) tim emailom. U meniju naloga se pojavi „Zahtevi ponuđača“.

**Nalozi u lokalnoj bazi:** nalozi se čuvaju u MySQL-u svakog računara; stari demo nalozi iz localStorage-a ne važe. Stara kolona `korisnik.uloga` se pri prvom pokretanju sama prebacuje u tabelu `korisnik_uloga` (`config/PripremaNaloga`).

**Sledeći koraci** (korisnik je 5. 12. 2026. rekao da ništa od ovoga ne radimo sada; sledeći posao bira korisnik u novom chatu; svaki korak je svoja grana i PR):
1. **Pravo plaćanje karticom** kad tim izabere platni servis: zameniti demo formu (`DemoPlacanje` u `Rezervacije.jsx`) i `RezervacijeService.plati`; otkazivanje plaćene rezervacije uz povraćaj; obaveštenja emailom. Isti servis zatim i za promociju (faza 2).
2. **Profil ponuđača**: `PUT /api/ja/ponudjac` (ime, grad, zanimanje, opis, jezici) i tab u `/nalog`. Polja forme „Postani davalac usluga“: korisnik će navesti tačan spisak; sada su: ime za prikaz, grad, zanimanje, opis, jezici (+ podaci firme za pravno lice).

**PR-ovi koji čekaju spajanje, redom:** `backend-prijava` → `zahtev-ponudjaca` → `kategorije` → `nalog` → `moje-usluge` → `omiljene` → `rezervacije` → `promocija` → `kapija` (svaka grana je napravljena na prethodnoj). Nova grana se pravi na `kapija` dok se lanac ne spoji u `main`; posle spajanja, na `main`.

**Otvorena pitanja:**
- **Platni servis za kartice** (rezervacije, kasnije promocija): izbor servisa i nalog trgovca. Do tada je plaćanje demo.
- **Provizija platforme od rezervacija nije dogovorena** (sada 0%: ceo iznos je cena ponuđača, ništa se ne odbija). Slične platforme (GetYourGuide, Viator, Airbnb Experiences) uzimaju okvirno 20–30%; plus naknada platnog servisa za kartice. Kad tim odluči: procenat čuvati uz svaku rezervaciju (kao cenu) i ponuđaču prikazati koliko mu ostaje.
- **Podaci za ručnu uplatu promocije** (račun, primalac): stranica ponuđaču sada kaže samo da ih daje administrator. Upisati ih kad tim otvori račun.
- Ponuđač sada može da obriše uslugu i kad ima plaćene rezervacije (rezervacija ostaje, bez linka na uslugu). Razmotriti zabranu ili otkazivanje uz povraćaj.
- **Fotografije usluga**: otpremanje je posebna celina (može da iskoristi način kao `SkladisteDokumenata`, ali u javnom folderu).
- Tekst ugovora (`resources/ugovor/ugovor-ponudjaca-1.txt`) je nacrt; izmena = nov fajl sa novom verzijom.
- Naziv je **Kapija** (logo: `frontend/public/logo-kapija.svg`, original PNG pored, isto i favicon). Tekst ugovora (`ugovor-ponudjaca-1.txt`) još pominje „Turistički vodič Srbije“: promena = nova verzija ugovora.
- Tekstovi na frontendu još pominju „domaćine“ (`SveUsluge`, `Pocetna`, `Usluge.jsx`); srediti uz sledeću izmenu tih stranica.
