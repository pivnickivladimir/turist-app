# Turistički vodič Srbije

Platforma koja povezuje turiste sa lokalnim turističkim vodičima i domaćinima u Srbiji. Timski projekat u repou `pivnickivladimir/turist-app`: `frontend/` (ovaj deo, React) i `backend/` (Spring Boot + MySQL, radi ga drugi deo tima).

Frontend za sada radi sa **demo podacima u JS fajlovima** (`src/data/`) i ide ispred backenda. Kako backend završava endpointe, frontend prelazi na njih. **Dogovor o endpointima i obliku JSON-a je u `../docs/API.md`**: novi podaci i polja prate taj dokument, a ako se dogovor menja, menja se i on.

Korisnik komunicira na **srpskom (latinica)**. Odgovaraj na srpskom, radi korak po korak i pokaži rezultat pre sledećeg koraka. Kod, nazivi fajlova, komponenti i CSS klasa su takođe na srpskom (npr. `Pocetna`, `KarticaUsluge`, `.kartica-usluge`). Prati tu konvenciju.

## Pokretanje

Komande se pokreću iz foldera `frontend/` (git komande iz korena repoa). U PowerShell-u korisnika je `npm.ps1` blokiran (execution policy), pa mu predlaži `npm.cmd`.

```
npm run dev      # http://localhost:5173
npm run build    # provera da se sve kompajlira
npm run lint     # oxlint
```

Posle svake izmene pokreni `npm run lint` i `npm run build`.

## Tehnologije

React 19, Vite 8, React Router 7, Leaflet + react-leaflet, font `@fontsource-variable/inter`. Bez TypeScript-a, bez CSS biblioteke: svi stilovi su u `src/index.css`, organizovani po sekcijama.

## Struktura

```
src/
  App.jsx                 rute, zaglavlje (logo + birač valute), podnožje (atribucije)
  main.jsx                BrowserRouter + ValutaProvider
  index.css               SVI stilovi; CSS promenljive u :root (--plava, --crvena, --pozadina, --ease...)
  data/
    gradovi.js            24 grada: slug, naziv, wiki (naslov na sr.wikipedia, ćirilica), lat, lng
    usluge.js             JEDINI izvor podataka o uslugama: KATEGORIJE, PONUDJACI, USLUGE + pomoćne funkcije
    slike.js              fotografije sa Wikimedia Commons (url, autor, licenca, izvor), ključ = id grupe
  pages/
    Pocetna.jsx           "/" i "/grad/:slug": mapa, plutajući panel, opis grada, spisak gradova, SveUsluge
    Usluge.jsx            "/usluge/:slug": hero slika grada sa fade-om, filteri po kategoriji, sortiranje
    Usluga.jsx            "/usluga/:id": galerija, ponuđač, opis, uključeno, recenzije, KutijaCene
    Ponudjac.jsx          "/ponudjac/:id": profil ponuđača i njegove usluge
  components/
    MapaSrbije.jsx        Leaflet mapa, HTML (divIcon) markeri, Kamera (flyTo sa pomerajem zbog panela)
    Pretraga.jsx          pretraga gradova (normalizacija dijakritika)
    OpisGrada.jsx         opis sa Wikipedije
    KarticaUsluge.jsx     kartica za pregled (props: prikaziGrad, animacija)
    SveUsluge.jsx         sekcija svih usluga na početnoj (3/2/1 kolona)
    Otkrij.jsx            animacija pojavljivanja pri skrolovanju (IntersectionObserver)
    Galerija.jsx, Lightbox.jsx, KutijaCene.jsx, Recenzije.jsx, Ocena.jsx, Avatar.jsx
  utils/
    useWikiOpis.js        REST API sr.wikipedia (page/summary), keš u memoriji
    latinica.js           ćirilica -> latinica (Wikipedia ne vraća latinicu pouzdano)
    pretraga.js           normalizacija teksta za pretragu
  valuta/
    ValutaContext.jsx     izabrana valuta (localStorage), kursevi, formatCena(iznosRsd)
    kursevi.js            open.er-api.com/v6/latest/RSD (bez ključa), keš 12h, rezervni kursevi
    BiracValute.jsx       select sa svim valutama (popularne na vrhu)
```

## Model podataka (src/data/usluge.js)

**Ključno pravilo:** usluge na početnoj stranici i na stranici usluga moraju se poklapati, pa obe čitaju `USLUGE` iz ovog fajla. Ne dupliraj podatke na drugim mestima.

Usluga:
- `id`, `naziv`, `kategorija` (id iz `KATEGORIJE`), `grad` (slug iz `gradovi.js`), `ponudjac` (id iz `PONUDJACI`)
- `kratakOpis` (za karticu), `opis` (niz pasusa)
- `trajanje: { vrednost, jedinica: 'h' | 'dan' | 'noc', minimum? }`, koje formatira `formatTrajanje`
- `ukljuceno: string[]`
- `cene: [{ oznaka, min, max, iznos, po: 'osoba' | 'grupa' | 'noc' }]`: iznos je u **RSD**, a stepen zavisi od broja ljudi (`cenaZa`, `pocetnaCena`, `maksimumLjudi`)
- `slike` (iz `SLIKE`), `recenzije: [{ autor, zemlja, datum, ocena, tekst, slike }]`

Ponuđač: `id, ime, grad, uloga, opis, jezici, clanOd, verifikovan, boja` (avatar se pravi od inicijala, bez fotografija ljudi).

Kategorije (**nisu konačne**, tim još odlučuje): `vodic`, `smestaj`, `iskustvo`. Filteri i oznake se generišu iz `KATEGORIJE`.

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
- **Vite dev server ume da zadrži zastareo keš** posle `npm install` ili većih prepisivanja fajlova (simptomi: „more than one copy of React“, „does not provide an export named 'default'“, prazna stranica). Rešenje: ugasi proces i pokreni `npm run dev -- --force`. `TaskStop` ne gasi uvek node proces, pa proveri port 5173 (`Get-NetTCPConnection -LocalPort 5173`).
- Vizuelna provera: headless Edge (`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`) preko puppeteer-core iz scratchpad foldera. **Pokretati iz PowerShell-a**, jer iz Git Bash-a Edge ne može da se pokrene. U PowerShell `Get-Content`/`Set-Content` kvare UTF-8 (š, đ...), pa skripte menjaj kroz Bash.
- Git radni tok: grana `main` je zajednička. Svaka izmena ide na svoju granu, pa pull request na GitHub-u (bez `gh` CLI-ja, PR se otvara preko sajta). Pre nove grane: `git checkout main` i `git pull`.

## Sledeći koraci (dogovoreno)

1. Konačne kategorije usluga (čeka odluku tima).
2. Doterivanje kartice za pregled (`KarticaUsluge`), zajedno sa korisnikom.
3. Više fade prelaza između sekcija na početnoj stranici.
4. Na telefonu je `KutijaCene` na dnu stranice usluge: razmotriti traku sa cenom koja je uvek vidljiva.
5. Sloj `src/api/`: stranice ne uvoze `src/data/` direktno, već async funkcije (`getGradovi`, `getUsluge`, `getUsluga`, `getPonudjac`...) koje sada čitaju demo podatke, a kasnije pozivaju endpointe iz `../docs/API.md`. Uz to stanja učitavanja/greške i Vite proxy `/api` → `localhost:8080`.
6. Kasnije: kontakt/rezervacije (sada dugme samo prikazuje „uskoro“), pravi ponuđači, servis za mape.
