import { v4 as uuidv4 } from 'uuid'

const STORAGE_KEY = 'invoiceflow_invoices'

export function createInvoiceId() {
  return uuidv4().slice(0, 8).toUpperCase()
}

export function buildMemo(invoiceId) {
  return `INV-${invoiceId}`
}

export function getAllInvoices(ownerPublicKey) {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []
  try {
    const all = JSON.parse(raw)
    return all
      .filter((inv) => inv.ownerPublicKey === ownerPublicKey)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  } catch {
    return []
  }
}

export function getInvoiceById(invoiceId) {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    const all = JSON.parse(raw)
    return all.find((inv) => inv.id === invoiceId) || null
  } catch {
    return null
  }
}

export function saveInvoice(invoice) {
  const raw = localStorage.getItem(STORAGE_KEY)
  const all = raw ? JSON.parse(raw) : []
  const idx = all.findIndex((inv) => inv.id === invoice.id)
  if (idx >= 0) {
    all[idx] = invoice
  } else {
    all.push(invoice)
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
  return invoice
}

export function createInvoiceFromAiData(aiData, ownerPublicKey) {
  const id = createInvoiceId()
  const invoice = {
    id,
    memo: buildMemo(id),
    ownerPublicKey,
    status: 'pending',
    createdAt: new Date().toISOString(),
    paidAt: null,
    paidTxHash: null,
    clientName: aiData.clientName || 'Müşteri',
    clientEmail: aiData.clientEmail || '',
    items: aiData.items || [],
    totalAmount: aiData.totalAmount,
    currency: aiData.currency || 'TRY',
    xlmAmount: aiData.xlmAmount,
    xlmTryRate: aiData.xlmTryRate,
    dueDate: aiData.dueDate,
    notes: aiData.notes || '',
    summary: aiData.summary || '',
    rawInput: aiData.rawInput || '',
    aiMode: aiData.aiMode || 'unknown',
  }
  return saveInvoice(invoice)
}

export function markInvoicePaid(invoiceId, txHash) {
  const invoice = getInvoiceById(invoiceId)
  if (!invoice) return null
  invoice.status = 'paid'
  invoice.paidAt = new Date().toISOString()
  invoice.paidTxHash = txHash
  return saveInvoice(invoice)
}

export function getInvoiceStats(invoices) {
  const total = invoices.length
  const paid = invoices.filter((i) => i.status === 'paid').length
  const pending = invoices.filter((i) => i.status === 'pending').length
  const overdue = invoices.filter(
    (i) => i.status === 'pending' && new Date(i.dueDate) < new Date(),
  ).length
  const totalRevenueXlm = invoices
    .filter((i) => i.status === 'paid')
    .reduce((sum, i) => sum + (i.xlmAmount || 0), 0)

  return { total, paid, pending, overdue, totalRevenueXlm }
}

export function isOverdue(invoice) {
  return invoice.status === 'pending' && new Date(invoice.dueDate) < new Date()
}
