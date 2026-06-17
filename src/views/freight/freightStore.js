import { reactive, computed } from 'vue'
import { WAREHOUSES, CHANNELS, TEMPLATES, COMBOS } from '@/mock/logisticsFreight'

// 全局响应式状态（原型用，刷新即重置）
export const state = reactive({
  warehouses: WAREHOUSES.map((w) => ({ ...w })),
  channels: CHANNELS.map((c) => ({ ...c })),
  templates: TEMPLATES.map((t) => ({ ...t })),
  combos: COMBOS.map((c) => ({ ...c }))
})

// —— 索引/查询 ——
export const comboKey = (wh, ch) => `${wh}__${ch}`

const indexByWh = computed(() => {
  const m = new Map()
  state.combos.forEach((c) => {
    if (!m.has(c.whCode)) m.set(c.whCode, [])
    m.get(c.whCode).push(c)
  })
  return m
})
const indexByCh = computed(() => {
  const m = new Map()
  state.combos.forEach((c) => {
    if (!m.has(c.chCode)) m.set(c.chCode, [])
    m.get(c.chCode).push(c)
  })
  return m
})
const indexByTpl = computed(() => {
  const m = new Map()
  state.combos.forEach((c) => {
    if (!m.has(c.tplId)) m.set(c.tplId, [])
    m.get(c.tplId).push(c)
  })
  return m
})
const indexByCell = computed(() => {
  const m = new Map()
  state.combos.forEach((c) => m.set(comboKey(c.whCode, c.chCode), c))
  return m
})
const tplById = computed(() => {
  const m = new Map()
  state.templates.forEach((t) => m.set(t.id, t))
  return m
})
const whByCode = computed(() => {
  const m = new Map()
  state.warehouses.forEach((w) => m.set(w.code, w))
  return m
})
const chByCode = computed(() => {
  const m = new Map()
  state.channels.forEach((c) => m.set(c.code, c))
  return m
})

export const getCombo = (whCode, chCode) => indexByCell.value.get(comboKey(whCode, chCode))
export const combosByWh = (whCode) => indexByWh.value.get(whCode) || []
export const combosByCh = (chCode) => indexByCh.value.get(chCode) || []
export const combosByTpl = (tplId) => indexByTpl.value.get(tplId) || []
export const getTemplate = (id) => tplById.value.get(id)
export const getWarehouse = (code) => whByCode.value.get(code)
export const getChannel = (code) => chByCode.value.get(code)

// 该仓库使用最频繁的模板（用于"新上渠道"智能预填）
export const suggestTemplateForWh = (whCode) => {
  const list = combosByWh(whCode)
  if (!list.length) return null
  const cnt = new Map()
  list.forEach((c) => cnt.set(c.tplId, (cnt.get(c.tplId) || 0) + 1))
  let bestId = null, bestN = 0
  cnt.forEach((n, id) => { if (n > bestN) { bestN = n; bestId = id } })
  return bestId
}

// 仓库下拉/统计：按"启用组合数"降序，活跃仓自然上浮
export const warehousesWithStat = computed(() => {
  return state.warehouses.map((w) => {
    const list = combosByWh(w.code)
    const enabledCnt = list.filter((c) => c.able === 1).length
    return { ...w, total: list.length, enabled: enabledCnt }
  }).sort((a, b) => b.enabled - a.enabled || a.code.localeCompare(b.code))
})

export const channelsWithStat = computed(() => {
  return state.channels.map((c) => {
    const list = combosByCh(c.code)
    const enabledCnt = list.filter((x) => x.able === 1).length
    return { ...c, total: list.length, enabled: enabledCnt }
  }).sort((a, b) => b.enabled - a.enabled || a.code.localeCompare(b.code))
})

export const templatesWithStat = computed(() => {
  return state.templates.map((t) => {
    const list = combosByTpl(t.id)
    const whSet = new Set(list.map((c) => c.whCode))
    return { ...t, total: list.length, whCount: whSet.size }
  }).sort((a, b) => b.total - a.total)
})

// —— 写操作 ——
let nextId = Math.max(...state.combos.map((c) => c.id), 0) + 1
const now = () => new Date().toISOString().slice(0, 19).replace('T', ' ')

export function addCombo({ whCode, chCode, tplId, able = 1 }) {
  if (getCombo(whCode, chCode)) return null
  const c = {
    id: nextId++, whCode, chCode, tplId, able,
    createdBy: '王乐进', createdAt: now(), updatedAt: now()
  }
  state.combos.push(c)
  return c
}
export function updateCombo(id, patch) {
  const c = state.combos.find((x) => x.id === id)
  if (c) Object.assign(c, patch, { updatedAt: now() })
  return c
}
export function deleteCombo(id) {
  const i = state.combos.findIndex((x) => x.id === id)
  if (i >= 0) state.combos.splice(i, 1)
}
export function bulkSetAble(ids, able) {
  state.combos.forEach((c) => { if (ids.includes(c.id)) { c.able = able; c.updatedAt = now() } })
}

// 新建模板（用于克隆场景）
let nextTplId = Math.max(...state.templates.map((t) => t.id), 0) + 1
export function addTemplate(name) {
  const t = { id: nextTplId++, name }
  state.templates.push(t)
  return t
}

// 模板配色：按 tplId 哈希出柔和色
const TPL_PALETTE = [
  '#e6f4ff', '#f6ffed', '#fff7e6', '#fff1f0', '#f9f0ff',
  '#e6fffb', '#fcffe6', '#fff0f6', '#f0f5ff', '#fffbe6'
]
export const tplColor = (tplId) => TPL_PALETTE[Math.abs((tplId || 0) * 2654435761 >>> 0) % TPL_PALETTE.length]
