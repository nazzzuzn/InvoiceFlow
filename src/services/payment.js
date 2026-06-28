import {
  TransactionBuilder,
  Operation,
  Asset,
} from '@stellar/stellar-sdk'
import { signTransaction } from '@stellar/freighter-api'
import { server, NETWORK_PASSPHRASE } from '../config/stellar'

export async function sendPayment(publicKey, destination, amount) {
  const sourceAccount = await server.loadAccount(publicKey)

  const transaction = new TransactionBuilder(sourceAccount, {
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
    .setTimeout(30)
    .build()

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
