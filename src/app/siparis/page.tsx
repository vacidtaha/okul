'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'

// Sinif kartlari icin gorsel arka plan listesi (public/images/class-bg/)
const CLASS_BG_VARIANTS = [
  'blue', 'green', 'purple',
  'pink', 'orange', 'yellow',
  'teal', 'lime', 'red'
] as const

interface PackageItem {
  id: string
  name: string
  quantity: number
}

interface Package {
  id: string
  name: string
  description: string | null
  note: string | null
  price: number
  items: PackageItem[]
}

interface ClassOption {
  id: string
  name: string
  package: Package | null
}

interface SchoolData {
  schoolId: string
  schoolName: string
  deliveryType: string
  classes: ClassOption[]
}

export default function SiparisPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50/30 to-purple-50/50 relative">
      {/* Decorative Blobs */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-blue-200/20 rounded-full blur-[120px] -translate-x-1/2" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-purple-200/20 rounded-full blur-[120px] translate-x-1/3" />

      <OrderHeader />
      <main className="relative z-10 min-h-[calc(100vh-80px)] flex flex-col items-center justify-center px-4 py-12">
        <SchoolPasswordFlow />
      </main>
    </div>
  )
}

// ==================== ORDER HEADER ====================
function OrderHeader() {
  return (
    <header className="relative z-20 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="relative w-10 h-10 flex items-center justify-center">
              <svg className="w-9 h-9 text-red-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
              </svg>
              <div className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center">
                <svg className="w-2.5 h-2.5 text-amber-900" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                </svg>
              </div>
            </div>
            <span className="text-xl font-extrabold tracking-tight">
              <span className="text-gray-900">okultedarigim</span><span className="text-red-600">.com</span>
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/siparis-takip" className="text-sm text-gray-600 hover:text-blue-600 flex items-center gap-2 transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
              Siparis Takip
            </Link>
            <Link href="/" className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-2 transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Ana Sayfa
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}

// ==================== SCHOOL PASSWORD FLOW ====================
function SchoolPasswordFlow() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [isValidating, setIsValidating] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [schoolData, setSchoolData] = useState<SchoolData | null>(null)

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!password.trim()) {
      setErrorMessage('Lutfen okul sifrenizi girin')
      return
    }

    setIsValidating(true)
    setErrorMessage('')

    try {
      const res = await fetch('/api/veli/verify-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: password.trim() })
      })

      const data = await res.json()

      if (!res.ok) {
        setErrorMessage(data.error || 'Gecersiz okul sifresi')
        setIsValidating(false)
        return
      }

      // Basarili - okul bilgilerini kaydet, sinif secim ekranini goster
      setSchoolData({
        schoolId: data.schoolId,
        schoolName: data.schoolName,
        deliveryType: data.deliveryType,
        classes: data.classes
      })

    } catch {
      setErrorMessage('Bir hata olustu. Lutfen tekrar deneyin.')
    } finally {
      setIsValidating(false)
    }
  }

  const handleClassSelect = (cls: ClassOption) => {
    if (!schoolData || !cls.package) return

    // Sinif bilgilerini sessionStorage'a kaydet ve yonlendir
    sessionStorage.setItem('classData', JSON.stringify({
      classId: cls.id,
      className: cls.name,
      schoolId: schoolData.schoolId,
      schoolName: schoolData.schoolName,
      deliveryType: schoolData.deliveryType,
      package: cls.package
    }))

    router.push(`/paket/${cls.id}`)
  }

  // Sinif secim ekrani
  if (schoolData) {
    return (
      <div className="w-full max-w-5xl">
        <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-8 lg:p-10 border border-gray-100/50">
          {/* Okul Bilgisi */}
          <div className="flex items-center gap-3 mb-6 p-4 bg-blue-50 rounded-2xl">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75z" />
              </svg>
            </div>
            <div>
              <p className="font-bold text-gray-900">{schoolData.schoolName}</p>
              <p className="text-sm text-gray-500">
                {schoolData.deliveryType === 'CARGO' ? 'Kargo ile Teslim' : 'Okula Teslim'}
              </p>
            </div>
          </div>

          {/* Baslik */}
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Sinif Seciniz</h2>
            <p className="text-gray-500 text-sm">Ogrencinizin sinifini secin</p>
          </div>

          {/* Sinif Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {schoolData.classes.map((cls, idx) => {
              const variant = CLASS_BG_VARIANTS[idx % CLASS_BG_VARIANTS.length]
              return (
                <button
                  key={cls.id}
                  onClick={() => handleClassSelect(cls)}
                  className="group relative text-left rounded-2xl overflow-hidden border-2 border-gray-100 hover:border-blue-400 hover:shadow-xl hover:-translate-y-1 transition-all bg-white"
                >
                  {/* Gorsel */}
                  <div className="relative w-full aspect-[16/9] overflow-hidden">
                    <Image
                      src={`/images/class-bg/${variant}.png`}
                      alt={`${cls.name} sinifi`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4">
                      <p className="text-white font-bold text-lg drop-shadow-md">{cls.name} Sinifi</p>
                    </div>
                  </div>

                  {/* Bilgi */}
                  <div className="p-4 space-y-3">
                    {cls.package && (
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-700 line-clamp-1">{cls.package.name}</p>
                        <span className="text-lg font-bold text-blue-700 group-hover:text-blue-800 whitespace-nowrap">
                          {Number(cls.package.price).toFixed(2)} TL
                        </span>
                      </div>
                    )}

                    {cls.package && cls.package.items.length > 0 && (
                      <div className="pt-3 border-t border-gray-100">
                        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1.5">
                          Paket Icerigi
                        </p>
                        <div className="space-y-1 max-h-24 overflow-hidden">
                          {cls.package.items.slice(0, 4).map((item) => (
                            <div key={item.id} className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                                <svg className="w-2 h-2 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                              <span className="text-xs text-gray-600 line-clamp-1">
                                {item.quantity > 1 && <span className="font-medium text-gray-800">{item.quantity}x </span>}
                                {item.name}
                              </span>
                            </div>
                          ))}
                          {cls.package.items.length > 4 && (
                            <p className="text-[11px] text-gray-400 italic pl-5">
                              +{cls.package.items.length - 4} urun daha
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="pt-2 flex items-center justify-end text-blue-600 group-hover:text-blue-700 text-sm font-semibold gap-1">
                      <span>Paketi Goruntule</span>
                      <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                      </svg>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Geri Butonu */}
          <button
            onClick={() => { setSchoolData(null); setPassword('') }}
            className="w-full mt-6 text-sm text-gray-500 hover:text-gray-700 flex items-center justify-center gap-2 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Farkli bir okul sifresi girin
          </button>
        </div>
      </div>
    )
  }

  // Sifre giris ekrani
  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-8 lg:p-10 border border-gray-100/50">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75z" />
            </svg>
          </div>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Okul Sifrenizi Girin</h1>
          <p className="text-gray-500">Okulunuzdan aldiginiz sifre ile devam edin</p>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-6">
          <div>
            <label htmlFor="schoolPassword" className="block text-sm font-medium text-gray-700 mb-2">
              Okul Sifresi
            </label>
            <input
              id="schoolPassword"
              type="text"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value.toUpperCase())
                setErrorMessage('')
              }}
              placeholder="Orn: ATATURK2024"
              disabled={isValidating}
              className={`w-full px-5 py-4 text-lg border-2 rounded-2xl transition-all outline-none font-mono tracking-wider text-center ${
                errorMessage
                  ? 'border-red-300 bg-red-50 focus:border-red-500'
                  : 'border-gray-200 bg-gray-50/50 focus:border-blue-500 focus:bg-white'
              } disabled:opacity-60 disabled:cursor-not-allowed`}
              autoComplete="off"
              autoFocus
            />
            {errorMessage && (
              <div className="mt-3 flex items-center gap-2 text-red-600">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
                <span className="text-sm font-medium">{errorMessage}</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={!password.trim() || isValidating}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-4 rounded-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 disabled:shadow-none"
          >
            {isValidating ? (
              <>
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span>Kontrol ediliyor...</span>
              </>
            ) : (
              <>
                <span>Devam Et</span>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </>
            )}
          </button>
        </form>
      </div>

      <div className="mt-6 bg-blue-50/80 backdrop-blur-sm rounded-2xl p-6 border border-blue-100">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">Okul sifresi nedir?</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Okul sifresi, okulunuz tarafindan tum velilere dagitilan bir sifredir.
              Okul mudurlugunden veya sinif ogretmeninizden alabilirsiniz.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-6 text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span>256-bit SSL</span>
        </div>
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span>Guvenli Baglanti</span>
        </div>
      </div>
    </div>
  )
}
