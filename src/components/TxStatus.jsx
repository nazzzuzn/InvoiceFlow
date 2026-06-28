import { EXPLORER_TX_URL } from '../config/stellar'

export default function TxStatus({ status }) {
  if (!status) return null

  const { type, message, hash, destination, amount } = status

  return (
    <div className={`card tx-status ${type}`}>
      <h2>{type === 'success' ? 'İşlem Başarılı' : 'İşlem Başarısız'}</h2>
      <p>{message}</p>
      {type === 'success' && (
        <ul className="tx-summary">
          <li>
            <strong>Alıcı:</strong> {destination}
          </li>
          <li>
            <strong>Tutar:</strong> {amount} XLM
          </li>
          {hash && (
            <li>
              <strong>Hash:</strong>{' '}
              <a href={`${EXPLORER_TX_URL}${hash}`} target="_blank" rel="noreferrer">
                Explorer&apos;da görüntüle
              </a>
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
