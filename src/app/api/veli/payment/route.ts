import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { processPayment } from '@/lib/iyzico'
import { sendPaymentConfirmation } from '@/lib/email'
import { sendSMS } from '@/lib/sms'
import { logAction } from '@/lib/logger'
import { checkRateLimit, recordFailedAttempt } from '@/lib/rate-limit'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { orderId, orderNumber, cardNumber, cardHolder, expiry, cvv } = body

    if (!orderId && !orderNumber) {
      return NextResponse.json(
        { error: 'Siparis ID veya numarasi gerekli' },
        { status: 400 }
      )
    }

    // Rate limit: IP basina 10 odeme denemesi / 10 dakika
    const ip = request.headers.get('x-forwarded-for') ||
               request.headers.get('x-real-ip') ||
               'unknown'
    const rlIdentifier = `veli-payment:${ip}`
    const rateLimitResult = await checkRateLimit(rlIdentifier, 10, 10)
    if (!rateLimitResult.allowed) {
      const waitMinutes = rateLimitResult.blockedUntil
        ? Math.ceil((rateLimitResult.blockedUntil.getTime() - Date.now()) / 60000)
        : 10
      return NextResponse.json(
        { error: `Cok fazla odeme denemesi. ${waitMinutes} dakika sonra tekrar deneyin.` },
        { status: 429 }
      )
    }
    await recordFailedAttempt(rlIdentifier)

    // Siparisi getir
    const order = await prisma.order.findUnique({
      where: orderId ? { id: orderId } : { orderNumber: orderNumber as string },
      include: {
        class: {
          include: { school: true }
        }
      }
    })

    if (!order) {
      return NextResponse.json(
        { error: 'Siparis bulunamadi' },
        { status: 404 }
      )
    }

    // Guvenlik notu: orderId Prisma cuid (unguessable) veya orderNumber cryptographic random.
    // Telefon dogrulamasi kaldirildi - rate limit + unguessable id ile yeterli koruma var.

    if (order.status !== 'PAYMENT_PENDING' || order.paymentId) {
      return NextResponse.json(
        { error: 'Bu siparis icin odeme yapilamaz' },
        { status: 400 }
      )
    }

    // Kart bilgileri zorunlu (mock/real karari iyzico.ts'de USE_MOCK_PAYMENT env'i ile veriliyor)
    if (!cardNumber || !cardHolder || !expiry || !cvv) {
      return NextResponse.json(
        { error: 'Tum kart bilgileri gerekli' },
        { status: 400 }
      )
    }

    const paymentResult = await processPayment({
      amount: Number(order.totalAmount),
      currency: 'TRY',
      cardNumber,
      cardHolder,
      expiry,
      cvv,
      orderId: order.id,
      orderNumber: order.orderNumber,
      buyerName: order.parentName,
      buyerEmail: order.email || '',
      buyerPhone: order.phone
    })

    if (!paymentResult.success) {
      return NextResponse.json(
        { error: paymentResult.errorMessage || 'Odeme islemi basarisiz' },
        { status: 400 }
      )
    }

    const paymentId: string = paymentResult.paymentId || `PAY_${Date.now()}`

    // Siparis durumunu guncelle
    await prisma.order.update({
      where: { id: order.id },
      data: {
        status: 'PAID',
        paymentId,
        paymentMethod: 'CREDIT_CARD',
        paidAt: new Date()
      }
    })

    // Log kaydet
    await logAction({
      action: 'PAYMENT_PROCESSED',
      entity: 'ORDER',
      entityId: order.id,
      details: { orderNumber: order.orderNumber, paymentId, amount: Number(order.totalAmount) }
    })

    // Bildirimler gonder
    try {
      await Promise.all([
        order.email ? sendPaymentConfirmation({
          email: order.email,
          orderNumber: order.orderNumber,
          parentName: order.parentName,
          totalAmount: Number(order.totalAmount)
        }) : Promise.resolve(),
        sendSMS({
          to: order.phone,
          message: `${order.orderNumber} no'lu siparisini aldik. Odeme basarili. Tesekkurler!`
        })
      ])
    } catch (notifError) {
      console.error('Bildirim gonderilemedi:', notifError)
    }

    return NextResponse.json({
      success: true,
      paymentId,
      message: 'Odeme basariyla tamamlandi'
    })

  } catch (error) {
    console.error('Odeme hatasi:', error)
    return NextResponse.json(
      { error: 'Odeme islemi sirasinda bir hata olustu' },
      { status: 500 }
    )
  }
}
