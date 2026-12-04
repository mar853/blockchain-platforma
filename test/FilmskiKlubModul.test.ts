import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("FilmskiKlubModul", function () {
  let token: any, modul: any;
  let vlasnik: any, admin: any, clan: any, drugi: any;

  beforeEach(async function () {
    [vlasnik, admin, clan, drugi] = await ethers.getSigners();
    token = await ethers.deployContract("FilmskiBodovi");
    await token.waitForDeployment();
    await token.postaviAdministratora(admin.address, true);
    await token.dodijeliBod(clan.address);
    modul = await ethers.deployContract("FilmskiKlubModul", [await token.getAddress()]);
    await modul.waitForDeployment();
  });

  async function otvori() {
    await modul.connect(admin).otvoriGlasanje("Alien", "Arrival");
    return modul.dohvatiGlasanje(1n);
  }

  it("K15: otvaranje sprema filmove, nula glasova i rok 86400 sekundi", async function () {
    expect(await modul.brojGlasanja()).to.equal(0n);
    const tx = await modul.connect(admin).otvoriGlasanje("Alien", "Arrival");
    const receipt = await tx.wait();
    const block = await ethers.provider.getBlock(receipt.blockNumber);
    expect(await modul.dohvatiGlasanje(1n))
      .to.deep.equal(["Alien", "Arrival", BigInt(block!.timestamp) + 86400n, 0n, 0n]);
    expect(await modul.brojGlasanja()).to.equal(1n);
  });

  it("K16: clan bez administratorske uloge ne moze otvoriti glasanje", async function () {
    await expect(modul.connect(clan).otvoriGlasanje("Alien", "Arrival"))
      .to.be.revertedWith("Nisi administrator");
    expect(await modul.brojGlasanja()).to.equal(0n);
  });

  it("K17: prazan prvi ili drugi naslov odbija se", async function () {
    for (const filmovi of [["", "Arrival"], ["Alien", ""]]) {
      await expect(modul.otvoriGlasanje(...filmovi)).to.be.revertedWith("Naslov filma je prazan");
    }
    expect(await modul.brojGlasanja()).to.equal(0n);
  });

  it("K18: dva jednaka valjana naslova nisu dopustena", async function () {
    await expect(modul.otvoriGlasanje("Alien", "Alien"))
      .to.be.revertedWith("Filmovi moraju biti razliciti");
    expect(await modul.brojGlasanja()).to.equal(0n);
  });

  for (const izbor of [1n, 2n]) {
    it(`K19: izbor ${izbor} dodaje jedan glas bez trosenja bodova`, async function () {
      await otvori();
      const supply = await token.totalSupply();
      expect(await modul.jeGlasao(1n, clan.address)).to.equal(false);
      await modul.connect(clan).glasaj(1n, izbor);
      const podaci = await modul.dohvatiGlasanje(1n);
      expect(podaci.glasovi1).to.equal(izbor === 1n ? 1n : 0n);
      expect(podaci.glasovi2).to.equal(izbor === 2n ? 1n : 0n);
      expect(await modul.jeGlasao(1n, clan.address)).to.equal(true);
      expect(await token.balanceOf(clan.address)).to.equal(1n);
      expect(await token.totalSupply()).to.equal(supply);
    });
  }

  it("K20: adresa bez boda nema pravo glasa", async function () {
    const prije = await otvori();
    await expect(modul.connect(drugi).glasaj(1n, 1n)).to.be.revertedWith("Nemas pravo glasa");
    expect(await modul.jeGlasao(1n, drugi.address)).to.equal(false);
    expect(await modul.dohvatiGlasanje(1n)).to.deep.equal(prije);
  });

  it("K21: nije dopusteno ponoviti ni promijeniti glas", async function () {
    await otvori();
    await modul.connect(clan).glasaj(1n, 1n);
    for (const izbor of [1n, 2n]) {
      await expect(modul.connect(clan).glasaj(1n, izbor)).to.be.revertedWith("Vec si glasao");
    }
    const podaci = await modul.dohvatiGlasanje(1n);
    expect([podaci.glasovi1, podaci.glasovi2]).to.deep.equal([1n, 0n]);
  });

  for (const pomak of [0n, 1n]) {
    it(`K22: glasanje tocno na roku plus ${pomak} sekundi nije dopusteno`, async function () {
      const prije = await otvori();
      await ethers.provider.send("evm_setNextBlockTimestamp", [Number(prije.rok + pomak)]);
      // Fiksni gasLimit zaista salje transakciju u blok zadanog vremena, bez estimateGas.
      await expect(modul.connect(clan).glasaj(1n, 1n, { gasLimit: 300000n }))
        .to.be.revertedWith("Glasanje je zavrseno");
      expect(await modul.jeGlasao(1n, clan.address)).to.equal(false);
      expect(await modul.dohvatiGlasanje(1n)).to.deep.equal(prije);
    });
  }

  it("K23: nepostojeci identifikator odbija se u sve tri funkcije", async function () {
    await expect(modul.connect(clan).glasaj(1n, 1n)).to.be.revertedWith("Glasanje ne postoji");
    await expect(modul.dohvatiGlasanje(1n)).to.be.revertedWith("Glasanje ne postoji");
    await expect(modul.jeGlasao(1n, clan.address)).to.be.revertedWith("Glasanje ne postoji");
  });

  it("K24: izbor 0, 3 i najveci uint256 ne biljeze glas", async function () {
    const prije = await otvori();
    for (const izbor of [0n, 3n, ethers.MaxUint256]) {
      await expect(modul.connect(clan).glasaj(1n, izbor)).to.be.revertedWith("Neispravan izbor filma");
    }
    expect(await modul.jeGlasao(1n, clan.address)).to.equal(false);
    expect(await modul.dohvatiGlasanje(1n)).to.deep.equal(prije);
  });

  it("K25: prvi bod dobiven tijekom glasanja daje pravo glasa", async function () {
    await otvori();
    await expect(modul.connect(drugi).glasaj(1n, 2n)).to.be.revertedWith("Nemas pravo glasa");
    await token.connect(admin).dodijeliBod(drugi.address);
    await modul.connect(drugi).glasaj(1n, 2n);
    expect((await modul.dohvatiGlasanje(1n)).glasovi2).to.equal(1n);
    expect(await token.balanceOf(drugi.address)).to.equal(1n);
  });

  it("K26: paralelna glasanja imaju odvojene glasove i evidenciju", async function () {
    await otvori();
    await modul.otvoriGlasanje("Dune", "Moon");
    await modul.connect(clan).glasaj(1n, 1n);
    expect(await modul.jeGlasao(2n, clan.address)).to.equal(false);
    await modul.connect(clan).glasaj(2n, 2n);
    expect(await modul.jeGlasao(1n, clan.address)).to.equal(true);
    expect(await modul.jeGlasao(2n, clan.address)).to.equal(true);
    const prvi = await modul.dohvatiGlasanje(1n), drugiPodaci = await modul.dohvatiGlasanje(2n);
    expect([prvi.glasovi1, prvi.glasovi2]).to.deep.equal([1n, 0n]);
    expect([drugiPodaci.glasovi1, drugiPodaci.glasovi2]).to.deep.equal([0n, 1n]);
  });

  it("K27: posjetitelj bez bodova cita prijedloge, rezultate i evidenciju", async function () {
    const prije = await otvori();
    expect(await token.balanceOf(drugi.address)).to.equal(0n);
    expect(await modul.connect(drugi).dohvatiGlasanje(1n)).to.deep.equal(prije);
    expect(await modul.connect(drugi).jeGlasao(1n, clan.address)).to.equal(false);
    expect(await modul.connect(drugi).brojGlasanja()).to.equal(1n);
  });

  it("K31: uklanjanje administratora odmah vrijedi i za modul", async function () {
    const prije = await otvori();
    await token.postaviAdministratora(admin.address, false);
    await expect(modul.connect(admin).otvoriGlasanje("Dune", "Moon"))
      .to.be.revertedWith("Nisi administrator");
    expect(await modul.brojGlasanja()).to.equal(1n);
    expect(await modul.dohvatiGlasanje(1n)).to.deep.equal(prije);
    await modul.connect(clan).glasaj(1n, 1n);
    expect((await modul.dohvatiGlasanje(1n)).glasovi1).to.equal(1n);
  });

  it("K34: vlasnik bez administratorske uloge ne moze otvoriti glasanje", async function () {
    await token.postaviAdministratora(vlasnik.address, false);
    await expect(modul.otvoriGlasanje("Alien", "Arrival")).to.be.revertedWith("Nisi administrator");
    await token.postaviAdministratora(vlasnik.address, true);
    await modul.otvoriGlasanje("Alien", "Arrival");
    expect(await modul.brojGlasanja()).to.equal(1n);
  });

  it("K36: konstruktor odbija nultu adresu tokena", async function () {
    await expect(ethers.deployContract("FilmskiKlubModul", [ethers.ZeroAddress]))
      .to.be.revertedWith("Neispravna adresa tokena");
  });

  it("K37: konstruktor odbija adresu bez koda", async function () {
    await expect(ethers.deployContract("FilmskiKlubModul", [clan.address]))
      .to.be.revertedWith("Adresa tokena nije ugovor");
  });

  it("K38: modul koristi saldo i administratore predanog tokena", async function () {
    // Drugi token dodjeljuje uloge i bodove drugim adresama.
    const drugiToken: any = await ethers.deployContract("FilmskiBodovi");
    await drugiToken.waitForDeployment();
    await drugiToken.postaviAdministratora(drugi.address, true);
    await drugiToken.dodijeliBod(admin.address);
    const drugiModul: any = await ethers.deployContract("FilmskiKlubModul", [await drugiToken.getAddress()]);
    await drugiModul.waitForDeployment();
    await expect(drugiModul.connect(admin).otvoriGlasanje("Alien", "Arrival"))
      .to.be.revertedWith("Nisi administrator");
    await drugiModul.connect(drugi).otvoriGlasanje("Alien", "Arrival");
    await expect(drugiModul.connect(clan).glasaj(1n, 1n)).to.be.revertedWith("Nemas pravo glasa");
    await drugiModul.connect(admin).glasaj(1n, 1n);
    expect((await drugiModul.dohvatiGlasanje(1n)).glasovi1).to.equal(1n);
  });

  it("K41: oba naslova prihvacaju 100 a odbijaju 101 UTF-8 bajt", async function () {
    for (const naslov of ["A".repeat(100), "č".repeat(50)]) {
      expect(ethers.toUtf8Bytes(naslov).length).to.equal(100);
      await modul.otvoriGlasanje(naslov, "Alien");
      await modul.otvoriGlasanje("Alien", naslov);
    }
    for (const naslov of ["A".repeat(101), "č".repeat(50) + "A"]) {
      expect(ethers.toUtf8Bytes(naslov).length).to.equal(101);
      await expect(modul.otvoriGlasanje(naslov, "Alien")).to.be.revertedWith("Naslov filma je predug");
      await expect(modul.otvoriGlasanje("Alien", naslov)).to.be.revertedWith("Naslov filma je predug");
    }
    expect(await modul.brojGlasanja()).to.equal(4n);
  });

  it("K42: razmaci se odbijaju bez normalizacije valjanih naslova", async function () {
    for (const naslov of [" ", " ".repeat(100)]) {
      await expect(modul.otvoriGlasanje(naslov, "Alien")).to.be.revertedWith("Naslov filma je prazan");
      await expect(modul.otvoriGlasanje("Alien", naslov)).to.be.revertedWith("Naslov filma je prazan");
    }
    await expect(modul.otvoriGlasanje(" ".repeat(101), "Alien"))
      .to.be.revertedWith("Naslov filma je predug");
    await modul.otvoriGlasanje("Alien", "alien");
    await modul.otvoriGlasanje("Alien", " Alien");
    expect((await modul.dohvatiGlasanje(1n)).film2).to.equal("alien");
    expect((await modul.dohvatiGlasanje(2n)).film2).to.equal(" Alien");
  });

  it("K44: identifikatori su 1 i 2, a 0 i 3 ne postoje", async function () {
    expect(await modul.otvoriGlasanje.staticCall("Alien", "Arrival")).to.equal(1n);
    await otvori();
    expect(await modul.otvoriGlasanje.staticCall("Dune", "Moon")).to.equal(2n);
    await modul.otvoriGlasanje("Dune", "Moon");
    expect(await modul.brojGlasanja()).to.equal(2n);
    for (const id of [0n, 3n]) {
      await expect(modul.dohvatiGlasanje(id)).to.be.revertedWith("Glasanje ne postoji");
      await expect(modul.jeGlasao(id, clan.address)).to.be.revertedWith("Glasanje ne postoji");
      await expect(modul.connect(clan).glasaj(id, 1n)).to.be.revertedWith("Glasanje ne postoji");
    }
  });

  it("K45: vise bodova daje samo jedan glas, ukljucujuci sekundu prije roka", async function () {
    await token.dodijeliBod(clan.address);
    const podaci = await otvori();
    await ethers.provider.send("evm_setNextBlockTimestamp", [Number(podaci.rok - 1n)]);
    const tx = await modul.connect(clan).glasaj(1n, 2n, { gasLimit: 300000n });
    const receipt = await tx.wait();
    const block = await ethers.provider.getBlock(receipt.blockNumber);
    expect(BigInt(block!.timestamp)).to.equal(podaci.rok - 1n);
    expect((await modul.dohvatiGlasanje(1n)).glasovi2).to.equal(1n);
    expect(await token.balanceOf(clan.address)).to.equal(2n);
  });

  it("K48: otvaranje emitira identifikator, administratora, naslove i rok", async function () {
    const tx = await modul.connect(admin).otvoriGlasanje("Alien", "Arrival");
    const podaci = await modul.dohvatiGlasanje(1n);
    await expect(tx).to.emit(modul, "GlasanjeOtvoreno")
      .withArgs(1n, admin.address, "Alien", "Arrival", podaci.rok);
  });

  it("K49: glas emitira identifikator, glasaca i izbor", async function () {
    await otvori();
    await expect(modul.connect(clan).glasaj(1n, 2n))
      .to.emit(modul, "GlasZabiljezen").withArgs(1n, clan.address, 2n);
  });

  it("K50: glasaj provjerava postojanje, rok, izbor, saldo i prethodni glas", async function () {
    const prije = await otvori();
    await expect(modul.connect(drugi).glasaj(0n, 0n)).to.be.revertedWith("Glasanje ne postoji");
    await expect(modul.connect(drugi).glasaj(1n, 0n)).to.be.revertedWith("Neispravan izbor filma");
    await expect(modul.connect(drugi).glasaj(1n, 1n)).to.be.revertedWith("Nemas pravo glasa");
    await modul.connect(clan).glasaj(1n, 1n);
    await expect(modul.connect(clan).glasaj(1n, 0n)).to.be.revertedWith("Neispravan izbor filma");
    await expect(modul.connect(clan).glasaj(1n, 2n)).to.be.revertedWith("Vec si glasao");
    const poslijeGlasa = await modul.dohvatiGlasanje(1n);
    await ethers.provider.send("evm_setNextBlockTimestamp", [Number(prije.rok)]);
    await expect(modul.connect(drugi).glasaj(1n, 0n, { gasLimit: 300000n }))
      .to.be.revertedWith("Glasanje je zavrseno");
    expect(await modul.dohvatiGlasanje(1n)).to.deep.equal(poslijeGlasa);
    expect(await modul.jeGlasao(1n, drugi.address)).to.equal(false);
    expect(await modul.queryFilter(modul.filters.GlasZabiljezen())).to.have.length(1);
  });

  it("K51: otvaranje provjerava ovlasti, prvi naslov, drugi naslov i razlicitost", async function () {
    await expect(modul.connect(drugi).otvoriGlasanje("", ""))
      .to.be.revertedWith("Nisi administrator");
    await expect(modul.otvoriGlasanje("", "A".repeat(101)))
      .to.be.revertedWith("Naslov filma je prazan");
    await expect(modul.otvoriGlasanje("A".repeat(101), "A".repeat(101)))
      .to.be.revertedWith("Naslov filma je predug");
    await expect(modul.otvoriGlasanje("Alien", " "))
      .to.be.revertedWith("Naslov filma je prazan");
    expect(await modul.brojGlasanja()).to.equal(0n);
    expect(await modul.queryFilter(modul.filters.GlasanjeOtvoreno())).to.have.length(0);
  });
});
