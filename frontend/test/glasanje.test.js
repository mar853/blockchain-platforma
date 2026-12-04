import test from 'node:test'
import assert from 'node:assert/strict'
import { ishodGlasanja, porukaGreske } from '../src/lib/glasanje.js'

const glasanje = (glasovi1, glasovi2) => ({ film1: 'Alien', film2: 'Arrival', rok: 1000n, glasovi1, glasovi2 })

test('K28: prvi film s vise glasova je pobjednik', () => {
  assert.equal(ishodGlasanja(glasanje(3n, 1n), 1001), 'Pobjednik: Alien')
})
test('K28: drugi film s vise glasova je pobjednik', () => {
  assert.equal(ishodGlasanja(glasanje(1n, 3n), 1001), 'Pobjednik: Arrival')
})
test('K29: jednaki pozitivni brojevi glasova daju nerijesen ishod', () => {
  assert.equal(ishodGlasanja(glasanje(2n, 2n), 1001), 'Neriješeno')
})
test('K30: nula glasova za oba filma znaci da nema glasova', () => {
  assert.equal(ishodGlasanja(glasanje(0n, 0n), 1001), 'Nema glasova')
})
test('K43: prije roka nema konacnog pobjednika ni uz prednost jednog filma', () => {
  assert.equal(ishodGlasanja(glasanje(3n, 0n), 999), 'Glasanje u tijeku')
})
test('K43: pomicanje lokalnog sata ne mijenja ishod istog bloka', t => {
  t.mock.method(Date, 'now', () => 0)
  assert.equal(ishodGlasanja(glasanje(3n, 0n), 1000), 'Pobjednik: Alien')
  Date.now.mock.mockImplementation(() => 9999999999999)
  assert.equal(ishodGlasanja(glasanje(3n, 0n), 999), 'Glasanje u tijeku')
})
test('K28: tocno na roku prikazuje se konacan ishod', () => {
  assert.equal(ishodGlasanja(glasanje(3n, 0n), 1000), 'Pobjednik: Alien')
})
test('Poruke: razlog odbijanja iz ugovora ima prednost nad generickom porukom', () => {
  assert.equal(porukaGreske({ reason: 'Nemas pravo glasa', message: 'execution reverted' }), 'Nemas pravo glasa')
})
test('Poruke: odbijanje potpisa u MetaMasku razumljivo je prikazano', () => {
  assert.equal(porukaGreske({ code: 'ACTION_REJECTED' }), 'Zahtjev je odbijen u novčaniku.')
  assert.equal(porukaGreske({ code: 4001 }), 'Zahtjev je odbijen u novčaniku.')
})
test('Poruke: greska RPC-a prikazuje se i bez reason polja', () => {
  assert.equal(porukaGreske({ info: { error: { message: 'RPC nedostupan' } } }), 'RPC nedostupan')
})
