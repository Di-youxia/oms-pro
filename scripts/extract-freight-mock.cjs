/* eslint-disable */
// 一次性脚本：从 logisticsfreight_202606171604.xlsx 提取真实数据，
// 输出 src/mock/logisticsFreight.js，供原型使用
const XLSX = require('xlsx')
const fs = require('fs')
const path = require('path')

const wb = XLSX.readFile(path.join(__dirname, '..', 'logisticsfreight_202606171604.xlsx'))
const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]])

// 去重整理三个维度
const whMap = new Map()
const chMap = new Map()
const tplMap = new Map()
rows.forEach((r) => {
  if (!whMap.has(r.WarehouseCode)) {
    whMap.set(r.WarehouseCode, { id: r.WarehouseId, code: r.WarehouseCode, name: r.WarehouseName })
  }
  if (!chMap.has(r.LogisticsChannelCode)) {
    chMap.set(r.LogisticsChannelCode, {
      id: r.LogisticsChannelId, code: r.LogisticsChannelCode, name: r.LogisticsChannelName
    })
  }
  if (!tplMap.has(r.FreightTemplateId)) {
    tplMap.set(r.FreightTemplateId, { id: r.FreightTemplateId, name: r.FreightTemplateName })
  }
})
const warehouses = [...whMap.values()].sort((a, b) => a.code.localeCompare(b.code))
const channels = [...chMap.values()].sort((a, b) => a.code.localeCompare(b.code))
const templates = [...tplMap.values()].sort((a, b) => a.id - b.id)

// Excel 序列日期 -> JS Date
function excelDate(serial) {
  if (!serial) return null
  const utc = Math.round((serial - 25569) * 86400 * 1000)
  return new Date(utc).toISOString().slice(0, 19).replace('T', ' ')
}

const combos = rows.map((r) => ({
  id: r.Id,
  whCode: r.WarehouseCode,
  chCode: r.LogisticsChannelCode,
  tplId: r.FreightTemplateId,
  able: r.Able,
  createdBy: r.CreatedByName,
  createdAt: excelDate(r.CreatedTime),
  updatedAt: excelDate(r.UpdatedTime)
}))

// 标记"在用仓库"：有至少 1 条 able=1 的组合
const activeWh = new Set()
combos.forEach((c) => { if (c.able === 1) activeWh.add(c.whCode) })
warehouses.forEach((w) => { w.active = activeWh.has(w.code) })

const out =
  '/* eslint-disable */\n' +
  '// 该文件由 scripts/extract-freight-mock.cjs 自动生成，请勿手动编辑\n' +
  '// 数据源：logisticsfreight_202606171604.xlsx\n\n' +
  'export const WAREHOUSES = ' + JSON.stringify(warehouses) + '\n\n' +
  'export const CHANNELS = ' + JSON.stringify(channels) + '\n\n' +
  'export const TEMPLATES = ' + JSON.stringify(templates) + '\n\n' +
  'export const COMBOS = ' + JSON.stringify(combos) + '\n'

const outPath = path.join(__dirname, '..', 'src', 'mock', 'logisticsFreight.js')
fs.writeFileSync(outPath, out, 'utf-8')
console.log('Generated', outPath)
console.log('Warehouses:', warehouses.length, '/ Active:', [...activeWh].length)
console.log('Channels:', channels.length)
console.log('Templates:', templates.length)
console.log('Combos:', combos.length)
