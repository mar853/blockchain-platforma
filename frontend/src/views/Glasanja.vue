<script setup>
import { computed } from 'vue'
import { useKlubStore } from '../stores/klub'
import { ishodGlasanja } from '../lib/glasanje'
const klub = useKlubStore()
const aktivna = computed(() => klub.glasanja.filter(g => BigInt(klub.vrijemeBloka ?? 0) < g.rok).length)
const rokTekst = rok => new Intl.DateTimeFormat('hr-HR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(Number(rok) * 1000))
const zavrseno = g => BigInt(klub.vrijemeBloka ?? 0) >= g.rok
const ukupno = g => g.glasovi1 + g.glasovi2
const postotak = (g, izbor) => ukupno(g) === 0n ? 0 : Number((izbor === 1 ? g.glasovi1 : g.glasovi2) * 100n / ukupno(g))
</script>

<template>
  <section class="hero">
    <div><p class="eyebrow">Zajednica ispred ekrana</p>
      <h1>Sljedeći film<br>biramo zajedno<span class="accent">.</span></h1>
      <p class="lead">Dođi na projekciju, prikupi bod i sudjeluj u izboru. Svaka adresa s bodovima ima jedan glas po glasanju.</p>
      <p class="fine">Pravo glasa vezano je uz adresu s barem 1 FILM. Bodovi se glasanjem ne troše.</p>
    </div>
    <aside class="membership">
      <p class="eyebrow">Tvoji filmski bodovi</p>
      <div class="balance">{{ klub.saldo === null ? '—' : klub.saldo.toString() }} <span>FILM</span></div>
      <p>{{ !klub.adresa ? 'Poveži novčanik za prikaz svojih bodova.' : klub.saldo === null ? 'Podaci još nisu učitani.' : klub.saldo > 0n ? 'Imaš bodove za sudjelovanje u glasanju.' : 'Administrator dodjeljuje 1 bod za dolazak na projekciju.' }}</p>
      <div class="membership-rule">Neprenosivi bodovi <span>Jednako pravo glasa</span></div>
    </aside>
  </section>

  <section aria-labelledby="glasanja-naslov">
    <div class="section-heading">
      <div><p class="eyebrow">Na repertoaru kluba</p><h2 id="glasanja-naslov">Glasanja <span class="count">{{ klub.ukupanBroj }}</span></h2></div>
      <button class="button secondary" :disabled="klub.ucitavanje || klub.slanje" @click="klub.osvjezi">{{ klub.ucitavanje ? 'Učitavanje…' : 'Osvježi podatke' }}</button>
    </div>
    <p v-if="klub.brojBloka !== null" class="snapshot">Prikaz prema bloku {{ klub.brojBloka }} · {{ aktivna }} aktivnih među učitanim glasanjima. Status se ažurira osvježavanjem.</p>
    <div v-if="klub.ucitavanje" class="empty-state" role="status"><span class="empty-icon" aria-hidden="true">◌</span><h3>Učitavam repertoar…</h3><p>Dohvaćam podatke sa Sepolije.</p></div>
    <div v-else-if="klub.brojBloka === null" class="empty-state"><h3>Podaci trenutačno nisu dostupni</h3><p>Provjeri internetsku vezu i pokušaj osvježiti.</p></div>
    <div v-else-if="!klub.ukupanBroj" class="empty-state"><span class="empty-icon" aria-hidden="true">◫</span><h3>Prvo glasanje tek dolazi.</h3><p>Administrator može otvoriti izbor između dva filma.<br>Članovi s bodovima zatim biraju što gledamo.</p><RouterLink class="text-link" to="/upravljanje">Otvori upravljanje</RouterLink></div>
    <div v-else class="voting-list">
      <article v-for="g in klub.glasanja" :key="g.id" class="vote-card">
        <div class="vote-top"><span class="eyebrow">Glasanje {{ g.id }}</span><span class="badge" :class="{ closed: zavrseno(g) }">{{ zavrseno(g) ? 'Završeno' : 'Otvoreno' }}</span></div>
        <div class="vote-films">
          <div v-for="izbor in [1, 2]" :key="izbor" class="film-option">
            <p class="film-label">Film {{ izbor }}</p><h3>{{ izbor === 1 ? g.film1 : g.film2 }}</h3>
            <div class="vote-numbers"><span>{{ (izbor === 1 ? g.glasovi1 : g.glasovi2).toString() }} glasova</span><span>{{ postotak(g, izbor) }}%</span></div>
            <div class="vote-track" aria-hidden="true"><div :style="{ width: `${postotak(g, izbor)}%` }"></div></div>
            <button v-if="!zavrseno(g)" class="button vote-button" :disabled="!klub.mozePisati || g.glasao" @click="klub.posalji('modul', 'glasaj', [g.id, izbor])">{{ g.glasao ? 'Glas je zabilježen' : 'Glasaj za ovaj film' }}</button>
          </div>
        </div>
        <div class="vote-bottom"><strong>{{ ishodGlasanja(g, klub.vrijemeBloka) }}</strong><span>Rok: {{ rokTekst(g.rok) }}</span></div>
        <p v-if="!zavrseno(g) && !klub.adresa" class="fine">Poveži MetaMask za glasanje.</p>
        <p v-else-if="!zavrseno(g) && klub.saldo === 0n" class="fine">Nemaš bodove. Pokušaj glasanja ugovor će odbiti porukom „Nemas pravo glasa”.</p>
      </article>
      <button v-if="klub.glasanja.length < klub.ukupanBroj" class="button secondary" :disabled="klub.ucitavanje || klub.slanje" @click="klub.ucitajJos">Učitaj starija glasanja</button>
    </div>
  </section>
</template>
