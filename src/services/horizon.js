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

export async function findPaymentByMemo(publicKey, memo) {
  const res = await server
    .transactions()
    .forAccount(publicKey)
    .order('desc')
    .limit(50)
    .call()

  for (const tx of res.records) {
    if (tx.memo_type !== 'text' || !tx.memo) continue
    if (!tx.memo.includes(memo)) continue

    const ops = await server.operations().forTransaction(tx.hash).call()
    const payment = ops.records.find(
      (op) => op.type === 'payment' && op.to === publicKey && op.asset_type === 'native',
    )
    if (payment) {
      return {
        hash: tx.hash,
        amount: parseFloat(payment.amount),
        from: payment.from,
        memo: tx.memo,
        createdAt: tx.created_at,
      }
    }
  }

  return null
}
