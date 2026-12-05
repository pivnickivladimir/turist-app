# Turistički vodič Srbije

Platforma koja povezuje turiste sa lokalnim turističkim vodičima i domaćinima u Srbiji. Timski projekat u repou `pivnickivladimir/turist-app`: `frontend/` (ovaj deo, React) i `backend/` (Spring Boot + MySQL, radi ga drugi deo tima).

Frontend **sve podatke čita sa backenda** preko `src/api/` (gradovi, kategorije, usluge, ponuđači). Bez pokrenutog backenda stranice prikazuju poruku o grešci. Demo podatke (izmišljeni ponuđači i usluge) backend upisuje u praznu bazu iz `backend/src/main/resources/seed/demo-podaci.json`. **Dogovor o endpointima i obliku JSON-a je u `../docs/API.md`**: novi podaci i polja prate taj dokument, a ako se dogovor menja, menja se i on.

Korisnik komunicira na **srpskom (latinica)**. Odgovaraj na srpskom, radi korak po korak i pokaži rezultat pre sledećeg koraka. Kod, nazivi fajlova, komponenti i CSS klasa su takođe na srpskom (npr. `Pocetna`, `KarticaUsluge`, `.kartica-usluge`). Prati tu konvenciju.

## Pokretanje

Komande se pokreću iz foldera `frontend/` (git komande iz korena repoa). U PowerShell-u korisnika je `npm.ps1` blokiran (execution policy), pa mu predlaži `npm.cmd`.

```
npm run dev      # http://localhost:5173 (/api se prosleđuje na localhost:8080)
npm run build    # provera da se sve kompajlira
npm run lint     # oxlint
```

Posle svake izmene pokreni `npm run lint` i `npm run build`.

Za rad u pretraživaču mora da radi i backend: iz `backend/` pokreni `.\mvnw.cmd spring-boot:run` (JDK 25 i `JAVA_HOME`; MySQL na portu 3306, korisnik `root`/`root` ili `DB_PASSWORD`), ili ga pokreni preko Spring Boot Dashboard-a u VS Code-u.

## Tehnologije

React 19, Vite 8, React Router 7, Leaflet + react-leaflet, font `@fontsource-variable/inter`. Bez TypeScript-a, bez CSS biblioteke: svi stilovi su u `src/index.css`, organizovani po sekcijama.

## Struktura

```
src/
  App.jsx                 rute, zaglavlje (logo + birač valute), podnožje (atribucije)
  main.jsx                BrowserRouter + ValutaProvider
  index.css               SVI stilovi; CSS promenljive u :root (--plava, --crvena, --pozadina, --ease...)
  api/
    klijent.js            fetch na /api (ili VITE_API_URL), ApiGreska(status, poruka), keš odgovora u memoriji
    index.js              getGradovi/getUsluge/... i hookovi useGradovi, useKategorije, useUsluge(filter),
                          useUsluga(slug), usePonudjac(slug), useGrad(slug), useKategorija(id)
                          -> { status: 'ucitavanje' | 'ok' | 'greska' | 'idle', podaci, greska }
    auth.js               registracija, prijava, ja. DEMO_PRIJAVA = true dok backend nema /api/auth (nalozi u localStorage)
    token.js              JWT u localStorage; klijent.js ga šalje kao Authorization: Bearer
  nalog/
    NalogContext.jsx      useNalog(): korisnik, status (provera|gost|prijavljen), jePonudjac, prijavi, registruj, odjavi
    NalogMeni.jsx         desno u zaglavlju: "Prijava" ili avatar + padajući meni (uloge, javni profil, odjava)
  pages/
    Prijava.jsx           "/prijava" i "/registracija" (prop registracija); posle prijave vraća na location.state.od
    Pocetna.jsx           "/" i "/grad/:slug": mapa, plutajući panel, opis grada, spisak gradova, SveUsluge
    Usluge.jsx            "/usluge/:slug": hero slika grada sa fade-om, filteri po kategoriji, sortiranje
    Usluga.jsx            "/usluga/:slug": galerija, ponuđač, opis, uključeno, recenzije, KutijaCene
    Ponudjac.jsx          "/ponudjac/:slug": profil ponuđača i njegove usluge
  components/
    MapaSrbije.jsx        Leaflet mapa, HTML (divIcon) markeri, Kamera (flyTo sa pomerajem zbog panela)
    Pretraga.jsx          pretraga gradova (normalizacija dijakritika)
    OpisGrada.jsx         opis sa Wikipedije
    KarticaUsluge.jsx     kartica za pregled (props: prikaziGrad, animacija)
    SveUsluge.jsx         sekcija svih usluga na početnoj (3/2/1 kolona)
    Otkrij.jsx            animacija pojavljivanja pri skrolovanju (IntersectionObserver)
    Polje.jsx             polje forme sa oznakom i greškom (greške iz ApiGreska.polja = fieldErrors)
    Stanje.jsx            Ucitavanje (skelet), Greska (404 -> "nije pronađen", ostalo -> "Pokušaj ponovo"), StanjeStranice
    Galerija.jsx, Lightbox.jsx, KutijaCene.jsx, Recenzije.jsx, Ocena.jsx, Avatar.jsx
  utils/
    usluge.js             pocetnaCena, cenaZa, maksimumLjudi, formatTrajanje, JEDINICA_CENE (cene računa frontend)
    useWikiOpis.js        REST API sr.wikipedia (page/summary), keš u memoriji
    latinica.js           ćirilica -> latinica (Wikipedia ne vraća latinicu pouzdano)
    pretraga.js           normalizacija teksta za pretragu
  valuta/
    ValutaContext.jsx     izabrana valuta (localStorage), kursevi, formatCena(iznosRsd)
    kursevi.js            open.er-api.com/v6/latest/RSD (bez ključa), keš 12h, rezervni kursevi
    BiracValute.jsx       select sa svim valutama (popularne na vrhu)
```

## Model podataka

Oblik svih odgovora je u `../docs/API.md` i to je jedini izvor istine. Podaci se uzimaju samo preko `src/api/`, nikad zakucani u komponentama. Važno:
- Adrese i ključevi koriste **`slug`** (`/usluga/kalemegdan-dorcol`), a `id` je broj iz baze. U `key` i linkovima koristi `slug`.
- U usluzi je `ponudjac` **ugnežđen objekat**: u listi kratak (slug, ime, boja, verifikovan), u detalju ceo, sa `ocena`. Avatar se pravi od inicijala, bez fotografija ljudi.
- `ocena: { prosek, broj }` računa backend, za usluge i ponuđače. Cene po broju ljudi računa frontend (`utils/usluge.js`), a iznosi su u **RSD**.
- Kategorije (**nisu konačne**, tim još odlučuje) stižu sa `/api/kategorije`, pa se filteri i oznake prave iz njih.
- **Nalozi (dogovor tima):** svako se registruje kao turista, bez biranja uloge. Svaki korisnik može da postane i ponuđač tako što popuni profil ponuđača, pa dodaje svoje usluge. Ponuđač = `korisnik.ponudjac !== null` (slug profila), ne posebna uloga. Prijava je JWT. Detalji: „Nalozi i prijava“ u `../docs/API.md`.

Svi ponuđači, usluge i recenzije su **izmišljeni demo podaci**, i to piše u podnožju. Fotografije su prave, sa Wikimedia Commons-a (slobodne licence), a autor i licenca se prikazuju u Lightbox-u.

## Dizajn

- Moderan, „smooth“ izgled: stakleni paneli (`--staklo` + backdrop-filter), meke senke, `--ease` cubic-bezier, animacije `uplivavanje`.
- **Fade prelazi** su motiv koji korisnik želi da proširi: dno mape (`.scena-fade`) i hero grada (`.hero-grada-fade`) prelaze u `--pozadina` (#f6f4f1, blizu boje kopna na OSM mapi).
- Mapa preko cele širine (88vh), zaglavlje i panel lebde preko nje. Točkić miša je namerno isključen na mapi (`scrollWheelZoom={false}`), da ne „zarobi“ skrolovanje.
- Poštuj `prefers-reduced-motion`.

## Zamke (već naučeno)

- **Markeri moraju biti HTML (`L.divIcon`), ne SVG `CircleMarker`.** Leaflet tokom zumiranja uvećava SVG sloj, pa tačka „preplavi“ celu mapu.
- **Ne stavljaj `overflow: hidden` na `.panel-kartica`**: seče padajuću listu pretrage.
- **Elementi sa CSS animacijom transform-a postaju containing block za `position: fixed`.** Zato je Lightbox renderovan kroz `createPortal(..., document.body)`. Isto važi za svaki budući modal.
- `Leaflet` postavlja inline `opacity` na marker, pa se opacity/transform animacije stavljaju na unutrašnji `.tacka`, ne na `.tacka-omot`.
- **CARTO pločice sada traže API ključ** (vodeni žig „API KEY REQUIRED“). Koristi se `tile.openstreetmap.org` sa CSS filterom. OSM besplatne pločice nisu za komercijalni saobraćaj, pa pre produkcije treba izabrati servis (MapTiler, Stadia, CARTO sa ključem).
- Wikipedia API vraća 429 kod mnogo zahteva zaredom. Za korisnike to nije problem (jedan zahtev po gradu), ali u skriptama treba praviti pauze.
- Na računaru korisnika port 5173 ume da drži dev server **starog** projekta (`Documents\turisticki-vodic`, pre spajanja sa repoom). Ako `/api` vraća HTML umesto JSON-a, proveri komandnu liniju procesa na tom portu.
- **Vite dev server ume da zadrži zastareo keš** posle `npm install` ili većih prepisivanja fajlova (simptomi: „more than one copy of React“, „does not provide an export named 'default'“, prazna stranica). Rešenje: ugasi proces i pokreni `npm run dev -- --force`. `TaskStop` ne gasi uvek node proces, pa proveri port 5173 (`Get-NetTCPConnection -LocalPort 5173`).
- Vizuelna provera: headless Edge (`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`) preko puppeteer-core iz scratchpad foldera. **Pokretati iz PowerShell-a**, jer iz Git Bash-a Edge ne može da se pokrene. U PowerShell `Get-Content`/`Set-Content` kvare UTF-8 (š, đ...), pa skripte menjaj kroz Bash.
- Git radni tok: grana `main` je zajednička. Svaka izmena ide na svoju granu, pa pull request na GitHub-u (bez `gh` CLI-ja, PR se otvara preko sajta). Pre nove grane: `git checkout main` i `git pull`.

## Sledeći koraci (dogovoreno)

Stanje celog projekta, dogovor o nalozima, otvorena pitanja (nacrt/objava usluge, fotografije) i tačan sadržaj panela ponuđača: **`../CLAUDE.md`, „Stanje projekta i sledeći koraci“**.

1. **Panel ponuđača** (`/panel`): sadržaj je opisan u `../CLAUDE.md`. Zaštićena ruta (gost ide na `/prijava` sa `state.od`), demo režim kao prijava dok backend ne napravi `/api/ja/...`.
2. **Demo režim prijave je privremen**: kad backend napravi `/api/auth`, postavi `DEMO_PRIJAVA = false` u `src/api/auth.js` i obriši demo kod. Demo nalozi postoje samo u localStorage jednog pretraživača i ne prenose se na drugi računar.
3. Konačne kategorije usluga (čeka odluku tima).
4. Doterivanje kartice za pregled (`KarticaUsluge`), zajedno sa korisnikom.
5. Više fade prelaza između sekcija na početnoj stranici.
6. Na telefonu je `KutijaCene` na dnu stranice usluge: razmotriti traku sa cenom koja je uvek vidljiva.
7. Kasnije: kontakt/rezervacije (sada dugme samo prikazuje „uskoro“), pravi ponuđači, servis za mape.
