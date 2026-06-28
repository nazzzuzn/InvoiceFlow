import { server } from '../config/stellar'

export async function getXlmBalance(publicKey) {
  const account = await server.loadAccount(publicKey)
  const native = account.balances.find((b) => b.asset_type === 'native')
  return native ? parseFloat(native.balance) : 0
}

export async function requestTestnetFunds(publicKey) {
  const res = await fetch(`https://friendbot.stellar.org?addr=${encodeURIComponent(publicKey)}`)
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || 'Friendbot isteği başarısız oldu')
  }
  return res.json()
}
