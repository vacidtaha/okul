import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAdminSession } from '@/lib/auth'
import { logAction } from '@/lib/logger'
import { generateDeliveryPdf } from '@/lib/delivery-pdf'
import fs from 'fs'
import path from 'path'

export async function GET() {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Yetkisiz erisim' }, { status: 401 })
    }

    const documents = await prisma.deliveryDocument.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        orders: {
          select: {
            id: true,
            orderNumber: true,
            studentName: true,
            parentName: true,
            status: true,
            totalAmount: true,
            class: {
              select: {
                name: true,
                school: { select: { name: true } }
              }
            }
          }
        }
      }
    })

    return NextResponse.json({ documents })
  } catch (error) {
    console.error('Teslim tutanaklari yuklenemedi:', error)
    return NextResponse.json({ error: 'Veri yuklenemedi' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json({ error: 'Yetkisiz erisim' }, { status: 401 })
    }

    const { schoolId, classId, orderIds, receivedBy, deliveryDate, notes } = await request.json()

    if (!orderIds?.length || !receivedBy || !deliveryDate) {
      return NextResponse.json({ error: 'Gerekli alanlar eksik' }, { status: 400 })
    }

    // Ayni ogrenciye ikinci kez teslim kontrolu
    const orders = await prisma.order.findMany({
      where: { id: { in: orderIds } },
      select: {
        id: true,
        orderNumber: true,
        studentName: true,
        parentName: true,
        totalAmount: true,
        classId: true,
        status: true,
        deliveryDocumentId: true,
        class: {
          select: {
            name: true,
            school: { select: { name: true } }
          }
        }
      }
    })

    const alreadyDelivered = orders.filter(o => o.deliveryDocumentId !== null)
    if (alreadyDelivered.length > 0) {
      const names = alreadyDelivered.map(o => o.studentName).join(', ')
      return NextResponse.json(
        { error: `Bu ogrencilere daha once teslim yapilmis: ${names}` },
        { status: 400 }
      )
    }

    // Belge numarasi olustur
    const count = await prisma.deliveryDocument.count()
    const docNo = `TT-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`

    // PDF olustur
    const schoolName = orders[0]?.class?.school?.name || ''
    const className = orders[0]?.class?.name || ''
    let pdfPath: string | null = null

    try {
      const pdfBuffer = generateDeliveryPdf({
        documentNo: docNo,
        deliveryDate,
        receivedBy,
        notes: notes || null,
        schoolName,
        className,
        orders: orders.map(o => ({
          orderNumber: o.orderNumber,
          studentName: o.studentName,
          parentName: o.parentName,
          totalAmount: Number(o.totalAmount),
          className: o.class?.name,
          schoolName: o.class?.school?.name
        }))
      })

      // PDF dosyasini kaydet
      const pdfDir = path.join(process.cwd(), 'public', 'delivery-documents')
      if (!fs.existsSync(pdfDir)) {
        fs.mkdirSync(pdfDir, { recursive: true })
      }
      const pdfFileName = `${docNo}.pdf`
      fs.writeFileSync(path.join(pdfDir, pdfFileName), pdfBuffer)
      pdfPath = `/delivery-documents/${pdfFileName}`
    } catch (pdfError) {
      console.error('PDF olusturma hatasi (devam ediliyor):', pdfError)
    }

    const document = await prisma.deliveryDocument.create({
      data: {
        documentNo: docNo,
        deliveryDate: new Date(deliveryDate),
        receivedBy,
        totalPackages: orderIds.length,
        schoolId: schoolId || null,
        classId: classId || null,
        notes: notes || null,
        pdfPath,
        orders: {
          connect: orderIds.map((id: string) => ({ id }))
        }
      }
    })

    // Siparisleri DELIVERED durumuna cek
    await prisma.order.updateMany({
      where: { id: { in: orderIds } },
      data: {
        status: 'DELIVERED',
        deliveredAt: new Date(deliveryDate),
        deliveredBy: receivedBy
      }
    })

    await logAction({
      userId: session.id,
      userType: 'ADMIN',
      action: 'CREATE',
      entity: 'DELIVERY_DOCUMENT',
      entityId: document.id,
      details: { documentNo: docNo, orderCount: orderIds.length, receivedBy, pdfPath }
    })

    return NextResponse.json({ success: true, document })
  } catch (error) {
    console.error('Teslim tutanagi olusturulamadi:', error)
    return NextResponse.json({ error: 'Teslim tutanagi olusturulamadi' }, { status: 500 })
  }
}
