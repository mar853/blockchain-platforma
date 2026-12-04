import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { BrowserProvider, Contract, FetchRequest, JsonRpcProvider, getAddress } from 'ethers'
import { CHAIN_ID, RPC_URL, TOKEN_ADRESA, MODUL_ADRESA, TOKEN_ABI, MODUL_ABI } from '../contracts'
import { porukaGreske } from '../lib/glasanje'

const zahtjev = new FetchRequest(RPC_URL)
zahtjev.timeout = 15000
const javniProvider = new JsonRpcProvider(zahtjev, undefined, { batchMaxCount: 1 })

export const useKlubStore = defineStore('klub', () => {
  const adresa = ref(''), chainId = ref(null), greska = ref(''), uspjeh = ref('')
  const ucitavanje = ref(false), povezivanje = ref(false), slanje = ref(false), faza = ref(''), txHash = ref('')
  const glasanja = ref([]), ukupanBroj = ref(0), vrijemeBloka = ref(null), brojBloka = ref(null)
  const saldo = ref(null), administrator = ref(false), vlasnik = ref(false)
  const limit = ref(10)
  let revizija = 0, zahtjevBroj = 0, ethereum = null
  const pogresnaMreza = computed(() => Boolean(adresa.value) && chainId.value !== CHAIN_ID)
  const mozePisati = computed(() => Boolean(adresa.value) && !pogresnaMreza.value && !slanje.value && !ucitavanje.value)

  function ocistiPodatke() {
    saldo.value = null
    administrator.value = vlasnik.value = false
    glasanja.value = []
    vrijemeBloka.value = brojBloka.value = null
    ukupanBroj.value = 0
  }

  async function osvjezi(opcijeDohvata = {}) {
    const id = ++zahtjevBroj, verzija = revizija, racun = adresa.value
    ucitavanje.value = true
    greska.value = ''
    // Stari rezultat se uklanja da se pri neuspjelom dohvatu ne prikazuje kao konacan.
    ocistiPodatke()
    try {
      const mreza = await javniProvider.getNetwork()
      if (mreza.chainId !== CHAIN_ID) throw new Error('RPC nije povezan sa Sepolijom.')
      const blok = await javniProvider.getBlock(opcijeDohvata.minimalniBlok ?? 'latest')
      if (!blok) throw new Error('Blok nije dostupan. Pokušaj osvježiti.')
      const opcije = { blockTag: blok.number }
      const token = new Contract(TOKEN_ADRESA, TOKEN_ABI, javniProvider)
      const modul = new Contract(MODUL_ADRESA, MODUL_ABI, javniProvider)
      const broj = Number(await modul.brojGlasanja(opcije))
      if (!Number.isSafeInteger(broj)) throw new Error('Broj glasanja je prevelik za prikaz.')
      const podaciRacuna = racun ? await Promise.all([
        token.balanceOf(racun, opcije), token.jeAdministrator(racun, opcije), token.owner(opcije),
      ]) : null
      const popis = []
      for (let i = broj; i >= Math.max(1, broj - limit.value + 1); i--) {
        const [g, glasao] = await Promise.all([
          modul.dohvatiGlasanje(i, opcije),
          racun ? modul.jeGlasao(i, racun, opcije) : Promise.resolve(false),
        ])
        popis.push({ id: i, film1: g.film1, film2: g.film2, rok: g.rok,
          glasovi1: g.glasovi1, glasovi2: g.glasovi2, glasao })
      }
      if (id !== zahtjevBroj || verzija !== revizija) return
      if (podaciRacuna) {
        saldo.value = podaciRacuna[0]
        administrator.value = podaciRacuna[1]
        vlasnik.value = podaciRacuna[2].toLowerCase() === racun.toLowerCase()
      }
      glasanja.value = popis
      ukupanBroj.value = broj
      vrijemeBloka.value = blok.timestamp
      brojBloka.value = blok.number
    } catch (e) {
      if (id === zahtjevBroj && verzija === revizija) greska.value = porukaGreske(e)
    } finally {
      if (id === zahtjevBroj) ucitavanje.value = false
    }
  }

  async function uskladiRacun() {
    const verzija = ++revizija
    ocistiPodatke()
    try {
      const [racuni, mreza] = await Promise.all([
        ethereum.request({ method: 'eth_accounts' }), ethereum.request({ method: 'eth_chainId' }),
      ])
      if (verzija !== revizija) return
      adresa.value = racuni[0] ? getAddress(racuni[0]) : ''
      chainId.value = BigInt(mreza)
    } catch (e) {
      if (verzija !== revizija) return
      adresa.value = ''; chainId.value = null
      greska.value = porukaGreske(e)
    }
    await osvjezi()
  }

  async function spoji() {
    greska.value = ''; uspjeh.value = ''
    if (!ethereum) { greska.value = 'Instaliraj MetaMask u ovom pregledniku pa ponovno otvori stranicu.'; return }
    povezivanje.value = true
    try {
      await ethereum.request({ method: 'eth_requestAccounts' })
      await uskladiRacun()
    } catch (e) { greska.value = porukaGreske(e) }
    finally { povezivanje.value = false }
  }

  async function prebaciMrezu() {
    try {
      await ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: '0xaa36a7' }] })
      await uskladiRacun()
    } catch (e) { greska.value = porukaGreske(e) }
  }

  // Provjera racuna i mreze ponavlja se neposredno prije svakog potpisa.
  async function posalji(ugovor, funkcija, argumenti) {
    if (slanje.value) return false
    greska.value = ''; uspjeh.value = ''; txHash.value = ''
    slanje.value = true
    faza.value = 'Potvrdi transakciju u MetaMasku…'
    const verzija = revizija, racun = adresa.value
    try {
      if (!ethereum || !racun) throw new Error('Najprije poveži MetaMask.')
      if (BigInt(await ethereum.request({ method: 'eth_chainId' })) !== CHAIN_ID) {
        throw new Error('Prebaci MetaMask na mrežu Sepolia.')
      }
      const provider = new BrowserProvider(ethereum)
      const signer = await provider.getSigner()
      if (verzija !== revizija || (await signer.getAddress()).toLowerCase() !== racun.toLowerCase()) {
        throw new Error('Račun je promijenjen. Osvježi prikaz i pokušaj ponovno.')
      }
      const contract = new Contract(ugovor === 'token' ? TOKEN_ADRESA : MODUL_ADRESA,
        ugovor === 'token' ? TOKEN_ABI : MODUL_ABI, signer)
      const tx = await contract[funkcija](...argumenti)
      txHash.value = tx.hash
      faza.value = 'Transakcija je poslana. Čekam potvrdu bloka…'
      const receipt = await tx.wait()
      if (!receipt || receipt.status !== 1) throw new Error('Transakcija nije uspjela.')
      uspjeh.value = 'Transakcija je potvrđena na Sepoliji.'
      await osvjezi({ minimalniBlok: receipt.blockNumber })
      return true
    } catch (e) { greska.value = porukaGreske(e); return false }
    finally { slanje.value = false; faza.value = '' }
  }

  function promjena() { uspjeh.value = ''; void uskladiRacun() }
  function prekid() {
    ++revizija
    adresa.value = ''; chainId.value = null
    void osvjezi()
  }
  async function pokreni() {
    ethereum = window.ethereum?.providers?.find(p => p.isMetaMask) || window.ethereum
    if (ethereum) {
      ethereum.on?.('accountsChanged', promjena)
      ethereum.on?.('chainChanged', promjena)
      ethereum.on?.('disconnect', prekid)
      await uskladiRacun()
    } else await osvjezi()
  }
  function zaustavi() {
    ethereum?.removeListener?.('accountsChanged', promjena)
    ethereum?.removeListener?.('chainChanged', promjena)
    ethereum?.removeListener?.('disconnect', prekid)
  }
  async function ucitajJos() { limit.value += 10; await osvjezi() }

  return { adresa, chainId, greska, uspjeh, ucitavanje, povezivanje, slanje, faza, txHash,
    glasanja, ukupanBroj, vrijemeBloka, brojBloka, saldo, administrator, vlasnik,
    pogresnaMreza, mozePisati, pokreni, zaustavi, spoji, prebaciMrezu, osvjezi, posalji, ucitajJos }
})
