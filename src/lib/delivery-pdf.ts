/**
 * Teslim Tutanagi PDF Olusturucu (Server-side)
 * jsPDF ile PDF olusturur ve Base64 olarak dondurur.
 */

import { jsPDF } from 'jspdf'
import 'jspdf-autotable'

// jspdf-autotable icin tip genisletmesi
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: Record<string, unknown>) => void
    lastAutoTable: { finalY: number }
  }
}

export interface DeliveryPdfData {
  documentNo: string
  deliveryDate: string
  receivedBy: string
  notes?: string | null
  schoolName?: string
  className?: string
  orders: Array<{
    orderNumber: string
    studentName: string
    parentName: string
    totalAmount: number | string
    className?: string
    schoolName?: string
  }>
}

export function generateDeliveryPdf(data: DeliveryPdfData): Buffer {
  const doc = new jsPDF()

  // Baslik
  doc.setFontSize(18)
  doc.text('TESLIM TUTANAGI', 105, 20, { align: 'center' })

  // Belge bilgileri
  doc.setFontSize(10)
  doc.text(`Belge No: ${data.documentNo}`, 14, 35)
  doc.text(`Teslim Tarihi: ${new Date(data.deliveryDate).toLocaleDateString('tr-TR')}`, 14, 42)
  doc.text(`Teslim Alan: ${data.receivedBy}`, 14, 49)
  doc.text(`Toplam Paket: ${data.orders.length}`, 14, 56)

  if (data.schoolName) {
    doc.text(`Okul: ${data.schoolName}`, 120, 35)
  }
  if (data.className) {
    doc.text(`Sinif: ${data.className}`, 120, 42)
  }

  doc.text(`Olusturma Tarihi: ${new Date().toLocaleDateString('tr-TR')}`, 120, 49)

  // Cizgi
  doc.setLineWidth(0.5)
  doc.line(14, 62, 196, 62)

  // Ogrenci tablosu
  const tableData = data.orders.map((order, index) => [
    String(index + 1),
    order.orderNumber,
    order.studentName,
    order.parentName,
    order.schoolName || data.schoolName || '-',
    order.className || data.className || '-',
    `${Number(order.totalAmount).toFixed(2)} TL`
  ])

  doc.autoTable({
    startY: 68,
    head: [['#', 'Siparis No', 'Ogrenci', 'Veli', 'Okul', 'Sinif', 'Tutar']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [41, 128, 185],
      textColor: 255,
      fontSize: 9,
      fontStyle: 'bold'
    },
    bodyStyles: {
      fontSize: 8
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 30 },
      2: { cellWidth: 30 },
      3: { cellWidth: 30 },
      4: { cellWidth: 35 },
      5: { cellWidth: 20 },
      6: { cellWidth: 25, halign: 'right' }
    },
    margin: { left: 14, right: 14 }
  })

  // Toplam tutar
  const finalY = doc.lastAutoTable.finalY + 10
  const totalAmount = data.orders.reduce((sum, o) => sum + Number(o.totalAmount), 0)
  doc.setFontSize(11)
  doc.text(`Toplam Tutar: ${totalAmount.toFixed(2)} TL`, 196, finalY, { align: 'right' })

  // Notlar
  if (data.notes) {
    doc.setFontSize(9)
    doc.text(`Notlar: ${data.notes}`, 14, finalY + 10)
  }

  // Imza alani
  const signatureY = finalY + (data.notes ? 30 : 20)
  doc.setLineWidth(0.3)
  doc.line(14, signatureY + 15, 80, signatureY + 15)
  doc.line(120, signatureY + 15, 196, signatureY + 15)
  doc.setFontSize(9)
  doc.text('Teslim Eden', 47, signatureY + 22, { align: 'center' })
  doc.text('Teslim Alan', 158, signatureY + 22, { align: 'center' })
  doc.text(data.receivedBy, 158, signatureY + 28, { align: 'center' })

  // Footer
  doc.setFontSize(7)
  doc.text('Bu belge Okul Tedarik Sistemi tarafindan otomatik olusturulmustur.', 105, 285, { align: 'center' })

  // Buffer olarak dondur
  const arrayBuffer = doc.output('arraybuffer')
  return Buffer.from(arrayBuffer)
}
