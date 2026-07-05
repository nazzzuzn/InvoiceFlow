const API_BASE = '/api'

export async function checkApiHealth() {
  const res = await fetch(`${API_BASE}/health`)

  if (!res.ok) {
    throw new Error('API sunucusuna ulaşılamadı')
  }

  return res.json()
}

export async function generateInvoiceFromText(text) {
  const res = await fetch(`${API_BASE}/generate-invoice`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text }),
  })

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.error || 'AI fatura oluşturma başarısız')
  }

  return data
}
