import { useState, useCallback, useEffect } from 'react'
import { useWallet } from './hooks/useWallet'
import { getXlmBalance, findPaymentByMemo } from './services/horizon'
import { sendPayment } from './services/payment'
import { generateInvoiceFromText, checkApiHealth } from './services/ai'
import {
  getAllInvoices,
  createInvoiceFromAiData,
  markInvoicePaid,
  getInvoiceStats,
  getInvoiceById,
} from './services/invoices'
import WalletConnect from './components/WalletConnect'
import FriendbotButton from './components/FriendbotButton'
import Dashboard from './components/Dashboard'
import InvoiceCreateForm from './components/InvoiceCreateForm'
import InvoiceList from './components/InvoiceList'
import InvoiceDetail from './components/InvoiceDetail'
import './App.css'

function parseStellarError(err) {
  if (err?.response?.data?.extras?.result_codes) {
    const codes = err.response.data.extras.result_codes
    return `Stellar hatası: ${JSON.stringify(codes)}`
  }
  if (err?.message?.includes('User declined')) {
    return 'İşlem cüzdanda iptal edildi.'
  }
  return err?.message || 'Bilinmeyen bir hata oluştu.'
}

export default function App() {
  const { publicKey, loading: walletLoading, error: walletError, connect, disconnect } =
    useWallet()

  const [balance, setBalance] = useState(null)
  const [balanceLoading, setBalanceLoading] = useState(false)
  const [friendbotLoading, setFriendbotLoading] = useState(false)
  const [aiMode, setAiMode] = useState('fallback')
  const [apiError, setApiError] = useState(null)

  const [invoices, setInvoices] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState(null)
  const [checkingPayment, setCheckingPayment] = useState(false)
  const [payingDemo, setPayingDemo] = useState(false)
  const [toast, setToast] = useState(null)

  const refreshBalance = useCallback(async () => {
    if (!publicKey) return
    setBalanceLoading(true)
    try {
      const xlm = await getXlmBalance(publicKey)
      setBalance(xlm)
    } catch {
      setBalance(0)
    } finally {
      setBalanceLoading(false)
    }
  }, [publicKey])

  const reloadInvoices = useCallback(() => {
    if (!publicKey) return
    const list = getAllInvoices(publicKey)
    setInvoices(list)
    return list
  }, [publicKey])

  useEffect(() => {
    checkApiHealth()
      .then((data) => setAiMode(data.aiMode))
      .catch(() => setApiError('API sunucusu çalışmıyor. npm run dev ile başlatın.'))
  }, [])

  useEffect(() => {
    if (publicKey) {
      refreshBalance()
      reloadInvoices()
    } else {
      setBalance(null)
      setInvoices([])
      setSelectedId(null)
    }
  }, [publicKey, refreshBalance, reloadInvoices])

  const showToast = (message, type = 'info') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4000)
  }

  const handleCreateInvoice = async (text) => {
    setAiLoading(true)
    setAiError(null)
    try {
      const result = await generateInvoiceFromText(text)
      setAiMode(result.aiMode)
      const invoice = createInvoiceFromAiData(
        { ...result.invoice, aiMode: result.aiMode },
        publicKey,
      )
      reloadInvoices()
      setSelectedId(invoice.id)
      showToast('Fatura AI ile oluşturuldu!', 'success')
    } catch (err) {
      setAiError(err.message)
    } finally {
      setAiLoading(false)
    }
  }

  const handleCheckPayment = async (invoiceId) => {
    const invoice = getInvoiceById(invoiceId)
    if (!invoice) return

    setCheckingPayment(true)
    try {
      const payment = await findPaymentByMemo(publicKey, invoice.memo)
      if (payment) {
        markInvoicePaid(invoiceId, payment.hash)
        reloadInvoices()
        showToast('Ödeme bulundu ve fatura güncellendi!', 'success')
      } else {
        showToast('Henüz bu memo ile ödeme bulunamadı.', 'info')
      }
    } catch (err) {
      showToast(parseStellarError(err), 'error')
    } finally {
      setCheckingPayment(false)
    }
  }

  const handlePayDemo = async (invoice) => {
    setPayingDemo(true)
    try {
      const result = await sendPayment(
        publicKey,
        publicKey,
        invoice.xlmAmount,
        invoice.memo,
      )
      markInvoicePaid(invoice.id, result.hash)
      reloadInvoices()
      await refreshBalance()
      showToast('Demo ödeme başarılı!', 'success')
    } catch (err) {
      showToast(parseStellarError(err), 'error')
    } finally {
      setPayingDemo(false)
    }
  }

  const stats = getInvoiceStats(invoices)
  const selectedInvoice = selectedId ? getInvoiceById(selectedId) : null

  return (
    <div className="app">
      <header className="hero">
        <p className="badge">InvoiceFlow · Stellar Testnet · AI Powered</p>
        <h1>AI Fatura & Stellar Ödeme</h1>
        <p className="subtitle">
          Doğal dilde fatura yazın, AI yapılandırsın, müşteriniz Stellar ile anında ödesin.
        </p>
      </header>

      {apiError && <div className="banner banner-error">{apiError}</div>}

      <main>
        <section className="top-bar">
          <WalletConnect
            publicKey={publicKey}
            loading={walletLoading}
            onConnect={connect}
            onDisconnect={disconnect}
          />
          {walletError && <p className="error-text">{walletError}</p>}
          {publicKey && (
            <div className="wallet-extras">
              <div className="balance-chip">
                Bakiye: {balanceLoading ? '…' : `${balance?.toFixed?.(4) ?? '0'} XLM`}
              </div>
              <FriendbotButton
                publicKey={publicKey}
                onSuccess={refreshBalance}
                disabled={friendbotLoading}
                loading={friendbotLoading}
                setLoading={setFriendbotLoading}
              />
            </div>
          )}
        </section>

        {!publicKey ? (
          <div className="card connect-prompt">
            <h2>Başlamak için cüzdanınızı bağlayın</h2>
            <p className="muted">
              Freighter cüzdanınızı Testnet modunda bağlayın. Faturalarınız cüzdan adresinize
              bağlı olarak kaydedilir.
            </p>
          </div>
        ) : (
          <>
            <Dashboard stats={stats} />
            <div className="layout-grid">
              <div className="layout-left">
                <InvoiceCreateForm
                  onSubmit={handleCreateInvoice}
                  loading={aiLoading}
                  aiMode={aiMode}
                />
                {aiError && <p className="error-text">{aiError}</p>}
                <InvoiceList
                  invoices={invoices}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                />
              </div>
              <div className="layout-right">
                <InvoiceDetail
                  invoice={selectedInvoice}
                  ownerPublicKey={publicKey}
                  onCheckPayment={handleCheckPayment}
                  onPayDemo={handlePayDemo}
                  checkingPayment={checkingPayment}
                  payingDemo={payingDemo}
                />
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="learn-panel card">
        <h3>InvoiceFlow Nasıl Çalışır?</h3>
        <ul>
          <li>
            <strong>AI Fatura:</strong> Doğal dil girdisinden müşteri, kalemler ve vade otomatik
            çıkarılır (Groq Llama 3 70B).
          </li>
          <li>
            <strong>Stellar Ödeme:</strong> Müşteri QR kod veya adres + memo ile XLM gönderir.
          </li>
          <li>
            <strong>Ödeme Takibi:</strong> Memo eşleşmesiyle Horizon üzerinden otomatik kontrol.
          </li>
          <li>
            <strong>Demo Ödeme:</strong> Testnet'te kendi cüzdanınızdan ödeme simülasyonu yapın.
          </li>
        </ul>
      </footer>

      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}
    </div>
  )
}
