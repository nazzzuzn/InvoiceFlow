# Stellar White Belt – Simple Payment dApp

Stellar **Testnet** üzerinde çalışan, Freighter cüzdan entegrasyonlu basit bir XLM ödeme uygulaması. White Belt (Seviye 1) gereksinimlerini karşılar.

## Özellikler

- Freighter cüzdan bağlama / bağlantıyı kesme
- Bağlı cüzdanın XLM bakiyesini görüntüleme
- Testnet üzerinde XLM transferi gönderme
- İşlem başarı / hata geri bildirimi + Stellar Explorer linki
- Friendbot ile tek tıkla test XLM alma

## Gereksinimler

- [Node.js](https://nodejs.org/) 18+
- [Freighter](https://www.freighter.app/) tarayıcı eklentisi (Testnet modunda)

## Kurulum

```bash
git clone https://github.com/nazzzuzn/stellar-white-belt-dapp.git
cd stellar-white-belt-dapp
npm install
npm run dev
```

Tarayıcıda `http://localhost:5173` adresini açın.

> Windows PowerShell'de `npm` hata verirse: `npm.cmd install` ve `npm.cmd run dev` kullanın.

## Kullanım

1. Freighter'ı kurun ve ağı **Testnet** yapın.
2. Uygulamada **Cüzdan Bağla**'ya tıklayın.
3. Bakiye 0 ise **Test XLM Al (Friendbot)** butonuna tıklayın.
4. Alıcı Stellar adresi (`G...`) ve tutar girin.
5. Freighter'da işlemi onaylayın.
6. Başarı mesajını ve explorer linkini kontrol edin.

## Ekran Görüntüleri

### 1. Cüzdan bağlı ve bakiye görünüyor

Freighter cüzdan bağlandıktan sonra XLM bakiyesi arayüzde gösterilir.

![Cüzdan bağlı ve bakiye](screenshots/wallet_connected-balance.png)

### 2. Testnet XLM ödemesi

Alıcı adresi ve tutar girilerek testnet üzerinde XLM transferi başlatılır.

![Testnet ödemesi](screenshots/payment_success.png)

### 3. İşlem sonucu

Transfer tamamlandığında kullanıcıya başarı mesajı, işlem özeti ve explorer linki gösterilir.

![İşlem sonucu](screenshots/tx_result.png)

## Teknolojiler

- React + Vite
- [@stellar/stellar-sdk](https://www.npmjs.com/package/@stellar/stellar-sdk)
- [@stellar/freighter-api](https://www.npmjs.com/package/@stellar/freighter-api)
- Stellar Testnet Horizon: `https://horizon-testnet.stellar.org`

## Proje Yapısı

```
src/
├── components/     # UI bileşenleri
├── config/         # Stellar ağ ayarları
├── hooks/          # Freighter cüzdan hook'u
├── services/       # Horizon & payment mantığı
└── App.jsx         # Ana uygulama
```

## Öğrenme Notları

- **Public Key (`G...`)**: Hesap adresiniz; paylaşılabilir.
- **Secret Key**: Asla uygulamaya girmez; Freighter'da kalır.
- **Horizon**: Blockchain verisini okumak için REST API.
- **Friendbot**: Testnet'te ücretsiz test XLM dağıtır.

## Lisans

MIT
