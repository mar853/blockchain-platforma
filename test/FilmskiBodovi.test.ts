import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("FilmskiBodovi", function () {
  // Ugovor se ucitava dinamicki po imenu, bez zasebnog generiranja TypeChain tipova.
  let token: any;
  let vlasnik: any, admin: any, clan: any, drugi: any;

  beforeEach(async function () {
    [vlasnik, admin, clan, drugi] = await ethers.getSigners();
    token = await ethers.deployContract("FilmskiBodovi");
    await token.waitForDeployment();
  });

  it("K1: naziv, oznaka i nula decimala", async function () {
    expect(await token.name()).to.equal("Filmski bodovi");
    expect(await token.symbol()).to.equal("FILM");
    expect(await token.decimals()).to.equal(0n);
  });

  it("K2: objavitelj je vlasnik i administrator, pocetna kolicina je nula", async function () {
    expect(await token.owner()).to.equal(vlasnik.address);
    expect(await token.jeAdministrator(vlasnik.address)).to.equal(true);
    expect(await token.jeAdministrator(admin.address)).to.equal(false);
    expect(await token.jeAdministrator(ethers.ZeroAddress)).to.equal(false);
    expect(await token.totalSupply()).to.equal(0n);
    for (const racun of [vlasnik, admin, clan, drugi]) {
      expect(await token.balanceOf(racun.address)).to.equal(0n);
    }
  });

  it("K3: svaka dodjela povecava saldo i ukupnu kolicinu tocno za 1", async function () {
    await token.dodijeliBod(clan.address);
    await token.dodijeliBod(clan.address);
    expect(await token.balanceOf(clan.address)).to.equal(2n);
    expect(await token.totalSupply()).to.equal(2n);
  });

  it("K4: clan bez administratorske uloge ne moze izdati bod", async function () {
    await expect(token.connect(clan).dodijeliBod(clan.address))
      .to.be.revertedWith("Nisi administrator");
    expect(await token.balanceOf(clan.address)).to.equal(0n);
    expect(await token.totalSupply()).to.equal(0n);
  });

  it("K5: vlasnik ovlasti administratora koji zatim dodijeli bod", async function () {
    await token.postaviAdministratora(admin.address, true);
    expect(await token.jeAdministrator(admin.address)).to.equal(true);
    await token.connect(admin).dodijeliBod(clan.address);
    expect(await token.balanceOf(clan.address)).to.equal(1n);
  });

  it("K6: uklonjeni administrator vise ne moze dodjeljivati bodove", async function () {
    await token.postaviAdministratora(admin.address, true);
    await token.postaviAdministratora(admin.address, false);
    expect(await token.jeAdministrator(admin.address)).to.equal(false);
    await expect(token.connect(admin).dodijeliBod(clan.address))
      .to.be.revertedWith("Nisi administrator");
    expect(await token.totalSupply()).to.equal(0n);
  });

  for (const status of [true, false]) {
    it(`K7: administrator bez vlasnistva ne moze postaviti status ${status}`, async function () {
      await token.postaviAdministratora(admin.address, true);
      await expect(token.connect(admin).postaviAdministratora(vlasnik.address, status))
        .to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount")
        .withArgs(admin.address);
      expect(await token.jeAdministrator(vlasnik.address)).to.equal(true);
      expect(await token.owner()).to.equal(vlasnik.address);
    });
  }

  it("K8: clan ne moze prenijeti svoj bod drugome", async function () {
    await token.dodijeliBod(clan.address);
    await expect(token.connect(clan).transfer(drugi.address, 1n))
      .to.be.revertedWith("Prijenos bodova nije dopusten");
    expect(await token.balanceOf(clan.address)).to.equal(1n);
    expect(await token.balanceOf(drugi.address)).to.equal(0n);
  });

  it("K9: transferFrom je zabranjen i uz dozvolu; dozvola ostaje ista", async function () {
    await token.dodijeliBod(clan.address);
    await token.connect(clan).approve(drugi.address, 1n);
    await expect(token.connect(drugi).transferFrom(clan.address, drugi.address, 1n))
      .to.be.revertedWith("Prijenos bodova nije dopusten");
    expect(await token.balanceOf(clan.address)).to.equal(1n);
    expect(await token.balanceOf(drugi.address)).to.equal(0n);
    expect(await token.allowance(clan.address, drugi.address)).to.equal(1n);
    expect(await token.totalSupply()).to.equal(1n);
  });

  it("K10: promjena vlasnika ne mijenja administratorske uloge", async function () {
    await expect(token.transferOwnership(drugi.address))
      .to.emit(token, "OwnershipTransferred").withArgs(vlasnik.address, drugi.address);
    expect(await token.owner()).to.equal(drugi.address);
    expect(await token.jeAdministrator(vlasnik.address)).to.equal(true);
    expect(await token.jeAdministrator(drugi.address)).to.equal(false);
    await expect(token.postaviAdministratora(admin.address, true))
      .to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount")
      .withArgs(vlasnik.address);
    await expect(token.connect(drugi).dodijeliBod(clan.address))
      .to.be.revertedWith("Nisi administrator");
    await token.connect(drugi).postaviAdministratora(admin.address, true);
    expect(await token.jeAdministrator(admin.address)).to.equal(true);
  });

  it("K11: neovlasteni poziv ne mijenja vlasnika", async function () {
    await expect(token.connect(clan).transferOwnership(clan.address))
      .to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount")
      .withArgs(clan.address);
    expect(await token.owner()).to.equal(vlasnik.address);
  });

  it("K12: vlasnistvo se ne prenosi na nultu adresu", async function () {
    await expect(token.transferOwnership(ethers.ZeroAddress))
      .to.be.revertedWithCustomError(token, "OwnableInvalidOwner")
      .withArgs(ethers.ZeroAddress);
    expect(await token.owner()).to.equal(vlasnik.address);
  });

  it("K13: vlasnik se ne moze odreci vlasnistva", async function () {
    await expect(token.renounceOwnership())
      .to.be.revertedWith("Odricanje vlasnistva nije dopusteno");
    expect(await token.owner()).to.equal(vlasnik.address);
  });

  it("K14: nevlasnik dobiva standardnu gresku pri odricanju", async function () {
    await expect(token.connect(clan).renounceOwnership())
      .to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount")
      .withArgs(clan.address);
    expect(await token.owner()).to.equal(vlasnik.address);
  });

  it("K32: dodjela nultoj adresi ne povecava ukupnu kolicinu", async function () {
    await expect(token.dodijeliBod(ethers.ZeroAddress)).to.be.revertedWith("Neispravna adresa");
    expect(await token.totalSupply()).to.equal(0n);
  });

  for (const status of [true, false]) {
    it(`K33: nulta adresa ne moze dobiti administratorski status ${status}`, async function () {
      await expect(token.postaviAdministratora(ethers.ZeroAddress, status))
        .to.be.revertedWith("Neispravna adresa");
      expect(await token.jeAdministrator(ethers.ZeroAddress)).to.equal(false);
    });
  }

  it("K34: vlasnik ukloni i vrati vlastitu administratorsku ulogu", async function () {
    await token.postaviAdministratora(vlasnik.address, false);
    expect(await token.owner()).to.equal(vlasnik.address);
    await expect(token.dodijeliBod(clan.address)).to.be.revertedWith("Nisi administrator");
    await token.postaviAdministratora(vlasnik.address, true);
    await token.dodijeliBod(clan.address);
    expect(await token.balanceOf(clan.address)).to.equal(1n);
  });

  for (const status of [true, false]) {
    it(`K35: ponovljeno postavljanje statusa ${status} uspije i emitira dogadaj`, async function () {
      await token.postaviAdministratora(admin.address, status);
      await expect(token.postaviAdministratora(admin.address, status))
        .to.emit(token, "AdministratorPromijenjen").withArgs(admin.address, status);
      expect(await token.jeAdministrator(admin.address)).to.equal(status);
    });
  }

  it("K39: approve postavlja i ukida dozvolu bez promjene salda", async function () {
    await token.dodijeliBod(clan.address);
    await expect(token.connect(clan).approve(drugi.address, 1n))
      .to.emit(token, "Approval").withArgs(clan.address, drugi.address, 1n);
    expect(await token.allowance(clan.address, drugi.address)).to.equal(1n);
    await token.connect(clan).approve(drugi.address, 0n);
    expect(await token.allowance(clan.address, drugi.address)).to.equal(0n);
    expect(await token.balanceOf(clan.address)).to.equal(1n);
    expect(await token.totalSupply()).to.equal(1n);
    await expect(token.connect(clan).approve(ethers.ZeroAddress, 1n))
      .to.be.revertedWithCustomError(token, "ERC20InvalidSpender").withArgs(ethers.ZeroAddress);
  });

  it("K40: rubni prijenosi uvijek vracaju zabranu i ne mijenjaju stanje", async function () {
    await token.dodijeliBod(clan.address);
    await token.connect(clan).approve(drugi.address, 1n);
    const pokusaji = [
      () => token.connect(clan).transfer(drugi.address, 0n),
      () => token.connect(clan).transfer(clan.address, 1n),
      () => token.connect(clan).transfer(ethers.ZeroAddress, 1n),
      () => token.connect(admin).transfer(drugi.address, 1n),
      () => token.connect(drugi).transferFrom(clan.address, drugi.address, 0n),
      () => token.connect(drugi).transferFrom(clan.address, clan.address, 1n),
      () => token.connect(admin).transferFrom(clan.address, drugi.address, 1n),
      () => token.connect(drugi).transferFrom(ethers.ZeroAddress, drugi.address, 1n),
      () => token.connect(drugi).transferFrom(clan.address, ethers.ZeroAddress, 1n),
    ];
    for (const pokusaj of pokusaji) {
      await expect(pokusaj()).to.be.revertedWith("Prijenos bodova nije dopusten");
      expect(await token.balanceOf(clan.address)).to.equal(1n);
      expect(await token.balanceOf(drugi.address)).to.equal(0n);
      expect(await token.totalSupply()).to.equal(1n);
      expect(await token.allowance(clan.address, drugi.address)).to.equal(1n);
    }
  });

  it("K46: dodjela emitira dogadaj s primateljem i administratorom te Transfer", async function () {
    await token.postaviAdministratora(admin.address, true);
    await expect(token.connect(admin).dodijeliBod(clan.address))
      .to.emit(token, "BodDodijeljen").withArgs(clan.address, admin.address)
      .and.to.emit(token, "Transfer").withArgs(ethers.ZeroAddress, clan.address, 1n);
  });

  it("K47: pocetna uloga i promjena uloge emitiraju dogadaj", async function () {
    await expect(token.deploymentTransaction())
      .to.emit(token, "AdministratorPromijenjen").withArgs(vlasnik.address, true);
    await expect(token.postaviAdministratora(admin.address, true))
      .to.emit(token, "AdministratorPromijenjen").withArgs(admin.address, true);
    await expect(token.postaviAdministratora(admin.address, false))
      .to.emit(token, "AdministratorPromijenjen").withArgs(admin.address, false);
  });

  it("K52: provjera ovlasti prethodi provjeri nulte adrese", async function () {
    await expect(token.connect(clan).dodijeliBod(ethers.ZeroAddress))
      .to.be.revertedWith("Nisi administrator");
    await expect(token.connect(clan).postaviAdministratora(ethers.ZeroAddress, true))
      .to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount").withArgs(clan.address);
    expect(await token.totalSupply()).to.equal(0n);
    expect(await token.jeAdministrator(ethers.ZeroAddress)).to.equal(false);
  });
});
