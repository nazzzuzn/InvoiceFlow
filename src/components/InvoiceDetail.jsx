import { QRCodeSVG } from 'qrcode.react'
import { formatDate, formatTry, formatXlm, shortenKey, buildStellarPaymentUri, getExplorerUrl } from '../utils/format'
import { isOverdue } from '../services/invoices'

export default function InvoiceDetail({
  invoice,
  ownerPublicKey,
  onCheckPayment,
  onPayDemo,
  checkingPayment,
  payingDemo,
}) {
  if (!invoice) {
    return (
      <div className="card empty-state">
        <h3>Fatura seçin</h3>
        <p className="muted">Detayları görmek için listeden bir fatura seçin.</p>
      </div>
    )
  }

  const paymentUri = buildStellarPaymentUri(ownerPublicKey, invoice.xlmAmount, invoice.memo)
  const overdue = isOverdue(invoice)

  return (
    <div className="card invoice-detail">
      <div className="card-header">
        <h2>Fatura #{invoice.id}</h2>
        <span
          className={`status-pill ${
            invoice.status === 'paid'
              ? 'status-paid'
              : overdue
                ? 'status-overdue'
                : 'status-pending'
          }`}
        >
          {invoice.status === 'paid' ? 'Ödendi' : overdue ? 'Gecikmiş' : 'Bekliyor'}
        </span>
      </div>

      {invoice.summary && <p className="invoice-summary">{invoice.summary}</p>}

      <div className="detail-grid">
        <div>
          <span className="detail-label">Müşteri</span>
          <span className="detail-value">{invoice.clientName}</span>
        </div>
        <div>
          <span className="detail-label">Vade</span>
          <span className="detail-value">{formatDate(invoice.dueDate)}</span>
        </div>
        <div>
          <span className="detail-label">Tutar (TRY)</span>
          <span className="detail-value">{formatTry(invoice.totalAmount)}</span>
        </div>
        <div>
          <span className="detail-label">Tutar (XLM)</span>
          <span className="detail-value highlight">{formatXlm(invoice.xlmAmount)}</span>
        </div>
      </div>

      <div className="items-table">
        <h3>Kalemler</h3>
        <table>
          <thead>
            <tr>
              <th>Açıklama</th>
              <th>Adet</th>
              <th>Birim</th>
              <th>Toplam</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, i) => (
              <tr key={i}>
                <td>{item.description}</td>
                <td>{item.quantity}</td>
                <td>{formatTry(item.unitPrice)}</td>
                <td>{formatTry(item.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {invoice.status === 'pending' && (
        <div className="payment-box">
          <h3>Ödeme Bilgileri</h3>
          <p className="hint">
            Müşteri aşağıdaki adrese <strong>{formatXlm(invoice.xlmAmount)}</strong> göndermeli ve
            memo alanına <code>{invoice.memo}</code> yazmalı.
          </p>
          <div className="qr-row">
            <QRCodeSVG value={paymentUri} size={140} bgColor="#ffffff" fgColor="#0b1020" level="M" />
            <div className="payment-fields">
              <div>
                <span className="detail-label">Stellar Adres</span>
                <code className="mono">{ownerPublicKey}</code>
              </div>
              <div>
                <span className="detail-label">Memo (zorunlu)</span>
                <code className="mono">{invoice.memo}</code>
              </div>
              <div>
                <span className="detail-label">Kur bilgisi</span>
                <span className="detail-value">1 XLM ≈ {invoice.xlmTryRate} TRY (testnet demo)</span>
              </div>
            </div>
          </div>
          <div className="payment-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onCheckPayment(invoice.id)}
              disabled={checkingPayment}
            >
              {checkingPayment ? 'Kontrol ediliyor…' : 'Ödemeyi Kontrol Et'}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onPayDemo(invoice)}
              disabled={payingDemo}
            >
              {payingDemo ? 'Gönderiliyor…' : 'Demo: Test Ödemesi Gönder'}
            </button>
          </div>
        </div>
      )}

      {invoice.status === 'paid' && (
        <div className="paid-box">
          <p>Ödeme alındı — {formatDate(invoice.paidAt)}</p>
          {invoice.paidTxHash && (
            <a href={getExplorerUrl(invoice.paidTxHash)} target="_blank" rel="noreferrer">
              İşlemi Explorer'da gör →
            </a>
          )}
        </div>
      )}

      <p className="muted ai-note">
        AI modu: {invoice.aiMode} · Oluşturulma: {formatDate(invoice.createdAt)}
      </p>
    </div>
  )
}
