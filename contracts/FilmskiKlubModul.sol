// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IFilmskiKlubToken, IFilmskiKlubModul} from "./IFilmskiKlub.sol";

contract FilmskiKlubModul is IFilmskiKlubModul {
    struct Glasanje {
        string film1;
        string film2;
        uint256 rok;
        uint256 glasovi1;
        uint256 glasovi2;
    }

    IFilmskiKlubToken private immutable token;
    mapping(uint256 => Glasanje) private glasanja;
    mapping(uint256 => mapping(address => bool)) private glasali;

    // Svi mogu citati broj; identifikatori pocinju od 1. SPEC: K15, K16, K44, K51.
    uint256 public override brojGlasanja;

    // SPEC: K36, K37, K38. Adresa ostaje nepromjenjiva nakon objave.
    constructor(address adresaTokena) {
        require(adresaTokena != address(0), "Neispravna adresa tokena");
        require(adresaTokena.code.length > 0, "Adresa tokena nije ugovor");
        token = IFilmskiKlubToken(adresaTokena);
    }

    // Samo trenutni administrator tokena. SPEC: K15-K18, K26, K31, K34, K41, K42, K44, K48, K51.
    function otvoriGlasanje(string calldata film1, string calldata film2)
        external
        override
        returns (uint256 glasanjeId)
    {
        require(token.jeAdministrator(msg.sender), "Nisi administrator");
        provjeriNaslov(film1);
        provjeriNaslov(film2);
        require(keccak256(bytes(film1)) != keccak256(bytes(film2)), "Filmovi moraju biti razliciti");

        glasanjeId = ++brojGlasanja;
        uint256 rok = block.timestamp + 24 hours;
        glasanja[glasanjeId] = Glasanje(film1, film2, rok, 0, 0);
        emit GlasanjeOtvoreno(glasanjeId, msg.sender, film1, film2, rok);
    }

    // Clan s bodom, jednom po glasanju i prije roka. SPEC: K19-K26, K44, K45, K49, K50.
    function glasaj(uint256 glasanjeId, uint256 izbor) external override {
        Glasanje storage glasanje = postojeceGlasanje(glasanjeId);
        require(block.timestamp < glasanje.rok, "Glasanje je zavrseno");
        require(izbor == 1 || izbor == 2, "Neispravan izbor filma");
        require(token.balanceOf(msg.sender) >= 1, "Nemas pravo glasa");
        require(!glasali[glasanjeId][msg.sender], "Vec si glasao");

        glasali[glasanjeId][msg.sender] = true;
        if (izbor == 1) {
            glasanje.glasovi1 += 1;
        } else {
            glasanje.glasovi2 += 1;
        }
        emit GlasZabiljezen(glasanjeId, msg.sender, izbor);
    }

    // Svi; bez provjere salda. SPEC: K15, K19, K23, K26, K27, K28-K30, K41-K45.
    function dohvatiGlasanje(uint256 glasanjeId)
        external
        view
        override
        returns (
            string memory film1,
            string memory film2,
            uint256 rok,
            uint256 glasovi1,
            uint256 glasovi2
        )
    {
        Glasanje storage glasanje = postojeceGlasanje(glasanjeId);
        return (glasanje.film1, glasanje.film2, glasanje.rok, glasanje.glasovi1, glasanje.glasovi2);
    }

    // Svi; odvojena evidencija za svako glasanje. SPEC: K19-K21, K23, K24, K26, K44.
    function jeGlasao(uint256 glasanjeId, address racun) external view override returns (bool) {
        postojeceGlasanje(glasanjeId);
        return glasali[glasanjeId][racun];
    }

    // Zajednicka provjera identifikatora, ukljucujuci 0. SPEC: K23, K44, K50.
    function postojeceGlasanje(uint256 glasanjeId) private view returns (Glasanje storage) {
        require(glasanjeId >= 1 && glasanjeId <= brojGlasanja, "Glasanje ne postoji");
        return glasanja[glasanjeId];
    }

    // Najvise 100 iteracija; nema normalizacije teksta. SPEC: K17, K18, K41, K42, K51.
    function provjeriNaslov(string calldata naslov) private pure {
        bytes calldata sadrzaj = bytes(naslov);
        require(sadrzaj.length <= 100, "Naslov filma je predug");
        for (uint256 i = 0; i < sadrzaj.length; i++) {
            if (sadrzaj[i] != 0x20) return;
        }
        revert("Naslov filma je prazan");
    }
}
