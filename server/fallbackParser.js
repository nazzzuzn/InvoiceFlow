/**
 * OPENAI_API_KEY yokken demo amaçlı basit kural tabanlı ayrıştırıcı.
 * Gerçek kullanımda OpenAI API önerilir.
 */
export function parseInvoiceFallback(text) {
  const clientMatch = text.match(
    /(?:müşteri|musteri|client|firma|şirket|sirket)[:\s]+([^,\n.]+)/i,
  )
  const amountMatch =
    text.match(/(\d+(?:[.,]\d+)?)\s*(?:TL|TRY|₺)/i) ||
    text.match(/(\d+(?:[.,]\d+)?)\s*(?:lira)/i) ||
    text.match(/(\d+(?:[.,]\d+)?)/)

  const daysMatch = text.match(/(\d+)\s*(?:gün|gun|day)/i)
  const dueDays = daysMatch ? parseInt(daysMatch[1], 10) : 14

  const dueDate = new Date()
  dueDate.setDate(dueDate.getDate() + dueDays)

  const amount = amountMatch
    ? parseFloat(amountMatch[1].replace(',', '.'))
    : 1000

  const clientName = clientMatch
    ? clientMatch[1].trim()
    : 'Müşteri'

  const description = text.length > 120 ? text.slice(0, 120) + '…' : text

  return {
    clientName,
    clientEmail: '',
    items: [
      {
        description: description.trim(),
        quantity: 1,
        unitPrice: amount,
        amount,
      },
    ],
    totalAmount: amount,
    currency: 'TRY',
    dueDate: dueDate.toISOString().slice(0, 10),
    notes: 'Fallback mod ile oluşturuldu — OPENAI_API_KEY ekleyerek tam AI deneyimini kullanın.',
    summary: `${clientName} için ${amount} TRY tutarında fatura (fallback ayrıştırıcı).`,
  }
}
