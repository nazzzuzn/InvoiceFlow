export function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatXlm(amount) {
  if (amount == null) return '0 XLM'
  return `${Number(amount).toFixed(4)} XLM`
}

export function formatTry(amount) {
  if (amount == null) return '0 ₺'
  return `${Number(amount).toLocaleString('tr-TR')} ₺`
}

export function shortenKey(key, chars = 6) {
  if (!key) return ''
  return `${key.slice(0, chars)}…${key.slice(-chars)}`
}

export function buildStellarPaymentUri(destination, amount, memo) {
  const params = new URLSearchParams({
    destination,
    amount: String(amount),
  })
  if (memo) params.set('memo', memo)
  return `web+stellar:pay?${params.toString()}`
}

export function getExplorerUrl(hash) {
  return `https://stellar.expert/explorer/testnet/tx/${hash}`
}
