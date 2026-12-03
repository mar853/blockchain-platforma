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
