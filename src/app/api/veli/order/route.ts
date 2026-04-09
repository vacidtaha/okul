import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withOrderNumberRetry } from '@/lib/order-number'
import { initializePayment } from '@/lib/iyzico'
// Not: sendOrderConfirmation/sendOrderSMS odeme callback'inde gonderiliyor
import { logAction } from '@/lib/logger'
import { isValidTCKimlik } from '@/lib/utils'
import { checkRateLimit, recordFailedAttempt, resetRateLimit } from '@/lib/rate-limit'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      classId,
      parentName,
      studentName,
      studentSection,
      phone,
      email,
      address,
      deliveryAddress,
      invoiceAddress,
      invoiceAddressSame,
      isCorporateInvoice,
      companyTitle,
      taxNumber,
      taxOffice,
      orderNote,
      discountCode
    } = body

    // Validasyon
    if (!classId || !parentName || !studentName || !phone || !email) {
      return NextResponse.json(
        { error: 'Gerekli alanlar eksik' },
        { status: 400 }
      )
    }

    // Rate limit: IP basina 10 siparis denemesi / 10 dakika
    const ip = request.headers.get('x-forwarded-for') ||
               request.headers.get('x-real-ip') ||
               'unknown'
    const rlIdentifier = `veli-order:${ip}`
    const rateLimitResult = await checkRateLimit(rlIdentifier, 10, 10)
    if (!rateLimitResult.allowed) {
      const waitMinutes = rateLimitResult.blockedUntil
        ? Math.ceil((rateLimitResult.blockedUntil.getTime() - Date.now()) / 60000)
        : 10
      return NextResponse.json(
        { error: `Cok fazla siparis denemesi. ${waitMinutes} dakika sonra tekrar deneyin.` },
        { status: 429 }
      )
    }
    await recordFailedAttempt(rlIdentifier)

    // Sube (studentSection) alani DB'de VarChar(4)
    if (studentSection != null && String(studentSection).length > 4) {
      return NextResponse.json(
        { error: 'Sube en fazla 4 karakter olabilir' },
        { status: 400 }
      )
    }

    // Bireysel fatura icin TC kimlik no zorunlu (taxNumber alani TC olarak kullanilir)
    if (!isCorporateInvoice) {
      if (!taxNumber || !isValidTCKimlik(String(taxNumber))) {
        return NextResponse.json(
          { error: 'Gecerli bir TC Kimlik Numarasi giriniz' },
          { status: 400 }
        )
      }
    } else {
      // Kurumsal fatura icin sirket bilgileri zorunlu
      if (!companyTitle || !taxNumber || !taxOffice) {
        return NextResponse.json(
          { error: 'Kurumsal fatura icin Vergi No, Firma Unvani ve Vergi Dairesi zorunludur' },
          { status: 400 }
        )
      }
    }

    // Sinif ve paket bilgisini al
    const classData = await prisma.class.findUnique({
      where: { id: classId },
      include: {
        school: true,
        package: {
          include: { items: true }
        }
      }
    })

    if (!classData || !classData.package) {
      return NextResponse.json(
        { error: 'Sinif veya paket bulunamadi' },
        { status: 404 }
      )
    }

    // Adres her durumda zorunlu:
    //  - Kargo teslim: sevk + iletisim adresi
    //  - Bireysel fatura: fatura/iletisim adresi
    //  - Kurumsal fatura: firma adresi
    if (!address) {
      return NextResponse.json(
        { error: 'Adres bilgisi zorunludur' },
        { status: 400 }
      )
    }

    // Ayni ogrenci icin tekrar siparis kontrolu (opsiyonel)
    const existingOrder = await prisma.order.findFirst({
      where: {
        classId,
        studentName: studentName.trim(),
        status: {
          notIn: ['CANCELLED']
        }
      }
    })

    if (existingOrder) {
      return NextResponse.json(
        {
          error: 'Bu ogrenci icin zaten bir siparis mevcut',
          orderNumber: existingOrder.orderNumber
        },
        { status: 409 }
      )
    }

    // Indirim hesaplama + siparis olusturma (transaction ile)
    let finalAmount = Number(classData.package.price)
    let discountAmount: number | null = null
    let validDiscountCode: string | null = null
    let discountId: string | null = null
    let discountWarning: string | null = null

    if (discountCode) {
      const discount = await prisma.discount.findUnique({
        where: { code: discountCode.toUpperCase().trim() }
      })

      if (!discount) {
        discountWarning = 'Indirim kodu bulunamadi'
      } else if (!discount.isActive) {
        discountWarning = 'Bu indirim kodu artik aktif degil'
      } else {
        const now = new Date()
        if (now < discount.validFrom) {
          discountWarning = 'Bu indirim kodu henuz baslamadi'
        } else if (now > discount.validUntil) {
          discountWarning = 'Bu indirim kodunun suresi dolmus'
        } else if (discount.usageLimit && discount.usedCount >= discount.usageLimit) {
          discountWarning = 'Bu indirim kodunun kullanim limiti dolmus'
        } else if (discount.minAmount && finalAmount < Number(discount.minAmount)) {
          discountWarning = `Bu indirim kodu icin minimum siparis tutari ${Number(discount.minAmount)} TL olmalidir`
        } else {
          if (discount.type === 'PERCENTAGE') {
            discountAmount = finalAmount * Number(discount.value) / 100
            if (discount.maxDiscount && discountAmount > Number(discount.maxDiscount)) {
              discountAmount = Number(discount.maxDiscount)
            }
          } else {
            discountAmount = Number(discount.value)
          }

          if (discountAmount > finalAmount) {
            discountAmount = finalAmount
          }

          discountAmount = Math.round(discountAmount * 100) / 100
          finalAmount = Math.round((finalAmount - discountAmount) * 100) / 100
          validDiscountCode = discount.code
          discountId = discount.id
        }
      }
    }

    // Transaction: indirim kullanim sayisi + siparis olustur (atomik)
    // withOrderNumberRetry: UNIQUE violation halinde yeni numara ile tekrar dener
    const order = await withOrderNumberRetry((orderNumber) =>
      prisma.$transaction(async (tx) => {
        if (discountId) {
          await tx.discount.update({
            where: { id: discountId },
            data: { usedCount: { increment: 1 } }
          })
        }

        return tx.order.create({
          data: {
            orderNumber,
            parentName: parentName.trim(),
            studentName: studentName.trim(),
            studentSection: studentSection || null,
            phone: phone.replace(/[\s-]/g, ''),
            email: email || null,
            address: address || null,
            deliveryAddress: deliveryAddress || null,
            invoiceAddress: invoiceAddress || null,
            invoiceAddressSame: invoiceAddressSame ?? true,
            orderNote: orderNote || null,
            totalAmount: finalAmount,
            discountCode: validDiscountCode,
            discountAmount: discountAmount,
            status: 'PAYMENT_PENDING',
            paymentMethod: 'CREDIT_CARD',
            isCorporateInvoice: isCorporateInvoice || false,
            companyTitle: isCorporateInvoice ? (companyTitle || null) : null,
            taxNumber: isCorporateInvoice ? (taxNumber || null) : null,
            taxOffice: isCorporateInvoice ? (taxOffice || null) : null,
            classId,
            packageId: classData.package!.id
          }
        })
      })
    )

    const orderNumber = order.orderNumber

    // Log kaydet
    await logAction({
      action: 'ORDER_CREATED',
      entity: 'ORDER',
      entityId: order.id,
      details: {
        orderNumber,
        studentName,
        paymentMethod: 'CREDIT_CARD',
        amount: classData.package.price
      }
    })

    // Kredi karti odemesi icin odeme linki olustur
    const paymentResult = await initializePayment({
      orderNumber,
      amount: finalAmount,
      buyerName: parentName,
      buyerEmail: email || `${phone}@temp.com`,
      buyerPhone: phone,
      buyerAddress: address,
      items: classData.package.items.map(item => ({
        name: item.name,
        price: Number(item.price),
        quantity: item.quantity
      }))
    })

    if (!paymentResult.success) {
      return NextResponse.json(
        { error: 'Odeme baslatilamadi' },
        { status: 500 }
      )
    }

    // Odeme URL'ini kaydet
    await prisma.order.update({
      where: { id: order.id },
      data: { paymentUrl: paymentResult.paymentUrl }
    })

    // Not: Siparis tamamlandi maili/SMS odeme dogrulandiktan sonra (odeme callback'inde) gonderilir

    return NextResponse.json({
      success: true,
      orderNumber,
      orderId: order.id,
      totalAmount: finalAmount,
      paymentUrl: paymentResult.paymentUrl,
      discountWarning
    })

  } catch (error) {
    console.error('Siparis olusturma hatasi:', error)
    return NextResponse.json(
      { error: 'Siparis olusturulamadi' },
      { status: 500 }
    )
  }
}

// Siparis sorgulama
// Guvenlik notu: orderNumber artik cryptographic random (ORD-YYYY-XXXXXXXX, 32^8 ~= 1.1T kombinasyon)
// olduugu icin sirali tarama / IDOR mumkun degil. Telefon dogrulamasi kaldirildi.
// IP basina rate limit ile brute-force taramasi ek olarak engellenir.
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const orderNumber = searchParams.get('orderNumber')
    const orderId = searchParams.get('id')

    if (!orderNumber && !orderId) {
      return NextResponse.json(
        { error: 'Siparis numarasi gerekli' },
        { status: 400 }
      )
    }

    // Rate limit: IP basina 30 sorgu / 5 dk — brute force taramasi engelleme
    const ip = request.headers.get('x-forwarded-for') ||
               request.headers.get('x-real-ip') ||
               'unknown'
    const rlIdentifier = `veli-order-get:${ip}`
    const rateLimitResult = await checkRateLimit(rlIdentifier, 30, 5)
    if (!rateLimitResult.allowed) {
      const waitMinutes = rateLimitResult.blockedUntil
        ? Math.ceil((rateLimitResult.blockedUntil.getTime() - Date.now()) / 60000)
        : 5
      return NextResponse.json(
        { error: `Cok fazla deneme. ${waitMinutes} dakika sonra tekrar deneyin.` },
        { status: 429 }
      )
    }
    await recordFailedAttempt(rlIdentifier)

    const order = await prisma.order.findUnique({
      where: orderNumber ? { orderNumber } : { id: orderId! },
      include: {
        class: {
          include: {
            school: {
              select: {
                name: true,
                deliveryType: true
              }
            }
          }
        },
        package: {
          select: {
            name: true,
            price: true
          }
        },
        cancelRequest: {
          select: {
            id: true,
            status: true,
            adminNote: true,
            processedAt: true,
            reason: true
          }
        }
      }
    })

    if (!order) {
      return NextResponse.json(
        { error: 'Siparis bulunamadi' },
        { status: 404 }
      )
    }

    // Basarili sorgulama -> rate limit sayacini sifirla (legitimate kullanici cezalandirilmasin)
    await resetRateLimit(rlIdentifier)

    return NextResponse.json({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      parentName: order.parentName,
      studentName: order.studentName,
      totalAmount: order.totalAmount,
      paymentMethod: order.paymentMethod,
      schoolName: order.class.school.name,
      className: order.class.name,
      packageName: order.package?.name || 'N/A',
      deliveryType: order.class.school.deliveryType,
      trackingNo: order.trackingNo,
      discountCode: order.discountCode,
      discountAmount: order.discountAmount ? Number(order.discountAmount) : null,
      createdAt: order.createdAt,
      paidAt: order.paidAt,
      shippedAt: order.shippedAt,
      deliveredAt: order.deliveredAt,
      cancelRequest: order.cancelRequest ? {
        status: order.cancelRequest.status,
        adminNote: order.cancelRequest.adminNote,
        processedAt: order.cancelRequest.processedAt,
        reason: order.cancelRequest.reason
      } : null
    })

  } catch (error) {
    console.error('Siparis sorgulama hatasi:', error)
    return NextResponse.json(
      { error: 'Bir hata olustu' },
      { status: 500 }
    )
  }
}
