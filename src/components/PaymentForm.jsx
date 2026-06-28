import { useState } from 'react'

function isValidStellarAddress(address) {
  return /^G[A-Z2-7]{55}$/.test(address)
}

export default function PaymentForm({ onSubmit, disabled, loading }) {
  const [destination, setDestination] = useState('')
  const [amount, setAmount] = useState('1')
  const [validationError, setValidationError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setValidationError('')

    if (!isValidStellarAddress(destination)) {
      setValidationError('Geçerli bir Stellar adresi girin (G ile başlar, 56 karakter).')
      return
    }

    const parsed = parseFloat(amount)
    if (Number.isNaN(parsed) || parsed <= 0) {
      setValidationError('Geçerli bir tutar girin.')
      return
    }

    onSubmit(destination, parsed.toFixed(7))
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>XLM Gönder</h2>
      <label>
        Alıcı Adresi
        <input
          type="text"
          placeholder="G..."
          value={destination}
          onChange={(e) => setDestination(e.target.value.trim())}
          disabled={disabled || loading}
        />
      </label>
      <label>
        Tutar (XLM)
        <input
          type="number"
          min="0.0000001"
          step="0.0000001"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          disabled={disabled || loading}
        />
      </label>
      {validationError && <p className="error-text">{validationError}</p>}
      <button type="submit" className="btn btn-primary" disabled={disabled || loading}>
        {loading ? 'Gönderiliyor...' : 'Testnet Ödemesi Gönder'}
      </button>
    </form>
  )
}
