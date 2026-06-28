export default function WalletConnect({ publicKey, loading, onConnect, onDisconnect }) {
  if (publicKey) {
    return (
      <div className="wallet-card connected">
        <div className="wallet-status">
          <span className="status-dot" />
          <strong>Cüzdan Bağlı</strong>
        </div>
        <p className="public-key" title={publicKey}>
          {publicKey.slice(0, 8)}...{publicKey.slice(-8)}
        </p>
        <button type="button" className="btn btn-secondary" onClick={onDisconnect}>
          Bağlantıyı Kes
        </button>
      </div>
    )
  }

  return (
    <div className="wallet-card">
      <p>Freighter cüzdanınızı bağlayarak başlayın.</p>
      <button type="button" className="btn btn-primary" onClick={onConnect} disabled={loading}>
        {loading ? 'Bağlanıyor...' : 'Cüzdan Bağla'}
      </button>
    </div>
  )
}
