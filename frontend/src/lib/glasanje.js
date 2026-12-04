// SPEC: K28-K30, K43. Vrijeme i podaci moraju potjecati iz istog bloka.
export function ishodGlasanja(glasanje, vrijemeBloka) {
  if (BigInt(vrijemeBloka) < BigInt(glasanje.rok)) return 'Glasanje u tijeku'
  const prvi = BigInt(glasanje.glasovi1)
  const drugi = BigInt(glasanje.glasovi2)
  if (prvi === 0n && drugi === 0n) return 'Nema glasova'
  if (prvi === drugi) return 'Neriješeno'
  return `Pobjednik: ${prvi > drugi ? glasanje.film1 : glasanje.film2}`
}

export function porukaGreske(error) {
  if (error?.code === 4001 || error?.code === 'ACTION_REJECTED') return 'Zahtjev je odbijen u novčaniku.'
  return error?.reason || error?.info?.error?.data?.message || error?.info?.error?.message
    || error?.shortMessage || error?.message || 'Dogodila se pogreška. Pokušaj ponovno.'
}

export const kratkaAdresa = (adresa) => adresa ? `${adresa.slice(0, 6)}…${adresa.slice(-4)}` : ''
