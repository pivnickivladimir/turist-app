# Kapija (turistički vodič Srbije)

Platforma koja povezuje turiste sa lokalnim turističkim vodičima i domaćinima u Srbiji. Timski projekat u repou `pivnickivladimir/turist-app`: `frontend/` (ovaj deo, React) i `backend/` (Spring Boot + MySQL). Oba dela se sada rade zajedno u istom chatu; zajednička pravila, stanje projekta i struktura backenda su u `../CLAUDE.md`.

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
  App.jsx                 rute, zaglavlje (logo Kapija `public/logo-kapija.svg`: samo znak, na hover/fokus se širi i pokaže `.logo-naziv`; + birač valute), podnožje (atribucije)
  main.jsx                BrowserRouter + ValutaProvider
  index.css               SVI stilovi; CSS promenljive u :root (--plava, --crvena, --pozadina, --ease...)
  api/
    klijent.js            fetch na /api (ili VITE_API_URL), ApiGreska(status, poruka, polja), keš u memoriji;
                          zahtev(putanja, { metod, telo: objekat ili FormData, kao: "json" | "blob" }), ocistiKes(prefiksi)
    index.js              getGradovi/getUsluge/... i hookovi useGradovi, useKategorije, useUsluge(filter),
                          useUsluga(slug), usePonudjac(slug), useGrad(slug), useKategorija(id)
                          -> { status: 'ucitavanje' | 'ok' | 'greska' | 'idle', podaci, greska }
    auth.js               registracija, prijava, ja, izmeniProfil (PUT /api/auth/ja), promeniLozinku, punoIme(korisnik)
    omiljene.js           omiljene (/api/ja/omiljene): lista, dodaj, ukloni
    promocije.js          promocija: ponuđač (/api/ja/ponudjac/promocije: ponuda, zahtev, otkaži) i admin (/api/admin/promocije); javno usePromovisane(grad) u index.js
    rezervacije.js        rezervacije turiste (/api/ja/rezervacije: nova, otkaži, plati) i ponuđača (/api/ja/ponudjac/rezervacije), nazivi statusa
    usluge.js             moje usluge (/api/ja/usluge) i admin odobravanje (/api/admin/usluge), NAZIV_STATUSA_USLUGE
    zahtevPonudjaca.js    zahtev za davaoca usluga (multipart FormData) i admin: lista, detalj, dokument (blob), odobri, odbij
    token.js              JWT u localStorage; klijent.js ga šalje kao Authorization: Bearer
  nalog/
    NalogContext.jsx      useNalog(): korisnik (uloge, ponudjac, zahtevPonudjaca), status, jePonudjac, jeAdmin, prijavi, registruj, odjavi, osvezi, izmeniProfil
    NalogMeni.jsx         desno u zaglavlju: "Prijava" ili avatar + meni (uloge, javni profil ili "Postani davalac usluga", admin zahtevi, odjava)
    OmiljeneContext.jsx   useOmiljene(): jeOmiljena(slug), prebaci(slug) (optimistično); učitava se posle prijave
    ZasticenaRuta.jsx     <ZasticenaRuta uloga="ADMIN">: gost ide na /prijava (state.od), bez uloge "Nemate pristup"
  pages/
    Prijava.jsx           "/prijava" i "/registracija" (prop registracija); posle prijave vraća na location.state.od; na registraciji slogan „Dođeš kao gost, odeš kao prijatelj!“ (`.slogan`)
    Pocetna.jsx           "/" i "/grad/:slug": mapa, plutajući panel, opis grada, spisak gradova, SveUsluge
    Usluge.jsx            "/usluge/:slug": hero slika grada sa fade-om, blok „Preporučeno“, red „Promovisano“ (van sortiranja), filteri, sortiranje
    Usluga.jsx            "/usluga/:slug": galerija, ponuđač, opis, uključeno, recenzije, KutijaCene
    Ponudjac.jsx          "/ponudjac/:slug": profil ponuđača i njegove usluge
    Nalog.jsx             "/nalog" (Moj nalog): okvir (zaglavlje, tabovi kao NavLink, <Outlet/>) i NalogProfil; nov tab = TABOVI + ugnežđena ruta u App.jsx
    Omiljene.jsx          "/nalog/omiljene" (tab): kartice omiljenih usluga
    Rezervacije.jsx       "/nalog/rezervacije" (MojeRezervacije: otkaži, plati) i "/nalog/rezervacije-gostiju" (RezervacijeGostiju: prihvati, odbij);
                          DemoPlacanje: modal (portal) sa unapred popunjenom karticom, prima bilo šta, podaci se ne šalju
    MojeUsluge.jsx        "/nalog/usluge" (tab, samo ponuđač): lista sa statusom, izmena, brisanje, „Promoviši“ i oznaka aktivne promocije
    PromocijaUsluge.jsx   "/nalog/usluge/:slug/promocija": cenik (slobodna mesta), zahtev, poziv na broj, promocije usluge
    AdminPromocije.jsx    "/admin/promocije": čekaju uplatu / aktivne / istekle; uključi (posle uplate), odbij, isključi; ocistiKes(['/promocije'])
    FormaUsluge.jsx       "/nalog/usluge/nova" i "/nalog/usluge/:slug": forma usluge (pasusi, stepeni cena sa proverom preklapanja)
    AdminUsluge.jsx       "/admin/usluge" i "/admin/usluge/:slug": usluge na odobrenju, odobri/odbij
    PostaniPonudjac.jsx   "/postani-ponudjac": forma zahteva (profil, fizičko/pravno lice, dokumenti, ugovor) ili status zahteva
    AdminZahtevi.jsx      "/admin/zahtevi" (lista po statusu) i "/admin/zahtevi/:id" (podaci, dokumenti, odobri/odbij)
  components/
    MapaSrbije.jsx        Leaflet mapa, HTML (divIcon) markeri, Kamera (flyTo sa pomerajem zbog panela)
    Pretraga.jsx          pretraga gradova (normalizacija dijakritika)
    OpisGrada.jsx         opis sa Wikipedije
    KarticaUsluge.jsx     kartica za pregled (props: prikaziGrad, animacija, oznaka = 'Promovisano' | 'Preporučeno'); omotač .kartica-omot drži Link i srce (dugme ne sme u <a>)
    SrceOmiljeno.jsx      srce „prati uslugu“ (varijanta: kartica | detalj); gost ide na prijavu
    SveUsluge.jsx         sekcija svih usluga na početnoj (3/2/1 kolona)
    Otkrij.jsx            animacija pojavljivanja pri skrolovanju (IntersectionObserver)
    Polje.jsx             polje forme sa oznakom i greškom (ApiGreska.polja = fieldErrors); kao="textarea" ili "select"
    Stanje.jsx            Ucitavanje (skelet), Greska (404 -> "nije pronađen", ostalo -> "Pokušaj ponovo"), StanjeStranice
    OznakaStatusa.jsx     oznaka statusa (props: status, nazivi)
    ZamenskaSlika.jsx     usluga bez fotografija (props: kategorija, tekst)
    KutijaCene.jsx        cene po broju osoba i forma zahteva za rezervaciju (datum, napomena); gost ide na prijavu
    Galerija.jsx, Lightbox.jsx, Recenzije.jsx, Ocena.jsx, Avatar.jsx
  utils/
    usluge.js             pocetnaCena, cenaZa, maksimumLjudi, formatTrajanje, JEDINICA_CENE (cene računa frontend)
    useWikiOpis.js        REST API sr.wikipedia (page/summary), keš u memoriji
    latinica.js           ćirilica -> latinica (Wikipedia ne vraća latinicu pouzdano)
    pretraga.js           normalizacija teksta za pretragu
    useUcitavanje.js      učitavanje podataka koji se ne keširaju (admin, moje usluge): { status, podaci, greska, osvezi }
    datum.js              datum(iso, saVremenom) za prikaz (sr-Latn-RS)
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
- Kategorije (`priroda`, `znamenitosti`, `sport-rekreacija`; **nema smeštaja**) stižu sa `/api/kategorije`, pa se filteri i oznake prave iz njih.
- Usluga može da nema fotografija (`slike: []`, npr. nova usluga ponuđača): tada se prikazuje `ZamenskaSlika` (prelaz boja po kategoriji + ikona), u kartici i u galeriji.
- **Nalozi (dogovor tima):** svako se registruje kao turista. Korisnik aplicira da postane davalac usluga (`/postani-ponudjac`), admin odobrava (`/admin/zahtevi`), pa dobija ulogu `PONUDJAC`. Uloge su skup `korisnik.uloge`; ponuđač = `jePonudjac` (uloga `PONUDJAC`), slug profila je `korisnik.ponudjac`. Prijava je JWT. Detalji: „Nalozi i prijava“ i „Zahtev ponuđača“ u `../docs/API.md`.

Svi ponuđači, usluge i recenzije su **izmišljeni demo podaci**, i to piše u podnožju. Fotografije su prave, sa Wikimedia Commons-a (slobodne licence), a autor i licenca se prikazuju u Lightbox-u.

## Dizajn

- Moderan, „smooth“ izgled: stakleni paneli (`--staklo` + backdrop-filter), meke senke, `--ease` cubic-bezier, animacije `uplivavanje`.
- **Fade prelazi** su motiv koji korisnik želi da proširi: dno mape (`.scena-fade`) i hero grada (`.hero-grada-fade`) prelaze u `--pozadina` (#f6f4f1, blizu boje kopna na OSM mapi).
- Mapa preko cele širine (88vh), zaglavlje i panel lebde preko nje. Točkić miša je namerno isključen na mapi (`scrollWheelZoom={false}`), da ne „zarobi“ skrolovanje.
- Poštuj `prefers-reduced-motion`.

## Zamke (već naučeno)

- **Markeri moraju biti HTML (`L.divIcon`), ne SVG `CircleMarker`.** Leaflet tokom zumiranja uvećava SVG sloj, pa tačka „preplavi“ celu mapu.
- **Ne stavljaj `overflow: hidden` na `.panel-kartica`**: seče padajuću listu pretrage.
- **Admin otvara dokument kao blob u novoj kartici** (`window.open` odmah u kliku, pa `location = blob URL`); ako je novi prozor blokiran, dokument se preuzima kao fajl. Ugrađeni pregledač u Claude aplikaciji ne otvara iskačuće prozore iz automatskih klikova, pa to proveri ručno u Chrome-u.
- **Elementi sa CSS animacijom transform-a postaju containing block za `position: fixed`.** Zato je Lightbox renderovan kroz `createPortal(..., document.body)`. Isto važi za svaki budući modal.
- `Leaflet` postavlja inline `opacity` na marker, pa se opacity/transform animacije stavljaju na unutrašnji `.tacka`, ne na `.tacka-omot`.
- **CARTO pločice sada traže API ključ** (vodeni žig „API KEY REQUIRED“). Koristi se `tile.openstreetmap.org` sa CSS filterom. OSM besplatne pločice nisu za komercijalni saobraćaj, pa pre produkcije treba izabrati servis (MapTiler, Stadia, CARTO sa ključem).
- Wikipedia API vraća 429 kod mnogo zahteva zaredom. Za korisnike to nije problem (jedan zahtev po gradu), ali u skriptama treba praviti pauze.
- Na računaru korisnika port 5173 ume da drži dev server **starog** projekta (`Documents\turisticki-vodic`, pre spajanja sa repoom). Ako `/api` vraća HTML umesto JSON-a, proveri komandnu liniju procesa na tom portu.
- **Vite ponekad ne primeti izmenu fajla napisanog skriptom (node/sed)** i servira staru verziju (simptom: „does not provide an export named …“, a `npm run build` prolazi). Rešenje: `touch` izmenjenih fajlova (`git status`), pa osveži stranicu.
- **Vite dev server ume da zadrži zastareo keš** posle `npm install` ili većih prepisivanja fajlova (simptomi: „more than one copy of React“, „does not provide an export named 'default'“, prazna stranica). Rešenje: ugasi proces i pokreni `npm run dev -- --force`. `TaskStop` ne gasi uvek node proces, pa proveri port 5173 (`Get-NetTCPConnection -LocalPort 5173`).
- Vizuelna provera: headless Edge (`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`) preko puppeteer-core iz scratchpad foldera. **Pokretati iz PowerShell-a**, jer iz Git Bash-a Edge ne može da se pokrene. U PowerShell `Get-Content`/`Set-Content` kvare UTF-8 (š, đ...), pa skripte menjaj kroz Bash.
- Git radni tok: grana `main` je zajednička. Svaka izmena ide na svoju granu, pa pull request na GitHub-u (bez `gh` CLI-ja, PR se otvara preko sajta). Pre nove grane: `git checkout main` i `git pull`.

## Sledeći koraci (dogovoreno)

Stanje celog projekta, dogovor o nalozima, odluke tima (kategorije, odobravanje usluga, plaćanje karticom, promocija) i otvorena pitanja: **`../CLAUDE.md`, „Stanje projekta i sledeći koraci“**.

1. Celine nalog, Moje usluge, omiljene, rezervacije (demo plaćanje) i promocija su gotove; šta je sledeće bira korisnik (vidi `../CLAUDE.md`).
2. Doterivanje kartice za pregled (`KarticaUsluge`), zajedno sa korisnikom.
3. Više fade prelaza između sekcija na početnoj stranici.
4. Na telefonu je `KutijaCene` na dnu stranice usluge: razmotriti traku sa cenom koja je uvek vidljiva.
5. Kasnije: pravi ponuđači, servis za mape.
