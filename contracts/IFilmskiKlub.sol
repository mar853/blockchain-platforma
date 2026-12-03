// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20Metadata} from "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";

/// @notice Token bodova filmskog kluba; implementacija dolazi u sljedecem koraku.
/// @dev Naslijedeni ERC-20 potpisi i dogadaji dolaze iz IERC20Metadata i IERC20.
/// name, symbol, decimals: svi; SPEC: K1.
/// balanceOf, totalSupply: svi; SPEC: K2, K3, K19, K25, K45.
/// approve, allowance: svi za vlastite dozvole / javno citanje; SPEC: K9, K39.
/// transfer, transferFrom: nitko ne smije prenijeti bodove; SPEC: K8, K9, K40.
/// Transfer: SPEC: K46; Approval: SPEC: K39.
interface IFilmskiKlubToken is IERC20Metadata {
    event BodDodijeljen(address indexed primatelj, address indexed administrator);
    event AdministratorPromijenjen(address indexed racun, bool jeAdmin);

    /// @notice Samo administrator; dodjela tocno jednog boda. SPEC: K3, K4, K6, K32, K34, K46, K52.
    function dodijeliBod(address primatelj) external;

    /// @notice Samo vlasnik; postavlja ili uklanja ulogu. SPEC: K5, K6, K7, K33, K34, K35, K47, K52.
    function postaviAdministratora(address racun, bool jeAdmin) external;

    /// @notice Svi; cita trenutan status. SPEC: K2, K5, K6, K7, K31, K34, K35.
    function jeAdministrator(address racun) external view returns (bool);

    /// @notice Svi; cita vlasnicku adresu. SPEC: K2, K10, K11, K12, K13, K14.
    function owner() external view returns (address);

    /// @notice Samo vlasnik; ne mijenja administratorske uloge. SPEC: K10, K11, K12.
    /// @dev OwnershipTransferred emitira naslijedeni OpenZeppelin Ownable.
    function transferOwnership(address noviVlasnik) external;

    /// @notice Nitko se ne moze odreci vlasnistva. SPEC: K13, K14.
    function renounceOwnership() external;
}

/// @notice Modul glasanja; potpisi bez implementacije i provjera ovlasti.
interface IFilmskiKlubModul {
    event GlasanjeOtvoreno(
        uint256 indexed glasanjeId,
        address indexed administrator,
        string film1,
        string film2,
        uint256 rok
    );

    event GlasZabiljezen(
        uint256 indexed glasanjeId,
        address indexed glasac,
        uint256 izbor
    );

    /// @notice Samo administrator tokena; otvara glasanje. SPEC: K15, K16, K17, K18, K26, K31, K34, K41, K42, K44, K48, K51.
    function otvoriGlasanje(string calldata film1, string calldata film2)
        external
        returns (uint256 glasanjeId);

    /// @notice Adresa s bodom, bez prethodnog glasa i prije roka. SPEC: K19, K20, K21, K22, K23, K24, K25, K26, K44, K45, K49, K50.
    function glasaj(uint256 glasanjeId, uint256 izbor) external;

    /// @notice Svi; javni podaci potrebni i za Vue ishod. SPEC: K15, K19, K23, K26, K27, K28, K29, K30, K41, K42, K43, K44, K45.
    function dohvatiGlasanje(uint256 glasanjeId)
        external
        view
        returns (
            string memory film1,
            string memory film2,
            uint256 rok,
            uint256 glasovi1,
            uint256 glasovi2
        );

    /// @notice Svi; cita evidenciju odvojenu za svako glasanje. SPEC: K19, K20, K21, K23, K24, K26, K44.
    function jeGlasao(uint256 glasanjeId, address racun) external view returns (bool);

    /// @notice Svi; cita broj otvorenih glasanja. SPEC: K15, K16, K26, K44, K51.
    function brojGlasanja() external view returns (uint256);
}
