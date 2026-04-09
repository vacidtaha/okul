import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdminSession } from '@/lib/auth'
import { logAction } from '@/lib/logger'
import { processRefund } from '@/lib/iyzico'
import { CANCELLABLE_STATUSES } from '@/lib/constants'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Yetkisiz erisim' }, { status: 401 })
    }

    const { id } = await params
    const { status, adminNote } = await request.json()

    if (!status || !['APPROVED', 'REJECTED'].includes(status)) {
      return NextResponse.json(
        { error: 'Gecersiz durum' },
        { status: 400 }
      )
    }

    // Iptal talebini getir
    const cancelRequest = await prisma.cancelRequest.findUnique({
      where: { id },
      include: { order: true }
    })

    if (!cancelRequest) {
      return NextResponse.json(
        { error: 'Iptal talebi bulunamadi' },
        { status: 404 }
      )
    }

    if (cancelRequest.status !== 'PENDING') {
      return NextResponse.json(
        { error: `Bu talep zaten ${cancelRequest.status} durumunda` },
        { status: 400 }
      )
    }

    // APPROVED durumunda once siparis iptal edilebilir mi kontrol et (atomik degisiklik oncesi)
    if (status === 'APPROVED' && !CANCELLABLE_STATUSES.includes(cancelRequest.order.status)) {
      return NextResponse.json(
        { error: `Bu siparis artik iptal edilemez (mevcut durum: ${cancelRequest.order.status})` },
        { status: 400 }
      )
    }

    // Talep + (gerekirse) siparis guncellemesini transaction icinde yap
    const updatedRequest = await prisma.$transaction(async (tx) => {
      const updated = await tx.cancelRequest.update({
        where: { id },
        data: {
          status,
          adminNote: adminNote || null,
          processedAt: new Date(),
          processedBy: session.id
        }
      })

      if (status === 'APPROVED') {
        await tx.order.update({
          where: { id: cancelRequest.orderId },
          data: {
            status: 'CANCELLED',
            cancelledAt: new Date()
          }
        })
      }

      return updated
    })

    // Mock iade islemi - DB transaction'in disinda (external call)
    let finalRequest = updatedRequest
    if (status === 'APPROVED' && cancelRequest.order.paymentId) {
      try {
        const refundResult = await processRefund({
          paymentId: cancelRequest.order.paymentId,
          amount: Number(cancelRequest.order.totalAmount)
        })

        if (refundResult.success && refundResult.refundId) {
          // Refund sonucunu hem CancelRequest'e hem Order.refundedAt'e yaz
          const refundedAt = new Date()
          const [persistedRequest] = await prisma.$transaction([
            prisma.cancelRequest.update({
              where: { id },
              data: {
                refundId: refundResult.refundId,
                refundAmount: Number(cancelRequest.order.totalAmount),
                refundedAt
              }
            }),
            prisma.order.update({
              where: { id: cancelRequest.orderId },
              data: { refundedAt }
            })
          ])
          finalRequest = persistedRequest
        }
      } catch (refundErr) {
        console.error('Iade isleminde hata (siparis zaten CANCELLED):', refundErr)
        // Order zaten CANCELLED durumunda, refund manuel takip edilmeli
      }
    }

    await logAction({
      userId: session.id,
      userType: 'ADMIN',
      action: status === 'APPROVED' ? 'APPROVE' : 'REJECT',
      entity: 'CANCEL_REQUEST',
      entityId: id,
      details: {
        orderNumber: cancelRequest.order.orderNumber,
        status,
        adminNote
      }
    })

    return NextResponse.json({ request: finalRequest })
  } catch (error) {
    console.error('Iptal talebi islenemedi:', error)
    return NextResponse.json(
      { error: 'Islem yapilamadi' },
      { status: 500 }
    )
  }
}
