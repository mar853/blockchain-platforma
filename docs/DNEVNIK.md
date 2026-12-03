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
