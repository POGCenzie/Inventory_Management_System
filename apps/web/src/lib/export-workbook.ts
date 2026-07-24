import type ExcelJS from 'exceljs'
import { batches, movements, products } from './mock-data'

function styleSheet(sheet: ExcelJS.Worksheet) {
  sheet.views = [{ state: 'frozen', ySplit: 1 }]
  sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }
  sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF137B4D' } }
  sheet.getRow(1).height = 24
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: sheet.columnCount } }
  sheet.eachRow(row => { row.alignment = { vertical: 'middle' } })
}

export async function exportInventoryWorkbook() {
  const { default: ExcelJS } = await import('exceljs')
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Stock-Ledgerable System'
  workbook.created = new Date()

  const inventorySheet = workbook.addWorksheet('Inventory')
  inventorySheet.columns = [
    { header: 'SKU', key: 'sku', width: 20 }, { header: 'Item', key: 'name', width: 30 },
    { header: 'Variant', key: 'variant', width: 26 }, { header: 'Category', key: 'category', width: 20 },
    { header: 'Base UoM', key: 'baseUom', width: 12 }, { header: 'On Hand', key: 'onHand', width: 14 },
    { header: 'Available', key: 'available', width: 14 }, { header: 'Rooms', key: 'locations', width: 10 },
    { header: 'Status', key: 'status', width: 16 }, { header: 'Value', key: 'value', width: 15 },
  ]
  inventorySheet.addRows(products)

  const batchSheet = workbook.addWorksheet('Batches')
  batchSheet.columns = [
    { header: 'Batch ID', key: 'batchCode', width: 20 }, { header: 'SKU', key: 'sku', width: 20 },
    { header: 'Item', key: 'name', width: 30 }, { header: 'Room', key: 'room', width: 14 },
    { header: 'Initial Quantity', key: 'initialQuantity', width: 18 }, { header: 'Remaining Quantity', key: 'remainingQuantity', width: 20 },
    { header: 'Received Date', key: 'receivedAt', width: 16 }, { header: 'Expiration Date', key: 'expiresAt', width: 16 },
    { header: 'Status', key: 'status', width: 14 },
  ]
  batchSheet.addRows(batches.flatMap(batch => batch.items.map(item => ({
    batchCode: batch.batchCode,
    room: batch.room,
    receivedAt: batch.receivedAt,
    expiresAt: batch.expiresAt ?? '',
    status: batch.status,
    ...item,
  }))))

  const movementSheet = workbook.addWorksheet('Movements')
  movementSheet.columns = [
    { header: 'Date', key: 'date', width: 14 }, { header: 'Time', key: 'time', width: 14 },
    { header: 'User', key: 'user', width: 20 }, { header: 'Action', key: 'action', width: 16 },
    { header: 'Reference', key: 'reference', width: 18 }, { header: 'SKU', key: 'sku', width: 20 },
    { header: 'Item', key: 'itemName', width: 28 }, { header: 'Batch ID', key: 'batchCode', width: 18 },
    { header: 'Quantity', key: 'quantity', width: 12 }, { header: 'From Room', key: 'fromRoom', width: 14 },
    { header: 'To Room', key: 'toRoom', width: 14 }, { header: 'Notes', key: 'notes', width: 36 },
  ]
  movementSheet.addRows(movements.map(movement => ({
    ...movement,
    date: new Date(movement.occurredAt).toLocaleDateString(),
    time: new Date(movement.occurredAt).toLocaleTimeString(),
  })))

  ;[inventorySheet, batchSheet, movementSheet].forEach(styleSheet)
  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `Stock-Ledgerable-${new Date().toISOString().slice(0, 10)}.xlsx`
  link.click()
  URL.revokeObjectURL(url)
}
