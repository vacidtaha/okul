import Link from 'next/link'
import { ArrowLeft } from '@phosphor-icons/react/dist/ssr'

export default function KVKKPage() {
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
              KVKK aydınlatma metni
            </h1>
            <p className="mt-6 text-lg lg:text-xl text-apple-gray leading-relaxed">
              6698 sayılı Kişisel Verilerin Korunması Kanunu uyarınca kişisel verilerinizin
              nasıl işlendiği, aktarıldığı ve hangi haklara sahip olduğunuz hakkında bilgi.
            </p>
          </div>

          {/* Content — kutusuz, sade tipografi */}
          <div className="space-y-14 text-[17px] text-apple-gray leading-relaxed">
            <Section title="1. Veri Sorumlusu">
              <p>
                6698 sayılı Kişisel Verilerin Korunması Kanunu (&quot;KVKK&quot;) uyarınca,
                kişisel verileriniz; veri sorumlusu olarak OkulTedarigim tarafından aşağıda
                açıklanan kapsamda işlenebilecektir.
              </p>
            </Section>

            <Section title="2. Kişisel Verilerin İşlenme Amacı">
              <p>Toplanan kişisel verileriniz aşağıdaki amaçlarla işlenebilecektir:</p>
              <List
                items={[
                  'Sipariş ve ödeme işlemlerinin gerçekleştirilmesi',
                  'Teslimat işlemlerinin yapılması',
                  'Fatura düzenlenmesi',
                  'Müşteri ilişkileri yönetimi',
                  'Yasal yükümlülüklerin yerine getirilmesi',
                  'Hizmet kalitesinin arttırılması',
                ]}
              />
            </Section>

            <Section title="3. İşlenen Kişisel Veriler">
              <List
                items={[
                  'Kimlik bilgileri (ad, soyad)',
                  'İletişim bilgileri (telefon, e-posta, adres)',
                  'Öğrenci bilgileri (ad, soyad, sınıf, okul)',
                  'Ödeme bilgileri (ödeme yöntemi, işlem bilgileri)',
                  'Fatura bilgileri (vergi numarası, vergi dairesi — kurumsal fatura için)',
                ]}
              />
            </Section>

            <Section title="4. Kişisel Verilerin Aktarılması">
              <p>
                Kişisel verileriniz; ödeme işlemlerinin gerçekleştirilmesi, kargo teslimatının
                yapılması ve yasal yükümlülüklerin yerine getirilmesi amacıyla ilgili iş
                ortakları, tedarikçi firmalar, kargo şirketleri ve yasal mercilerle
                paylaşılabilecektir.
              </p>
            </Section>

            <Section title="5. Kişisel Veri Toplamanın Yöntemi ve Hukuki Sebebi">
              <p>
                Kişisel verileriniz, elektronik ortamda sipariş formu aracılığıyla
                toplanmaktadır. KVKK&apos;nın 5. maddesinde belirtilen &quot;bir sözleşmenin
                kurulması veya ifası&quot; ve &quot;meşru menfaat&quot; hukuki sebeplerine
                dayanılarak işlenmektedir.
              </p>
            </Section>

            <Section title="6. Kişisel Veri Sahibinin Hakları">
              <p>KVKK&apos;nın 11. maddesi uyarınca aşağıdaki haklara sahipsiniz:</p>
              <List
                items={[
                  'Kişisel verilerinizin işlenip işlenmediğini öğrenme',
                  'Kişisel verileriniz işlenmişse buna ilişkin bilgi talep etme',
                  'Kişisel verilerinizin işlenme amacını ve bunların amacına uygun kullanılıp kullanılmadığını öğrenme',
                  'Yurt içinde veya yurt dışında kişisel verilerinizin aktarıldığı üçüncü kişileri bilme',
                  'Kişisel verilerinizin eksik veya yanlış işlenmiş olması hâlinde bunların düzeltilmesini isteme',
                  'KVKK mevzuatında öngörülen şartlar çerçevesinde kişisel verilerinizin silinmesini veya yok edilmesini isteme',
                ]}
              />
            </Section>

            <Section title="7. İletişim">
              <p>
                KVKK kapsamındaki talepleriniz için destek hattımızdan bizimle iletişime
                geçebilirsiniz.
              </p>
              <p className="mt-3">
                <span className="text-apple-ink font-medium">Telefon:</span> +90 549 774 71 37
              </p>
            </Section>

            <p className="text-[13px] text-apple-gray/80 pt-10 border-t border-apple-border/60">
              Son güncelleme tarihi: Şubat 2026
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
