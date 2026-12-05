// DEMO PODACI: svi ponuđači, usluge i recenzije su izmišljeni primeri.
// Ovo je jedini izvor podataka o uslugama: koriste ga i stranica usluga i landing page.
//
// Cene se čuvaju u dinarima (RSD) i prikazuju u valuti koju korisnik izabere.
// Svaka usluga ima cenovne stepene po broju ljudi:
//   po: 'osoba' -> iznos se množi brojem osoba
//   po: 'grupa' -> iznos važi za celu grupu
//   po: 'noc'   -> iznos važi za jednu noć smeštaja

import { SLIKE } from './slike'

export const KATEGORIJE = [
  { id: 'vodic', naziv: 'Turistički vodiči', jednina: 'Tura sa vodičem', ikona: '🧭' },
  { id: 'smestaj', naziv: 'Smeštaj kod domaćina', jednina: 'Smeštaj', ikona: '🏡' },
  { id: 'iskustvo', naziv: 'Iskustva i radionice', jednina: 'Iskustvo', ikona: '✨' },
]

export const PONUDJACI = [
  {
    id: 'marko',
    ime: 'Marko J.',
    grad: 'beograd',
    uloga: 'Licencirani turistički vodič',
    opis: 'Rođeni Beograđanin i istoričar po struci. Već deset godina vodi goste kroz slojeve grada, od rimskog Singidunuma do savremenog Dorćola, uz priče koje ne piše ni u jednom vodiču.',
    jezici: ['srpski', 'engleski', 'nemački'],
    clanOd: 2023,
    verifikovan: true,
    boja: '#0c4076',
  },
  {
    id: 'ana-dejan',
    ime: 'Ana i Dejan',
    grad: 'beograd',
    uloga: 'Domaćini',
    opis: 'Mladi par koji je stan svojih baba i deda na obali Save pretvorio u topao smeštaj za putnike. Rado preporučuju kafane, pijace i šetnje van turističkih ruta.',
    jezici: ['srpski', 'engleski'],
    clanOd: 2024,
    verifikovan: true,
    boja: '#7a4cc2',
  },
  {
    id: 'luka',
    ime: 'Luka S.',
    grad: 'beograd',
    uloga: 'Instruktor kajaka',
    opis: 'Bivši reprezentativac u kajaku. Pokazuje Beograd iz ugla koji retko ko vidi: sa vode, oko Velikog ratnog ostrva i ušća Save u Dunav.',
    jezici: ['srpski', 'engleski'],
    clanOd: 2024,
    verifikovan: false,
    boja: '#0f8a7e',
  },
  {
    id: 'milica',
    ime: 'Milica R.',
    grad: 'novi-sad',
    uloga: 'Turistički vodič i planinarka',
    opis: 'Novosađanka koja podjednako voli tvrđavske hodnike i fruškogorske staze. Ture prilagođava tempu grupe, a posle šetnje uvek zna gde se najbolje jede.',
    jezici: ['srpski', 'engleski', 'francuski'],
    clanOd: 2023,
    verifikovan: true,
    boja: '#c6363c',
  },
  {
    id: 'stefan',
    ime: 'Stefan V.',
    grad: 'novi-sad',
    uloga: 'Enolog',
    opis: 'Treća generacija vinara iz Sremskih Karlovaca. Vodi degustacije u porodičnom podrumu i objašnjava zašto je bermet vino o kom se priča vekovima.',
    jezici: ['srpski', 'engleski', 'italijanski'],
    clanOd: 2025,
    verifikovan: true,
    boja: '#8a1c3c',
  },
  {
    id: 'djordje-vesna',
    ime: 'Đorđe i Vesna',
    grad: 'novi-sad',
    uloga: 'Domaćini na salašu',
    opis: 'Obnovili su stari vojvođanski salaš i u njemu ugošćavaju putnike. Doručak je iz sopstvene bašte, a uveče se loži krušna peć.',
    jezici: ['srpski', 'engleski', 'mađarski'],
    clanOd: 2024,
    verifikovan: true,
    boja: '#b7791f',
  },
  {
    id: 'nikola',
    ime: 'Nikola T.',
    grad: 'nis',
    uloga: 'Turistički vodič',
    opis: 'Arheolog koji je radio na iskopavanjima Medijane. Niš predstavlja kao grad u kom se rodio car Konstantin i u kom se istorija oseća na svakom koraku.',
    jezici: ['srpski', 'engleski', 'ruski'],
    clanOd: 2024,
    verifikovan: true,
    boja: '#2f6f3e',
  },
  {
    id: 'gordana',
    ime: 'Gordana M.',
    grad: 'nis',
    uloga: 'Domaćica',
    opis: 'Penzionisana profesorka koja obožava da kuva. Za goste priprema južnjačke specijalitete po receptima svoje majke, a kuću u Niškoj Banji izdaje putnicima.',
    jezici: ['srpski', 'engleski'],
    clanOd: 2023,
    verifikovan: true,
    boja: '#d0612b',
  },
  {
    id: 'ivana',
    ime: 'Ivana K.',
    grad: 'subotica',
    uloga: 'Vodič i istoričarka umetnosti',
    opis: 'Zaljubljenik u secesiju. U Subotici zna priču svake fasade i svakog vitraža, a ture vodi na tri jezika.',
    jezici: ['srpski', 'mađarski', 'engleski'],
    clanOd: 2025,
    verifikovan: true,
    boja: '#3b5bdb',
  },
  {
    id: 'tibor',
    ime: 'Tibor B.',
    grad: 'subotica',
    uloga: 'Odgajivač konja i domaćin',
    opis: 'Ceo život provodi uz konje. Na svom imanju kod Subotice organizuje jahanje za početnike i iskusne jahače, a gostima izdaje vikendicu na Paliću.',
    jezici: ['srpski', 'mađarski', 'nemački'],
    clanOd: 2023,
    verifikovan: true,
    boja: '#6b4f2a',
  },
  {
    id: 'dragan',
    ime: 'Dragan L.',
    grad: 'uzice',
    uloga: 'Vodič i domaćin na Zlatiboru',
    opis: 'Zlatiborac koji poznaje svaku stazu od Mokre Gore do Tornika. Vodi celodnevne izlete i drži seosko domaćinstvo sa pogledom na planinu.',
    jezici: ['srpski', 'engleski'],
    clanOd: 2023,
    verifikovan: true,
    boja: '#1e7a46',
  },
]

const R = SLIKE.rec

export const USLUGE = [
  // ---------------- Beograd ----------------
  {
    id: 'kalemegdan-dorcol',
    naziv: 'Šetnja Kalemegdanom i Dorćolom',
    kategorija: 'vodic',
    grad: 'beograd',
    ponudjac: 'marko',
    kratakOpis: 'Dve hiljade godina istorije u tri sata: od rimskih zidina tvrđave do kafića starog Dorćola.',
    opis: [
      'Počinjemo kod Pobednika, sa najlepšim pogledom na ušće Save u Dunav, i spuštamo se kroz kapije Beogradske tvrđave koja je menjala gospodare više od četrdeset puta.',
      'Iz tvrđave prelazimo na Dorćol, najstariji deo grada, gde ćete videti Bajrakli džamiju, ostatke turskog Beograda i ulice u kojima se i danas oseća duh stare čaršije.',
      'Tura se završava u lokalnoj kafani uz domaću kafu, gde rado preporučujem šta dalje da posetite.',
    ],
    trajanje: { vrednost: 3, jedinica: 'h' },
    ukljuceno: ['Licencirani vodič', 'Domaća kafa na kraju ture', 'Mapa sa preporukama'],
    cene: [
      { oznaka: '1 osoba', min: 1, max: 1, iznos: 3500, po: 'osoba' },
      { oznaka: '2–5 osoba', min: 2, max: 5, iznos: 2800, po: 'osoba' },
      { oznaka: 'Grupa 6–15', min: 6, max: 15, iznos: 25000, po: 'grupa' },
    ],
    slike: SLIKE['b-1'],
    recenzije: [
      { autor: 'Sarah', zemlja: 'Velika Britanija', datum: '2026-10-12', ocena: 5, tekst: 'Marko je fantastičan pripovedač. Tri sata su proletela, a naučila sam više nego iz bilo koje knjige o Beogradu.', slike: [R[0]] },
      { autor: 'Thomas', zemlja: 'Nemačka', datum: '2026-09-03', ocena: 5, tekst: 'Odlična tura na nemačkom jeziku, puna detalja. Pogled sa tvrđave na zalasku sunca je nezaboravan.', slike: [R[1]] },
      { autor: 'Jovana', zemlja: 'Srbija', datum: '2026-07-21', ocena: 4, tekst: 'Iako sam iz Beograda, otkrila sam mnogo novih priča. Malo brži tempo nego što sam očekivala.', slike: [] },
    ],
  },
  {
    id: 'gastro-skadarlija',
    naziv: 'Gastro tura: Skadarlija i lokalni ukusi',
    kategorija: 'vodic',
    grad: 'beograd',
    ponudjac: 'marko',
    kratakOpis: 'Četiri lokala, desetak specijaliteta i priče o boemskom Beogradu u najpoznatijoj ulici grada.',
    opis: [
      'Skadarlija je vekovima bila okupljalište pesnika, slikara i glumaca. Na ovoj turi je obilazimo onako kako je žive Beograđani: od kafane do kafane.',
      'Probaćete ćevape, kajmak, ajvar, proju i domaće kolače, a uz to i rakiju dobrodošlice. Vegetarijanske varijante su moguće uz najavu.',
    ],
    trajanje: { vrednost: 3.5, jedinica: 'h' },
    ukljuceno: ['Degustacija u 4 lokala', 'Rakija dobrodošlice', 'Voda i sokovi'],
    cene: [
      { oznaka: '1 osoba', min: 1, max: 1, iznos: 5500, po: 'osoba' },
      { oznaka: '2–6 osoba', min: 2, max: 6, iznos: 4800, po: 'osoba' },
      { oznaka: 'Grupa 7–12', min: 7, max: 12, iznos: 50000, po: 'grupa' },
    ],
    slike: SLIKE['b-2'],
    recenzije: [
      { autor: 'Luca', zemlja: 'Italija', datum: '2026-11-02', ocena: 5, tekst: 'Hrana je bila izvanredna, a porcije ogromne. Došli smo gladni, otišli presrećni.', slike: [R[2]] },
      { autor: 'Emma', zemlja: 'Holandija', datum: '2026-08-15', ocena: 5, tekst: 'Najbolji način da upoznate srpsku kuhinju. Marko zna sve vlasnike lokala!', slike: [] },
    ],
  },
  {
    id: 'apartman-sava',
    naziv: 'Apartman sa pogledom na Savu',
    kategorija: 'smestaj',
    grad: 'beograd',
    ponudjac: 'ana-dejan',
    kratakOpis: 'Svetao dvosoban stan na obali Save, deset minuta hoda od Kalemegdana i Savamale.',
    opis: [
      'Stan od 60 m² na petom spratu, sa terasom okrenutom ka reci i mostovima. Jutarnja kafa uz pogled na Savu je obavezna.',
      'Spavaća soba sa bračnim krevetom, dnevni boravak sa kaučem na razvlačenje, potpuno opremljena kuhinja i brz internet. Domaćini žive u istoj zgradi i uvek su dostupni.',
    ],
    trajanje: { vrednost: 2, jedinica: 'noc', minimum: true },
    ukljuceno: ['Posteljina i peškiri', 'Wi-Fi', 'Kafa i čaj dobrodošlice', 'Lokalne preporuke'],
    cene: [
      { oznaka: '1–2 gosta', min: 1, max: 2, iznos: 7500, po: 'noc' },
      { oznaka: '3–4 gosta', min: 3, max: 4, iznos: 9500, po: 'noc' },
    ],
    slike: SLIKE['b-3'],
    recenzije: [
      { autor: 'Kenji', zemlja: 'Japan', datum: '2026-10-28', ocena: 5, tekst: 'Čisto, mirno i pogled je kao sa razglednice. Ana nam je preporučila sjajnu kafanu u blizini.', slike: [] },
      { autor: 'Marie', zemlja: 'Francuska', datum: '2026-06-09', ocena: 4, tekst: 'Odlična lokacija i ljubazni domaćini. Lift je mali, ali to je sitnica.', slike: [] },
    ],
  },
  {
    id: 'kajak-ratno-ostrvo',
    naziv: 'Kajakom oko Velikog ratnog ostrva',
    kategorija: 'iskustvo',
    grad: 'beograd',
    ponudjac: 'luka',
    kratakOpis: 'Veslanje oko netaknutog rečnog ostrva u srcu grada, uz pogled na tvrđavu sa vode.',
    opis: [
      'Veliko ratno ostrvo je zaštićeno prirodno dobro usred Beograda, dom za više od 200 vrsta ptica. Oplovićemo ga kajakom, uz pauzu na peščanoj plaži.',
      'Prethodno iskustvo nije potrebno: pre polaska prolazimo kratku obuku na mirnoj vodi. Tura se ne održava po jakom vetru ili kiši.',
    ],
    trajanje: { vrednost: 2, jedinica: 'h' },
    ukljuceno: ['Kajak i veslo', 'Prsluk za spasavanje', 'Vodootporna torba', 'Instruktor'],
    cene: [
      { oznaka: '1 osoba', min: 1, max: 1, iznos: 4000, po: 'osoba' },
      { oznaka: '2–6 osoba', min: 2, max: 6, iznos: 3300, po: 'osoba' },
      { oznaka: 'Grupa 7–12', min: 7, max: 12, iznos: 35000, po: 'grupa' },
    ],
    slike: SLIKE['b-4'],
    recenzije: [
      { autor: 'Daniel', zemlja: 'SAD', datum: '2026-08-30', ocena: 5, tekst: 'Neverovatno je da ovakva priroda postoji usred prestonice. Luka je strpljiv i zabavan instruktor.', slike: [] },
    ],
  },

  // ---------------- Novi Sad ----------------
  {
    id: 'petrovaradin-hodnici',
    naziv: 'Petrovaradinska tvrđava i podzemni hodnici',
    kategorija: 'vodic',
    grad: 'novi-sad',
    ponudjac: 'milica',
    kratakOpis: 'Sat koji ide unazad, kilometri podzemnih galerija i najlepši pogled na Novi Sad.',
    opis: [
      'Petrovaradinska tvrđava, „Gibraltar na Dunavu“, krije više od 16 kilometara podzemnih vojnih galerija. Obilazimo deo otvoren za posetioce, uz baterijske lampe.',
      'Na površini vas čekaju čuveni sat sa obrnutim kazaljkama, ateljei umetnika i vidikovac sa pogledom na Dunav i ceo grad.',
    ],
    trajanje: { vrednost: 2.5, jedinica: 'h' },
    ukljuceno: ['Vodič', 'Ulaznica za podzemne hodnike', 'Baterijska lampa'],
    cene: [
      { oznaka: '1 osoba', min: 1, max: 1, iznos: 3000, po: 'osoba' },
      { oznaka: '2–5 osoba', min: 2, max: 5, iznos: 2400, po: 'osoba' },
      { oznaka: 'Grupa 6–20', min: 6, max: 20, iznos: 22000, po: 'grupa' },
    ],
    slike: SLIKE['ns-1'],
    recenzije: [
      { autor: 'Ana', zemlja: 'Hrvatska', datum: '2026-09-18', ocena: 5, tekst: 'Hodnici su malo jezivi na najbolji mogući način! Milica sve objašnjava sa puno entuzijazma.', slike: [R[7]] },
      { autor: 'Petar', zemlja: 'Srbija', datum: '2026-05-04', ocena: 5, tekst: 'Vodio sam roditelje i svi smo uživali. Toplo preporučujem.', slike: [] },
    ],
  },
  {
    id: 'vino-karlovci',
    naziv: 'Degustacija vina u Sremskim Karlovcima',
    kategorija: 'iskustvo',
    grad: 'novi-sad',
    ponudjac: 'stefan',
    kratakOpis: 'Šest vina, bermet i domaći sirevi u porodičnom podrumu starom više od sto godina.',
    opis: [
      'Sremski Karlovci su jedno od najstarijih vinogorja u ovom delu Evrope. U porodičnom podrumu probaćete šest vina sa obronaka Fruške gore, uključujući čuveni bermet.',
      'Uz vino se služe domaći sirevi, suhomesnato i hleb iz krušne peći. Posle degustacije šetamo kroz vinograd do vidikovca.',
    ],
    trajanje: { vrednost: 4, jedinica: 'h' },
    ukljuceno: ['Degustacija 6 vina i bermeta', 'Zakuska', 'Obilazak vinograda'],
    cene: [
      { oznaka: '1 osoba', min: 1, max: 1, iznos: 4500, po: 'osoba' },
      { oznaka: '2–8 osoba', min: 2, max: 8, iznos: 3900, po: 'osoba' },
      { oznaka: 'Grupa 9–16', min: 9, max: 16, iznos: 55000, po: 'grupa' },
    ],
    slike: SLIKE['ns-2'],
    recenzije: [
      { autor: 'Luca', zemlja: 'Italija', datum: '2026-10-05', ocena: 5, tekst: 'Kao Italijan sam bio skeptičan, ali bermet me je oduševio. Stefan je pravi stručnjak.', slike: [] },
      { autor: 'Emma', zemlja: 'Holandija', datum: '2026-09-11', ocena: 4, tekst: 'Prelepo mesto i odlična vina. Voleli bismo malo više vremena u vinogradu.', slike: [] },
    ],
  },
  {
    id: 'soba-salas',
    naziv: 'Soba na salašu nadomak Novog Sada',
    kategorija: 'smestaj',
    grad: 'novi-sad',
    ponudjac: 'djordje-vesna',
    kratakOpis: 'Mir vojvođanske ravnice, domaći doručak iz bašte i krušna peć, petnaest minuta od grada.',
    opis: [
      'Obnovljeni salaš sa tri sobe za goste, okružen voćnjakom i poljima. Idealno za one koji žele da posle obilaska grada odmore u tišini.',
      'Doručak se služi u letnjoj kuhinji: domaća jaja, sir, kajmak, džemovi i hleb iz peći. Uz najavu je moguća i večera.',
    ],
    trajanje: { vrednost: 1, jedinica: 'noc', minimum: true },
    ukljuceno: ['Domaći doručak', 'Parking', 'Bicikli za goste'],
    cene: [
      { oznaka: '1–2 gosta', min: 1, max: 2, iznos: 6000, po: 'noc' },
      { oznaka: '3–5 gostiju', min: 3, max: 5, iznos: 9000, po: 'noc' },
    ],
    slike: SLIKE['ns-3'],
    recenzije: [
      { autor: 'Marie', zemlja: 'Francuska', datum: '2026-07-14', ocena: 5, tekst: 'Najbolji doručak tokom celog putovanja. Vesna je kao druga mama.', slike: [] },
    ],
  },
  {
    id: 'fruska-gora-staze',
    naziv: 'Fruška gora: planinarenje sa vodičem',
    kategorija: 'vodic',
    grad: 'novi-sad',
    ponudjac: 'milica',
    kratakOpis: 'Šumske staze nacionalnog parka, vidikovci i poseta jednom od fruškogorskih manastira.',
    opis: [
      'Celodnevna šetnja kroz Nacionalni park Fruška gora, stazama srednje težine dužine oko 12 kilometara.',
      'Usput obilazimo vidikovce iznad Dunava i jedan od fruškogorskih manastira, a pauzu pravimo na planinarskom domu.',
    ],
    trajanje: { vrednost: 6, jedinica: 'h' },
    ukljuceno: ['Vodič', 'Prevoz iz Novog Sada', 'Užina i voda'],
    cene: [
      { oznaka: '1 osoba', min: 1, max: 1, iznos: 5000, po: 'osoba' },
      { oznaka: '2–6 osoba', min: 2, max: 6, iznos: 3800, po: 'osoba' },
      { oznaka: 'Grupa 7–12', min: 7, max: 12, iznos: 38000, po: 'grupa' },
    ],
    slike: SLIKE['ns-4'],
    recenzije: [
      { autor: 'Thomas', zemlja: 'Nemačka', datum: '2026-06-22', ocena: 5, tekst: 'Prelepa priroda i dobro organizovano. Tempo je bio taman.', slike: [] },
      { autor: 'Jovana', zemlja: 'Srbija', datum: '2026-05-30', ocena: 4, tekst: 'Sjajan dan u prirodi. Ponesite dobre patike!', slike: [] },
    ],
  },

  // ---------------- Niš ----------------
  {
    id: 'nis-tvrdjava',
    naziv: 'Niška tvrđava i carski Niš',
    kategorija: 'vodic',
    grad: 'nis',
    ponudjac: 'nikola',
    kratakOpis: 'Od rodnog mesta cara Konstantina do osmanske tvrđave: Niš kroz oči arheologa.',
    opis: [
      'Šetnja počinje u Niškoj tvrđavi, jednoj od najbolje očuvanih osmanskih tvrđava na Balkanu, sa Stambol kapijom, Bali-begovom džamijom i lapidarijumom.',
      'Nastavljamo pešačkom zonom do Kazandžijskog sokačeta, a uz doplatu je moguć i obilazak Medijane, carske rezidencije iz IV veka.',
    ],
    trajanje: { vrednost: 3, jedinica: 'h' },
    ukljuceno: ['Vodič', 'Ulaznice'],
    cene: [
      { oznaka: '1 osoba', min: 1, max: 1, iznos: 2500, po: 'osoba' },
      { oznaka: '2–5 osoba', min: 2, max: 5, iznos: 2000, po: 'osoba' },
      { oznaka: 'Grupa 6–20', min: 6, max: 20, iznos: 18000, po: 'grupa' },
    ],
    slike: SLIKE['n-1'],
    recenzije: [
      { autor: 'Daniel', zemlja: 'SAD', datum: '2026-09-25', ocena: 5, tekst: 'Nikola zna neverovatno mnogo. Osećao sam se kao na arheološkom predavanju, ali zabavnom.', slike: [R[6]] },
    ],
  },
  {
    id: 'rucak-kod-gordane',
    naziv: 'Ručak kod domaćice: južnjačka kuhinja',
    kategorija: 'iskustvo',
    grad: 'nis',
    ponudjac: 'gordana',
    kratakOpis: 'Kuvajte zajedno sa domaćicom i probajte jela po receptima koja se prenose generacijama.',
    opis: [
      'Gordana vas dočekuje u svojoj kuhinji, gde zajedno pripremate ručak: pitu, sarmu ili punjene paprike, zavisno od sezone, i obavezno domaći kolač.',
      'Za stolom se priča o južnjačkim običajima i receptima, uz čašicu domaće rakije ili soka od zove.',
    ],
    trajanje: { vrednost: 3, jedinica: 'h' },
    ukljuceno: ['Sve namirnice', 'Ručak i desert', 'Recepti za poneti'],
    cene: [
      { oznaka: '1 osoba', min: 1, max: 1, iznos: 3800, po: 'osoba' },
      { oznaka: '2–6 osoba', min: 2, max: 6, iznos: 3200, po: 'osoba' },
      { oznaka: 'Grupa 7–12', min: 7, max: 12, iznos: 32000, po: 'grupa' },
    ],
    slike: SLIKE['n-2'],
    recenzije: [
      { autor: 'Kenji', zemlja: 'Japan', datum: '2026-10-19', ocena: 5, tekst: 'Najtoplije iskustvo u Srbiji. Gordana nas je ugostila kao porodicu.', slike: [R[3]] },
      { autor: 'Sarah', zemlja: 'Velika Britanija', datum: '2026-08-07', ocena: 5, tekst: 'Naučila sam da pravim pitu! Recepte sam već isprobala kod kuće.', slike: [] },
    ],
  },
  {
    id: 'kuca-niska-banja',
    naziv: 'Kuća za odmor u Niškoj Banji',
    kategorija: 'smestaj',
    grad: 'nis',
    ponudjac: 'gordana',
    kratakOpis: 'Cela kuća sa dvorištem, nadomak banjskog parka i termalnih izvora.',
    opis: [
      'Prizemna kuća sa dve spavaće sobe, dnevnim boravkom i dvorištem sa roštiljem, pet minuta hoda od banjskog parka.',
      'Odlična baza za obilazak Niša, Sićevačke klisure i okoline. Domaćica živi u blizini i rado priprema doručak uz doplatu.',
    ],
    trajanje: { vrednost: 2, jedinica: 'noc', minimum: true },
    ukljuceno: ['Cela kuća', 'Dvorište sa roštiljem', 'Parking', 'Wi-Fi'],
    cene: [
      { oznaka: '1–2 gosta', min: 1, max: 2, iznos: 5000, po: 'noc' },
      { oznaka: '3–6 gostiju', min: 3, max: 6, iznos: 7500, po: 'noc' },
    ],
    slike: SLIKE['n-3'],
    recenzije: [
      { autor: 'Petar', zemlja: 'Srbija', datum: '2026-07-02', ocena: 4, tekst: 'Mirno i udobno, idealno za porodicu. Preporuka za Gordanin doručak.', slike: [] },
    ],
  },

  // ---------------- Subotica ----------------
  {
    id: 'secesija-subotica',
    naziv: 'Secesija Subotice: šetnja sa vodičem',
    kategorija: 'vodic',
    grad: 'subotica',
    ponudjac: 'ivana',
    kratakOpis: 'Gradska kuća, Sinagoga i Rajhlova palata: najlepša secesijska arhitektura u regionu.',
    opis: [
      'Subotica je grad secesije. Obilazimo Gradsku kuću sa čuvenom Velikom većnicom i vitražima, Sinagogu i Rajhlovu palatu.',
      'Usput saznajete kako je bogato građanstvo s početka XX veka pretvorilo panonski grad u arhitektonski dragulj.',
    ],
    trajanje: { vrednost: 2, jedinica: 'h' },
    ukljuceno: ['Vodič', 'Ulaznica za Gradsku kuću'],
    cene: [
      { oznaka: '1 osoba', min: 1, max: 1, iznos: 2800, po: 'osoba' },
      { oznaka: '2–5 osoba', min: 2, max: 5, iznos: 2200, po: 'osoba' },
      { oznaka: 'Grupa 6–20', min: 6, max: 20, iznos: 20000, po: 'grupa' },
    ],
    slike: SLIKE['s-1'],
    recenzije: [
      { autor: 'Ana', zemlja: 'Hrvatska', datum: '2026-10-01', ocena: 5, tekst: 'Velika većnica oduzima dah. Ivana priča sa toliko ljubavi prema gradu.', slike: [] },
    ],
  },
  {
    id: 'jahanje-ergela',
    naziv: 'Jahanje na ergeli kod Subotice',
    kategorija: 'iskustvo',
    grad: 'subotica',
    ponudjac: 'tibor',
    kratakOpis: 'Jahanje kroz panonske livade za početnike i iskusne, uz upoznavanje sa životom na ergeli.',
    opis: [
      'Posle upoznavanja sa konjima i kratke obuke, krećemo na jahanje kroz livade i šumarke oko imanja. Tempo se prilagođava iskustvu jahača.',
      'Za decu i potpune početnike postoji jahanje uz vođenje konja. Na kraju vas čeka domaća limunada u hladu.',
    ],
    trajanje: { vrednost: 2, jedinica: 'h' },
    ukljuceno: ['Konj i oprema', 'Kaciga', 'Instruktor', 'Osiguranje'],
    cene: [
      { oznaka: '1 osoba', min: 1, max: 1, iznos: 4500, po: 'osoba' },
      { oznaka: '2–4 osobe', min: 2, max: 4, iznos: 4000, po: 'osoba' },
      { oznaka: 'Grupa 5–8', min: 5, max: 8, iznos: 30000, po: 'grupa' },
    ],
    slike: SLIKE['s-2'],
    recenzije: [
      { autor: 'Marie', zemlja: 'Francuska', datum: '2026-08-22', ocena: 5, tekst: 'Prvi put sam jahala i osećala sam se potpuno sigurno. Konji su divni!', slike: [R[8]] },
      { autor: 'Thomas', zemlja: 'Nemačka', datum: '2026-06-17', ocena: 5, tekst: 'Za iskusne jahače ima i galopa preko livada. Tibor je vrhunski domaćin.', slike: [] },
    ],
  },
  {
    id: 'vikendica-palic',
    naziv: 'Vikendica na obali Palićkog jezera',
    kategorija: 'smestaj',
    grad: 'subotica',
    ponudjac: 'tibor',
    kratakOpis: 'Drvena kuća sa terasom na samom jezeru, zalasci sunca i mir, deset minuta od Subotice.',
    opis: [
      'Drvena vikendica sa dve spavaće sobe i velikom terasom iznad vode. Na raspolaganju su čamac na vesla i bicikli.',
      'Do Palićkog parka, Ženskog štranda i restorana na obali stižete peške za petnaest minuta.',
    ],
    trajanje: { vrednost: 2, jedinica: 'noc', minimum: true },
    ukljuceno: ['Čamac na vesla', 'Bicikli', 'Roštilj', 'Wi-Fi'],
    cene: [
      { oznaka: '1–4 gosta', min: 1, max: 4, iznos: 8500, po: 'noc' },
      { oznaka: '5–6 gostiju', min: 5, max: 6, iznos: 11000, po: 'noc' },
    ],
    slike: SLIKE['s-3'],
    recenzije: [
      { autor: 'Emma', zemlja: 'Holandija', datum: '2026-07-28', ocena: 5, tekst: 'Zalasci sunca sa terase su čarobni. Želimo da se vratimo!', slike: [R[4]] },
    ],
  },

  // ---------------- Užice / Zlatibor ----------------
  {
    id: 'sarganska-osmica',
    naziv: 'Šarganska osmica i Mokra Gora',
    kategorija: 'vodic',
    grad: 'uzice',
    ponudjac: 'dragan',
    kratakOpis: 'Celodnevni izlet: vožnja čuvenom uskotračnom prugom u obliku osmice i obilazak Drvengrada.',
    opis: [
      'Polazimo iz Užica ka Mokroj Gori, gde se ukrcavamo u stari voz Šarganske osmice. Pruga se kroz 22 tunela i preko 10 mostova spušta u obliku broja osam.',
      'Posle vožnje obilazimo Drvengrad i ručamo u domaćinstvu na planini. Povratak u kasnim popodnevnim satima.',
    ],
    trajanje: { vrednost: 1, jedinica: 'dan' },
    ukljuceno: ['Prevoz iz Užica', 'Karta za voz', 'Ulaznica za Drvengrad', 'Ručak'],
    cene: [
      { oznaka: '1 osoba', min: 1, max: 1, iznos: 7500, po: 'osoba' },
      { oznaka: '2–4 osobe', min: 2, max: 4, iznos: 6500, po: 'osoba' },
      { oznaka: 'Grupa 5–8', min: 5, max: 8, iznos: 48000, po: 'grupa' },
    ],
    slike: SLIKE['u-1'],
    recenzije: [
      { autor: 'Kenji', zemlja: 'Japan', datum: '2026-09-09', ocena: 5, tekst: 'Kao ljubitelj vozova, ovo je bio vrhunac putovanja. Pejzaži su neverovatni.', slike: [R[5]] },
      { autor: 'Jovana', zemlja: 'Srbija', datum: '2026-08-02', ocena: 5, tekst: 'Dragan je organizovao sve do detalja. Ručak na planini je bio savršen.', slike: [] },
    ],
  },
  {
    id: 'domacinstvo-zlatibor',
    naziv: 'Seosko domaćinstvo na Zlatiboru',
    kategorija: 'smestaj',
    grad: 'uzice',
    ponudjac: 'dragan',
    kratakOpis: 'Brvnara sa pogledom na zlatiborske pašnjake, domaća kuhinja i čist planinski vazduh.',
    opis: [
      'Tradicionalna brvnara na imanju od tri hektara, sa pogledom na pašnjake i borove šume. Kamin, drveni nameštaj i tišina.',
      'Doručak je domaći: kajmak, pršuta, proja i mleko sa imanja. Uz najavu se organizuju izleti po Zlatiboru.',
    ],
    trajanje: { vrednost: 2, jedinica: 'noc', minimum: true },
    ukljuceno: ['Domaći doručak', 'Drva za kamin', 'Parking'],
    cene: [
      { oznaka: '1–2 gosta', min: 1, max: 2, iznos: 5500, po: 'noc' },
      { oznaka: '3–5 gostiju', min: 3, max: 5, iznos: 8000, po: 'noc' },
    ],
    slike: SLIKE['u-2'],
    recenzije: [
      { autor: 'Sarah', zemlja: 'Velika Britanija', datum: '2026-10-22', ocena: 5, tekst: 'Mesto za potpuni odmor. Doručak je bio toliko obilan da nam ručak nije trebao.', slike: [R[9]] },
    ],
  },
]

// ---------------- Pomoćne funkcije ----------------

export const nadjiKategoriju = (id) => KATEGORIJE.find((k) => k.id === id)
export const nadjiUslugu = (id) => USLUGE.find((u) => u.id === id)
export const nadjiPonudjaca = (id) => PONUDJACI.find((p) => p.id === id)
export const uslugeZaGrad = (grad) => USLUGE.filter((u) => u.grad === grad)
export const uslugePonudjaca = (id) => USLUGE.filter((u) => u.ponudjac === id)

export function ocenaUsluge(u) {
  const n = u.recenzije.length
  const prosek = n ? u.recenzije.reduce((s, r) => s + r.ocena, 0) / n : 0
  return { prosek, broj: n }
}

export function ocenaPonudjaca(id) {
  const sve = uslugePonudjaca(id).flatMap((u) => u.recenzije)
  return { prosek: sve.length ? sve.reduce((s, r) => s + r.ocena, 0) / sve.length : 0, broj: sve.length }
}

// Najniža cena za karticu: "od X po osobi" ili "od X po noći".
export function pocetnaCena(u) {
  const poJedinici = u.cene.filter((c) => c.po !== 'grupa')
  const izvor = poJedinici.length ? poJedinici : u.cene
  return izvor.reduce((min, c) => (c.iznos < min.iznos ? c : min), izvor[0])
}

// Koji cenovni stepen važi za dati broj ljudi i koliko košta (za jednu noć kod smeštaja).
export function cenaZa(u, brojLjudi) {
  const stepen = u.cene.find((c) => brojLjudi >= c.min && brojLjudi <= c.max)
  if (!stepen) return null
  const ukupno = stepen.po === 'osoba' ? stepen.iznos * brojLjudi : stepen.iznos
  return { stepen, ukupno }
}

export const maksimumLjudi = (u) => Math.max(...u.cene.map((c) => c.max))

const SATI = (v) => (v === 1 ? 'sat' : v < 5 ? 'sata' : 'sati')
const NOCI = (v) => (v === 1 ? 'noć' : 'noći')

export function formatTrajanje({ vrednost, jedinica, minimum }) {
  const broj = String(vrednost).replace('.', ',')
  if (jedinica === 'h') return `${broj} ${SATI(vrednost)}`
  if (jedinica === 'dan') return vrednost === 1 ? 'Ceo dan' : `${broj} dana`
  if (jedinica === 'noc') return `${minimum ? 'min. ' : ''}${broj} ${NOCI(vrednost)}`
  return `${broj} ${jedinica}`
}

export const JEDINICA_CENE = { osoba: 'po osobi', grupa: 'za grupu', noc: 'po noći' }
