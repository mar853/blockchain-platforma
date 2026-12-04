# AI dnevnik

## E1 — Postavljanje projekta i odabir ideje (02/12/2026)

### Priprema projekta

- Node.js: `v22.22.1`.
- Git: `2.53.0`.
- Instalirao sam ekstenziju Vue - Official u VS Code.
- Napravio sam javni GitHub repozitorij i poslao početne datoteke.
- Postavio sam MetaMask na mrežu Sepolia i izrudario testni ETH na https://sepolia-faucet.pk910.de/.
- Za temu sam odabrao filmski klub, a za modul glasanje o sljedećem filmu.
- Prihvatio sam sljedeća pravila: administrator dodjeljuje bodove za dolazak na projekcije i predlaže filmove. Bodovi se ne mogu prenositi. Adresa s najmanje jednim bodom ima jedan glas u svakom glasanju, a glasanje ne troši bodove. Svi mogu pregledavati prijedloge i rezultate.
- AGENTS.md dopunio sam nazivom i opisom projekta.


### Prva transakcija

- Adresa:
- Hash transakcije:
- Broj bloka:
- Nonce:
- Gas used:
- Gas price:
- Naknada:
- Provjera izračuna naknade:


### Rad s AI-jem

- Što sam tražio: Tražio sam da AI predloži nekoliko jednostavnih tema za blockchain aplikaciju s tokenom zajednice i jednim modulom. Nakon odabira filmskog kluba tražio sam preporuke o korisnicima, dodjeli bodova i glasanju te objašnjenje kako odluke utječu na kompleksnost aplikacije.
- Najkorisniji promt: Objasni predložene uvjete i kolika je kompleksnost prema uvjetima?
- Što je AI napravio dobro: Pomogao mi je ograničiti opseg aplikacije i objasnio zašto je jednostavnije da bodovi služe kao uvjet za glasanje. Postavljao je pitanja o pravilima aplikacije jedno po jedno i objašnjavao prijedloge prije nego što sam ih prihvatio.
- Što je AI napravio drugačije nego što sam očekivao: Razgovor je brzo prešao s odabira teme na detaljna pravila glasanja. Morao sam ga vratiti korak unazad jer sam želio prvo završiti pripremu i osnovnu ideju.
- Što sam provjerio ili ispravio: Zatražio sam objašnjenje zašto se bodovi ne bi trošili pri glasanju i kako to utječe na kompleksnost. Nakon objašnjenja prihvatio sam najmanje jedan bod kao uvjet za glasanje, bez trošenja bodova i uz jedan glas po adresi u svakom glasanju. Pravila smo zasad dogovorili razgovorom.
- Što je AI vratio: Predložio je više tema i pomogao razraditi filmski klub s neprenosivim bodovima i glasanjem o sljedećem filmu.
- Što sam naučio: Bodovi mogu služiti kao uvjet za glasanje bez trošenja, što pojednostavljuje pravila i implementaciju.


### Odbijeni prijedlozi AI-ja

Nakon usporedbe mogućnosti odabrao sam prag od jednog boda, jednako pravo glasa i glasanje samo za adrese s bodovima.

| Prijedlog | Razlog odbijanja |
|---|---|
| Najmanje 10 bodova kao uvjet za glasanje. | Odabrao sam najmanje 1 bod kako bi član mogao glasati već nakon prvog dolaska na projekciju za koji dobije bodove. |
| Težina glasa ovisi o broju bodova. | Želim da svaki član koji ispunjava uvjet ima jednako pravo glasa. Jedan glas po adresi u svakom glasanju pojednostavljuje pravila. |
| Glasanje dostupno svakoj adresi, uključujući posjetitelje bez bodova. | Želim da o filmu odlučuju članovi koji su sudjelovali u projekcijama i dobili bodove. Posjetitelji bez bodova mogu pregledavati prijedloge i rezultate. |


## E2 — Specifikacija i AI kritika (03/12/2026)

- Što sam tražio: Nakon razgovora o pravilima tokena i glasanja zatražio sam izradu specifikacije. Zatim sam je dao AI kritičaru u zasebnom razgovoru da pronađe kontradikcije, nepokrivene rubne slučajeve, moguće zloupotrebe i neprovjerljive kriterije, bez pisanja koda i dodavanja novih funkcionalnosti.
- Što je AI vratio: Specifikaciju s odlukama, matricom ovlasti i kriterijima prihvaćanja te šest nalaza iz neovisnog pregleda.
- Što sam provjerio ili ispravio: Uz pomoć AI-ja usporedio sam nalaze sa SPEC.md i potvrdio odluke iz tablice. Prihvatio sam pet dopuna, a odbio dodatni kriterij koji ponavlja već definirano ponašanje. Prihvaćene dopune unesene su u specifikaciju; ugovori još nisu napisani niti testirani.
- Što sam naučio: Kriterij mora navesti sve preduvjete za očekivani rezultat, uključujući redoslijed provjera. Vue treba određivati završetak prema vremenu blockchaina, a validacija naslova ne jamči da u slobodnom tekstu nema osobnih podataka.

### Nalazi AI kritičara i moje odluke

| # | Nalaz | Odluka | Obrazloženje i izmjena |
|---|---|---|---|
| N1 | Kriteriji naslova obećavaju uspjeh ili pogrešku za preširok skup ulaza. | Prihvaćeno | Dopunjeni su K15, K17, K18 i K42: granica 100 bajtova i redoslijed provjera moraju vrijediti i u kriterijima. |
| N2 | Vue nema definiran izvor vremena i može koristiti zastarjele rezultate. | Prihvaćeno | Vrijeme i stanje učitavaju se iz istog bloka; lokalni sat ne određuje ishod. Dopunjeni su tehnički opis i K28–K30 te K43. |
| N3 | Početna količina tokena i početna salda nisu definirani. | Prihvaćeno | U odluke o tokenu i K2 dodano je da totalSupply i sva salda počinju od 0, bez dodjele objavitelju. |
| N4 | Prioritet grešaka nije provjeren kriterijima s više nevaljanih uvjeta. | Prihvaćeno | Dodani su K50–K52 s konkretnim kombinacijama nevaljanih ulaza i očekivanim prvim greškama. |
| N5 | Administrator može naknadno dodijeliti bodove dodatnim adresama i utjecati na rezultat; predložen je dodatni kriterij uz K25. | Odbijeno — dodatni kriterij | Nisam odbio postojanje rizika. K25 već dopušta stjecanje prava tijekom glasanja, a dokument navodi više adresa po osobi i povjerenje u administratora. Dodatni kriterij ponavlja ta pravila. Rizik sam prihvatio i dodatno pojasnio u ograničenjima, bez promjene pravila glasanja. |
| N6 | Zabrana osobnih podataka prikazana je kao preširoko tehničko jamstvo. | Prihvaćeno | Pojašnjeno je da nema namjenskih polja za osobne podatke, ali ugovor ne prepoznaje takav sadržaj u naslovima. Administrator odgovara za unos javnog teksta. |


## E3 — Sučelja i implementacija tokena (03/12/2026)

- Što sam tražio: Nakon specifikacije odobrio sam izradu dvaju Solidity sučelja, zatim tokena i testova prema dogovorenim kriterijima. Odobrio sam ranije postavljanje Hardhata 3 s TypeScriptom, Mochom i ethers v6 kako bi se token mogao automatski provjeriti.
- Što je AI vratio: contracts/IFilmskiKlub.sol sa sučeljima tokena i modula, contracts/FilmskiBodovi.sol s implementacijom tokena, Hardhat konfiguraciju i test/FilmskiBodovi.test.ts. Modul glasanja još nije implementiran.
- Što sam provjerio ili ispravio: Sučelja i token kompajlirao sam u Remixu s verzijom 0.8.24. Pri lokalnoj provjeri tokena AI je naišao na kompilacijske greške jer nije naveo obje baze u override oznakama za decimals, transfer i transferFrom. AI je ispravio oznake i ponovno pokrenuo provjere. Token sam objavio u Remix VM-u i provjerio početnog vlasnika, ukupnu količinu 0 i decimale 0, zatim uspješnu dodjelu boda te odbijanje neovlaštene dodjele i prijenosa. Spremio sam snimke zaslona u docs/slike/.
- Što sam naučio: Sučelje određuje potpise funkcija i događaje, a zaseban ugovor sadrži implementaciju. Kod višestrukog nasljeđivanja Solidity može zahtijevati da override izričito navede i ugovor i sučelje.

### Rezultat lokalnih provjera koje je pokrenuo AI

- Naredba: npm test.
- Kompajler: solc 0.8.24; EVM cilj shanghai.
- Kompajliranje: uspješno nakon ispravka override oznaka, bez upozorenja Solidity kompajlera.
- Testovi: 26 passing (26 mocha).
- Provjereni su metapodaci, početno stanje, dodjela jednog boda, ovlasti administratora, prijenosi s dozvolom i bez nje, rubni prijenosi, upravljanje vlasništvom i događaji tokena.
- K34 je zasad provjeren za token; dio s otvaranjem glasanja provjerit će se uz modul.
- Hardhat prikazuje upozorenje da je network.connect() zastario; zadržan je oblik iz nastavnih uputa za Hardhat 3. Testovi prolaze.
- Instalirane verzije: Hardhat 3.24.0, OpenZeppelin Contracts 5.6.1 i hardhat-toolbox-mocha-ethers 4.0.0; točne ovisnosti zapisane su u package-lock.json.
- npm je pri instalaciji prijavio 20 ranjivosti razvojnih ovisnosti (3 moderate i 17 high). Nisu automatski primijenjene promjene paketa; ovo nije nalaz o Solidity ugovoru.

### Ručna provjera tokena u Remix VM-u

Token sam objavio u okruženju Remix VM (Osaka). Account 1 postao je vlasnik i početni administrator. Account 2 koristio sam kao člana bez administratorskih ovlasti. Dobiveni rezultati odgovaraju očekivanima.

| Kriterij | Što sam kliknuo | Očekivano | Dobiveno |
|---|---|---|---|
| K3 | S Account 1 pozvao sam dodijeliBod s adresom Account 2, zatim balanceOf za Account 2 i totalSupply. | Saldo i ukupna količina rastu s 0 na 1. | Dodjela je uspjela; balanceOf i totalSupply vratili su uint256: 1. |
| K4 | Prebacio sam se na Account 2 i pozvao dodijeliBod s vlastitom adresom. | Poziv pada: Nisi administrator. | Poziv je odbijen s porukom Nisi administrator. |
| K8 | S Account 2 pozvao sam transfer prema Account 1 za iznos 1. | Poziv pada: Prijenos bodova nije dopusten. | Poziv je odbijen s porukom Prijenos bodova nije dopusten. |

Snimke zaslona:

- K3: [uspješna dodjela](slike/E3-K3-dodjela.png), [saldo člana](slike/E3-K3-saldo.png) i [ukupna količina](slike/E3-K3-ukupno.png).
- K4: [odbijena neovlaštena dodjela](slike/E3-K4-ovlasti.png).
- K8: [odbijen prijenos bodova](slike/E3-K8-prijenos.png).

Funkcija transfer u mojoj implementaciji označena je kao pure i uvijek odbija poziv, pa je Remix prikazuje gumbom Call. Ova ručna provjera K8 nije poslala transakciju koja mijenja stanje.


## E4 — Modul glasanja i automatski testovi (04/12/2026)

- Što sam tražio: Odobrio sam izradu modula glasanja prema postojećem sučelju, testove kriterija modula i ponovno pokretanje svih testova tokena.
- Što je AI vratio: contracts/FilmskiKlubModul.sol i test/FilmskiKlubModul.test.ts. Modul provjerava uloge i salda preko sučelja tokena, otvara glasanja s dva filma i rokom 24 sata te bilježi jedan glas po adresi. Dopunjena je sljedivost u SPEC.md.
- Što sam provjerio ili ispravio: AI je pokrenuo npm test. Kompajliranje s verzijom 0.8.24 uspjelo je bez upozorenja Solidity kompajlera, a svih 54 testa prolazi. Zatim sam i sam u terminalu pokrenuo npm test i dobio 54 prolazna testa. Čitanje implementacije i pripremu objašnjenja svake funkcije nastavljam prije obrane.
- Što sam naučio: Testovi mogu postaviti vrijeme sljedećeg bloka pa ne treba čekati 24 sata. Za ovaj modul glas jednu sekundu prije roka prolazi, a točno na roku se odbija. Modul provjerava trenutačne uloge u tokenu pa uklanjanje administratora vrijedi i za nova glasanja.

### Rezultat provjera koje je pokrenuo AI

- Naredba: npm test.
- Kompajler: solc 0.8.24, EVM cilj shanghai.
- Token: 26 prolaznih testova; modul: 28 prolaznih testova; ukupno: 54 passing (54 mocha).
- Svaki od 48 kriterija ugovora ima barem jedan test. K34 je provjeren i za token i za modul. Četiri kriterija prikaza u Vueu (K28, K29, K30 i K43) ostaju za etapu 5.
- Testovi uključuju neovlaštene pozive, nultu adresu i adresu bez ugovora, promjenu administratorske uloge, pravo glasa dobiveno tijekom glasanja, oba filma, ponovljeno glasanje, nepostojeće identifikatore, duljinu UTF-8 teksta i prioritet grešaka.
- Postojeće Hardhat upozorenje o zastarjelom network.connect() ostaje; testovi prolaze. Nove biblioteke nisu dodane.

### Moje pokretanje testova

- U mapi projekta pokrenuo sam npm test.
- Dobiveni rezultat: 54 passing, potvrđeno 04/12/2026.

### Tri konkretne pogreške AI-ja pri pisanju tokena

Ove pogreške dogodile su se pri prvom kompajliranju u etapi 3. Zajednički uzrok bio je višestruko nasljeđivanje; ovo nisu tri zasebna pokušaja ni nove pogreške modula. AI ih je ispravio tijekom lokalne provjere.

| # | Funkcija i pogreška | Ispravak i provjera |
|---|---|---|
| G1 | decimals je imao samo override, bez navođenja ERC20 i IERC20Metadata. | Dodan je override(ERC20, IERC20Metadata). Kompajliranje prolazi, a K1 provjerava vrijednost 0. |
| G2 | transfer je imao samo override, bez navođenja ERC20 i IERC20. | Dodan je override(ERC20, IERC20). Kompajliranje prolazi; K8 i K40 provjeravaju zabranu prijenosa. |
| G3 | transferFrom je imao samo override, bez navođenja ERC20 i IERC20. | Dodan je override(ERC20, IERC20). Kompajliranje prolazi; K9 i K40 provjeravaju zabranu s dozvolom i bez nje. |

## E5 — Objava ugovora na Sepoliji (04/12/2026)

- Što sam tražio: Upute za povezivanje Remixa s MetaMaskom i objavu tokena i modula na Sepoliji.
- Što je AI vratio: Korake za odabir mreže i računa, objavu tokena te predaju njegove adrese konstruktoru modula. Adrese i poveznice na transakcije dodane su u README.md.
- Što sam provjerio ili ispravio: U Remixu sam uspješno kompajlirao modul, povezao MetaMask i potvrdio da Remix prikazuje Sepoliju i moju adresu. Nakon objava kopirao sam javne adrese ugovora i hashove transakcija. Na Sepoliji sam provjerio da owner vraća moju adresu, jeAdministrator za tu adresu vraća true, a brojGlasanja u modulu vraća 0.
- Što sam naučio: Adresa ugovora služi za kasnije pozive, a hash transakcije označava pojedinačnu objavu. Modul pri objavi prima adresu tokena s iste mreže.

### Podaci o objavama

- Token: [0xe22b7436B34C083353Cf705688393F9e691bf71d](https://sepolia.etherscan.io/address/0xe22b7436B34C083353Cf705688393F9e691bf71d).
- Transakcija objave tokena: [0x92cd79f3dfcc395d64e27f632b80f26724a888316574a9e5c4c8322abeb54c0e](https://sepolia.etherscan.io/tx/0x92cd79f3dfcc395d64e27f632b80f26724a888316574a9e5c4c8322abeb54c0e).
- Modul: [0xE81932f5426118Af017bd48af121F37543e0ecea](https://sepolia.etherscan.io/address/0xE81932f5426118Af017bd48af121F37543e0ecea).
- Transakcija objave modula: [0xd74b94ce57225272a10ad16883fb32d43fd4d6ef7d8298a8f35981f9185c5086](https://sepolia.etherscan.io/tx/0xd74b94ce57225272a10ad16883fb32d43fd4d6ef7d8298a8f35981f9185c5086).

Podaci su prepisani iz mojih rezultata u Remixu. AI nije neovisno potvrdio stanje na javnom pregledniku lanca.


## E5 — Izrada Vue sučelja (04/12/2026)

- Što sam tražio: Odobrio sam izradu lokalnog Vue sučelja u frontend/ i instalaciju Vuea 3, Pinije, Vue Routera, ethers v6 i Vitea.
- Što je AI vratio: Sučelje s pregledom glasanja i upravljanjem, Pinia store za račun, podatke i transakcije te ABI-je preuzete iz postojećih Hardhat artefakata.
- Što sam provjerio ili ispravio: AI je povezao sučelje s adresama objavljenih ugovora i pokrenuo produkcijski build, koji prolazi. Zatim sam lokalno pokrenuo sučelje, povezao MetaMask i potvrdio prikaz administratorske i vlasničke uloge te uspješno izvršio dodjelu boda, otvaranje glasanja i glasanje.
- Što sam naučio: ABI opisuje pozive ugovora, a ethers preko providera čita stanje i preko signera traži potpis transakcije u novčaniku.

## E5 — Provjera prikaza rezultata i poruka (04/12/2026)

- Što sam tražio: U odobrenom planu zatražio sam provjeru sučelja i prikaz poruka grešaka iz ugovora.
- Što je AI vratio: frontend/test/glasanje.test.js s provjerama pobjednika, izjednačenja, glasanja bez glasova, granice roka, neovisnosti o lokalnom satu i poruka grešaka.
- Što sam provjerio ili ispravio: AI je pokrenuo testove ugrađenim Node test runnerom; svih 10 prolazi. Posebno je pokrenuo testove bez procesne izolacije kako bi se u ovom okruženju jasno vidio rezultat svakog testa. Nisam još osobno pokrenuo frontend testove.
- Što sam naučio: Testovi ugovora i testovi prikaza pokrivaju različite dijelove aplikacije. Status glasanja mora se temeljiti na vremenu bloka i podacima iz istog bloka, a ne na lokalnom satu.

### Rezultati koje je pokrenuo AI

- npm run build u frontend/: uspješan build s Viteom 8.4.1.
- Node frontend testovi: 10 prolaznih testova, 0 neuspješnih.
- Pri instalaciji frontend ovisnosti npm je prijavio 2 high ranjivosti; automatski popravci koji mijenjaju verzije nisu primijenjeni.


## E5 — Pregled sučelja u pregledniku (04/12/2026)

- Što sam tražio: U sklopu odobrenog plana zatražio sam provjeru izgrađenog sučelja prije vlastitog isprobavanja u MetaMasku.
- Što je AI vratio: Lokalni prikaz aplikacije i snimku početne stranice, s javnim pregledom glasanja i poveznicama na ugovore.
- Što sam provjerio ili ispravio: AI je u pregledniku otvorio lokalno sučelje. Javni RPC vratio je blok 12268722 i 0 glasanja. Provjerio je prelazak na Upravljanje te da klik na Poveži MetaMask u pregledniku bez ekstenzije prikazuje razumljivu poruku. Ovo su provjere koje je izvršio AI. Nakon toga sam i sam otvorio aplikaciju, povezao MetaMask i izvršio tri uspješne transakcije navedene ispod.
- Što sam naučio: Javno čitanje blockchaina ne treba povezivanje novčanika. Za slanje transakcije potreban je signer iz MetaMaska i potvrda korisnika.

Snimka AI-jeva pregleda: [Vue sučelje bez povezanog novčanika](slike/E5-vue-pregled.jpg).

### Preostale provjere za završetak etape 5

- Dopuna podataka o autoru i završne refleksije u README-u, pregled dokumentacije i konačna predaja.
- Završni commit i oznaka etapa-5 tek nakon svih provjera.

### Moje uspješne transakcije kroz Vue

- Povezao sam račun vlasnika na Sepoliji; u Upravljanju prikazane su uloge Administrator i Vlasnik tokena.
- Dodijelio sam 1 FILM povezanom računu; transakcija je uspjela.
- Otvorio sam glasanje za The Matrix i Seven.
- Uspješno sam glasao za The Matrix.

- Dodjela 1 FILM kroz Vue: [0xd670d4e830babcf4446ebd0bdf3ea63249ce869ec6de3e2cbfb43ffec1d122fe](https://sepolia.etherscan.io/tx/0xd670d4e830babcf4446ebd0bdf3ea63249ce869ec6de3e2cbfb43ffec1d122fe).
- Otvaranje glasanja The Matrix / Seven kroz Vue: [0xc2f1774a6830eac94a8df9ac454a69871d6a496388493e42a7ecd7c57f53c6ea](https://sepolia.etherscan.io/tx/0xc2f1774a6830eac94a8df9ac454a69871d6a496388493e42a7ecd7c57f53c6ea).
- Glas za The Matrix kroz Vue: [0x7a94238e35f1b3c0c9b58fcc6fdeb538edff0247b623669f6823796fe99f39cc](https://sepolia.etherscan.io/tx/0x7a94238e35f1b3c0c9b58fcc6fdeb538edff0247b623669f6823796fe99f39cc).

Rezultate i javne hashove potvrdio sam u razgovoru. Zatim sam provjerio i neuspješan scenarij opisan ispod.

### Moja provjera odbijanja glasanja kroz Vue

- Napravio sam dodatni MetaMask račun i povezao ga s aplikacijom na Sepoliji.
- Taj račun imao je 0 FILM bodova i 0 Sepolia ETH-a.
- Nakon klika na Glasaj za ovaj film aplikacija je prikazala crvenu poruku `Nemas pravo glasa`.
- Spremio sam [snimku odbijenog glasanja i salda 0 FILM](slike/E5-odbijeno-glasanje.png).
- Očekivani i dobiveni rezultat podudaraju se: račun bez bodova ne može glasati. Hash ovog neuspješnog pokušaja nije dostavljen; ne prikazujem ga kao potvrđenu transakciju na mreži.

Time su provjereni povezivanje novčanika, uspješni pozivi ugovora kroz Vue i prikaz razloga odbijanja iz ugovora. Preostaju pregled refleksije u README-u te završni commit, oznaka i predaja.
