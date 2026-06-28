import { useState, useCallback, useEffect } from 'react'
import { useWallet } from './hooks/useWallet'
import { getXlmBalance } from './services/horizon'
import { sendPayment } from './services/payment'
import WalletConnect from './components/WalletConnect'
import BalanceCard from './components/BalanceCard'
import PaymentForm from './components/PaymentForm'
import TxStatus from './components/TxStatus'
import FriendbotButton from './components/FriendbotButton'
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
  const [balanceError, setBalanceError] = useState(null)
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [friendbotLoading, setFriendbotLoading] = useState(false)
  const [txStatus, setTxStatus] = useState(null)

  const refreshBalance = useCallback(async () => {
    if (!publicKey) return
    setBalanceLoading(true)
    setBalanceError(null)
    try {
      const xlm = await getXlmBalance(publicKey)
      setBalance(xlm)
    } catch (err) {
      if (err?.response?.status === 404) {
        setBalanceError('Hesap henüz aktif değil. "Test XLM Al" butonuna tıklayın.')
        setBalance(0)
      } else {
        setBalanceError(parseStellarError(err))
      }
    } finally {
      setBalanceLoading(false)
    }
  }, [publicKey])

  useEffect(() => {
    if (publicKey) {
      refreshBalance()
    } else {
      setBalance(null)
      setBalanceError(null)
      setTxStatus(null)
    }
  }, [publicKey, refreshBalance])

  const handleConnect = async () => {
    try {
      await connect()
    } catch {
      // error state handled in hook
    }
  }

  const handlePayment = async (destination, amount) => {
    setPaymentLoading(true)
    setTxStatus({ type: 'pending', message: 'Freighter imzası bekleniyor...' })
    try {
      const result = await sendPayment(publicKey, destination, amount)
      setTxStatus({
        type: 'success',
        message: 'Ödemeniz Stellar testnet üzerinde başarıyla gönderildi.',
        hash: result.hash,
        destination: result.destination,
        amount: result.amount,
      })
      await refreshBalance()
    } catch (err) {
      setTxStatus({
        type: 'error',
        message: parseStellarError(err),
      })
    } finally {
      setPaymentLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="hero">
        <p className="badge">Stellar White Belt · Testnet</p>
        <h1>Simple Payment dApp</h1>
        <p className="subtitle">
          Freighter cüzdanını bağla, bakiyeni gör, testnet üzerinde XLM gönder.
        </p>
      </header>

      <main className="grid">
        <section>
          <WalletConnect
            publicKey={publicKey}
            loading={walletLoading}
            onConnect={handleConnect}
            onDisconnect={disconnect}
          />
          {walletError && <p className="error-text">{walletError}</p>}

          {publicKey && (
            <div className="actions-row">
              <FriendbotButton
                publicKey={publicKey}
                onSuccess={refreshBalance}
                disabled={friendbotLoading || paymentLoading}
                loading={friendbotLoading}
                setLoading={setFriendbotLoading}
              />
            </div>
          )}
        </section>

        {publicKey && (
          <>
            <BalanceCard
              balance={balance}
              loading={balanceLoading}
              error={balanceError}
              onRefresh={refreshBalance}
            />
            <PaymentForm
              onSubmit={handlePayment}
              disabled={!publicKey}
              loading={paymentLoading}
            />
            <TxStatus status={txStatus?.type === 'pending' ? null : txStatus} />
            {txStatus?.type === 'pending' && (
              <div className="card tx-status pending">
                <p>{txStatus.message}</p>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="learn-panel card">
        <h3>Öğrenme Notları</h3>
        <ul>
          <li>
            <strong>Freighter:</strong> Tarayıcı cüzdanı; private key asla uygulamaya girmez.
          </li>
          <li>
            <strong>Testnet:</strong> Gerçek para yok; Friendbot ücretsiz test XLM verir.
          </li>
          <li>
            <strong>Horizon API:</strong> Bakiye okuma ve işlem gönderme için kullanılır.
          </li>
          <li>
            <strong>Payment:</strong> Kullanıcı Freighter ile imzalar, işlem ağa gönderilir.
          </li>
        </ul>
      </footer>
    </div>
  )
}
