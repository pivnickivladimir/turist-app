# API ugovor: frontend ↔ backend

Ovaj dokument opisuje **endpointe koje frontend očekuje od backenda** i tačan oblik JSON odgovora.
Frontend trenutno radi sa demo podacima iz `frontend/src/data/` (`gradovi.js`, `usluge.js`, `slike.js`).
Ti fajlovi su živi primer svakog polja opisanog ovde. Kad backend završi neki endpoint, frontend prelazi
na njega bez menjanja stranica: menja se samo funkcija u `frontend/src/api/`.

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
- **Javni endpointi:** svi `GET` endpointi iz ovog dokumenta su javni (bez prijave). U `SecurityConfig`
  treba ih dodati u `permitAll()`, jer je sada `anyRequest().authenticated()`.
- **Greške** vraćaju postojeći `ApiError` (`timestamp`, `status`, `error`, `message`, `fieldErrors`).
  Nepostojeći slug vraća `404`.
- Kategorije usluga **još nisu konačne** (tim odlučuje). Zato ih frontend čita sa `/api/kategorije`,
  umesto da budu zakucane u kodu.

## Pregled endpointa

| Metod | Putanja | Vraća | Gde se koristi na frontendu |
|---|---|---|---|
| GET | `/api/gradovi` | `Grad[]` | mapa, pretraga, spisak gradova |
| GET | `/api/gradovi/{slug}` | `Grad` | stranica grada, stranica usluga grada |
| GET | `/api/kategorije` | `Kategorija[]` | filteri i oznake |
| GET | `/api/usluge` | `UslugaKratko[]` | početna (sve usluge), usluge grada, usluge ponuđača |
| GET | `/api/usluge/{slug}` | `Usluga` | stranica jedne usluge |
| GET | `/api/ponudjaci/{slug}` | `Ponudjac` | profil ponuđača |

Parametri za `GET /api/usluge` (svi opcioni, mogu se kombinovati):

| Parametar | Primer | Značenje |
|---|---|---|
| `grad` | `?grad=beograd` | samo usluge u tom gradu (slug grada) |
| `kategorija` | `?kategorija=smestaj` | samo ta kategorija (`id` kategorije) |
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

Spisak svih 24 grada sa koordinatama je u `frontend/src/data/gradovi.js` i može se direktno preneti u seed baze.

## Kategorija

```json
{
  "id": "vodic",
  "naziv": "Turistički vodiči",
  "jednina": "Tura sa vodičem",
  "ikona": "🧭"
}
```

| Polje | Tip | Napomena |
|---|---|---|
| `id` | string | kratak kod koji se koristi u filterima i u `usluga.kategorija`. Sada: `vodic`, `smestaj`, `iskustvo`. |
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
  "kategorija": "vodic",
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
| `trajanje.jedinica` | `"h"` \| `"dan"` \| `"noc"` | sati, dani, noći (smeštaj) |
| `trajanje.minimum` | boolean, opciono | `true` znači „najmanje“ (npr. smeštaj „min. 2 noći“) |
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
| `po` | `"osoba"` \| `"grupa"` \| `"noc"` | `osoba`: iznos × broj osoba; `grupa`: iznos za celu grupu; `noc`: iznos za jednu noć smeštaja |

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

## Šta još nije u ugovoru (dogovaramo kasnije)

- Prijava i registracija (turista, ponuđač); `SecurityConfig` već ostavlja `/api/auth/**` javnim.
- Kontakt sa ponuđačem i rezervacije (na frontendu je sada dugme koje prikazuje „uskoro“).
- Pisanje recenzija, dodavanje i izmena usluga od strane ponuđača.
- Postavljanje fotografija.
- Paginacija i pretraga usluga po tekstu.
