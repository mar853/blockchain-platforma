# Filmski klub

Autor: Bit će upisano na kraju razvoja

JMBAG: Bit će upisano na kraju razvoja

Oblik: Online

Aplikacija filmskog kluba članovima dodjeljuje neprenosive bodove FILM za dolazak na projekcije. Administrator otvara glasanje između dva filma koje traje 24 sata. Adresa s najmanje jednim bodom može glasati jednom u svakom glasanju, bez trošenja bodova. Vue sučelje prikazuje javne rezultate i omogućuje povezivanje MetaMaska za transakcije na Sepoliji.

## Razvojna okolina

Potvrđeni ispisi naredbi:

```text
$ node -v
v22.22.1

$ git --version
git version 2.53.0
```

Instalirana je VS Code ekstenzija Vue - Official.

## Objava na Sepoliji

- Token Filmski bodovi: [0xe22b7436B34C083353Cf705688393F9e691bf71d](https://sepolia.etherscan.io/address/0xe22b7436B34C083353Cf705688393F9e691bf71d).
- Transakcija objave tokena: [0x92cd79f3dfcc395d64e27f632b80f26724a888316574a9e5c4c8322abeb54c0e](https://sepolia.etherscan.io/tx/0x92cd79f3dfcc395d64e27f632b80f26724a888316574a9e5c4c8322abeb54c0e).
- Modul glasanja: [0xE81932f5426118Af017bd48af121F37543e0ecea](https://sepolia.etherscan.io/address/0xE81932f5426118Af017bd48af121F37543e0ecea).
- Transakcija objave modula: [0xd74b94ce57225272a10ad16883fb32d43fd4d6ef7d8298a8f35981f9185c5086](https://sepolia.etherscan.io/tx/0xd74b94ce57225272a10ad16883fb32d43fd4d6ef7d8298a8f35981f9185c5086).


### Transakcije iz Vue sučelja

- Dodjela 1 FILM kroz Vue: [0xd670d4e830babcf4446ebd0bdf3ea63249ce869ec6de3e2cbfb43ffec1d122fe](https://sepolia.etherscan.io/tx/0xd670d4e830babcf4446ebd0bdf3ea63249ce869ec6de3e2cbfb43ffec1d122fe).
- Otvaranje glasanja The Matrix / Seven kroz Vue: [0xc2f1774a6830eac94a8df9ac454a69871d6a496388493e42a7ecd7c57f53c6ea](https://sepolia.etherscan.io/tx/0xc2f1774a6830eac94a8df9ac454a69871d6a496388493e42a7ecd7c57f53c6ea).
- Glas za The Matrix kroz Vue: [0x7a94238e35f1b3c0c9b58fcc6fdeb538edff0247b623669f6823796fe99f39cc](https://sepolia.etherscan.io/tx/0x7a94238e35f1b3c0c9b58fcc6fdeb538edff0247b623669f6823796fe99f39cc).

## Pokretanje sučelja

Potreban je Node.js 22.12 ili noviji iz grane 22, odnosno podržana grana 24. U terminalu iz korijena projekta:

```bash
cd frontend
npm install
npm run dev
```

Otvori lokalnu adresu koju Vite ispiše, obično http://localhost:5173, u pregledniku u kojem je instaliran MetaMask. Za potpisivanje odaberi Sepoliju i račun s testnim ETH-om. Javni pregled glasanja radi bez povezivanja novčanika preko javnog RPC čvora. Ako RPC nije dostupan, prikazuje se greška i možeš osvježiti podatke.

U izborniku Glasanja nalaze se saldo i izbor filmova. U Upravljanju administrator dodjeljuje bodove i otvara glasanja; vlasnik upravlja administratorskim ulogama. Povezivanje računa ne dodjeljuje automatski bodove. Prije glasanja administrator mora dodijeliti barem jedan bod adresi člana.

Adrese ugovora i ABI nalaze se u frontend/src/contracts/. ABI je izdvojen iz Hardhat artefakata ugovora kompajliranih s verzijom 0.8.24. Ovisnosti su zaključane zasebnim package-lock.json datotekama za ugovore i frontend.

## Provjere

Testovi pametnih ugovora, iz korijena projekta:

```bash
npm install
npm test
```

Frontend testovi i produkcijski build, iz frontend/:

```bash
npm test
npm run build
```

Lokalno je provjereno 54 testa ugovora i 10 frontend testova, uključujući kriterije K28–K30 i K43. U ovom ograničenom okruženju pojedinačni frontend testovi provjereni su i naredbom `node --test --experimental-test-isolation=none --test-reporter=spec test/glasanje.test.js`. Kroz Vue su provjereni uspješna dodjela boda, otvaranje glasanja i glas za The Matrix; poveznice su navedene iznad. S drugog računa bez FILM bodova provjereno je odbijanje glasanja s porukom `Nemas pravo glasa`; [snimka rezultata](docs/slike/E5-odbijeno-glasanje.png).

## Refleksija

Tijekom projekta naučio sam povezati specifikaciju, pametne ugovore, testove i Vue sučelje. Jasnije razlikujem adresu ugovora od hasha transakcije te čitanje stanja od poziva koji zahtijeva potpis i mrežnu naknadu. Posebno mi je pomoglo isprobavanje uspješnog glasanja i odbijanja računa bez bodova.

AI mi je pomogao pri razradi ideje, pisanju koda i testova, ali je pri prvom pisanju tokena pogrešno naveo override oznake. Kompajler je otkrio pogreške, a nakon ispravka testovi su potvrdili ponašanje. Sljedeći put ranije bih prolazio funkciju po funkciju zajedno s pripadajućim kriterijem i testom te češće zapisivao rezultate provjera odmah nakon izvršavanja.
