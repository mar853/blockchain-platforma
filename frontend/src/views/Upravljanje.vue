<script setup>
import { ref } from 'vue'
import { useKlubStore } from '../stores/klub'
import { getAddress, ZeroAddress } from 'ethers'
const klub = useKlubStore()
const primatelj = ref(''), film1 = ref(''), film2 = ref(''), adminAdresa = ref(''), status = ref('true')

function adresaUnosa(tekst) {
  const adresa = getAddress(tekst.trim())
  if (adresa === ZeroAddress) throw new Error('Nulta adresa nije dopuštena.')
  return adresa
}
async function dodijeli() {
  try {
    const adresa = adresaUnosa(primatelj.value)
    if (await klub.posalji('token', 'dodijeliBod', [adresa])) primatelj.value = ''
  } catch { klub.greska = 'Unesi valjanu nenultu Ethereum adresu primatelja.' }
}
async function otvori() {
  for (const naslov of [film1.value, film2.value]) {
    if (new TextEncoder().encode(naslov).length > 100) { klub.greska = 'Naslov filma je predug'; return }
    if (naslov.length === 0 || /^ +$/.test(naslov)) { klub.greska = 'Naslov filma je prazan'; return }
  }
  if (film1.value === film2.value) { klub.greska = 'Filmovi moraju biti razliciti'; return }
  if (await klub.posalji('modul', 'otvoriGlasanje', [film1.value, film2.value])) {
    film1.value = ''; film2.value = ''
  }
}
async function postavi() {
  try { await klub.posalji('token', 'postaviAdministratora', [adresaUnosa(adminAdresa.value), status.value === 'true']) }
  catch { klub.greska = 'Unesi valjanu nenultu Ethereum adresu administratora.' }
}
</script>

<template>
  <section class="page-intro"><p class="eyebrow">Za organizatore projekcija</p><h1>Upravljanje klubom<span class="accent">.</span></h1><p class="lead">Dodijeli bod za dolazak i pripremi sljedeći izbor filmova.</p></section>
  <div v-if="!klub.adresa" class="empty-state"><h2>Poveži svoj novčanik</h2><p>Za upravljanje je potrebna administratorska ili vlasnička uloga.</p><button class="button" @click="klub.spoji">Poveži MetaMask</button></div>
  <p v-else-if="klub.ucitavanje" role="status">Provjeravam ovlasti…</p>
  <div v-else-if="klub.brojBloka === null" class="empty-state"><h2>Ovlasti nisu učitane</h2><button class="button" @click="klub.osvjezi">Pokušaj ponovno</button></div>
  <div v-else>
    <div class="role-line"><span class="badge">{{ klub.administrator ? 'Administrator' : 'Bez administratorske uloge' }}</span><span v-if="klub.vlasnik" class="badge">Vlasnik tokena</span><span class="fine">Ovlasti provjerava i pametni ugovor pri svakom pozivu.</span></div>
    <p v-if="!klub.administrator && !klub.vlasnik" class="notice">Ovaj račun nema ovlasti za upravljanje. Glasanja i rezultati dostupni su u izborniku Glasanja.</p>
    <div v-if="klub.administrator" class="admin-grid">
      <form class="form-card" @submit.prevent="dodijeli"><p class="eyebrow">Sudjelovanje</p><h2>Dodijeli filmski bod</h2><p>Jedan dolazak, jedan FILM. Točnost evidencije dolazaka odgovornost je administratora.</p><label for="primatelj">Adresa člana</label><input id="primatelj" v-model="primatelj" placeholder="0x…" required autocomplete="off" spellcheck="false"><button class="button" :disabled="!klub.mozePisati" type="submit">Dodijeli 1 FILM</button></form>
      <form class="form-card" @submit.prevent="otvori"><p class="eyebrow">Sljedeća projekcija</p><h2>Otvori glasanje</h2><p>Dva filma, 24 sata za odluku. Naslove nakon otvaranja nije moguće promijeniti.</p><label for="film1">Prvi film</label><input id="film1" v-model="film1" required placeholder="Naslov prvog filma"><label for="film2">Drugi film</label><input id="film2" v-model="film2" required placeholder="Naslov drugog filma"><p class="fine">Najviše 100 UTF-8 bajtova po naslovu. Unosi samo naslove filmova, bez osobnih podataka.</p><button class="button" :disabled="!klub.mozePisati" type="submit">Otvori na 24 sata</button></form>
    </div>
    <form v-if="klub.vlasnik" class="form-card owner-form" @submit.prevent="postavi"><p class="eyebrow">Vlasničke ovlasti</p><h2>Administratori</h2><p>Dodaj ili ukloni administratorsku ulogu. Vlasništvo i administratorska uloga odvojeni su.</p><div class="owner-inputs"><div><label for="admin">Adresa administratora</label><input id="admin" v-model="adminAdresa" placeholder="0x…" required autocomplete="off" spellcheck="false"></div><div><label for="status">Uloga</label><select id="status" v-model="status"><option value="true">Dodaj administratora</option><option value="false">Ukloni administratora</option></select></div></div><button class="button secondary" :disabled="!klub.mozePisati" type="submit">Spremi ulogu</button></form>
  </div>
</template>
