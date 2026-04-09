import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { checkRateLimit, recordFailedAttempt, resetRateLimit } from '@/lib/rate-limit'

export async function POST(request: Request) {
  try {
    const { password } = await request.json()

    if (!password) {
      return NextResponse.json(
        { error: 'Sifre gerekli' },
        { status: 400 }
      )
    }

    // IP adresini al (rate limiting icin)
    const ip = request.headers.get('x-forwarded-for') ||
               request.headers.get('x-real-ip') ||
               'unknown'

    // Rate limit kontrolu
    const rateLimitResult = await checkRateLimit(ip, 10, 3)
    if (!rateLimitResult.allowed) {
      const waitMinutes = rateLimitResult.blockedUntil
        ? Math.ceil((rateLimitResult.blockedUntil.getTime() - Date.now()) / 60000)
        : 5
      return NextResponse.json(
        { error: `Cok fazla basarisiz deneme. ${waitMinutes} dakika bekleyin.` },
        { status: 429 }
      )
    }

    // Okul sifresini kontrol et (okul bazli giris)
    const school = await prisma.school.findFirst({
      where: {
        password: password.toUpperCase().trim(),
        isActive: true
      },
      include: {
        classes: {
          where: { isActive: true },
          orderBy: { name: 'asc' },
          include: {
            package: {
              select: {
                id: true,
                name: true,
                description: true,
                note: true,
                price: true,
                items: {
                  select: {
                    id: true,
                    name: true,
                    quantity: true
                    // Fiyat veliye gosterilmez
                  },
                  orderBy: { name: 'asc' }
                }
              }
            }
          }
        }
      }
    })

    if (!school) {
      await recordFailedAttempt(ip)
      return NextResponse.json(
        { error: 'Gecersiz sifre. Lutfen okulunuzdan aldiginiz sifrenizi kontrol edin.' },
        { status: 401 }
      )
    }

    // Aktif siniflar ve paketleri kontrol et
    const classesWithPackages = school.classes.filter(c => c.package !== null)

    if (classesWithPackages.length === 0) {
      return NextResponse.json(
        { error: 'Bu okul icin henuz aktif bir sinif ve paket tanimlanmamis.' },
        { status: 404 }
      )
    }

    // Basarili giris - rate limit sifirla
    await resetRateLimit(ip)

    // Okul bilgisi ve sinif listesini dondur
    return NextResponse.json({
      success: true,
      schoolId: school.id,
      schoolName: school.name,
      deliveryType: school.deliveryType,
      classes: classesWithPackages.map(c => ({
        id: c.id,
        name: c.name,
        package: c.package ? {
          id: c.package.id,
          name: c.package.name,
          description: c.package.description,
          note: c.package.note,
          price: c.package.price,
          items: c.package.items
        } : null
      }))
    })

  } catch (error) {
    console.error('Sifre dogrulama hatasi:', error)
    return NextResponse.json(
      { error: 'Bir hata olustu. Lutfen tekrar deneyin.' },
      { status: 500 }
    )
  }
}
