import {
  TransactionBuilder,
  Operation,
  Asset,
  Memo,
} from '@stellar/stellar-sdk'
import { signTransaction } from '@stellar/freighter-api'
import { server, NETWORK_PASSPHRASE } from '../config/stellar'

export async function sendPayment(publicKey, destination, amount, memo) {
  const sourceAccount = await server.loadAccount(publicKey)

  const builder = new TransactionBuilder(sourceAccount, {
    fee: '100',
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      Operation.payment({
        destination,
        asset: Asset.native(),
        amount: amount.toString(),
      }),
    )

  if (memo) {
    builder.addMemo(Memo.text(memo.slice(0, 28)))
  }

  const transaction = builder.setTimeout(30).build()

  const signedXdr = await signTransaction(transaction.toXDR(), {
    networkPassphrase: NETWORK_PASSPHRASE,
  })

  if (typeof signedXdr !== 'string') {
    throw new Error('İşlem imzalanmadı')
  }

  const signedTx = TransactionBuilder.fromXDR(signedXdr, NETWORK_PASSPHRASE)
  const result = await server.submitTransaction(signedTx)

  return {
    hash: result.hash,
    destination,
    amount,
  }
}
