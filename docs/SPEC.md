# Specifikacija: Filmski klub

Status: specifikacija dopunjena nakon neovisne AI kritike i potvrde odluka o svih šest nalaza (03/12/2026). Token je implementiran u contracts/FilmskiBodovi.sol, a modul u contracts/FilmskiKlubModul.sol. Lokalno prolazi 54 testa ugovora; logika prikaza ishoda u Vueu provjerena je frontend testovima u etapi 5; kroz sučelje su potvrđene tri uspješne transakcije i odbijanje glasanja bez bodova.

## Opis

Aplikacija filmskog kluba članovima dodjeljuje bodove za dolazak na projekcije i omogućuje izbor sljedećeg filma glasanjem. Sastoji se od ERC-20 tokena Filmski bodovi (FILM), zasebnog modula glasanja i Vue sučelja. Prijedlozi i rezultati javno su dostupni. Za glasanje je potreban barem jedan bod.

## Korisnici i uloge

- Vlasnik: adresa koja upravlja administratorima i može prenijeti vlasništvo.
- Administrator: adresa kojoj je vlasnik dodijelio tu ulogu; dodjeljuje bodove i otvara glasanja.
- Član s pravom glasa: svaka adresa koja u trenutku glasanja ima najmanje jedan bod.
- Posjetitelj: može pregledavati javne podatke, ali bez bodova ne može glasati.

Uloge se mogu preklapati. Vlasništvo samo po sebi ne daje administratorske ovlasti; pri objavi tokena početni vlasnik dobiva i administratorsku ulogu. Vlasnik ili administrator glasaju pod istim uvjetima kao ostale adrese.

## Odluke o tokenu

| Odluka | Dogovoreno pravilo |
|---|---|
| Naziv i oznaka | Filmski bodovi, FILM. |
| Decimale | 0; bodovi su cijeli brojevi. |
| Početna količina | Pri objavi totalSupply iznosi 0 i sva salda su 0; nema početne dodjele objavitelju. |
| Dodjela | Samo administrator, točno 1 bod primatelju po uspješnom pozivu. |
| Razlog dodjele | Dolazak na projekciju. Administrator provjerava dolazak izvan blockchaina. |
| Ukupna količina | Nema poslovno zadane gornje granice jer se bodovi dodjeljuju za buduće projekcije. Vrijedi granica tipa uint256 i provjera prelijevanja u Solidityju. |
| Prenosivost | Svaki poziv transfer i transferFrom odbija se, uključujući iznos 0, prijenos samome sebi i prijenos s dozvolom. |
| Dozvole | approve i allowance zadržavaju standardno ERC-20 ponašanje. Dozvola ne omogućuje prijenos bodova. |
| Trošenje i spaljivanje | Nisu dopušteni; bodovi se ne troše pri glasanju i ne mogu se oduzimati. |
| Administratori | Samo vlasnik dodaje i uklanja administratore. Nulta adresa nije dopuštena ni pri dodavanju ni pri uklanjanju. Ponovljeno postavljanje istog statusa dopušteno je. Vlasnik smije ukloniti vlastitu administratorsku ulogu. |
| Početni administrator | Adresa koja objavi token automatski je vlasnik i administrator. |
| Prijenos vlasništva | Dopušten na drugu adresu. Ne mijenja postojeće administratorske uloge. |
| Odricanje vlasništva | Onemogućeno. |
| Gubitak pristupa vlasniku | Nema posebnog oporavka. Postojeći administratori nastavljaju raditi, ali nema upravljanja administratorima ni prijenosa vlasništva bez vlasnika. |

Ugovor ne vodi evidenciju projekcija i ne sprječava višestruku dodjelu za isti dolazak. Administrator odgovara za točnost dodjele.

## Odluke o modulu

| Odluka | Dogovoreno pravilo |
|---|---|
| Otvaranje glasanja | Samo trenutačni administrator tokena. |
| Ponuda | Točno dva različita naslova, svaki duljine 1–100 bajtova. Naslov sastavljen samo od običnih razmaka nije dopušten. Nema uklanjanja razmaka ni izjednačavanja velikih i malih slova. |
| Trajanje | 24 sata odnosno 86400 sekundi od vremena bloka stvaranja. Glasanje je dopušteno samo dok je vrijeme bloka strogo manje od roka. |
| Identifikatori i izbor | Glasanja se označavaju od 1 naviše; odabir filma je 1 ili 2. |
| Pravo glasa | Najmanje 1 FILM u trenutku glasanja. Bod stečen nakon otvaranja također daje pravo glasa. |
| Težina glasa | Jedna adresa ima jedan glas u svakom glasanju, neovisno o saldu iznad praga. |
| Promjena glasa | Nije dopuštena. |
| Trošenje bodova | Glasanje ne mijenja saldo ni ukupnu količinu tokena. |
| Vidljivost | Prijedlozi i brojevi glasova javni su cijelo vrijeme. Vue prikazuje trenutačno stanje prije roka i konačan ishod od roka nadalje, bez dodatne funkcije ugovora za pobjednika. |
| Izjednačenje | Jednak pozitivan broj glasova znači neriješeno. |
| Bez glasova | Nema pobjednika. |
| Izmjene i zatvaranje | Nema izmjene naslova, brisanja ni prijevremenog zatvaranja. |
| Paralelna glasanja | Dopuštena; svako ima svoj identifikator, rok i evidenciju glasova. |

Modul dobiva adresu tokena konstruktorom i komunicira s tokenom samo preko njegova sučelja. Pri objavi odbija nultu adresu i adresu bez ugovora. To nije dokaz da je predani ugovor ispravan token: pri objavi mora se odabrati adresa našeg tokena. Glasanje čita saldo i administratorsku ulogu; ne prenosi i ne spaljuje tokene.

## Funkcije

Nazivi funkcija potvrđeni su za kasnija sučelja. Tehnički tipovi, poruke i redoslijed provjera određuju ponašanje implementacija tokena i modula. Poruke su bez dijakritike. Za neuspješne pozive stanje ostaje nepromijenjeno i nema potvrđenih događaja tog poziva.

### Token

| Funkcija | Pozivatelj i ulaz | Učinak ili rezultat | Neuspjeh |
|---|---|---|---|
| dodijeliBod | Administrator; adresa primatelja. | Dodjeljuje točno 1 bod; povećava saldo i ukupnu količinu za 1. | Najprije uloga: `Nisi administrator`; zatim nulta adresa: `Neispravna adresa`. |
| postaviAdministratora | Vlasnik; adresa i status da/ne. | Postavlja administratorsku ulogu. | Neovlašteni poziv: OpenZeppelin `OwnableUnauthorizedAccount(pozivatelj)`. Nakon provjere vlasnika, nulta adresa: `Neispravna adresa`. Isti status dopušten je; vlasnik smije ukloniti vlastitu administratorsku ulogu. |
| jeAdministrator | Svatko; adresa. | Vraća trenutačni status administratora. | Nema promjene stanja. |
| name, symbol, decimals | Svatko; bez ulaza. | Vraća Filmski bodovi, FILM i 0. | Nema promjene stanja. |
| balanceOf, totalSupply | Svatko; adresa za saldo. | Vraća saldo odnosno ukupnu količinu. | Nema promjene stanja. |
| owner | Svatko; bez ulaza. | Vraća vlasničku adresu. | Nema promjene stanja. |
| transfer, transferFrom | Naslijeđene ERC-20 funkcije. | Ne omogućuju prijenos bodova. | Svaki poziv pada s porukom `Prijenos bodova nije dopusten`, neovisno o iznosu, adresama, saldu i dozvoli. |
| approve, allowance | Naslijeđene ERC-20 funkcije. | Standardno OpenZeppelin ERC-20 ponašanje; approve postavlja dozvolu, allowance je čita. | Za approve nultoj adresi vrijedi `ERC20InvalidSpender(0x0000000000000000000000000000000000000000)`. Dozvola ne omogućuje prijenos bodova. |
| transferOwnership | Trenutačni vlasnik; novi vlasnik. | Mijenja vlasnika bez automatskih promjena administratora. | Neovlašteni poziv: `OwnableUnauthorizedAccount(pozivatelj)`; nulta adresa po OpenZeppelinu: `OwnableInvalidOwner(0x0000000000000000000000000000000000000000)`. |
| renounceOwnership | Vlasnik; bez ulaza. | Ne odriče se vlasništva. | Vlasnik: `Odricanje vlasnistva nije dopusteno`; ostali: `OwnableUnauthorizedAccount(pozivatelj)`. |

### Glasanje

| Funkcija | Pozivatelj i ulaz | Učinak ili rezultat | Neuspjeh |
|---|---|---|---|
| otvoriGlasanje | Administrator; dva naslova. | Stvara glasanje s rokom 24 sata od vremena bloka stvaranja i početnim brojevima glasova 0. | Najprije `Nisi administrator`; zatim za prvi pa drugi naslov `Naslov filma je prazan` ili `Naslov filma je predug`; nakon toga `Filmovi moraju biti razliciti`. |
| glasaj | Adresa s najmanje 1 bodom; identifikator glasanja i izbor filma. | Dodaje jedan glas odabranom filmu i označava adresu kao onu koja je glasala. | `Glasanje ne postoji`, `Glasanje je zavrseno`, `Nemas pravo glasa`, `Vec si glasao`, `Neispravan izbor filma`. Izbor je 1 ili 2. Provjere redom: postojanje, rok, valjanost izbora, saldo, prethodni glas. |
| dohvatiGlasanje | Svatko; identifikator. | Vraća naslove, rok i brojeve glasova. | Nepostojeći identifikator: `Glasanje ne postoji`. |
| jeGlasao | Svatko; identifikator i adresa. | Vraća podatak je li adresa već glasala. | Nepostojeći identifikator: `Glasanje ne postoji`. |
| brojGlasanja | Svatko; bez ulaza. | Vraća broj stvorenih glasanja. | Nema promjene stanja. |

### Tehnički ugovor podataka

- Adrese su tipa address, statusi tipa bool, naslovi tipa string; iznosi, salda, identifikatori, rokovi, izbor filma i brojevi glasova tipa uint256. Naslijeđena ERC-20 funkcija decimals vraća uint8, a transfer, transferFrom i approve imaju standardni povratni tip bool, iako zabranjeni prijenosi uvijek padaju.
- dodijeliBod i postaviAdministratora ne vraćaju vrijednost; otvoriGlasanje vraća novi identifikator; glasaj ne vraća vrijednost.
- dohvatiGlasanje vraća redom: naslov prvog filma, naslov drugog filma, rok, glasove prvog filma i glasove drugog filma. jeGlasao vraća bool, a brojGlasanja vraća uint256.
- Nema dodatne javne funkcije za izračun pobjednika. Vue učitava vrijeme bloka, rok i brojeve glasova iz istog bloka na Sepoliji: odabire blok i čita stanje s njegovom oznakom (blockTag). Ako dohvat ne uspije, ne prikazuje konačan ishod iz nepotpunih podataka. Lokalni sat nije izvor statusa. Za vrijeme učitanog bloka manje od roka prikazuje „Glasanje u tijeku”, a za vrijeme jednako ili veće od roka „Pobjednik: [naslov]”, „Neriješeno” ili „Nema glasova”. Prikaz je stanje prema učitanom bloku; nakon transakcije ili osvježavanja ponovno se učitava cijeli skup podataka.
- Naslovi se uspoređuju prema cijelom nizu bajtova. „Razmak” ovdje označava običan ASCII razmak 0x20; nema opće Unicode normalizacije. Provjera odbija duljinu 0 ili tekst sastavljen samo od tih razmaka. Duljina veća od 100 bajtova odbija se prije pregledavanja sadržaja, kako bi pregled imao ograničenu duljinu.
- Za otvoriGlasanje nakon provjere administratora provjerava se prvi pa drugi naslov: najprije duljina veća od 100, zatim prazan sadržaj. Potom se uspoređuju naslovi. To određuje poruku ako više uvjeta nije zadovoljeno.
- Konstruktor modula prvo odbija nultu adresu s porukom `Neispravna adresa tokena`, zatim adresu bez koda s porukom `Adresa tokena nije ugovor`. Adresa tokena nakon objave ne može se mijenjati.

### Događaji

| Događaj | Parametri redom | Kada se emitira |
|---|---|---|
| BodDodijeljen | primatelj (address, indexed), administrator (address, indexed) | Jednom za svaku uspješnu dodjelu 1 boda. |
| AdministratorPromijenjen | racun (address, indexed), jeAdmin (bool) | Pri početnom postavljanju objavitelja za administratora i pri svakom uspješnom postavljanju statusa, uključujući isti status. |
| GlasanjeOtvoreno | glasanjeId (uint256, indexed), administrator (address, indexed), film1 (string), film2 (string), rok (uint256) | Pri uspješnom otvaranju glasanja. |
| GlasZabiljezen | glasanjeId (uint256, indexed), glasac (address, indexed), izbor (uint256) | Pri uspješnom glasanju. |

Zadržavaju se naslijeđeni događaji Transfer pri izdavanju boda, Approval pri approve i OwnershipTransferred pri promjeni vlasnika. Ne dodaju se događaji za neuspješne pozive.

## Matrica ovlasti

Oznaka „administrator” odnosi se na trenutačni status u tokenu. Za vlasnika koji je ujedno administrator vrijede i administratorske ovlasti.

| Radnja | Vlasnik | Administrator | Član s bodovima | Posjetitelj bez bodova |
|---|---|---|---|---|
| Dodavanje i uklanjanje administratora | Da | Samo ako je i vlasnik | Samo ako je i vlasnik | Samo ako je i vlasnik |
| Dodjela boda | Samo ako je i administrator | Da | Samo ako je i administrator | Samo ako je i administrator |
| Otvaranje glasanja | Samo ako je i administrator | Da | Samo ako je i administrator | Samo ako je i administrator |
| Glasanje | Ako ima ≥1 bod, nije glasao i rok traje | Ako ima ≥1 bod, nije glasao i rok traje | Ako nije glasao i rok traje | Ne |
| Pregled javnih podataka | Da | Da | Da | Da |
| Prijenos vlasništva | Da | Samo ako je i vlasnik | Samo ako je i vlasnik | Samo ako je i vlasnik |
| Odricanje vlasništva | Ne | Ne | Ne | Ne |
| Prijenos, trošenje i spaljivanje bodova | Ne | Ne | Ne | Ne |
| Izmjena, brisanje ili prijevremeno zatvaranje glasanja | Ne | Ne | Ne | Ne |

## Model podataka na lancu

- Token: metapodaci, vlasnička adresa, administratorske uloge, salda i ukupna količina; naslijeđene ERC-20 dozvole koje ne omogućuju prijenos bodova.
- Modul: adresa tokena, broj glasanja, dva naslova, rok i broj glasova za svaki film u svakom glasanju te evidencija glasanja po adresi.
- Svako glasanje ima zasebnu evidenciju; glas u jednom ne sprječava glas u drugom.
- Podaci, uključujući glasove povezive s adresama, javni su. Ovo nije tajno glasanje.

## Što se NE sprema na blockchain

Aplikacija nema namjenska polja za sljedeće podatke; oni se ne smiju unositi u naslove filmova:

- Imena, prezimena, e-adrese, JMBAG, lozinke, privatni ključevi i fraze za oporavak.
- Popisi stvarnih osoba i njihova fizička prisutnost na projekcijama.
- Filmske datoteke, slike, recenzije i osobni podaci članova.

Naslovi su javni slobodni tekst. Ugovor provjerava duljinu, obične razmake i različitost, ali ne prepoznaje osobne podatke ni tajne u sadržaju. Administrator odgovara za sadržaj; ne postoji tehničko jamstvo da se zabranjen podatak ne može unijeti kroz naslov.

Blockchain adresa nije dokaz jedinstvenog identiteta. Jedna osoba može kontrolirati više adresa i glasati sa svake koja ima bodove. Administrator mora voditi računa kome dodjeljuje bodove; provjera identiteta nije dio aplikacije. Može tijekom otvorenog glasanja dodijeliti prve bodove dodatnim adresama, uključujući adrese koje sam kontrolira, i time utjecati na rezultat. To je prihvaćeno ograničenje povjerenja u administratora, a ne zaštita koju aplikacija pruža.

## Kriteriji prihvaćanja

Kriteriji obuhvaćaju ugovore i prikaz ishoda u Vueu. K28–K30 i K43 provjeravaju se u sučelju; ostalih 48 kriterija pokriveno je automatiziranim testovima ugovora.

### Token i uloge

- **K1:** Zadano token je upravo objavljen, kada se pročitaju metapodaci, tada su naziv Filmski bodovi, oznaka FILM i decimale 0.
- **K2:** Zadano token se objavljuje, kada objava uspije i još nije bilo dodjele boda, tada je objavitelj vlasnik i administrator, totalSupply iznosi 0 i sva salda iznose 0, uključujući saldo objavitelja.
- **K3:** Zadano primatelj ima n bodova i ukupna količina je s, kada administrator jednom dodijeli bod primatelju, tada je saldo n + 1 i ukupna količina s + 1.
- **K4:** Zadano pozivatelj nije administrator, kada pokuša dodijeliti bod, tada poziv pada s porukom `Nisi administrator`, bez promjene salda i ukupne količine.
- **K5:** Zadano adresa nije administrator, kada joj vlasnik dodijeli tu ulogu, tada adresa može dodijeliti bod.
- **K6:** Zadano adresa je administrator, kada joj vlasnik ukloni ulogu pa ona pokuša dodijeliti bod, tada dodjela pada s porukom `Nisi administrator`.
- **K7:** Zadano pozivatelj nije vlasnik, kada pokuša dodati ili ukloniti administratora, tada poziv pada s greškom `OwnableUnauthorizedAccount(pozivatelj)` i uloge ostaju nepromijenjene.
- **K8:** Zadano član ima bod, kada pokuša izravan prijenos drugoj adresi, tada prijenos pada s porukom `Prijenos bodova nije dopusten` i salda ostaju ista.
- **K9:** Zadano član ima bod i drugoj adresi odobri dozvolu za 1 bod, kada druga adresa pokuša prenijeti taj bod funkcijom transferFrom, tada poziv pada s porukom `Prijenos bodova nije dopusten`, a salda i dozvola ostaju isti.
- **K10:** Zadano vlasnik prenosi vlasništvo na drugu nenultu adresu, kada prijenos uspije, tada je druga adresa vlasnik, postojeće administratorske uloge ostaju iste, a bivši vlasnik više ne može upravljati administratorima.
- **K11:** Zadano pozivatelj nije vlasnik, kada pokuša prenijeti vlasništvo, tada poziv pada s greškom `OwnableUnauthorizedAccount(pozivatelj)` i vlasnik ostaje isti.
- **K12:** Zadano pozivatelj je vlasnik, kada pokuša prenijeti vlasništvo na nultu adresu, tada poziv pada s greškom `OwnableInvalidOwner(0x0000000000000000000000000000000000000000)` i vlasnik ostaje isti.
- **K13:** Zadano pozivatelj je vlasnik, kada pozove renounceOwnership, tada poziv pada s porukom `Odricanje vlasnistva nije dopusteno` i vlasnik ostaje isti.
- **K14:** Zadano pozivatelj nije vlasnik, kada pozove renounceOwnership, tada poziv pada s greškom `OwnableUnauthorizedAccount(pozivatelj)`.

### Glasanje

- **K15:** Zadano oba naslova imaju 1–100 bajtova, svaki sadrži barem jedan bajt različit od 0x20 i njihovi nizovi bajtova su različiti, kada administrator otvori glasanje, tada su oba naslova pohranjena, oba broja glasova su 0, broj glasanja raste za 1 i rok je vrijeme bloka stvaranja + 86400 sekundi.
- **K16:** Zadano pozivatelj nije administrator, kada pokuša otvoriti glasanje, tada poziv pada s porukom `Nisi administrator` i broj glasanja se ne mijenja.
- **K17:** Zadano jedan naslov je prazan niz, a drugi prolazi sve pojedinačne provjere naslova, kada administrator pokuša otvoriti glasanje, tada poziv pada s porukom `Naslov filma je prazan`.
- **K18:** Zadano oba naslova pojedinačno imaju 1–100 bajtova i barem jedan bajt različit od 0x20, a njihovi nizovi bajtova su jednaki, kada administrator pokuša otvoriti glasanje, tada poziv pada s porukom `Filmovi moraju biti razliciti`.
- **K19:** Zadano rok glasanja traje, adresa ima najmanje 1 bod i nije glasala, kada glasa za jedan ponuđeni film, tada njegov broj glasova raste za 1, drugi ostaje isti, adresa je evidentirana kao ona koja je glasala, a saldo i ukupna količina bodova ostaju isti.
- **K20:** Zadano adresa ima 0 bodova i nije glasala u aktivnom glasanju, kada pokuša glasati valjanim izborom, tada poziv pada s porukom `Nemas pravo glasa`, bez evidentiranja glasa.
- **K21:** Zadano adresa je već glasala i rok još traje, kada pokuša ponovno glasati za bilo koji film, tada poziv pada s porukom `Vec si glasao` i brojevi glasova ostaju isti.
- **K22:** Zadano rok glasanja je istekao, kada adresa s bodovima koja nije glasala pokuša glasati valjanim izborom, tada poziv pada s porukom `Glasanje je zavrseno`, uključujući vrijeme bloka točno jednako roku.
- **K23:** Zadano identifikator glasanja ne postoji, kada netko pokuša glasati ili dohvatiti to glasanje odnosno njegovu evidenciju glasanja, tada poziv pada s porukom `Glasanje ne postoji`.
- **K24:** Zadano aktivno glasanje i adresa s bodovima koja nije glasala, kada pošalje izbor izvan dva ponuđena filma, tada poziv pada s porukom `Neispravan izbor filma` i glas nije evidentiran. Valjani izbori su samo 1 i 2; 0 i svaki broj veći od 2 odbijaju se.
- **K25:** Zadano glasanje je otvoreno dok adresa ima 0 bodova, kada administrator toj adresi dodijeli prvi bod, tada adresa može uspješno glasati prije isteka roka.
- **K26:** Zadano dva glasanja su aktivna, kada ista adresa s bodovima glasa jednom u svakome, tada oba glasa uspiju, a evidencije i rezultati ostaju odvojeni.
- **K27:** Zadano glasanje postoji, kada adresa bez bodova pročita njegove podatke, tada može vidjeti naslove, rok i trenutačne brojeve glasova bez promjene stanja.
- **K28:** Zadano Vue je iz istog bloka učitao vrijeme bloka, rok i brojeve glasova, vrijeme tog bloka je jednako ili veće od roka i jedan film ima više glasova, kada se prikaže konačan ishod, tada je taj film pobjednik. Vue prikazuje `Pobjednik: [naslov]` s naslovom tog filma.
- **K29:** Zadano Vue je iz istog bloka učitao vrijeme bloka, rok i brojeve glasova, vrijeme tog bloka je jednako ili veće od roka i filmovi imaju jednak pozitivan broj glasova, kada se prikaže konačan ishod, tada Vue prikazuje `Neriješeno`.
- **K30:** Zadano Vue je iz istog bloka učitao vrijeme bloka, rok i brojeve glasova, vrijeme tog bloka je jednako ili veće od roka i nema ijednog glasa, kada se prikaže konačan ishod, tada Vue prikazuje `Nema glasova`.
- **K31:** Zadano administratoru je uklonjena uloga nakon stvaranja modula, kada pokuša otvoriti novo glasanje, tada poziv pada s porukom `Nisi administrator`; postojeća glasanja ostaju dostupna.


### Rubni slučajevi i događaji

- **K32:** Zadano pozivatelj je administrator, kada pokuša dodijeliti bod nultoj adresi, tada poziv pada s porukom `Neispravna adresa`, bez promjene ukupne količine.
- **K33:** Zadano pozivatelj je vlasnik, kada pokuša postaviti bilo koji administratorski status nultoj adresi, tada poziv pada s porukom `Neispravna adresa`.
- **K34:** Zadano vlasnik je i administrator, kada ukloni vlastitu administratorsku ulogu, tada ostaje vlasnik i može si ponovno dodijeliti ulogu, ali bez nje ne može dodjeljivati bodove ni otvarati glasanja; ti pozivi padaju s porukom `Nisi administrator`.
- **K35:** Zadano adresa već ima zadani administratorski status, kada vlasnik ponovno postavi isti status, tada poziv uspije, status ostaje isti i emitira se AdministratorPromijenjen s tom adresom i statusom.
- **K36:** Zadano objavljuje se modul, kada se kao token preda nulta adresa, tada objava pada s porukom `Neispravna adresa tokena`.
- **K37:** Zadano nenulta adresa nema kod ugovora, kada se preda konstruktoru modula, tada objava pada s porukom `Adresa tokena nije ugovor`.
- **K38:** Zadano objavljen je naš token, kada se njegova adresa preda konstruktoru modula, tada objava modula uspije i modul koristi taj token za provjere administratorske uloge i salda.
- **K39:** Zadano član ima bodove, kada postavi dozvolu drugoj nenultoj adresi na 1 bod pa na 0 bodova, tada allowance vraća 1 pa 0 i salda se ne mijenjaju; approve nultoj adresi pada s greškom `ERC20InvalidSpender(0x0000000000000000000000000000000000000000)`.
- **K40:** Zadano proizvoljna salda i dozvole, kada se transfer ili transferFrom pozove s iznosom 0, prijenosom samome sebi, bez dozvole ili s nultom adresom, tada svaki poziv pada s porukom `Prijenos bodova nije dopusten`, bez promjene salda, ukupne količine i dozvola.
- **K41:** Zadano drugi naslov je valjan, kada administrator prvi naslov postavi na 101 bajt ili na 100 bajtova, tada se 101 bajt odbija s porukom `Naslov filma je predug`, a 100 bajtova prihvaća ako naslov nije samo razmak i razlikuje se od drugog. Isto vrijedi uz zamijenjene naslove; duljina se mjeri UTF-8 bajtovima, uključujući višebajtna slova.
- **K42:** Zadano jedan naslov ima 1–100 običnih ASCII razmaka, a drugi prolazi sve pojedinačne provjere naslova, kada administrator pokuša otvoriti glasanje, tada poziv pada s porukom `Naslov filma je prazan`; naslov od 101 razmaka uz drugi valjan naslov pada s porukom `Naslov filma je predug`. Za različite naslove `Alien` i `alien`, odnosno `Alien` i ` Alien`, glasanje uspije jer nema normalizacije.
- **K43:** Zadano Vue je iz istog bloka učitao vrijeme bloka, rok i brojeve glasova te vrijeme tog bloka nije doseglo rok, kada prikaže glasanje, tada prikazuje `Glasanje u tijeku` i brojeve glasova iz tog bloka, bez konačnog pobjednika. Pomicanje lokalnog sata unaprijed ili unatrag ne mijenja status za iste učitane podatke.
- **K44:** Zadano još nema glasanja, kada administrator otvori dva glasanja, tada su identifikatori 1 i 2, brojGlasanja vraća 2, a identifikatori 0 i 3 odbijaju se s porukom `Glasanje ne postoji` pri dohvaćanju, provjeri jeGlasao i glasanju.
- **K45:** Zadano adresa ima više od jednog boda, kada glasa u aktivnom glasanju u kojem još nije glasala, tada dodaje točno jedan glas; zadano vrijeme bloka je jednu sekundu prije roka, kada valjano glasa, tada glas uspije.
- **K46:** Zadano administrator dodjeljuje bod valjanoj adresi, kada dodjela uspije, tada se emitiraju BodDodijeljen s primateljem i administratorom te Transfer od nulte adrese primatelju za iznos 1.
- **K47:** Zadano objavljuje se token ili vlasnik postavlja administratorski status valjanoj adresi, kada radnja uspije, tada se emitira AdministratorPromijenjen s odgovarajućom adresom i statusom.
- **K48:** Zadano administrator otvara valjano glasanje, kada otvaranje uspije, tada se emitira GlasanjeOtvoreno s novim identifikatorom, administratorom, naslovima i rokom.
- **K49:** Zadano član valjano glasa, kada glasanje uspije, tada se emitira GlasZabiljezen s identifikatorom glasanja, adresom glasača i izborom 1 ili 2.

- **K50:** Zadano poziv za glasaj krši više uvjeta, kada se izvrši, tada vraća prvu grešku redom postojanje → rok → izbor → saldo → prethodni glas. Obvezni primjeri: nepostojeći identifikator uz izbor 0 i saldo 0 vraća `Glasanje ne postoji`; postojeće završeno glasanje uz izbor 0 i saldo 0 vraća `Glasanje je zavrseno`; postojeće aktivno glasanje uz izbor 0 i saldo 0 vraća `Neispravan izbor filma`. Nema promjene stanja ni potvrđenih događaja tog poziva.
- **K51:** Zadano poziv za otvoriGlasanje krši više uvjeta, kada se izvrši, tada vraća prvu grešku redom administrator → prvi naslov (duljina pa sadržaj) → drugi naslov (duljina pa sadržaj) → različitost. Obvezni primjeri: neadministrator s dva prazna naslova vraća `Nisi administrator`; administrator s prvim praznim naslovom i drugim od 101 bajta vraća `Naslov filma je prazan`; administrator s dva jednaka naslova od 101 bajta vraća `Naslov filma je predug`. Broj glasanja ostaje isti i nema potvrđenih događaja tog poziva.
- **K52:** Zadano pozivatelj nema potrebnu ulogu i kao primatelja odnosno administratorsku adresu zada nultu adresu, kada pozove dodijeliBod odnosno postaviAdministratora, tada prva funkcija vraća `Nisi administrator`, a druga `OwnableUnauthorizedAccount(pozivatelj)`, prije provjere nulte adrese, bez promjene stanja i potvrđenih događaja tog poziva.

## Izvan opsega

- Kupnja tokena, slanje ETH-a, nagrade, trgovina, NFT iskaznice i DeFi.
- Registracija korisničkim imenom i lozinkom, provjera stvarnog identiteta i jamstvo jedan glas po osobi.
- Automatska potvrda fizičkog dolaska i sprječavanje dvostruke dodjele za isti dolazak.
- Trošenje, spaljivanje, oduzimanje i prijenos bodova.
- Izmjena glasa, izmjena i brisanje glasanja, prijevremeno zatvaranje i automatsko ponovno glasanje.
- Oporavak izgubljenog vlasničkog pristupa, proxyji i nadogradnja ugovora.

## Otvorena pitanja

Poslovne odluke O1–O7 zatvorene su razgovorom: nulte adrese i adrese bez ugovora se odbijaju; ponovljeno postavljanje uloge i uklanjanje vlastite administratorske uloge su dopušteni; prijenosi su zabranjeni uz standardne dozvole; naslovi su ograničeni na 100 bajtova; identifikatori počinju od 1 i izbori su 1 ili 2; točno na roku glasanje je zatvoreno; ishod prikazuje Vue; funkcije i događaji opisani su iznad.

Neovisna kritika obrađena je uz korisnikovu potvrdu: prihvaćene su dopune za naslove, vrijeme prikaza, početnu količinu, prioritet grešaka i granice zaštite osobnih podataka. Odbijen je dodatni kriterij iz petog nalaza jer ponavlja K25 i postojeća ograničenja; sam rizik ostaje izričito prihvaćen. Odluke su zabilježene u docs/DNEVNIK.md. Trenutačno nema otvorenih poslovnih pitanja; ako se pri izradi sučelja pokaže nedorečenost, prvo se dopunjava ovaj dokument.

## Sljedivost

Sučelja su definirana u contracts/IFilmskiKlub.sol: IFilmskiKlubToken i IFilmskiKlubModul. ERC-20 metapodaci, standardne funkcije i događaji nasljeđuju se iz OpenZeppelin IERC20Metadata/IERC20 kako se isti potpisi i događaji ne bi nepotrebno ponovno deklarirali. Događaj OwnershipTransferred osigurava Ownable u implementaciji tokena; u sučelju je dokumentiran uz prijenos vlasništva, bez ponovne deklaracije koja bi se sukobila s Ownable.

Konstruktori nisu dio Solidity interfacea. Zato su početno stanje tokena i provjera adrese tokena zasebni retci. Kriteriji ishoda Vuea vezani su uz dohvatiGlasanje i vrijeme bloka, ali provjeravaju se u sučelju aplikacije. Sučelja je korisnik uspješno kompajlirao u Remixu s verzijom 0.8.24. Token i sučelja kompajlirani su i u Hardhatu s istom verzijom; 26 testova tokena prolazi. Hardhat i testovi tokena pripremljeni su ranije, uz odobrenje korisnika, radi zahtjeva za testiranjem novih funkcija. U etapi 4 implementiran je i modul: prolazi ukupno 54 testa, od čega 26 za token i 28 za modul. K34 je sada provjeren u oba ugovora. K28–K30 i K43 provjereni su testovima frontend/test/glasanje.test.js; kroz MetaMask potvrđene su dodjela boda, otvaranje glasanja The Matrix / Seven i glas za The Matrix; potvrđena je i poruka odbijanja računa bez bodova.

| Sučelje / funkcija ili ponašanje | Kriteriji | Test / provjera |
|---|---|---|
| Konstruktor tokena | K1, K2, K47 | test/FilmskiBodovi.test.ts |
| Token: name, symbol, decimals | K1 | test/FilmskiBodovi.test.ts |
| Token: balanceOf, totalSupply | K2, K3, K19, K25, K45 | test/FilmskiBodovi.test.ts i test/FilmskiKlubModul.test.ts |
| Token: dodijeliBod | K3, K4, K6, K32, K34, K46, K52 | test/FilmskiBodovi.test.ts |
| Token: postaviAdministratora | K5, K6, K7, K33, K34, K35, K47, K52 | test/FilmskiBodovi.test.ts |
| Token: jeAdministrator | K2, K5, K6, K7, K31, K34, K35 | test/FilmskiBodovi.test.ts i test/FilmskiKlubModul.test.ts |
| Token: transfer | K8, K40 | test/FilmskiBodovi.test.ts |
| Token: transferFrom | K9, K40 | test/FilmskiBodovi.test.ts |
| Token: approve, allowance | K9, K39, K40 | test/FilmskiBodovi.test.ts |
| Token: owner | K2, K10, K11, K12, K13, K14 | test/FilmskiBodovi.test.ts |
| Token: transferOwnership | K10, K11, K12 | test/FilmskiBodovi.test.ts |
| Token: renounceOwnership | K13, K14 | test/FilmskiBodovi.test.ts |
| Konstruktor modula | K36, K37, K38 | test/FilmskiKlubModul.test.ts |
| Modul: otvoriGlasanje | K15, K16, K17, K18, K26, K31, K34, K41, K42, K44, K48, K51 | test/FilmskiKlubModul.test.ts |
| Modul: glasaj | K19, K20, K21, K22, K23, K24, K25, K26, K44, K45, K49, K50 | test/FilmskiKlubModul.test.ts |
| Modul: dohvatiGlasanje | K15, K19, K23, K26, K27, K28, K29, K30, K41, K42, K43, K44, K45 | test/FilmskiKlubModul.test.ts |
| Modul: jeGlasao | K19, K20, K21, K23, K24, K26, K44 | test/FilmskiKlubModul.test.ts |
| Modul: brojGlasanja | K15, K16, K26, K44, K51 | test/FilmskiKlubModul.test.ts |
| Vue: ishod iz dohvatiGlasanje i vremena istog bloka | K28, K29, K30, K43 | frontend/test/glasanje.test.js; ručni scenariji i hashovi u DNEVNIK.md |
| BodDodijeljen i Transfer pri dodjeli | K46 | test/FilmskiBodovi.test.ts |
| AdministratorPromijenjen | K35, K47 | test/FilmskiBodovi.test.ts |
| GlasanjeOtvoreno | K48 | test/FilmskiKlubModul.test.ts |
| GlasZabiljezen | K49 | test/FilmskiKlubModul.test.ts |
| Approval i OwnershipTransferred iz standardnih ugovora | K39, K10 | test/FilmskiBodovi.test.ts |


### Kriterij → naziv testa tokena

Datoteka: test/FilmskiBodovi.test.ts. Provjereno lokalno: 26 prolaznih testova. Kriteriji modula provjereni su zasebnim testovima navedenima ispod; logika ishoda Vuea provjerena je testovima navedenima na kraju dokumenta. Ponavljanje true/false odnosi se na zasebne testove obaju statusa.

| Kriterij | Naziv testa |
|---|---|
| K1 | K1: naziv, oznaka i nula decimala |
| K2 | K2: objavitelj je vlasnik i administrator, pocetna kolicina je nula |
| K3 | K3: svaka dodjela povecava saldo i ukupnu kolicinu tocno za 1 |
| K4 | K4: clan bez administratorske uloge ne moze izdati bod |
| K5 | K5: vlasnik ovlasti administratora koji zatim dodijeli bod |
| K6 | K6: uklonjeni administrator vise ne moze dodjeljivati bodove |
| K7 | K7: administrator bez vlasnistva ne moze postaviti status true |
| K7 | K7: administrator bez vlasnistva ne moze postaviti status false |
| K8 | K8: clan ne moze prenijeti svoj bod drugome |
| K9 | K9: transferFrom je zabranjen i uz dozvolu; dozvola ostaje ista |
| K10 | K10: promjena vlasnika ne mijenja administratorske uloge |
| K11 | K11: neovlasteni poziv ne mijenja vlasnika |
| K12 | K12: vlasnistvo se ne prenosi na nultu adresu |
| K13 | K13: vlasnik se ne moze odreci vlasnistva |
| K14 | K14: nevlasnik dobiva standardnu gresku pri odricanju |
| K32 | K32: dodjela nultoj adresi ne povecava ukupnu kolicinu |
| K33 | K33: nulta adresa ne moze dobiti administratorski status true |
| K33 | K33: nulta adresa ne moze dobiti administratorski status false |
| K34 | K34: vlasnik ukloni i vrati vlastitu administratorsku ulogu |
| K35 | K35: ponovljeno postavljanje statusa true uspije i emitira dogadaj |
| K35 | K35: ponovljeno postavljanje statusa false uspije i emitira dogadaj |
| K39 | K39: approve postavlja i ukida dozvolu bez promjene salda |
| K40 | K40: rubni prijenosi uvijek vracaju zabranu i ne mijenjaju stanje |
| K46 | K46: dodjela emitira dogadaj s primateljem i administratorom te Transfer |
| K47 | K47: pocetna uloga i promjena uloge emitiraju dogadaj |
| K52 | K52: provjera ovlasti prethodi provjeri nulte adrese |

### Kriterij → naziv testa modula

Datoteka: test/FilmskiKlubModul.test.ts. Provjereno lokalno: 28 prolaznih testova modula, uz 26 postojećih testova tokena (54 ukupno). K28, K29, K30 i K43 vezani su za prikaz Vuea i pokriveni zasebnim testovima ispod.

| Kriterij | Naziv testa |
|---|---|
| K15 | K15: otvaranje sprema filmove, nula glasova i rok 86400 sekundi |
| K16 | K16: clan bez administratorske uloge ne moze otvoriti glasanje |
| K17 | K17: prazan prvi ili drugi naslov odbija se |
| K18 | K18: dva jednaka valjana naslova nisu dopustena |
| K19 | K19: izbor 1 dodaje jedan glas bez trosenja bodova |
| K19 | K19: izbor 2 dodaje jedan glas bez trosenja bodova |
| K20 | K20: adresa bez boda nema pravo glasa |
| K21 | K21: nije dopusteno ponoviti ni promijeniti glas |
| K22 | K22: glasanje tocno na roku plus 0 sekundi nije dopusteno |
| K22 | K22: glasanje tocno na roku plus 1 sekundi nije dopusteno |
| K23 | K23: nepostojeci identifikator odbija se u sve tri funkcije |
| K24 | K24: izbor 0, 3 i najveci uint256 ne biljeze glas |
| K25 | K25: prvi bod dobiven tijekom glasanja daje pravo glasa |
| K26 | K26: paralelna glasanja imaju odvojene glasove i evidenciju |
| K27 | K27: posjetitelj bez bodova cita prijedloge, rezultate i evidenciju |
| K31 | K31: uklanjanje administratora odmah vrijedi i za modul |
| K34 | K34: vlasnik bez administratorske uloge ne moze otvoriti glasanje |
| K36 | K36: konstruktor odbija nultu adresu tokena |
| K37 | K37: konstruktor odbija adresu bez koda |
| K38 | K38: modul koristi saldo i administratore predanog tokena |
| K41 | K41: oba naslova prihvacaju 100 a odbijaju 101 UTF-8 bajt |
| K42 | K42: razmaci se odbijaju bez normalizacije valjanih naslova |
| K44 | K44: identifikatori su 1 i 2, a 0 i 3 ne postoje |
| K45 | K45: vise bodova daje samo jedan glas, ukljucujuci sekundu prije roka |
| K48 | K48: otvaranje emitira identifikator, administratora, naslove i rok |
| K49 | K49: glas emitira identifikator, glasaca i izbor |
| K50 | K50: glasaj provjerava postojanje, rok, izbor, saldo i prethodni glas |
| K51 | K51: otvaranje provjerava ovlasti, prvi naslov, drugi naslov i razlicitost |

### Kriterij → naziv frontend testa

Datoteka: frontend/test/glasanje.test.js; svih 10 testova prolazi. Ovi testovi provjeravaju logiku prikaza i poruke grešaka. Dohvat iz istog bloka implementiran je u frontend/src/stores/klub.js; ručno su potvrđene tri uspješne transakcije kroz MetaMask i prikaz poruke `Nemas pravo glasa`. Rezultati i hashovi nalaze se u DNEVNIK.md.

| Kriterij | Naziv testa |
|---|---|
| K28 | K28: prvi film s vise glasova je pobjednik |
| K28 | K28: drugi film s vise glasova je pobjednik |
| K28 | K28: tocno na roku prikazuje se konacan ishod |
| K29 | K29: jednaki pozitivni brojevi glasova daju nerijesen ishod |
| K30 | K30: nula glasova za oba filma znaci da nema glasova |
| K43 | K43: prije roka nema konacnog pobjednika ni uz prednost jednog filma |
| K43 | K43: pomicanje lokalnog sata ne mijenja ishod istog bloka |

Preostala tri frontend testa provjeravaju prikaz razloga odbijanja iz ugovora, odbijanje potpisa u MetaMasku i grešku RPC čvora.
