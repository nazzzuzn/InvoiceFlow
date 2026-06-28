export default function BalanceCard({ balance, loading, error, onRefresh }) {
  return (
    <div className="card">
      <div className="card-header">
        <h2>XLM Bakiyesi</h2>
        <button type="button" className="btn btn-ghost" onClick={onRefresh} disabled={loading}>
          Yenile
        </button>
      </div>
      {loading && <p className="muted">Bakiye yükleniyor...</p>}
      {error && <p className="error-text">{error}</p>}
      {!loading && !error && (
        <p className="balance-amount">
          {balance !== null ? balance.toFixed(7) : '—'} <span>XLM</span>
        </p>
      )}
      <p className="hint">Testnet bakiyesi — gerçek para değildir.</p>
    </div>
  )
}
