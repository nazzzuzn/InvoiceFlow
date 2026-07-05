import { formatDate, formatTry, formatXlm } from '../utils/format'
import { isOverdue } from '../services/invoices'

function statusLabel(invoice) {
  if (invoice.status === 'paid') return { text: 'Ödendi', className: 'status-paid' }
  if (isOverdue(invoice)) return { text: 'Gecikmiş', className: 'status-overdue' }
  return { text: 'Bekliyor', className: 'status-pending' }
}

export default function InvoiceList({ invoices, selectedId, onSelect }) {
  if (invoices.length === 0) {
    return (
      <div className="card empty-state">
        <h3>Henüz fatura yok</h3>
        <p className="muted">Yukarıdan AI ile ilk faturanızı oluşturun.</p>
      </div>
    )
  }

  return (
    <div className="card invoice-list">
      <h2>Faturalar</h2>
      <ul className="invoice-items">
        {invoices.map((inv) => {
          const status = statusLabel(inv)
          return (
            <li key={inv.id}>
              <button
                type="button"
                className={`invoice-row ${selectedId === inv.id ? 'active' : ''}`}
                onClick={() => onSelect(inv.id)}
              >
                <div className="invoice-row-top">
                  <strong>{inv.clientName}</strong>
                  <span className={`status-pill ${status.className}`}>{status.text}</span>
                </div>
                <div className="invoice-row-meta">
                  <span>{formatTry(inv.totalAmount)}</span>
                  <span>{formatXlm(inv.xlmAmount)}</span>
                  <span>Vade: {formatDate(inv.dueDate)}</span>
                </div>
                <span className="invoice-id">#{inv.id}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
