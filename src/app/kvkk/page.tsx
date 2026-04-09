import Link from 'next/link'

export default function KVKKPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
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
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">KVKK Aydinlatma Metni</h1>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-6 text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">1. VERI SORUMLUSU</h2>
            <p>
              6698 sayili Kisisel Verilerin Korunmasi Kanunu (&quot;KVKK&quot;) uyarinca, kisisel verileriniz;
              veri sorumlusu olarak OkulTedarigim tarafindan asagida aciklanan kapsamda islenebilecektir.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">2. KISISEL VERILERIN ISLENME AMACI</h2>
            <p>Toplanan kisisel verileriniz asagidaki amaclarla islenebilecektir:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Siparis ve odeme islemlerinin gerceklestirilmesi</li>
              <li>Teslimat islemlerinin yapilmasi</li>
              <li>Fatura duzenlenmesi</li>
              <li>Musteri iliskileri yonetimi</li>
              <li>Yasal yukumluluklerin yerine getirilmesi</li>
              <li>Hizmet kalitesinin arttirilmasi</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">3. ISLENEN KISISEL VERILER</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Kimlik bilgileri (ad, soyad)</li>
              <li>Iletisim bilgileri (telefon, e-posta, adres)</li>
              <li>Ogrenci bilgileri (ad, soyad, sinif, okul)</li>
              <li>Odeme bilgileri (odeme yontemi, islem bilgileri)</li>
              <li>Fatura bilgileri (vergi numarasi, vergi dairesi - kurumsal fatura icin)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">4. KISISEL VERILERIN AKTARILMASI</h2>
            <p>
              Kisisel verileriniz; odeme islemlerinin gerceklestirilmesi, kargo teslimatinin yapilmasi
              ve yasal yukumluluklerin yerine getirilmesi amaciyla ilgili is ortaklari, tedarikci firmalar,
              kargo sirketleri ve yasal mercilerle paylasilabilecektir.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">5. KISISEL VERI TOPLAMANIN YONTEMI VE HUKUKI SEBEBI</h2>
            <p>
              Kisisel verileriniz, elektronik ortamda siparis formu araciligiyla toplanmaktadir.
              KVKK&apos;nin 5. maddesinde belirtilen &quot;bir sozlesmenin kurulmasi veya ifasi&quot;
              ve &quot;meşru menfaat&quot; hukuki sebeplerine dayanilarak islenm ektedir.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">6. KISISEL VERI SAHIBININ HAKLARI</h2>
            <p>KVKK&apos;nin 11. maddesi uyarinca asagidaki haklara sahipsiniz:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Kisisel verilerinizin islenip islenmedigini ogrenme</li>
              <li>Kisisel verileriniz islenmisse buna iliskin bilgi talep etme</li>
              <li>Kisisel verilerinizin islenme amacini ve bunlarin amacina uygun kullanilip kullanilmadigini ogrenme</li>
              <li>Yurt icinde veya yurt disinda kisisel verilerinizin aktarildigi ucuncu kisileri bilme</li>
              <li>Kisisel verilerinizin eksik veya yanlis islenmis olmasi halinde bunlarin duzeltilmesini isteme</li>
              <li>KVKK mevzuatinda ongonulen sartlar cercevesinde kisisel verilerinizin silinmesini veya yok edilmesini isteme</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">7. ILETISIM</h2>
            <p>
              KVKK kapsamindaki talepleriniz icin destek hattimizdan bizimle iletisime gecebilirsiniz.
            </p>
            <p className="mt-2">
              <strong>Telefon:</strong> +90 549 774 71 37
            </p>
          </section>

          <p className="text-sm text-gray-500 pt-4 border-t border-gray-200">
            Son guncelleme tarihi: Subat 2026
          </p>
        </div>
      </main>
    </div>
  )
}
