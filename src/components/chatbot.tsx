"use client"

import { useState, useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

// SSS fallback - API calismadığında kullanilir
const FAQ_RESPONSES: Record<string, string> = {
  // Siparis
  "siparis": "Siparis vermek icin (/siparis) sayfasina gidin, okulunuzun size verdigi sifrenizi girin, sinif secinizi yapin ve formu doldurun.",
  "nasil siparis": "Siparis vermek icin (/siparis) sayfasina gidin, okulunuzun size verdigi sifrenizi girin, sinif secinizi yapin ve formu doldurun.",
  "siparis ver": "Siparis vermek icin (/siparis) sayfasina gidin. Okul sifrenizi girerek baslayin.",
  "kitap al": "Kitap siparis vermek icin (/siparis) sayfasina gidin ve okul sifrenizi girin.",

  // Sifre
  "sifre": "Okul sifrenizi okul mudurlugunden veya sinif ogretmeninizden alabilirsiniz. Biz sifre veremiyoruz.",
  "sifremi unuttum": "Okul sifrenizi okul mudurlugunden veya sinif ogretmeninizden tekrar alabilirsiniz.",
  "sifre nedir": "Okul sifresi, okulunuz tarafindan tum velilere dagitilan bir giris sifresidir. Okul yonetiminden alabilirsiniz.",
  "sifre nereden": "Okul sifrenizi okul mudurlugunden veya sinif ogretmeninizden alabilirsiniz.",

  // Takip
  "takip": "Siparisini (/siparis-takip) sayfasindan siparis numaraniz ile takip edebilirsiniz.",
  "siparis takip": "Siparisini (/siparis-takip) sayfasindan siparis numaraniz ile takip edebilirsiniz.",
  "kargo": "Kargo durumunuzu (/siparis-takip) sayfasindan siparis numaraniz ile takip edebilirsiniz.",
  "nerede siparis": "Siparisini (/siparis-takip) sayfasindan siparis numaraniz ile takip edebilirsiniz.",

  // Odeme
  "odeme": "Kredi karti ile guvenli online odeme veya kapida odeme secenekleri mevcuttur.",
  "odeme yontem": "Kredi karti (3D Secure) ve kapida odeme seceneklerimiz vardir.",
  "kapida odeme": "Evet, kapida odeme secenegi mevcuttur. Siparis olustururken secebilirsiniz.",
  "kredi karti": "Kredi karti ile 3D Secure guvenli odeme yapabilirsiniz.",

  // Iade/Iptal
  "iade": "Siparis onaylanmadan iptal edilebilir. 14 gun iade hakkiniz vardir. (/siparis-takip) sayfasindan iptal talebi gonderebilirsiniz.",
  "iptal": "Siparisinizi (/siparis-takip) sayfasindan siparis numaraniz ile sorgulayip iptal talebi gonderebilirsiniz.",
  "iptal et": "Siparisinizi (/siparis-takip) sayfasindan siparis numaraniz ile sorgulayip iptal talebi gonderebilirsiniz.",

  // Teslimat
  "teslimat": "Teslimat iki sekilde yapilir: Okula toplu teslim veya kargo ile eve teslim. Teslim sekli okulunuza gore belirlenir.",
  "ne zaman gelir": "Kargo ile teslimatlarda ortalama 2-3 is gunu icerisinde teslim edilir.",
  "teslim": "Teslimat iki sekilde yapilir: Okula toplu teslim veya kargo ile eve teslim. Teslim sekli okulunuza gore belirlenir.",

  // Fiyat
  "fiyat": "Fiyatlar okul ve paket icerigine gore degisir. (/siparis) sayfasindan sifrenizi girerek guncel fiyati gorebilirsiniz.",
  "ne kadar": "Fiyatlar okul ve paket icerigine gore degisir. (/siparis) sayfasindan sifrenizi girerek guncel fiyati gorebilirsiniz.",
  "ucret": "Fiyatlar okul ve paket icerigine gore degisir. (/siparis) sayfasindan sifrenizi girerek guncel fiyati gorebilirsiniz.",

  // Indirim
  "indirim": "Indirim kodunuz varsa siparis olustururken ilgili alana girebilirsiniz. Kod otomatik olarak uygulanir.",
  "kupon": "Indirim kodunuz varsa siparis olustururken ilgili alana girebilirsiniz.",

  // Mudur
  "mudur": "Okul yoneticileri (/mudur/login) sayfasindan panele giris yapabilir.",
  "okul panel": "Okul yoneticileri (/mudur/login) sayfasindan panele giris yapabilir.",

  // KVKK
  "kvkk": "Kisisel verilerin korunmasi hakkinda bilgi icin (/kvkk) sayfamizi ziyaret edebilirsiniz.",
  "gizlilik": "Kisisel verilerin korunmasi hakkinda bilgi icin (/kvkk) sayfamizi ziyaret edebilirsiniz.",

  // Iletisim
  "iletisim": "Destek hattimiz: +90 549 774 71 37 (Hafta ici 09:00-18:00)",
  "telefon": "Destek hattimiz: +90 549 774 71 37 (Hafta ici 09:00-18:00)",
  "destek": "Destek hattimiz: +90 549 774 71 37 (Hafta ici 09:00-18:00)",

  // Selamlama
  "merhaba": "Merhaba! Ben Teddy, OkulTedarigim asistaniyim. Siparis, takip, odeme veya teslimat hakkinda size yardimci olabilirim.",
  "selam": "Selam! Size nasil yardimci olabilirim? Siparis vermek, takip etmek veya baska bir konuda sorununuz varsa sorun.",
  "tesekkur": "Rica ederim! Baska bir sorunuz olursa yardimci olmaktan memnuniyet duyarim.",
}

function findFallbackResponse(message: string): string | null {
  const lower = message.toLowerCase()
    .replace(/[ğ]/g, 'g').replace(/[ü]/g, 'u').replace(/[ş]/g, 's')
    .replace(/[ı]/g, 'i').replace(/[ö]/g, 'o').replace(/[ç]/g, 'c')
    .replace(/[?!.,]/g, '').trim()

  // Direkt eslestirme
  for (const [key, response] of Object.entries(FAQ_RESPONSES)) {
    if (lower.includes(key)) {
      return response
    }
  }

  return null
}

// Sayfa label'lari
const pageLabels: Record<string, string> = {
  '/siparis': 'Siparis Ver',
  '/siparis-takip': 'Siparis Takip',
  '/kvkk': 'KVKK',
  '/mesafeli-satis': 'Mesafeli Satis Sozlesmesi',
  '/mudur/login': 'Okul Paneli',
}

// Bot mesajini formatla
function renderBotText(text: string) {
  const parts = text.split(/(\(\/[a-z/-]+\))/g)
  return parts.map((part, i) => {
    const linkMatch = part.match(/^\((\/[a-z/-]+)\)$/)
    if (linkMatch) {
      const path = linkMatch[1]
      const label = pageLabels[path] || path
      return (
        <a key={i} href={path} className="inline-flex items-center gap-1 bg-blue-50 text-blue-600 font-medium hover:bg-blue-100 px-2 py-0.5 rounded-md transition-colors text-[12px] mx-0.5">
          {label}
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12h15m0 0l-6.75-6.75M19.5 12l-6.75 6.75" />
          </svg>
        </a>
      )
    }
    const boldParts = part.split(/(\*\*[^*]+\*\*)/g)
    return boldParts.map((bp, j) => {
      if (bp.startsWith('**') && bp.endsWith('**')) {
        return <strong key={`${i}-${j}`} className="font-semibold">{bp.slice(2, -2)}</strong>
      }
      return <span key={`${i}-${j}`}>{bp}</span>
    })
  })
}

export default function Chatbot() {
  const pathname = usePathname()

  // Admin ve mudur panellerinde gosterme
  if (pathname?.startsWith('/admin') || pathname?.startsWith('/mudur')) {
    return null
  }

  return <ChatWidget />
}

function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'bot'; text: string }>>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [displayedText, setDisplayedText] = useState('')
  const [questionCount, setQuestionCount] = useState(0)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const typingRef = useRef<NodeJS.Timeout | null>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => { scrollToBottom() }, [messages, displayedText])
  useEffect(() => {
    if (isOpen && inputRef.current) inputRef.current.focus()
  }, [isOpen])

  const typeText = (fullText: string) => {
    if (typingRef.current) clearInterval(typingRef.current)
    setIsTyping(true)
    setDisplayedText('')
    let i = 0
    typingRef.current = setInterval(() => {
      i++
      setDisplayedText(fullText.slice(0, i))
      if (i >= fullText.length) {
        if (typingRef.current) clearInterval(typingRef.current)
        setIsTyping(false)
        // Tamamlaninca mesaji kalici olarak ekle
        setMessages(prev => [...prev, { role: 'bot', text: fullText }])
        setDisplayedText('')
      }
    }, 18) // ~18ms per char = ~100 karakter 1.8sn
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => { if (typingRef.current) clearInterval(typingRef.current) }
  }, [])

  const sendMessage = async (text: string) => {
    const userMessage = text.trim()
    if (!userMessage || isLoading || isTyping) return

    const newCount = questionCount + 1
    setQuestionCount(newCount)
    const updatedMessages = [...messages, { role: 'user' as const, text: userMessage }]
    setMessages(updatedMessages)
    setInput('')
    setIsLoading(true)

    if (inputRef.current) inputRef.current.style.height = '44px'

    try {
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history: updatedMessages.slice(0, -1),
          questionCount: newCount
        })
      })
      const data = await response.json()

      let botText: string
      if (data.isError || !data.response) {
        const fallback = findFallbackResponse(userMessage)
        botText = fallback || 'Su anda yapay zeka asistanimiz kullanilamiyor. Sik sorulan sorular icin tekrar deneyin veya destek hattimizi arayin: +90 549 774 71 37'
      } else {
        botText = data.response
      }
      setIsLoading(false)
      typeText(botText)
    } catch {
      const fallback = findFallbackResponse(userMessage)
      const botText = fallback || 'Baglanti hatasi. Destek hattimiz: +90 549 774 71 37 (Hafta ici 09:00-18:00)'
      setIsLoading(false)
      typeText(botText)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  const handleTextareaInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    e.target.style.height = '44px'
    e.target.style.height = Math.min(e.target.scrollHeight, 100) + 'px'
  }

  const quickActions = [
    { label: 'Siparis vermek istiyorum', icon: '🛒' },
    { label: 'Sifremi nereden alirim?', icon: '🔑' },
    { label: 'Siparisimi takip etmek istiyorum', icon: '📦' },
    { label: 'Odeme secenekleri neler?', icon: '💳' },
  ]

  const hasMessages = messages.length > 0

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-5 right-5 z-50 rounded-full shadow-2xl flex items-center transition-all duration-300 ${
          isOpen
            ? 'w-12 h-12 bg-gray-800 hover:bg-gray-700 justify-center'
            : 'h-14 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 hover:shadow-blue-500/40 hover:scale-105 px-5 gap-3'
        }`}
      >
        {isOpen ? (
          <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <>
            <div className="relative">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
              </svg>
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-blue-600" />
            </div>
            <span className="text-white text-sm font-medium hidden sm:inline">Yardim mi lazim?</span>
          </>
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-20 right-5 z-50 w-[400px] max-w-[calc(100vw-40px)] bg-white rounded-2xl shadow-2xl border border-gray-200/80 flex flex-col overflow-hidden"
          style={{ maxHeight: 'min(580px, calc(100vh - 120px))' }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4 flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="font-semibold text-white text-[15px] leading-tight">Teddy</p>
              <p className="text-xs text-blue-200">OkulTedarigim Asistani</p>
            </div>
            <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur rounded-full px-2.5 py-1">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full" />
              <span className="text-[11px] text-white/90 font-medium">Aktif</span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-gray-50 to-white" style={{ minHeight: '200px', maxHeight: '380px' }}>
            {/* Welcome */}
            <div className="flex gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                </svg>
              </div>
              <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-tl-md px-4 py-3 max-w-[85%]">
                <p className="text-[13px] text-gray-800 leading-relaxed">
                  Merhaba! Ben <strong className="font-semibold">Teddy</strong>, OkulTedarigim asistaniyim. Siparis, takip, odeme veya teslimat hakkinda size yardimci olabilirim.
                </p>
              </div>
            </div>

            {/* Quick actions */}
            {!hasMessages && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                {quickActions.map((action, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(action.label)}
                    disabled={isLoading}
                    className="flex items-start gap-2.5 p-3 bg-white border border-gray-150 rounded-xl text-left hover:border-blue-300 hover:bg-blue-50/50 transition-all group disabled:opacity-50"
                  >
                    <span className="text-base mt-0.5">{action.icon}</span>
                    <span className="text-[12px] text-gray-600 group-hover:text-blue-700 leading-snug font-medium">{action.label}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Messages */}
            {messages.map((msg, index) => (
              <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'gap-2.5'}`}>
                {msg.role === 'bot' && (
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                    </svg>
                  </div>
                )}
                <div className={`max-w-[85%] px-4 py-2.5 text-[13px] leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white rounded-2xl rounded-br-md'
                    : 'bg-white border border-gray-100 shadow-sm text-gray-800 rounded-2xl rounded-tl-md'
                }`}>
                  {msg.role === 'bot' ? renderBotText(msg.text) : msg.text}
                </div>
              </div>
            ))}

            {/* Loading - API beklerken */}
            {isLoading && (
              <div className="flex gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0">
                  <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                  </svg>
                </div>
                <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-tl-md px-4 py-3">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}

            {/* Typing effect - harf harf yaziliyor */}
            {isTyping && displayedText && (
              <div className="flex gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                  </svg>
                </div>
                <div className="max-w-[85%] px-4 py-2.5 text-[13px] leading-relaxed bg-white border border-gray-100 shadow-sm text-gray-800 rounded-2xl rounded-tl-md">
                  {renderBotText(displayedText)}
                  <span className="inline-block w-0.5 h-4 bg-blue-500 animate-pulse ml-0.5 align-middle" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested */}
          {hasMessages && !isLoading && !isTyping && (
            <div className="px-4 py-2 border-t border-gray-100 bg-gray-50/80 shrink-0">
              <div className="flex gap-1.5 overflow-x-auto scrollbar-none">
                {['Siparis nasil verilir?', 'Kargo takibi', 'Iade/iptal', 'Iletisim'].map((q, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(q)}
                    className="flex-shrink-0 text-[11px] bg-white border border-gray-200 hover:border-blue-300 hover:bg-blue-50 text-gray-600 hover:text-blue-700 px-3 py-1.5 rounded-lg transition-all font-medium"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-3 border-t border-gray-100 bg-white shrink-0">
            <div className="flex items-end gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
              <textarea
                ref={inputRef}
                value={input}
                onChange={handleTextareaInput}
                onKeyDown={handleKeyDown}
                placeholder="Mesajinizi yazin..."
                disabled={isLoading || isTyping}
                rows={1}
                className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 resize-none focus:outline-none py-2 leading-snug"
                style={{ height: '44px', maxHeight: '100px' }}
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isLoading || isTyping}
                className="w-9 h-9 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 text-white rounded-lg flex items-center justify-center transition-all shrink-0 mb-0.5"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                </svg>
              </button>
            </div>
            <p className="text-[10px] text-gray-400 mt-1.5 text-center">Teddy yapay zeka desteklidir. Dogrulugu garanti edilmez.</p>
          </div>
        </div>
      )}
    </>
  )
}
