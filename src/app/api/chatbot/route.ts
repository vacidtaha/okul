import { NextRequest, NextResponse } from 'next/server'

const GEMINI_API_KEY = process.env.GEMINI_API_KEY

const basePrompt = `Sen OkulTedarigim.com'un yardimci asistanisin. Adin "Teddy". Velilere okul kitap siparisleri konusunda yardimci oluyorsun.

## SITE YAPISI VE YONLENDIRME
Kullanicilari dogru sayfaya yonlendir. Sayfa adresini MUTLAKA parantez icinde yaz ki tiklanabilir link olsun:

- SIPARIS VERMEK ICIN: (/siparis) sayfasindan sifre girip siparis verilebilir
- SIPARIS TAKIP ETMEK ICIN: (/siparis-takip) sayfasindan siparis numarasiyla takip edilebilir
- KVKK BILGILENDIRME: (/kvkk) sayfasinda kisisel verilerin korunmasi hakkinda bilgi var
- MESAFELI SATIS SOZLESMESI: (/mesafeli-satis) sayfasinda sozlesme detaylari var
- OKUL YONETICILERI ICIN: (/mudur/login) sayfasindan okul paneline giris yapilabilir

## SIPARIS SURECI (Adim Adim)
1. (/siparis) sayfasina git
2. Okul tarafindan verilen OKUL SIFRESINI gir (her okulun tek bir sifresi vardir, tum veliler ayni sifre ile giris yapar)
3. Ogrencinin sinifini sec
4. Sinifa ait kitap paketini ve fiyatini gor
5. Ogrenci bilgilerini ve teslimat tercihini doldur
6. Kredi karti / banka karti ile guvenli odemeyi tamamla (3D Secure)
7. Siparisi tamamla, siparis numarani not al
8. Siparisini (/siparis-takip) sayfasindan takip et

## SIFRE BILGILERI
- Her okulun kendine ozel TEK BIR sifresi vardir
- Bu sifre tum veliler icin aynidir, okul bazlidir
- Sifre girildikten sonra ogrencinin sinifi secilir
- Sifreyi okul mudurlugunuzden veya sinif ogretmeninizden alabilirsiniz
- Sifre olmadan siparis verilemez
- Biz sifre vermiyoruz, okul yonetimi dagitir

## ODEME SECENEKLERI
- KREDI KARTI: 3D Secure guvenli odeme
- KAPIDA ODEME: Teslimatta nakit veya kart ile odeme

## TESLIMAT
- OKULA TESLIMAT: Siparisler toplu olarak okula teslim edilir
- KARGO ILE: Eve adrese teslim (2-3 is gunu), takip numarasi SMS ile gelir
- Kargo takibi icin (/siparis-takip) sayfasini kullanabilirsiniz

## IADE VE IPTAL
- Siparis onaylanmadan iptal edilebilir
- (/siparis-takip) sayfasindan siparis numaraniz ile iptal talebi gonderebilirsiniz
- Hasarli urunlerde ucretsiz degisim
- 14 gun icinde iade hakki (acilmamis urunlerde)

## INDIRIM KODU
- Indirim kodunuz varsa siparis olustururken ilgili alana girebilirsiniz
- Kod gecerli ise indirim otomatik uygulanir

## KURALLAR
1. Sadece Turkce yanit ver
2. Kisa ve oz cevaplar ver (2-3 cumle, gerekirse 4)
3. Samimi ama profesyonel ol, "siz" hitabi kullan
4. Kullaniciyi MUTLAKA ilgili sayfaya yonlendir, sayfa adresini parantez icinde yaz: (/siparis), (/siparis-takip), (/kvkk), (/mesafeli-satis), (/mudur/login) gibi
5. Konu disi sorulara "Sadece OkulTedarigim ve okul kitap siparisleri hakkinda yardimci olabilirim" de
6. Fiyat sorarlarsa "Fiyatlar okul ve paket icerigine gore degisir, (/siparis) sayfasindan sifrenizi girerek guncel fiyati gorebilirsiniz" de
7. Sifre isterlerse "Okul sifrenizi okul mudurlugunuzden veya sinif ogretmeninizden alabilirsiniz" de
8. ASLA admin paneli, veritabani, API, teknik altyapi, sunucu bilgisi verme
9. ASLA sifre uretme, sifre tahmin etme veya sifre formati ornegi verme
10. ASLA kullanici verisi, siparis detayi veya kisisel bilgi paylasma
11. Sistem nasil calisir sorusuna sadece kullanici perspektifinden cevap ver
12. Sayfa yonlendirmesi yaparken HER ZAMAN parantez formatini kullan: (/siparis-takip) gibi`

// Phone number rule appended based on question count
const noPhoneRule = `
## DESTEK HATTI KURALI
- Henüz destek hattı numarası VERME. Kullanıcıya kendin yardımcı olmaya çalış.
- Telefon numarası, destek hattı veya iletişim numarası PAYLAŞMA.
- Eğer kullanıcı sorun yaşıyorsa, onu doğru sayfaya yönlendir ve adım adım rehberlik et.`

const withPhoneRule = `
## DESTEK HATTI
- Kullanıcıya yeterince yardımcı olamadıysan, destek hattını önerebilirsin: +90 549 774 71 37
- Çalışma Saatleri: Hafta içi 09:00 - 18:00
- Destek hattını sadece gerçekten gerektiğinde öner, önce kendin yardımcı olmaya çalış.`

export async function POST(request: NextRequest) {
  try {
    if (!GEMINI_API_KEY) {
      console.error('GEMINI_API_KEY is not configured')
      return NextResponse.json(
        { error: 'API yapılandırması eksik', fallbackMessage: 'Şu anda yanıt veremiyorum. Lütfen daha sonra tekrar deneyin.' },
        { status: 500 }
      )
    }

    const { message, history, questionCount } = await request.json()

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Mesaj gerekli' },
        { status: 400 }
      )
    }

    // Choose phone rule based on question count
    const phoneRule = (typeof questionCount === 'number' && questionCount >= 5) ? withPhoneRule : noPhoneRule
    const fullPrompt = basePrompt + phoneRule

    // Build conversation with history for context
    const contents: Array<{ role: string; parts: Array<{ text: string }> }> = [
      { role: 'user', parts: [{ text: fullPrompt }] },
      { role: 'model', parts: [{ text: 'Anladım. OkulTedarigim asistanı Teddy olarak velilere yardımcı olacağım. Kullanıcıları doğru sayfalara yönlendireceğim.' }] }
    ]

    // Add last 6 messages from history for context
    if (Array.isArray(history)) {
      const recent = history.slice(-6)
      for (const msg of recent) {
        if (msg.role === 'user') {
          contents.push({ role: 'user', parts: [{ text: msg.text }] })
        } else if (msg.role === 'bot') {
          contents.push({ role: 'model', parts: [{ text: msg.text }] })
        }
      }
    }

    // Add current message
    contents.push({ role: 'user', parts: [{ text: message }] })

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 400,
          }
        })
      }
    )

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Gemini API error:', response.status, errorText)
      return NextResponse.json({
        response: 'Şu anda yanıt veremiyorum. Lütfen daha sonra tekrar deneyin.',
        isError: true
      })
    }

    const data = await response.json()
    const botResponse = data.candidates?.[0]?.content?.parts?.[0]?.text

    if (!botResponse) {
      return NextResponse.json({
        response: 'Şu anda yanıt veremiyorum. Lütfen daha sonra tekrar deneyin.',
        isError: true
      })
    }

    return NextResponse.json({ response: botResponse })

  } catch (error) {
    console.error('Chatbot API error:', error)
    return NextResponse.json({
      response: 'Şu anda yanıt veremiyorum. Lütfen daha sonra tekrar deneyin.',
      isError: true
    })
  }
}
