# InvoiceFlow – AI Fatura & Stellar Ödeme

Freelancer ve küçük işletmeler için **yapay zeka destekli fatura oluşturma** ve **Stellar testnet üzerinden anlık ödeme takibi** sağlayan Web3 uygulaması.

> White Belt projesinin gelişmiş final versiyonu. InvoiceFlow, doğal dilde yazılan metni yapılandırılmış faturaya çevirir, Stellar ödeme linki + QR kod üretir ve testnet üzerinde ödeme takibini otomatik yapar.

## Proje Özeti

**Problem:** Freelancer'lar fatura kesmek, ödeme bilgilerini paylaşmak ve ödemenin gelip gelmediğini takip etmek için birden fazla araç kullanmak zorunda.

**Çözüm:** InvoiceFlow'da doğal dilde yazdığınız metni AI yapılandırılmış faturaya dönüştürür; müşterinize Stellar adresi + QR kod + memo ile ödeme linki verir; ödeme geldiğinde Horizon API üzerinden otomatik eşleştirir.

## Özellikler

- **AI Fatura Oluşturma** — Groq API kullanılarak doğal dil girdisinden müşteri, kalemler, tutar ve vade bilgileri otomatik çıkarılır.
- **Freighter Cüzdan** — Testnet bağlantısı, bakiye görüntüleme, Friendbot
- **TRY → XLM Dönüşümü** — Demo kur ile testnet ödeme tutarı hesaplama
- **QR Kod & Ödeme URI** — Müşteri tarafı için `web+stellar:pay` formatı
- **Memo ile Ödeme Takibi** — Her faturaya benzersiz `INV-XXXXXXXX` memo
- **Dashboard** — Toplam, bekleyen, ödenen, gecikmiş fatura istatistikleri
- **Demo Ödeme** — Testnet'te kendi cüzdanınızdan ödeme simülasyonu

## Kullanılan Teknolojiler

| Katman | Teknoloji |
|--------|-----------|
| Frontend | React 18, Vite 6 |
| Blockchain | Stellar SDK, Freighter API, Horizon Testnet |
| AI | Groq API |
| Backend | Express.js (API proxy — API key güvenliği) |
| Diğer | qrcode.react, uuid, localStorage |

### AI Araçları

| Araç | Kullanım |
|------|----------|
| **Groq API** | Kullanıcının doğal dilde yazdığı açıklamayı yapılandırılmış fatura verisine dönüştürür. |
| **Cursor AI** | Projenin geliştirilmesi, kod üretimi ve hata düzeltme süreçlerinde yardımcı olarak kullanılmıştır. |
| **Fallback Parser** | API anahtarı bulunmadığında demo amaçlı çalışan kural tabanlı ayrıştırıcıdır. |

AI, InvoiceFlow'un temel özelliğidir. Kullanıcı klasik form doldurmak yerine doğal dilde açıklama yazar; Groq API bu açıklamayı otomatik olarak yapılandırılmış fatura verisine dönüştürür.

## Kurulum

### Gereksinimler

- Node.js 18+
- npm
- [Freighter](https://www.freighter.app/) tarayıcı eklentisi (Testnet modunda)
- Groq API anahtarı (ücretsiz)

### Adımlar

```bash
git clone https://github.com/nazzzuzn/InvoiceFlow.git
cd InvoiceFlow
npm install

# .env dosyasını oluşturun
cp .env.example .env
# .env dosyasına kendi Groq API anahtarınızı ekleyin
npm run dev
```

- Frontend: `http://localhost:5173`
- API: `http://localhost:3001`

> Windows PowerShell'de sorun olursa: `npm.cmd run dev`

## Kullanım

1. Freighter'ı kurun, ağı **Testnet** yapın.
2. Uygulamada **Cüzdan Bağla**'ya tıklayın.
3. Bakiye 0 ise **Test XLM Al** butonunu kullanın.
4. AI fatura alanına yazın:
   > *"Acme Yazılım için web sitesi tasarımı, 5000 TL, 14 gün vade."*
5. **Fatura Oluştur** → AI kalemleri, tutarı ve vadeyi çıkarır.
6. Fatura detayında QR kodu ve memo'yu müşterinize paylaşın.
7. **Ödemeyi Kontrol Et** ile Horizon'dan memo eşleşmesi arayın.
8. Test için **Demo: Test Ödemesi Gönder** ile kendi cüzdanınızdan ödeme yapın.

## Proje Yapısı

```
server/
├── index.js           # Express API + Groq AI entegrasyonu
└── fallbackParser.js  # API key yokken demo ayrıştırıcı

src/
├── components/        # Dashboard, fatura formu, liste, detay
├── services/
│   ├── ai.js          # AI API istemcisi
│   ├── invoices.js    # Fatura CRUD (localStorage)
│   ├── horizon.js     # Bakiye + ödeme arama
│   └── payment.js     # XLM transfer (memo destekli)
├── hooks/             # Freighter cüzdan hook'u
└── utils/             # Formatlama, QR URI
```

## Değerlendirme Kriterleri Karşılığı

| Kriter | Karşılama |
|--------|-----------|
| Gerçek problem | Freelancer fatura + ödeme takibi sorunu |
| Teknik uygulama | Çalışan dApp, Stellar testnet, Horizon entegrasyonu |
| AI kullanımı | Groq API ile doğal dil açıklamalarını yapılandırılmış fatura verisine dönüştürme |
| UX | Dashboard, fatura listesi, QR, durum rozetleri, toast bildirimleri |
| Dokümantasyon | Bu README + .env.example + ekran görüntüleri |

## Ekran Görüntüleri

### 1. Ana Sayfa

![Ana Sayfa](screenshots/landing.png)

### 2. Dashboard

![Dashboard](screenshots/dashboard.png)

### 3. Fatura Detayı

![Invoice Detail](screenshots/invoice_detail.png)

### 4. Payment Success

![Payment Success](screenshots/payment_success.png)

### 5. Stellar Explorer

![Explorer](screenshots/payment_explorer.png)
## Lisans

MIT
