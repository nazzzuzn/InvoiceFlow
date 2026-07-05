import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import cors from 'cors'
import Groq from 'groq-sdk'
import { parseInvoiceFallback } from './fallbackParser.js'

console.log('ENV CHECK:', process.env.GROQ_API_KEY ? 'OK' : 'MISSING')

const app = express()

const PORT = process.env.PORT || 3001
const XLM_TRY_RATE = parseFloat(process.env.XLM_TRY_RATE || '15')

app.use(cors())
app.use(express.json())

const groq = process.env.GROQ_API_KEY
  ? new Groq({
      apiKey: process.env.GROQ_API_KEY,
    })
  : null

const SYSTEM_PROMPT = `Sen InvoiceFlow adlı bir fatura asistanısın.

Kullanıcının Türkçe veya İngilizce doğal dil girdisinden yapılandırılmış fatura verisi çıkar.

Yalnızca geçerli JSON döndür.

{
  "clientName":"",
  "clientEmail":"",
  "items":[
    {
      "description":"",
      "quantity":1,
      "unitPrice":1000,
      "amount":1000
    }
  ],
  "totalAmount":1000,
  "currency":"TRY",
  "dueDate":"YYYY-MM-DD",
  "notes":"",
  "summary":""
}

Kurallar:

- JSON dışında hiçbir şey yazma.
- currency belirtilmemişse TRY kullan.
- dueDate belirtilmemişse bugünden 14 gün sonrası olsun.
- totalAmount kalemlerin toplamına eşit olsun.
- quantity sayı olsun.
- unitPrice sayı olsun.
- amount sayı olsun.
`

// HEALTH
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    aiMode: groq ? 'groq' : 'fallback',
    xlmTryRate: XLM_TRY_RATE,
  })
})

// AI FATURA
app.post('/api/generate-invoice', async (req, res) => {
  try {
    const { text } = req.body

    if (!text || text.trim().length < 5) {
      return res.status(400).json({
        error: 'Lütfen bir fatura açıklaması girin.',
      })
    }

    let invoiceData
    let aiMode = 'fallback'

    if (groq) {
      aiMode = 'groq'

      const completion = await groq.chat.completions.create({
        model: 'openai/gpt-oss-120b',
        temperature: 0.2,
        response_format: {
          type: 'json_object',
        },
        messages: [
          {
            role: 'system',
            content: SYSTEM_PROMPT,
          },
          {
            role: 'user',
            content: text.trim(),
          },
        ],
      })

      const content = completion.choices[0].message.content

      invoiceData = JSON.parse(content)
    } else {
      invoiceData = parseInvoiceFallback(text.trim())
    }

    const totalAmount = Number(invoiceData.totalAmount || 0)

    const xlmAmount = Number(
      (totalAmount / XLM_TRY_RATE).toFixed(7)
    )

    res.json({
      aiMode,
      invoice: {
        ...invoiceData,
        totalAmount,
        xlmAmount,
        xlmTryRate: XLM_TRY_RATE,
        rawInput: text.trim(),
      },
    })
  } catch (err) {
    console.error(err)

    res.status(500).json({
      error: err.message || 'Sunucu hatası oluştu.',
    })
  }
})

app.listen(PORT, () => {
  console.log(`InvoiceFlow API http://localhost:${PORT}`)
  console.log(`AI mode: ${groq ? 'GROQ' : 'FALLBACK'}`)
})