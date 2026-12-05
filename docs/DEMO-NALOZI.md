# Demo nalozi i tok za prezentaciju

Backend pri pokretanju sam pravi tri naloga (`seed/DemoNaloziSeeder`), na svakom računaru i u svakoj bazi.
Ako nalog već postoji, lozinka mu se ne menja.

| Uloga | Email | Lozinka | Šta vidi |
|---|---|---|---|
| Turista | `turista@kapija.test` | `Kapija2026` | rezervacije, omiljene |
| Ponuđač (davalac usluga) | `ponudjac@kapija.test` | `Kapija2026` | Moje usluge, Rezervacije gostiju, promocija; javni profil „Jovana Petrović“ (Beograd, verifikovan) |
| Admin | `admin@kapija.test` | `Kapija2026` | Zahtevi ponuđača, Usluge na odobrenju, Promocije |

- Domen `.test` je rezervisan za probe i ne postoji na internetu, pa nijedan email ne odlazi nigde.
- Lozinka se menja promenljivom `DEMO_LOZINKA` (važi samo za naloge koji se tek prave).
- **Pre produkcije obavezno `DEMO_NALOZI=false`** (i `DEMO_PODACI=false`): ove lozinke su javne.

## Tri naloga u isto vreme

Prijava se čuva u pretraživaču (localStorage), pa jedan prozor = jedan nalog. Za prezentaciju otvorite tri
odvojena prozora, svaki prijavljen kao drugi korisnik:

1. **Chrome**, običan prozor → ponuđač
2. **Chrome, Incognito prozor** (Ctrl+Shift+N) → admin
3. **Edge** (ili Firefox) → turista

Sva tri na `http://localhost:5173`. (Dve kartice istog prozora dele prijavu, pa to ne radi.)

## Tok prezentacije

1. **Ponuđač dodaje oglas.** Meni → *Moje usluge* → *+ Dodaj uslugu*. Primer:
   - Naziv: `Beogradske kafane i priče sa Skadarlije`
   - Kategorija: Znamenitosti, grad: Beograd
   - Kratak opis: `Večernja šetnja Skadarlijom uz priče o boemima, pesnicima i starim kafanama.`
   - Opis: dva-tri pasusa po želji; trajanje 2,5 sata
   - Cene: `1 osoba` 1–1, 3.000 RSD po osobi; `Grupa 2–8` 2–8, 2.200 RSD po osobi
   - Posle čuvanja usluga ima status „Čeka odobrenje“ i nije javna.
2. **Admin odobrava.** Meni → *Usluge na odobrenju* → otvori uslugu → *Odobri*. Usluga je odmah javna
   (Beograd → *Pogledaj usluge*).
3. **Turista rezerviše.** Otvori uslugu → broj osoba, datum (od sutra) i napomena → *Pošalji zahtev za rezervaciju*.
4. **Ponuđač prihvata.** *Moj nalog* → *Rezervacije gostiju* → *Prihvati* (vidi ime, email i telefon gosta).
5. **Turista plaća.** *Moj nalog* → *Rezervacije* → *Plati karticom*. Kartica je već popunjena i prima bilo šta
   (demo, ništa se ne naplaćuje) → *Plati* → status „Plaćena“ i broj plaćanja `DEMO-…`.

Dodatno, ako ima vremena:
- **Promocija:** ponuđač → *Moje usluge* → *📣 Promoviši* → izabere vrstu i trajanje → *Pošalji zahtev* (dobija
  poziv na broj). Admin → *Promocije* → *Uplata stigla: uključi*. Na stranici usluga Beograda se pojavi u bloku
  „Preporučeno“ ili u redu „Promovisano“.
- **Postani davalac usluga:** turista → *Postani davalac usluga* → forma, dokumenti (bilo koji PDF ili slika) i
  ugovor. Admin → *Zahtevi ponuđača* → odobri; turista posle osvežavanja ima i meni ponuđača.
- **Omiljene:** srce na kartici usluge → *Moj nalog* → *Omiljene*.

## Pre prezentacije

- MySQL radi, backend i frontend su pokrenuti (`CLAUDE.md`, „Pokretanje“); u logu backenda piše
  „Demo nalozi su ukljuceni“.
- Probajte ceo tok jednom dan ranije. Usluga i rezervacije iz probe ostaju u bazi; ponuđač ih može obrisati
  (*Moje usluge* → *Obriši*), a rezervacije ostaju u istoriji bez linka na uslugu.
