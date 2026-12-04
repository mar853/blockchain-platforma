<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useKlubStore } from './stores/klub'
import { kratkaAdresa } from './lib/glasanje'
import { explorer, TOKEN_ADRESA, MODUL_ADRESA } from './contracts'
const klub = useKlubStore()
onMounted(() => klub.pokreni())
onUnmounted(() => klub.zaustavi())
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <RouterLink class="brand" to="/" aria-label="Filmski klub, početna">
        <span class="brand-icon" aria-hidden="true">FK</span> Filmski klub
      </RouterLink>
      <nav aria-label="Glavni izbornik">
        <RouterLink to="/">Glasanja</RouterLink>
        <RouterLink to="/upravljanje">Upravljanje</RouterLink>
      </nav>
      <button class="button wallet" :disabled="klub.povezivanje || klub.slanje" @click="klub.spoji">
        {{ klub.povezivanje ? 'Povezivanje…' : klub.adresa ? kratkaAdresa(klub.adresa) : 'Poveži MetaMask' }}
      </button>
    </header>

    <main>
      <div v-if="klub.pogresnaMreza" class="notice warning" role="alert">
        <span>Novčanik je na drugoj mreži. Za transakcije odaberi Sepoliju.</span>
        <button class="button small" @click="klub.prebaciMrezu">Prebaci na Sepoliju</button>
      </div>
      <div v-if="klub.greska" class="notice error" role="alert">{{ klub.greska }}</div>
      <div v-if="klub.slanje" class="notice" role="status">{{ klub.faza }}</div>
      <div v-if="klub.uspjeh" class="notice success" role="status">{{ klub.uspjeh }}</div>
      <p v-if="klub.txHash" class="tx-link"><a :href="explorer('tx', klub.txHash)" target="_blank" rel="noopener noreferrer">Pogledaj transakciju na Etherscanu</a></p>
      <RouterView />
    </main>

    <footer>
      <span>Filmski klub <span class="footer-dot">·</span> Sepolia testna mreža</span>
      <div><a :href="explorer('address', TOKEN_ADRESA)" target="_blank" rel="noopener noreferrer">Token FILM</a>
        <a :href="explorer('address', MODUL_ADRESA)" target="_blank" rel="noopener noreferrer">Ugovor glasanja</a></div>
    </footer>
  </div>
</template>
