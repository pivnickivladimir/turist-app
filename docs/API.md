# API ugovor: frontend ↔ backend

Ovaj dokument opisuje **endpointe koje frontend očekuje od backenda** i tačan oblik JSON odgovora.
Javni endpointi (gradovi, kategorije, usluge, ponuđači) su napravljeni i frontend ih koristi preko
`frontend/src/api/`. Prijava i nalozi (`/api/auth/*`), zahtev ponuđača i usluge ponuđača (`/api/ja/*`) su takođe
napravljeni. Endpointi označeni sa 🆕 (`PUT /api/ja/ponudjac`) su dogovoreni, ali ih backend još nije napravio.
Živi primer svakog polja su demo podaci u `backend/src/main/resources/seed/demo-podaci.json`.

> Ako backend tim želi drugačiji oblik nekog odgovora, izmenite ovaj dokument u istom pull requestu,
> da bi frontend znao šta da prilagodi. Ovaj fajl je jedini dogovor između dva dela aplikacije.

## Opšta pravila

- Osnovna putanja: `/api`. U razvoju frontend (Vite, `localhost:5173`) prosleđuje `/api` na `localhost:8080`.
- JSON, nazivi polja u **camelCase**, na srpskom, latinicom, bez dijakritika (`ponudjac`, `ukljuceno`, `clanOd`).
  Tekstualne vrednosti (nazivi, opisi) imaju dijakritike (`Šetnja`, `Niš`).
- **Identifikacija:** entiteti u bazi imaju `id` (Long, iz `BaseEntity`), ali frontend u adresama koristi
  **`slug`** (npr. `/usluga/kalemegdan-dorcol`, `/grad/novi-sad`). Zato gradovi, usluge i ponuđači imaju
  jedinstven `slug`, a endpointi za jedan entitet traže po slug-u. U odgovorima vratite oba polja.
- **Cene su u RSD, kao ceo broj** (`3500`, ne `3500.00`). Frontend sam preračunava u valutu koju korisnik izabere.
- **Datumi:** `YYYY-MM-DD` za datume (recenzije), ISO-8601 za vremena.
- **Javni endpointi:** `GET` za gradove, kategorije, usluge i ponuđače, kao i `POST /api/auth/registracija`
  i `/api/auth/prijava`, rade bez prijave. Endpointi označeni sa 🔒 traže JWT token.
- **Greške** vraćaju postojeći `ApiError` (`timestamp`, `status`, `error`, `message`, `fieldErrors`).
  Nepostojeći slug vraća `404`.
- Kategorije usluga (dogovor tima, decembar 2026): `priroda`, `znamenitosti`, `sport-rekreacija`.
  **Smeštaja nema** (platforma je za ture i aktivnosti). Frontend ih i dalje čita sa `/api/kategorije`,
  umesto da budu zakucane u kodu.
- Javni `GET /api/usluge` i `GET /api/usluge/{slug}` vraćaju samo **odobrene** usluge; usluga koja čeka odobrenje
  ili je odbijena je za javnost **404** (vidi „Usluge prijavljenog ponuđača“).

## Pregled endpointa

| Metod | Putanja | Vraća | Gde se koristi na frontendu |
|---|---|---|---|
| GET | `/api/gradovi` | `Grad[]` | mapa, pretraga, spisak gradova |
| GET | `/api/gradovi/{slug}` | `Grad` | stranica grada, stranica usluga grada |
| GET | `/api/kategorije` | `Kategorija[]` | filteri i oznake |
| GET | `/api/usluge` | `UslugaKratko[]` | početna (sve usluge), usluge grada, usluge ponuđača |
| GET | `/api/usluge/{slug}` | `Usluga` | stranica jedne usluge |
| GET | `/api/ponudjaci/{slug}` | `Ponudjac` | profil ponuđača |
| GET | `/api/promocije?grad={slug}` | `Promovisane` | usluge grada: blok „Preporučeno“ i red „Promovisano“ |
| POST | `/api/auth/registracija` | `Prijava` | registracija |
| POST | `/api/auth/prijava` | `Prijava` | prijava |
| GET | `/api/auth/ja` 🔒 | `Korisnik` | provera prijave pri otvaranju sajta |
| PUT | `/api/auth/ja` 🔒 | `Korisnik` | izmena profila (ime, prezime, telefon) |
| PUT | `/api/auth/ja/lozinka` 🔒 | — (204) | promena lozinke |
| GET | `/api/ja/omiljene` 🔒 | `UslugaKratko[]` | Moj nalog → Omiljene, srca na karticama |
| PUT, DELETE | `/api/ja/omiljene/{slug}` 🔒 | — (204) | srce: dodaj u omiljene, ukloni |
| GET, POST | `/api/ja/rezervacije` 🔒 | `Rezervacija[]`, `Rezervacija` | Moj nalog → Rezervacije; zahtev sa stranice usluge |
| POST | `/api/ja/rezervacije/{id}/otkazi`, `/plati` 🔒 | `Rezervacija` | otkazivanje, demo plaćanje |
| GET | `/api/ja/ponudjac/rezervacije` 🔒🧭 | `Rezervacija[]` | Moj nalog → Rezervacije gostiju |
| POST | `/api/ja/ponudjac/rezervacije/{id}/prihvati`, `/odbij` 🔒🧭 | `Rezervacija` | odluka ponuđača |
| GET, POST | `/api/ja/ponudjac/promocije` 🔒🧭 | `Promocija[]`, `Promocija` | promocije ponuđača, zahtev za promociju |
| GET | `/api/ja/ponudjac/promocije/ponuda/{slug}` 🔒🧭 | `PonudaPromocije` | cenik i slobodna mesta za uslugu |
| POST | `/api/ja/ponudjac/promocije/{id}/otkazi` 🔒🧭 | `Promocija` | otkazivanje zahteva pre uključenja |
| GET | `/api/admin/promocije?status=` 🔒👑 | `Promocija[]` | admin: zahtevi i aktivne promocije |
| POST | `/api/admin/promocije/{id}/ukljuci`, `/odbij`, `/iskljuci` 🔒👑 | `Promocija` | admin: posle uplate, odbijanje, prevremeno gašenje |
| GET | `/api/ugovor-ponudjaca` | `Ugovor` | tekst ugovora u formi „Postani davalac usluga“ |
| GET, POST | `/api/ja/zahtev-ponudjaca` 🔒 | `ZahtevPonudjaca` | „Postani davalac usluga“: slanje zahteva i njegov status |
| GET | `/api/admin/zahtevi` 🔒👑 | `ZahtevPonudjacaKratko[]` | admin: lista zahteva |
| GET | `/api/admin/zahtevi/{id}` 🔒👑 | `ZahtevPonudjaca` | admin: detalj zahteva |
| GET | `/api/admin/zahtevi/{id}/dokumenti/{dokumentId}` 🔒👑 | fajl | admin: otvaranje dokumenta |
| POST | `/api/admin/zahtevi/{id}/odobri`, `/odbij` 🔒👑 | `ZahtevPonudjaca` | admin: odluka |
| PUT | `/api/ja/ponudjac` 🔒 | `Ponudjac` | izmena profila ponuđača (🆕) |
| GET, POST | `/api/ja/usluge` 🔒🧭 | `UslugaPonudjacaKratko[]`, `UslugaPonudjaca` | Moj nalog → Moje usluge, dodavanje usluge |
| GET, PUT, DELETE | `/api/ja/usluge/{slug}` 🔒🧭 | `UslugaPonudjaca`, — | forma za izmenu, izmena i brisanje svoje usluge |
| GET | `/api/admin/usluge` 🔒👑 | `UslugaPonudjacaKratko[]` | admin: usluge na odobrenju |
| GET | `/api/admin/usluge/{slug}` 🔒👑 | `UslugaPonudjaca` | admin: pregled usluge |
| POST | `/api/admin/usluge/{slug}/odobri`, `/odbij` 🔒👑 | `UslugaPonudjaca` | admin: odluka |

🔒 = traži prijavu (JWT token, vidi „Nalozi i prijava“ ispod). 👑 = samo uloga `ADMIN`, 🧭 = samo uloga `PONUDJAC`
(ostali dobijaju **403**).
Sve ostalo je javno.

Parametri za `GET /api/usluge` (svi opcioni, mogu se kombinovati):

| Parametar | Primer | Značenje |
|---|---|---|
| `grad` | `?grad=beograd` | samo usluge u tom gradu (slug grada) |
| `kategorija` | `?kategorija=priroda` | samo ta kategorija (`id` kategorije) |
| `ponudjac` | `?ponudjac=marko` | samo usluge tog ponuđača (slug ponuđača) |

Bez parametara vraća sve usluge. Sortiranje (preporučeno, cena, ocena) za sada radi frontend.
Paginacija nije potrebna dok usluga ima malo; kad zatreba, dogovorićemo je ovde.

---

## Grad

`GET /api/gradovi` vraća niz, `GET /api/gradovi/beograd` jedan objekat.

```json
{
  "id": 1,
  "slug": "beograd",
  "naziv": "Beograd",
  "wiki": "Београд",
  "lat": 44.8176,
  "lng": 20.4569
}
```

| Polje | Tip | Napomena |
|---|---|---|
| `slug` | string | deo URL-a, mala slova, crtice umesto razmaka (`novi-sad`) |
| `naziv` | string | latinica, za prikaz |
| `wiki` | string | **tačan naslov članka na sr.wikipedia.org, ćirilicom**. Frontend sam povlači opis grada sa Wikipedije, pa backend ne čuva opis. |
| `lat`, `lng` | number | koordinate centra grada, za marker na mapi |

Spisak svih 24 grada sa koordinatama je u `backend/src/main/resources/seed/demo-podaci.json`.

## Kategorija

```json
{
  "id": "priroda",
  "naziv": "Priroda",
  "jednina": "Priroda",
  "ikona": "🌲"
}
```

| Polje | Tip | Napomena |
|---|---|---|
| `id` | string | kratak kod koji se koristi u filterima i u `usluga.kategorija`. Sada: `priroda`, `znamenitosti`, `sport-rekreacija`. |
| `naziv` | string | naziv grupe (naslov filtera) |
| `jednina` | string | oznaka na kartici jedne usluge |
| `ikona` | string | emoji |

## Ponuđač

Vodič ili domaćin koji nudi usluge. `GET /api/ponudjaci/marko`:

```json
{
  "id": 1,
  "slug": "marko",
  "ime": "Marko J.",
  "grad": "beograd",
  "uloga": "Licencirani turistički vodič",
  "opis": "Rođeni Beograđanin i istoričar po struci. ...",
  "jezici": ["srpski", "engleski", "nemački"],
  "clanOd": 2023,
  "verifikovan": true,
  "boja": "#0c4076",
  "ocena": { "prosek": 4.8, "broj": 5 }
}
```

| Polje | Tip | Napomena |
|---|---|---|
| `grad` | string | slug grada |
| `uloga` | string | slobodan tekst: „Licencirani turistički vodič“, „Domaćini“… |
| `jezici` | string[] | jezici na kojima pruža uslugu |
| `clanOd` | number | godina kada se pridružio platformi |
| `verifikovan` | boolean | prikazuje oznaku „Verifikovan“ |
| `boja` | string | hex boja avatara. Frontend pravi avatar od inicijala, **bez fotografija ljudi**. |
| `ocena` | object | **izračunava backend**: prosek i broj svih recenzija svih usluga tog ponuđača (`prosek` = 0 ako nema recenzija) |

Usluge ponuđača frontend dobija posebno, preko `GET /api/usluge?ponudjac=marko`.

## Usluga: kratki oblik (lista)

`GET /api/usluge` vraća niz ovih objekata. Ovo je sve što treba kartici usluge.

```json
{
  "id": 1,
  "slug": "kalemegdan-dorcol",
  "naziv": "Šetnja Kalemegdanom i Dorćolom",
  "kategorija": "znamenitosti",
  "grad": "beograd",
  "ponudjac": { "slug": "marko", "ime": "Marko J.", "boja": "#0c4076", "verifikovan": true },
  "kratakOpis": "Dve hiljade godina istorije u tri sata: od rimskih zidina tvrđave do kafića starog Dorćola.",
  "trajanje": { "vrednost": 3, "jedinica": "h" },
  "cene": [
    { "oznaka": "1 osoba",    "min": 1, "max": 1,  "iznos": 3500,  "po": "osoba" },
    { "oznaka": "2–5 osoba",  "min": 2, "max": 5,  "iznos": 2800,  "po": "osoba" },
    { "oznaka": "Grupa 6–15", "min": 6, "max": 15, "iznos": 25000, "po": "grupa" }
  ],
  "slike": [
    {
      "url": "https://upload.wikimedia.org/.../1280px-Belgrade_Fortress_Kalemegdan.jpg",
      "autor": "Zcvetkovic",
      "licenca": "CC BY-SA 4.0",
      "izvor": "https://commons.wikimedia.org/wiki/File:Belgrade_Fortress_Kalemegdan-9878.NEF.jpg"
    }
  ],
  "ocena": { "prosek": 4.67, "broj": 3 }
}
```

- `kategorija`: `id` kategorije. `grad`: slug grada.
- `ponudjac`: **kratak ugnežđen objekat**, da kartica ne bi morala da pravi poseban zahtev za svakog ponuđača.
- `slike`: u listi je dovoljna **samo prva slika** (naslovna).
- `ocena`: **izračunava backend** iz recenzija te usluge.

## Usluga: pun oblik (detalj)

`GET /api/usluge/kalemegdan-dorcol` vraća sva polja kratkog oblika, uz ove razlike:

- `ponudjac` je **ceo objekat ponuđača** (kao `GET /api/ponudjaci/{slug}`, sa `ocena`);
- `slike` su **sve** slike usluge, za galeriju;
- dodata su polja `opis`, `ukljuceno` i `recenzije`.

```json
{
  "...": "sva polja iz kratkog oblika",
  "opis": [
    "Počinjemo kod Pobednika, sa najlepšim pogledom na ušće Save u Dunav, ...",
    "Iz tvrđave prelazimo na Dorćol, najstariji deo grada, ...",
    "Tura se završava u lokalnoj kafani uz domaću kafu, ..."
  ],
  "ukljuceno": ["Licencirani vodič", "Domaća kafa na kraju ture", "Mapa sa preporukama"],
  "recenzije": [
    {
      "id": 1,
      "autor": "Sarah",
      "zemlja": "Velika Britanija",
      "datum": "2026-10-12",
      "ocena": 5,
      "tekst": "Marko je fantastičan pripovedač. ...",
      "slike": [ { "url": "...", "autor": "...", "licenca": "...", "izvor": "..." } ]
    }
  ]
}
```

### Polja usluge

| Polje | Tip | Napomena |
|---|---|---|
| `opis` | string[] | **niz pasusa**, ne jedan dugačak tekst |
| `ukljuceno` | string[] | stavke liste „Šta je uključeno“ |
| `trajanje.vrednost` | number | može biti decimalan (`3.5`) |
| `trajanje.jedinica` | `"h"` \| `"dan"` \| `"noc"` | sati, dani, noći (višednevne ture) |
| `trajanje.minimum` | boolean, opciono | `true` znači „najmanje“ (npr. „min. 2 dana“) |
| `recenzije[].ocena` | number | ceo broj 1–5 |
| `recenzije[].zemlja` | string | zemlja iz koje je gost, za prikaz |
| `recenzije[].slike` | Slika[] | može biti prazan niz |

### Cene

Svaka usluga ima **cenovne stepene po broju ljudi**. Stepeni se ne preklapaju i pokrivaju opseg od 1 do najvećeg `max`.

| Polje | Tip | Napomena |
|---|---|---|
| `oznaka` | string | tekst za prikaz: „1 osoba“, „2–5 osoba“, „Grupa 6–15“ |
| `min`, `max` | number | za koliko ljudi stepen važi (uključivo) |
| `iznos` | number | **RSD, ceo broj** |
| `po` | `"osoba"` \| `"grupa"` \| `"noc"` | `osoba`: iznos × broj osoba; `grupa`: iznos za celu grupu; `noc`: iznos za jednu noć (višednevne ture) |

Računanje ukupne cene, početne cene („od X po osobi“) i maksimalnog broja ljudi radi frontend
(`cenaZa`, `pocetnaCena`, `maksimumLjudi` u `usluge.js`). Backend samo vraća stepene.

### Slika

```json
{ "url": "https://...", "autor": "Zcvetkovic", "licenca": "CC BY-SA 4.0", "izvor": "https://commons.wikimedia.org/wiki/File:..." }
```

Sada su sve slike sa Wikimedia Commons-a i **autor i licenca su obavezni**, jer ih licenca zahteva i
frontend ih prikazuje uz sliku. Kad ponuđači budu postavljali svoje fotografije, `autor` je ponuđač,
a `licenca` i `izvor` mogu biti `null`.

---

## Nalozi i prijava

> **Status:** prijava (`/api/auth/*`), zahtev ponuđača (`/api/ja/zahtev-ponudjaca`) i odluka admina
> (`/api/admin/zahtevi`), usluge ponuđača (`/api/ja/usluge`) i odobravanje usluga (`/api/admin/usluge`) su napravljeni
> i frontend ih koristi. `PUT /api/ja/ponudjac` (🆕) backend još nije napravio.

### Dogovor tima

1. **Svako se registruje kao korisnik (turista).** Pri registraciji se ne bira uloga.
2. **Svaki korisnik može da aplicira da postane davalac usluga (ponuđač)**: popuni formu, priloži dokumente
   i prihvati ugovor. **Admin odobrava ili odbija** zahtev. Posle odobrenja korisnik dobija ulogu `PONUDJAC`
   i javni profil, a turista ostaje sve što je bio (isti nalog i putuje i nudi usluge).
3. **Posle odluke (odobren ili odbijen) dokumenti se brišu.** Trajno ostaje zapis o prihvatanju ugovora
   (verzija, vreme, IP adresa, nalog) i ko je i kada odlučio.
4. Profil ponuđača (`Ponudjac`) je vezan za nalog (`Ponudjac.korisnik`), a usluge za profil ponuđača.
   Korisnik menja i briše **samo svoje** usluge.
5. **Prijava preko JWT tokena.**

**Uloge su skup:** `uloge` je npr. `["TURISTA"]`, `["TURISTA", "PONUDJAC"]` ili `["TURISTA", "ADMIN"]`.
Svako ima `TURISTA`; `PONUDJAC` se dodaje odobrenjem zahteva; `ADMIN` dobija nalog čiji je email zadat
promenljivom okruženja `ADMIN_EMAIL` na backendu (pri pokretanju ili pri registraciji). Uloge se na backendu
čitaju iz baze pri svakom zahtevu, pa nova uloga važi odmah, bez ponovne prijave.

### JWT

- Prijava i registracija vraćaju `token`. Frontend ga čuva (localStorage) i šalje uz svaki 🔒 zahtev:
  `Authorization: Bearer <token>`.
- Token važi **7 dana** (`JWT_TRAJANJE_DANA`), potpisan je HS256 tajnim ključem (`JWT_TAJNA`, najmanje
  32 znaka; podrazumevani ključ je samo za razvoj). U tokenu su `sub` (`id` korisnika), `iss` (`turist`),
  `iat` i `exp`. Osvežavanje tokena za sada ne treba.
- Bez tokena ili sa nevažećim/isteklim tokenom 🔒 endpoint vraća **401** (`ApiError`, zaglavlje
  `WWW-Authenticate: Bearer`). Frontend tada odjavljuje korisnika i šalje ga na prijavu.
- Na javnim endpointima backend **ignoriše** token, pa istekao token ne kvari javne stranice.
- Zahtev za tuđu uslugu vraća **403**.

### Korisnik

Trenutno prijavljeni korisnik (`GET /api/auth/ja`, i deo odgovora prijave i registracije):

```json
{
  "id": 7,
  "ime": "Jelena",
  "prezime": "Petrović",
  "email": "jelena@primer.rs",
  "telefon": "+381 64 123 4567",
  "uloge": ["TURISTA"],
  "ponudjac": null,
  "zahtevPonudjaca": null,
  "clanOd": "2026-12-05"
}
```

| Polje | Tip | Napomena |
|---|---|---|
| `ime`, `prezime` | string | `prezime` je `null` kod naloga napravljenih pre ovog polja (`ime` je tada puno ime); frontend traži da ga dopune u profilu |
| `telefon` | string | null | opciono |
| `clanOd` | `YYYY-MM-DD` | datum registracije |
| `uloge` | niz od `"TURISTA"`, `"PONUDJAC"`, `"ADMIN"` | uvek sadrži `"TURISTA"`; redosled kao ovde |
| `ponudjac` | string \| null | **slug profila ponuđača**, ili `null` ako korisnik još nije ponuđač (link „Moj javni profil“). |
| `zahtevPonudjaca` | `"NA_CEKANJU"` \| `"ODOBREN"` \| `"ODBIJEN"` \| null | status **poslednjeg** zahteva, ili `null` ako ga nikad nije poslao. |

Lozinka (ni heš) se **nikad** ne vraća.

### `POST /api/auth/registracija`

```json
{ "ime": "Jelena", "prezime": "Petrović", "telefon": "+381 64 123 4567", "email": "jelena@primer.rs", "lozinka": "tajna1234" }
```

Odgovor **201**, oblik `Prijava`:

```json
{ "token": "eyJhbGciOi...", "korisnik": { "id": 7, "ime": "Jelena", "prezime": "Petrović", "email": "jelena@primer.rs", "telefon": "+381 64 123 4567", "uloge": ["TURISTA"], "ponudjac": null, "zahtevPonudjaca": null, "clanOd": "2026-12-05" } }
```

Validacija (**400**, poruke u `fieldErrors`, ključ = naziv polja):
- `ime`: obavezno, 2–100 znakova; `prezime`: obavezno, do 100 znakova;
- `telefon`: opciono; cifre, razmaci, `/`, `-`, zagrade i `+` na početku, 6–25 znakova (prazan = bez telefona);
- `email`: obavezan, ispravan format, **409** ako je već zauzet (poruka: „Nalog sa ovim emailom već postoji.“,
  ista poruka i u `fieldErrors.email`);
- `lozinka`: **8 do 72 znaka** (BCrypt koristi najviše 72 bajta).

Email se poredi bez obzira na velika i mala slova i čuva se malim slovima.

### `POST /api/auth/prijava`

```json
{ "email": "jelena@primer.rs", "lozinka": "tajna1234" }
```

Odgovor **200**, oblik `Prijava` (isto kao registracija). Pogrešan email ili lozinka vraća **401**
sa porukom „Pogrešan email ili lozinka.“ (ista poruka za oba slučaja, da se ne otkriva koji email postoji).

### `GET /api/auth/ja` 🔒

Vraća `Korisnik`. Frontend ga poziva pri otvaranju sajta da proveri da li je sačuvani token još važeći.

### `PUT /api/auth/ja` 🔒: izmena profila

```json
{ "ime": "Jelena", "prezime": "Petrović", "telefon": "+381 64 123 4567" }
```

Odgovor **200** i `Korisnik`. Validacija kao kod registracije (`ime`, `prezime` obavezni; `telefon` prazan ili
`null` briše telefon). Email se za sada ne menja (za to treba potvrda emaila). Javni profil ponuđača se menja
posebno (`PUT /api/ja/ponudjac`).

### `PUT /api/auth/ja/lozinka` 🔒: promena lozinke

```json
{ "trenutna": "tajna1234", "nova": "novaTajna567" }
```

Odgovor **204**. Netačna trenutna lozinka: **400** sa `fieldErrors.trenutna` („Trenutna lozinka nije tačna.“);
`nova`: 8–72 znaka. Postojeći token i dalje važi.

---

## Zahtev ponuđača (postani davalac usluga)

Korisnik aplicira, admin odlučuje. Profil ponuđača **ne pravi korisnik sam**: pravi ga backend kad admin odobri.

### `GET /api/ugovor-ponudjaca`: ugovor (javno)

```json
{ "verzija": "1", "naslov": "Ugovor o pružanju usluga preko platforme Turistički vodič Srbije", "pasusi": ["1. Ovaj ugovor...", "2. ..."] }
```

Tekst je u `backend/src/main/resources/ugovor/ugovor-ponudjaca-<verzija>.txt`. Kad se ugovor menja, dodaje se
**novi fajl sa novom verzijom** (stari se ne menja), da uz svaki zahtev ostane tačno onaj tekst koji je prihvaćen.

### `POST /api/ja/zahtev-ponudjaca` 🔒: slanje zahteva

`multipart/form-data` sa delovima:

| Deo | Sadržaj |
|---|---|
| `podaci` | JSON (`Content-Type: application/json`), vidi ispod |
| `licnaKarta` | fajl, obavezan |
| `uverenje` | fajl, uverenje o nekažnjavanju, obavezno |
| `izvodApr` | fajl, izvod iz APR-a; obavezan **samo** za pravno lice (za fizičko lice se ignoriše) |

Fajlovi: **PDF, JPG ili PNG** (proverava se po sadržaju fajla, ne po imenu), najviše **10 MB** po fajlu.

```json
{
  "ime": "Jelena P.",
  "grad": "novi-sad",
  "uloga": "Licencirana turistička vodičkinja",
  "opis": "Rođena Novosađanka, vodim ture po Petrovaradinu i starom gradu.",
  "jezici": ["srpski", "engleski"],
  "pravnoLice": false,
  "nazivFirme": null,
  "pib": null,
  "maticniBroj": null,
  "uverenjeIzdato": "2026-11-20",
  "ugovorVerzija": "1",
  "ugovorPrihvacen": true
}
```

- `ime` (2–100), `grad` (slug), `opis` (do 2000), `jezici` (1–10): podaci za javni profil; `uloga` (zanimanje) nije obavezna.
- `pravnoLice: true` traži `nazivFirme`, `pib` (tačno 9 cifara), `maticniBroj` (tačno 8 cifara) i fajl `izvodApr`.
- `uverenjeIzdato`: datum izdavanja uverenja, ne u budućnosti i **ne starije od 6 meseci**.
- `ugovorVerzija` mora biti trenutna verzija iz `GET /api/ugovor-ponudjaca`, a `ugovorPrihvacen` mora biti `true`.
  Backend beleži vreme prihvatanja i IP adresu.

Odgovori:
- **201** i `ZahtevPonudjaca` (status `NA_CEKANJU`);
- **400** sa `fieldErrors` (ključevi su nazivi polja ili delova: `grad`, `pib`, `licnaKarta`, `uverenje`,
  `izvodApr`, `uverenjeIzdato`, `ugovorPrihvacen`...). Prvo se proveravaju anotacije polja, pa tek onda fajlovi i
  zavisna polja, zato frontend sam označava i fajlove koji nedostaju;
- **409** ako korisnik već ima zahtev `NA_CEKANJU` („Već imate zahtev koji čeka odobrenje.“) ili je već ponuđač
  („Već ste davalac usluga.“). Posle **odbijenog** zahteva može se poslati nov.

### `GET /api/ja/zahtev-ponudjaca` 🔒: moj poslednji zahtev

**200** i `ZahtevPonudjaca`, ili **204** (bez tela) ako korisnik nikad nije poslao zahtev.

### `ZahtevPonudjaca`

```json
{
  "id": 3,
  "status": "NA_CEKANJU",
  "ime": "Jelena P.",
  "grad": "novi-sad",
  "uloga": "Licencirana turistička vodičkinja",
  "opis": "...",
  "jezici": ["srpski", "engleski"],
  "pravnoLice": false,
  "nazivFirme": null,
  "pib": null,
  "maticniBroj": null,
  "uverenjeIzdato": "2026-11-20",
  "ugovorVerzija": "1",
  "ugovorPrihvacen": "2026-12-05T16:56:21Z",
  "poslato": "2026-12-05T16:56:21Z",
  "odluceno": null,
  "razlogOdbijanja": null,
  "korisnik": { "id": 9, "ime": "Jelena Petrović", "email": "jelena@primer.rs" },
  "dokumenti": [
    { "id": 7, "tip": "LICNA_KARTA", "naziv": "lk.pdf", "vrsta": "application/pdf", "velicina": 45 },
    { "id": 8, "tip": "UVERENJE_O_NEKAZNJAVANJU", "naziv": "uverenje.png", "vrsta": "image/png", "velicina": 18 }
  ]
}
```

- `status`: `NA_CEKANJU` | `ODOBREN` | `ODBIJEN`; `tip` dokumenta: `LICNA_KARTA` | `UVERENJE_O_NEKAZNJAVANJU` | `IZVOD_APR`.
- Posle odluke `dokumenti` je **prazan niz** (fajlovi su obrisani), a `odluceno` je vreme odluke.
- `ZahtevPonudjacaKratko` (lista za admina): `id`, `status`, `ime`, `grad`, `pravnoLice`, `korisnik`, `poslato`, `odluceno`.
- `korisnik.ime` je **puno ime** naloga („Ime Prezime“), a `ime` zahteva je ime za javni profil.

### Admin 🔒👑

- `GET /api/admin/zahtevi?status=NA_CEKANJU` (ili `ODOBREN`, `ODBIJEN`; bez parametra svi): `ZahtevPonudjacaKratko[]`, najnoviji prvi.
- `GET /api/admin/zahtevi/{id}`: `ZahtevPonudjaca`; nepostojeći: **404**.
- `GET /api/admin/zahtevi/{id}/dokumenti/{dokumentId}`: sam fajl (`Content-Type` po vrsti, `Content-Disposition: inline`,
  `Cache-Control: no-store`). Dokumenti **nemaju javni link**: frontend ih preuzima sa tokenom i otvara kao blob.
  Obrisan ili nepostojeći dokument: **404**.
- `POST /api/admin/zahtevi/{id}/odobri` (bez tela): **200** i `ZahtevPonudjaca` (`ODOBREN`). Backend pravi javni
  profil ponuđača iz podataka zahteva (`slug` iz imena, jedinstven; `verifikovan: true`; `boja` nasumično iz palete),
  dodaje korisniku ulogu `PONUDJAC` i briše dokumente.
- `POST /api/admin/zahtevi/{id}/odbij` sa `{ "razlog": "..." }` (obavezan, do 500 znakova): **200** i `ZahtevPonudjaca`
  (`ODBIJEN`, `razlogOdbijanja`). Dokumenti se brišu; korisnik vidi razlog i može da pošalje nov zahtev.
- Odluka o zahtevu koji nije `NA_CEKANJU`: **409** („Zahtev je već rešen.“).

### `PUT /api/ja/ponudjac` 🔒 (🆕): izmena profila ponuđača

Menja javni profil (`ime`, `grad`, `uloga`, `opis`, `jezici`), vraća **200** i `Ponudjac`. Slug se ne menja.
Samo za ulogu `PONUDJAC` (ostali: **403**).

### `/api/ja/usluge` 🔒🧭: usluge prijavljenog ponuđača

Sve traži ulogu `PONUDJAC` (odobren zahtev); bez nje **403**. **Novu uslugu odobrava admin** (dogovor tima,
decembar 2026): dok je ne odobri, usluga nije javna. **Izmena objavljene usluge ne traži odobrenje**: odmah je javna.

- `GET /api/ja/usluge`: `UslugaPonudjacaKratko[]`, sve usluge ponuđača u svim statusima, najnovije prve.
- `GET /api/ja/usluge/{slug}`: `UslugaPonudjaca` (za formu izmene).
- `POST /api/ja/usluge`: nova usluga, **201** i `UslugaPonudjaca` sa statusom `NA_CEKANJU`.
- `PUT /api/ja/usluge/{slug}`: izmena (isto telo kao POST), **200** i `UslugaPonudjaca`. Slug se ne menja. Status:
  - `ODOBRENA` ostaje `ODOBRENA`: izmene su odmah javne;
  - `ODBIJENA` ide ponovo na odobrenje (`NA_CEKANJU`, razlog odbijanja se briše);
  - `NA_CEKANJU` i dalje čeka.
- `DELETE /api/ja/usluge/{slug}`: brisanje (sa cenama, slikama i recenzijama), **204**.
- Tuđa usluga: **403** („Ovo nije vaša usluga.“); nepostojeća: **404**.

Telo za POST i PUT:

```json
{
  "naziv": "Tura kroz Petrovaradinsku tvrđavu",
  "kategorija": "znamenitosti",
  "grad": "novi-sad",
  "kratakOpis": "Podzemni hodnici, sat koji kasni i najlepši pogled na Dunav.",
  "opis": ["Prvi pasus...", "Drugi pasus..."],
  "trajanje": { "vrednost": 2.5, "jedinica": "h", "minimum": false },
  "ukljuceno": ["Ulaznica za podzemne hodnike"],
  "cene": [
    { "oznaka": "1 osoba", "min": 1, "max": 1, "iznos": 3000, "po": "osoba" },
    { "oznaka": "2–8 osoba", "min": 2, "max": 8, "iznos": 2500, "po": "osoba" }
  ]
}
```

Validacija (**400**, `fieldErrors`; ključ je putanja polja, npr. `opis[0]`, `trajanje.vrednost`, `cene[1].iznos`):

| Polje | Pravilo |
|---|---|
| `naziv` | 5–150 znakova; od njega backend pravi `slug` (jedinstven, `-2`, `-3`...) |
| `kategorija`, `grad` | `id` kategorije i slug grada sa `/api/kategorije` i `/api/gradovi` |
| `kratakOpis` | 20–300 znakova |
| `opis` | 1–20 pasusa, svaki neprazan, do 3000 znakova |
| `trajanje.vrednost` | 0,5–999, najviše jedna decimala; `jedinica`: `h` | `dan` | `noc`; `minimum` opciono (`false`) |
| `ukljuceno` | opciono, do 20 stavki, svaka neprazna, do 200 znakova |
| `cene` | 1–10 stepeni; `oznaka` do 60 znakova, `min`/`max` 1–500, `min ≤ max`, `iznos` 1–10.000.000 RSD, `po`: `osoba` | `grupa` | `noc` |
| `cene` (zajedno) | prvi stepen počinje od 1, stepeni se **ne preklapaju i nemaju rupa** (svaki sledeći počinje od `max` prethodnog + 1); greška ide na ključ `cene` |

Backend postavlja `slug`, `ponudjac` (prijavljeni korisnik) i `status`. `slike`: za sada **prazan niz**
(otpremanje fotografija je posebna celina); frontend prikazuje zamensku sliku.

### `UslugaPonudjaca`

```json
{
  "id": 17,
  "slug": "tura-kroz-petrovaradinsku-tvrdjavu",
  "naziv": "Tura kroz Petrovaradinsku tvrđavu",
  "kategorija": "znamenitosti",
  "grad": "novi-sad",
  "ponudjac": { "slug": "milica", "ime": "Milica R.", "boja": "#0c4076", "verifikovan": true },
  "kratakOpis": "...",
  "opis": ["..."],
  "trajanje": { "vrednost": 2.5, "jedinica": "h", "minimum": false },
  "ukljuceno": ["..."],
  "cene": [{ "oznaka": "1 osoba", "min": 1, "max": 1, "iznos": 3000, "po": "osoba" }],
  "slike": [],
  "status": "NA_CEKANJU",
  "razlogOdbijanja": null,
  "izmenjeno": "2026-12-05T17:49:32Z",
  "odluceno": null
}
```

- `status`: `NA_CEKANJU` | `ODOBRENA` | `ODBIJENA`. `razlogOdbijanja` samo kad je odbijena.
- `izmenjeno`: poslednja izmena (i objavljene usluge); `odluceno`: kad je admin poslednji put odlučio.
- `UslugaPonudjacaKratko` (liste): `id`, `slug`, `naziv`, `kategorija`, `grad`, `ponudjac`, `kratakOpis`,
  `cene`, `slike` (samo naslovna), `status`, `razlogOdbijanja`, `izmenjeno`.

### Admin: usluge 🔒👑

- `GET /api/admin/usluge?status=NA_CEKANJU`: `UslugaPonudjacaKratko[]`, najstarija izmena prva (red čekanja).
  `status`: `NA_CEKANJU` | `ODOBRENA` | `ODBIJENA`; bez parametra sve. Nepoznat status: **400**.
- `GET /api/admin/usluge/{slug}`: `UslugaPonudjaca`.
- `POST /api/admin/usluge/{slug}/odobri`: **200**, usluga postaje javna.
- `POST /api/admin/usluge/{slug}/odbij` sa `{ "razlog": "..." }` (obavezan, do 500 znakova): **200**. Ponuđač vidi
  razlog, ispravi uslugu i ona ponovo čeka odobrenje.
- Admin ne odobrava izmene već objavljenih usluga (dogovor tima); one su odmah javne.
- Odluka o usluzi koja nije `NA_CEKANJU`: **409** („Usluga je već rešena.“).

Usluge koje su postojale pre ovog pravila (demo podaci) su odobrene.

---

## Omiljene 🔒

Svaki prijavljen korisnik može da prati (sačuva) uslugu: srce na kartici i na stranici usluge.

- `GET /api/ja/omiljene`: `UslugaKratko[]` (isti oblik kao `GET /api/usluge`), poslednje dodata prva.
  Vraća samo usluge koje su sada javne; ako usluga privremeno nije javna, zapis ostaje i vraća se kad ponovo bude.
- `PUT /api/ja/omiljene/{slug}`: dodaje uslugu, **204**. Ponovno dodavanje ne menja ništa (opet 204).
  Usluga koja ne postoji ili nije javna: **404**.
- `DELETE /api/ja/omiljene/{slug}`: uklanja, **204** (i kad nije bila u omiljenima). Nepostojeća usluga: **404**.
- Kad se usluga ili nalog obriše, brišu se i njihove omiljene.

Frontend posle prijave jednom učita listu i iz nje zna koja su srca puna.

## Rezervacije 🔒

Tok (dogovor tima): turista šalje **zahtev** (datum, broj osoba, napomena) → ponuđač ga **prihvata** ili **odbija**
(sa razlogom) → turista **plaća karticom preko platforme**. Pre plaćanja turista može da otkaže.

| Status | Značenje | Ko šta može |
|---|---|---|
| `NA_CEKANJU` | zahtev poslat, čeka ponuđača | ponuđač: prihvati, odbij; turista: otkaži |
| `PRIHVACENA` | ponuđač prihvatio, čeka plaćanje | turista: plati, otkaži |
| `PLACENA` | plaćeno, rezervacija potvrđena | (otkazivanje plaćene: kasnije, uz povraćaj novca) |
| `ODBIJENA` | ponuđač odbio (`razlogOdbijanja`) | — |
| `OTKAZANA` | turista otkazao pre plaćanja | — |

**Plaćanje je za sada demo** (dok se ne izabere platni servis): `POST .../plati` nema telo i uvek uspeva.
Forma kartice na frontendu prima bilo šta, a podaci kartice se **ne šalju** na server. Kad stigne pravi servis,
ovaj endpoint će dobiti njegov token/sesiju umesto toga; oblik `Rezervacija` ostaje isti.

### Turista (svaki prijavljen korisnik)

- `GET /api/ja/rezervacije`: `Rezervacija[]`, poslednji poslat zahtev prvi.
- `POST /api/ja/rezervacije`: **201** `Rezervacija`.
  ```json
  { "usluga": "kalemegdan-dorcol", "datum": "2026-12-20", "brojOsoba": 3, "napomena": "Dolazimo sa decom." }
  ```
  `napomena` je opciona (do 500 znakova). Greške (400, `fieldErrors`): `datum` (mora biti od sutra do godinu dana
  unapred), `brojOsoba` (mora postojati cenovni stepen za taj broj, poruka navodi opseg), `usluga` (svoju uslugu
  ponuđač ne može da rezerviše). Usluga koja ne postoji ili nije javna: **404**.
  Cena se računa pri slanju i čuva: `osoba` → cena × broj osoba, `grupa` i `noc` → cena stepena.
- `POST /api/ja/rezervacije/{id}/otkazi`: samo `NA_CEKANJU` i `PRIHVACENA`, inače **409**.
- `POST /api/ja/rezervacije/{id}/plati`: samo `PRIHVACENA` (inače **409** sa porukom), postavlja `placeno` i
  `placanjeRef`.
- Tuđa ili nepostojeća rezervacija: **404**.

### Ponuđač 🧭 (uloga `PONUDJAC`)

- `GET /api/ja/ponudjac/rezervacije`: zahtevi za usluge ponuđača, poslednji prvi.
- `POST /api/ja/ponudjac/rezervacije/{id}/prihvati`: samo `NA_CEKANJU`, inače **409**.
- `POST /api/ja/ponudjac/rezervacije/{id}/odbij`: telo `{ "razlog": "..." }` (obavezno, do 500 znakova); samo
  `NA_CEKANJU`, inače **409**.
- Rezervacija za tuđu uslugu: **404**. Korisnik bez uloge `PONUDJAC`: **403**.

### `Rezervacija`

```json
{
  "id": 1,
  "status": "PLACENA",
  "usluga": { "slug": "kalemegdan-dorcol", "naziv": "Kalemegdan i Dorćol", "grad": "beograd",
              "kategorija": "znamenitosti", "slika": { "url": "...", "autor": "...", "licenca": "...", "izvor": "..." } },
  "ponudjac": { "slug": "marko-petrovic", "ime": "Marko Petrović", "boja": "#2f6f3e", "verifikovan": true },
  "turista": { "ime": "Tea Turistić", "email": "tea@primer.rs", "telefon": "+381 64 111 2222" },
  "datum": "2026-12-20",
  "brojOsoba": 3,
  "napomena": "Dolazimo sa decom.",
  "stepen": "2–6 osoba",
  "cenaStepena": 1800,
  "po": "osoba",
  "ukupno": 5400,
  "razlogOdbijanja": null,
  "poslato": "2026-12-05T18:13:31Z",
  "odluceno": "2026-12-05T18:20:02Z",
  "placeno": "2026-12-05T18:25:40Z",
  "placanjeRef": "DEMO-000001"
}
```

- Iznosi su u dinarima (ceo broj), frontend ih preračunava u izabranu valutu.
- `usluga.naziv`, `stepen`, `cenaStepena` i `ukupno` se čuvaju pri slanju zahteva: kasnija izmena cena ih ne menja.
- Ako ponuđač obriše uslugu, rezervacija ostaje: `usluga.slug`, `grad`, `kategorija` i `slika` su tada `null`.
- `slika` je naslovna slika usluge ili `null`. `telefon` turiste je `null` ako ga nije uneo.

---

## Promocija

Ponuđač plaća da njegova usluga bude istaknuta. **Faza 1 (sada):** ponuđač pošalje zahtev i uplati ručno, sa pozivom
na broj iz zahteva (`poziv`, npr. `PROMO-000012`); admin posle uplate uključi promociju. Promocija važi od trenutka
uključenja narednih 7 ili 30 dana.

### Cenik i pravila (dogovor tima, decembar 2026)

| Promocija | 7 dana | 30 dana |
|---|---|---|
| U listi usluga (u svojoj kategoriji, u gradu) | 990 RSD | 2.990 RSD |
| U gradu (blok „Preporučeno“ na stranici grada, najviše 3 po gradu) | 2.490 RSD | 7.990 RSD (Beograd, Novi Sad, Niš: 9.990 RSD) |

- Promovisane usluge imaju oznaku „Promovisano“ i stoje u posebnom redu na vrhu, van sortiranja korisnika;
  među njima je redosled nasumičan (rotacija).
- U listi: najviše 5 promovisanih po kategoriji u gradu.
- Faza 1: admin uključuje promociju posle ručne uplate. Faza 2: plaćanje karticom.
- Mesta se proveravaju pri **uključenju** (admin dobija **409** ako je popunjeno). Ponuđač vidi slobodna mesta u
  ceniku (`slobodno`), ali to nije rezervacija mesta.
- Jedna usluga može imati najviše jedan zahtev na čekanju ili jednu aktivnu promociju iste vrste (inače **409**).
- Promovisati se može samo objavljena usluga (`ODOBRENA`, aktivna). Promocije se brišu zajedno sa uslugom.
- Usluga koja privremeno nije javna ne prikazuje se ni u promociji, ali mesto ostaje zauzeto.

### `GET /api/promocije?grad={slug}` (javno): `Promovisane`

```json
{ "preporuceno": [ /* UslugaKratko, najviše 3 */ ], "lista": [ /* UslugaKratko, najviše 5 po kategoriji */ ] }
```

Obe liste su nasumičnim redom pri svakom zahtevu. Frontend: `preporuceno` je blok „Preporučeno“ iznad filtera na
stranici usluga grada; iz `lista` uzima one iz izabrane kategorije (ili sve) i prikazuje ih kao red „Promovisano“
na vrhu, van sortiranja, a te usluge izostavlja iz obične liste ispod. Bez `grad`: obe liste su prazne.

### Ponuđač 🧭

- `GET /api/ja/ponudjac/promocije`: `Promocija[]` svih njegovih usluga, poslednji zahtev prvi.
- `GET /api/ja/ponudjac/promocije/ponuda/{slug}`: `PonudaPromocije` za svoju uslugu (tuđa: **403**, nepostojeća: **404**).
  ```json
  {
    "usluga": { "slug": "...", "naziv": "...", "grad": "novi-sad", "kategorija": "priroda", "slika": null },
    "opcije": [
      { "tip": "lista", "dana": 7, "cena": 990, "mesta": 5, "slobodno": 4 },
      { "tip": "lista", "dana": 30, "cena": 2990, "mesta": 5, "slobodno": 4 },
      { "tip": "grad", "dana": 7, "cena": 2490, "mesta": 3, "slobodno": 0 },
      { "tip": "grad", "dana": 30, "cena": 9990, "mesta": 3, "slobodno": 0 }
    ],
    "promocije": [ /* Promocija[] ove usluge */ ]
  }
  ```
- `POST /api/ja/ponudjac/promocije`: `{ "usluga": "slug", "tip": "lista" | "grad", "dana": 7 | 30 }` → **201** `Promocija`
  (`NA_CEKANJU`). Greške: 400 (`tip`, `dana`), 403 tuđa usluga, 409 usluga nije objavljena ili već ima otvorenu
  promociju te vrste (poruka i u `fieldErrors.tip`).
- `POST /api/ja/ponudjac/promocije/{id}/otkazi`: samo `NA_CEKANJU`, inače **409**.

### Admin 👑

- `GET /api/admin/promocije?status=NA_CEKANJU` (najstariji prvi) | `AKTIVNA` | `ISTEKLA` | `ODBIJENA` | `OTKAZANA`;
  bez `status`: sve, poslednji zahtev prvi.
- `POST /api/admin/promocije/{id}/ukljuci`: posle uplate; `pocetak` = sada, `kraj` = sada + `dana`. Samo `NA_CEKANJU`;
  **409** ako je usluga u međuvremenu skinuta ili su mesta popunjena.
- `POST /api/admin/promocije/{id}/odbij`: `{ "razlog": "..." }`, samo `NA_CEKANJU`.
- `POST /api/admin/promocije/{id}/iskljuci`: aktivnu promociju završava odmah (`kraj` = sada, status `ISTEKLA`).

### `Promocija`

```json
{
  "id": 12,
  "status": "AKTIVNA",
  "tip": "grad",
  "dana": 30,
  "cena": 9990,
  "poziv": "PROMO-000012",
  "usluga": { "slug": "kalemegdan-dorcol", "naziv": "Kalemegdan i Dorćol", "grad": "beograd", "kategorija": "znamenitosti", "slika": null },
  "ponudjac": { "slug": "marko-petrovic", "ime": "Marko Petrović", "boja": "#2f6f3e", "verifikovan": true },
  "poslato": "2026-12-05T18:21:55Z",
  "pocetak": "2026-12-05T18:30:00Z",
  "kraj": "2027-01-04T18:30:00Z",
  "razlogOdbijanja": null
}
```

- `status`: `NA_CEKANJU` (čeka uplatu i admina) | `AKTIVNA` | `ISTEKLA` | `ODBIJENA` | `OTKAZANA` (ponuđač otkazao).
- `cena` je u dinarima i čuva se pri zahtevu. `usluga` ima isti oblik kao u `Rezervacija`.

---

## Šta još nije u ugovoru (dogovaramo kasnije)

- Pravo plaćanje karticom (platni servis i nalog trgovca), otkazivanje plaćene rezervacije uz povraćaj novca,
  podsetnici i obaveštenja emailom.
- Promocija, faza 2: plaćanje karticom umesto ručne uplate.
- Pisanje recenzija.
- Postavljanje fotografija (za usluge i, eventualno, profil).
- Ostala administracija (uloga `ADMIN`): sakrivanje usluga, blokiranje naloga, dodela uloge `ADMIN` iz aplikacije.
- Zaboravljena lozinka, potvrda emaila.
- Paginacija i pretraga usluga po tekstu.
