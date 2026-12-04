import tokenAbi from './FilmskiBodovi.json'
import modulAbi from './FilmskiKlubModul.json'

export const CHAIN_ID = 11155111n
export const RPC_URL = 'https://ethereum-sepolia-rpc.publicnode.com'
export const TOKEN_ADRESA = '0xe22b7436b34c083353cf705688393f9e691bf71d'
export const MODUL_ADRESA = '0xe81932f5426118af017bd48af121f37543e0ecea'
export const TOKEN_ABI = tokenAbi
export const MODUL_ABI = modulAbi
export const explorer = (vrsta, vrijednost) => `https://sepolia.etherscan.io/${vrsta}/${vrijednost}`
