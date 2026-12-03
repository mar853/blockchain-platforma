// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {IERC20Metadata} from "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {IFilmskiKlubToken} from "./IFilmskiKlub.sol";

contract FilmskiBodovi is ERC20, Ownable, IFilmskiKlubToken {
    // Svi mogu citati status; mijenja ga samo vlasnik. SPEC: K2, K5, K6, K7, K34, K35.
    mapping(address => bool) public override jeAdministrator;

    // SPEC: K1, K2, K47. Nema pocetne dodjele bodova.
    constructor() ERC20("Filmski bodovi", "FILM") Ownable(msg.sender) {
        jeAdministrator[msg.sender] = true;
        emit AdministratorPromijenjen(msg.sender, true);
    }

    // Svi mogu citati; bodovi nemaju decimalna mjesta. SPEC: K1.
    function decimals() public pure override(ERC20, IERC20Metadata) returns (uint8) {
        return 0;
    }

    // Samo administrator. SPEC: K3, K4, K6, K32, K34, K46, K52.
    function dodijeliBod(address primatelj) external override {
        require(jeAdministrator[msg.sender], "Nisi administrator");
        require(primatelj != address(0), "Neispravna adresa");

        _mint(primatelj, 1);
        emit BodDodijeljen(primatelj, msg.sender);
    }

    // Samo vlasnik. SPEC: K5, K6, K7, K33, K34, K35, K47, K52.
    function postaviAdministratora(address racun, bool jeAdmin) external override onlyOwner {
        require(racun != address(0), "Neispravna adresa");

        jeAdministrator[racun] = jeAdmin;
        emit AdministratorPromijenjen(racun, jeAdmin);
    }

    // Nitko ne moze prenositi bodove, cak ni iznos 0. SPEC: K8, K40.
    function transfer(address, uint256) public pure override(ERC20, IERC20) returns (bool) {
        revert("Prijenos bodova nije dopusten");
    }

    // Zabrana vrijedi i uz postojecu dozvolu; dozvola se ne trosi. SPEC: K9, K40.
    function transferFrom(address, address, uint256) public pure override(ERC20, IERC20) returns (bool) {
        revert("Prijenos bodova nije dopusten");
    }

    // Svi mogu citati vlasnika; razrjesava nasljedivanje sucelja i Ownable. SPEC: K2, K10-K14.
    function owner() public view override(Ownable, IFilmskiKlubToken) returns (address) {
        return super.owner();
    }

    // Samo vlasnik; standardna provjera i dogadaj iz Ownable. SPEC: K10, K11, K12.
    function transferOwnership(address noviVlasnik)
        public
        override(Ownable, IFilmskiKlubToken)
    {
        super.transferOwnership(noviVlasnik);
    }

    // Vlasnik dobiva poruku zabrane, ostali standardnu gresku ovlasti. SPEC: K13, K14.
    function renounceOwnership() public view override(Ownable, IFilmskiKlubToken) onlyOwner {
        revert("Odricanje vlasnistva nije dopusteno");
    }
}
