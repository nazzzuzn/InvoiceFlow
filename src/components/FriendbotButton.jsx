export default function FriendbotButton({ publicKey, onSuccess, disabled, loading, setLoading }) {
  const handleClick = async () => {
    if (!publicKey) return
    setLoading(true)
    try {
      const res = await fetch(
        `https://friendbot.stellar.org?addr=${encodeURIComponent(publicKey)}`,
      )
      if (!res.ok) throw new Error('Test XLM alınamadı')
      await onSuccess()
    } catch (err) {
      alert(err.message || 'Friendbot hatası')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      className="btn btn-secondary"
      onClick={handleClick}
      disabled={disabled || loading}
    >
      {loading ? 'Yükleniyor...' : 'Test XLM Al (Friendbot)'}
    </button>
  )
}
