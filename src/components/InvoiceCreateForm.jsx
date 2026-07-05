import { useState } from 'react'

const EXAMPLE =
  'Acme Yazılım için web sitesi tasarımı, 5000 TL, 14 gün vade. Logo ve responsive tasarım dahil.'

export default function InvoiceCreateForm({ onSubmit, loading, aiMode }) {
  const [text, setText] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(text)
  }

  return (
    <form className="card invoice-create" onSubmit={handleSubmit}>
      <div className="card-header">
        <h2>AI ile Fatura Oluştur</h2>
        <span className={`ai-badge ${aiMode === 'openai' ? 'ai-live' : 'ai-fallback'}`}>
          {aiMode === 'openai' ? 'OpenAI' : 'Fallback'}
        </span>
      </div>
      <p className="hint">
        Doğal dilde yazın — AI müşteri, kalemler, tutar ve vade tarihini otomatik çıkarır.
      </p>
      <label>
        Fatura açıklaması
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={EXAMPLE}
          rows={4}
          disabled={loading}
        />
      </label>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={() => setText(EXAMPLE)} disabled={loading}>
          Örnek doldur
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading || text.trim().length < 10}>
          {loading ? 'AI oluşturuyor…' : 'Fatura Oluştur'}
        </button>
      </div>
    </form>
  )
}
