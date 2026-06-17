<template>
  <a-layout class="oms-layout">
    <!-- 左侧图标导航栏 -->
    <a-layout-sider class="oms-rail" :width="52" theme="dark">
      <div class="rail-logo">微</div>
      <div class="rail-menu">
        <a-tooltip v-for="m in railMenus" :key="m.path" placement="right" :title="m.title">
          <div
            class="rail-item"
            :class="{ active: isActive(m.path) }"
            @click="go(m.path)"
          >
            <component :is="m.icon" />
          </div>
        </a-tooltip>
      </div>
    </a-layout-sider>

    <a-layout>
      <!-- 顶部标签栏 -->
      <div class="oms-topbar">
        <a-tabs
          v-model:activeKey="activeTab"
          type="editable-card"
          hide-add
          size="small"
          class="oms-toptabs"
          @change="onTabChange"
          @edit="onTabEdit"
        >
          <a-tab-pane v-for="t in openedTabs" :key="t.path" :tab="t.title" :closable="openedTabs.length > 1" />
        </a-tabs>
        <div class="topbar-right">
          <a-badge :count="5" size="small"><BellOutlined class="topbar-icon" /></a-badge>
          <QuestionCircleOutlined class="topbar-icon" />
          <a-avatar size="small" style="background:#1677ff">王</a-avatar>
          <span class="topbar-user">王乐进</span>
        </div>
      </div>

      <a-layout-content class="oms-content">
        <router-view v-slot="{ Component }">
          <keep-alive>
            <component :is="Component" />
          </keep-alive>
        </router-view>
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  AppstoreOutlined, FileSearchOutlined, WarningOutlined, BarChartOutlined,
  DeploymentUnitOutlined, EditOutlined, SafetyCertificateOutlined,
  ApiOutlined, ClockCircleOutlined, BellOutlined, QuestionCircleOutlined,
  AuditOutlined, CarOutlined
} from '@ant-design/icons-vue'

const route = useRoute()
const router = useRouter()

const railMenus = [
  { path: '/orders', title: '订单管理', icon: AppstoreOutlined },
  { path: '/orders/review', title: '订单审核', icon: AuditOutlined },
  { path: '/orders/assign', title: '仓库分配', icon: DeploymentUnitOutlined },
  { path: '/orders/customized', title: '定制订单', icon: EditOutlined },
  { path: '/exceptions', title: '异常工作台', icon: WarningOutlined },
  { path: '/dashboard', title: '数据看板', icon: BarChartOutlined },
  { path: '/settings/platforms', title: '平台配置', icon: ApiOutlined },
  { path: '/settings/sla', title: 'SLA 规则配置', icon: ClockCircleOutlined },
  { path: '/settings/freight-v2', title: '物流运费 V2', icon: CarOutlined },
  { path: '/settings/permissions', title: '权限管理', icon: SafetyCertificateOutlined }
]

const titleOf = (p) => railMenus.find((m) => m.path === p)?.title || '订单详情'

const openedTabs = ref([{ path: '/orders', title: '订单管理' }])
const activeTab = ref('/orders')

function syncTab(path) {
  const base = railMenus.find((m) => m.path === path)
  const key = base ? path : path
  if (!openedTabs.value.find((t) => t.path === key)) {
    openedTabs.value.push({ path: key, title: base ? base.title : '订单详情' })
  }
  activeTab.value = key
}

watch(
  () => route.path,
  (p) => syncTab(p),
  { immediate: true }
)

function isActive(path) {
  return route.path === path || (path === '/orders' && route.path.startsWith('/orders/') && !railMenus.some((m) => m.path === route.path))
}
function go(path) {
  if (route.path !== path) router.push(path)
}
function onTabChange(key) {
  if (route.path !== key) router.push(key)
}
function onTabEdit(targetKey, action) {
  if (action !== 'remove') return
  const idx = openedTabs.value.findIndex((t) => t.path === targetKey)
  openedTabs.value.splice(idx, 1)
  if (activeTab.value === targetKey) {
    const next = openedTabs.value[Math.max(0, idx - 1)]
    router.push(next.path)
  }
}
</script>

<style scoped>
.oms-layout { height: 100vh; }
.oms-rail { background: #001529; }
.rail-logo {
  height: 48px; display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 18px; font-weight: 700; background: #1677ff;
}
.rail-menu { padding-top: 6px; }
.rail-item {
  height: 44px; display: flex; align-items: center; justify-content: center;
  color: rgba(255, 255, 255, 0.65); font-size: 18px; cursor: pointer;
}
.rail-item:hover { color: #fff; background: rgba(255, 255, 255, 0.08); }
.rail-item.active { color: #fff; background: #1677ff; }

.oms-topbar {
  height: 40px; background: #fff; display: flex; align-items: center;
  justify-content: space-between; padding: 0 12px; border-bottom: 1px solid #f0f0f0;
}
.oms-toptabs { flex: 1; }
.oms-toptabs :deep(.ant-tabs-nav) { margin: 0; }
.topbar-right { display: flex; align-items: center; gap: 14px; }
.topbar-icon { font-size: 16px; color: #5a6678; cursor: pointer; }
.topbar-user { font-size: 13px; color: #1f1f1f; }

.oms-content { padding: 10px; overflow: auto; }
</style>
