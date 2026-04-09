import Link from 'next/link'
import { ArrowLeft } from '@phosphor-icons/react/dist/ssr'

export default function MesafeliSatisPage() {
  return (
    <div className="min-h-screen bg-white overflow-x-clip">
      <LegalHeader />

      <main className="pt-36 pb-24 px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-16">
            <p className="text-[13px] font-medium text-apple-gray mb-5 tracking-wide uppercase">
              Yasal
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-apple-ink leading-[1.05]">
              Mesafeli satış sözleşmesi
            </h1>
            <p className="mt-6 text-lg lg:text-xl text-apple-gray leading-relaxed">
              6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği
              uyarınca hazırlanmış; tarafların hak ve yükümlülüklerini düzenleyen sözleşme metni.
            </p>
          </div>

          {/* Content — kutusuz, sade tipografi */}
          <div className="space-y-14 text-[17px] text-apple-gray leading-relaxed">
            <Section title="1. Taraflar">
              <p>
                İşbu Mesafeli Satış Sözleşmesi, aşağıdaki taraflar arasında ve aşağıda belirtilen
                hüküm ve şartlar çerçevesinde akdedilmiştir.
              </p>
              <p className="mt-3">
                <span className="text-apple-ink font-medium">Satıcı:</span> OkulTedarigim
              </p>
              <p>
                <span className="text-apple-ink font-medium">Alıcı:</span> Sipariş formunda
                bilgileri bulunan kişi.
              </p>
            </Section>

            <Section title="2. Konu">
              <p>
                İşbu sözleşmenin konusu; Alıcı&apos;nın, Satıcı&apos;ya ait internet sitesinden
                elektronik ortamda siparişini verdiği, nitelikleri ve satış fiyatı belirtilen
                ürünün satışı ve teslimi ile ilgili olarak 6502 sayılı Tüketicinin Korunması
                Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümleri gereği tarafların
                hak ve yükümlülüklerinin saptanmasıdır.
              </p>
            </Section>

            <Section title="3. Ürün Bilgileri">
              <p>
                Malın/ürünün/hizmetin türü, miktarı, marka/modeli, adedi, satış bedeli ve ödeme
                şekli; sipariş formunda ve sipariş onay e-postasında belirtilmiştir.
              </p>
            </Section>

            <Section title="4. Genel Hükümler">
              <p>
                Alıcı; Satıcı&apos;ya ait internet sitesinde satış sözleşmesine konu ürünün temel
                nitelikleri, satış fiyatı, ödeme şekli ve teslimata ilişkin ön bilgileri okuyup
                bilgi sahibi olduğunu, elektronik ortamda gerekli teyidi verdiğini kabul, beyan
                ve taahhüt eder.
              </p>
            </Section>

            <Section title="5. Cayma Hakkı">
              <p>
                Alıcı; satın aldığı ürünün kendisine veya gösterdiği adresteki kişi/kuruluşa
                teslim tarihinden itibaren 14 (ondört) gün içinde herhangi bir gerekçe
                göstermeksizin ve cezai şart ödemeksizin sözleşmeden cayma hakkına sahiptir.
                Cayma hakkının kullanılabilmesi için ürünün kullanılmamış ve ambalajının
                açılmamış olması gerekir.
              </p>
            </Section>

            <Section title="6. Teslimat">
              <p>
                Sipariş onayının ardından en geç 30 (otuz) gün içinde teslimat gerçekleştirilir.
                Teslimat seçenekleri:
              </p>
              <List
                items={[
                  'Okula toplu teslim — okul tarafından belirlenen tarihte',
                  'Kargo ile eve teslim — 2-3 iş günü içinde',
                ]}
              />
            </Section>

            <Section title="7. Ödeme ve İade">
              <p>
                Ödeme; kredi kartı ile online olarak, 3D Secure altyapısı üzerinden yapılır.
                İade talepleri, teslim tarihinden itibaren 14 gün içinde yapılabilir. İadesi
                onaylanan siparişlerin bedeli, ödemenin yapıldığı karta 14 iş günü içinde iade
                edilir.
              </p>
            </Section>

            <Section title="8. Yetkili Mahkeme">
              <p>
                İşbu sözleşmeden doğan uyuşmazlıklarda, Gümrük ve Ticaret Bakanlığı&apos;nca ilan
                edilen değere kadar Tüketici Hakem Heyetleri; bu değerin üzerindeki
                uyuşmazlıklarda ise Tüketici Mahkemeleri yetkilidir.
              </p>
            </Section>

            <p className="text-[13px] text-apple-gray/80 pt-10 border-t border-apple-border/60">
              Bu sözleşme, sipariş tarihinde elektronik ortamda taraflarca okunup kabul
              edilmiştir. Son güncelleme tarihi: Şubat 2026
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-2xl md:text-3xl font-semibold text-apple-ink tracking-tight mb-4">
        {title}
      </h2>
      <div className="space-y-3">{children}</div>
    </section>
  )
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span className="mt-[11px] w-1 h-1 rounded-full bg-apple-ink/40 flex-shrink-0" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

// ==================== LEGAL HEADER ====================
function LegalHeader() {
  const navLinks = [
    { label: 'Nasıl Çalışır', href: '/#nasil-calisir' },
    { label: 'Referanslar', href: '/#referanslar' },
    { label: 'S.S.S', href: '/#sss' },
    { label: 'Sipariş Takibi', href: '/siparis-takip' },
  ]

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="flex items-center justify-between gap-3">
          <div className="pointer-events-auto flex items-center gap-6 lg:gap-8 h-12 pl-5 pr-6 rounded-full backdrop-blur-xl shadow-[0_8px_24px_-12px_rgba(0,0,0,0.12)]">
            <Link href="/" className="flex items-center gap-2 shrink-0" aria-label="okultedarigim.com ana sayfa">
              <span className="text-[15px] font-semibold tracking-tight text-apple-ink">
                okultedarigim
                <span className="text-apple-blue">.com</span>
              </span>
            </Link>
            <nav className="hidden lg:flex items-center gap-7">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-[13px] font-normal text-apple-ink/80 hover:text-apple-ink transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="pointer-events-auto flex items-center h-12 pl-1.5 pr-1.5 rounded-full backdrop-blur-xl shadow-[0_8px_24px_-12px_rgba(0,0,0,0.12)]">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-apple-ink/80 hover:text-apple-ink text-[13px] font-medium transition-colors"
            >
              <ArrowLeft weight="regular" className="w-4 h-4" />
              Ana Sayfaya Dön
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}
