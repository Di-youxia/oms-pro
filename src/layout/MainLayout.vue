<template>
  <a-layout class="oms-layout">
    <!-- 左侧图标导航栏 -->
    <a-layout-sider
      class="oms-sider"
      :width="208"
      :collapsed-width="64"
      :collapsed="collapsed"
      :trigger="null"
      collapsible
      theme="dark"
    >
      <div class="sider-logo">
        <span v-if="!collapsed">微诚 OMS</span>
        <span v-else>微</span>
      </div>
      <a-menu
        v-model:selectedKeys="selectedKeys"
        v-model:openKeys="openKeys"
        mode="inline"
        theme="dark"
        :inline-collapsed="collapsed"
        class="oms-menu"
        @click="onMenuClick"
      >
        <a-sub-menu key="orders">
          <template #icon><AppstoreOutlined /></template>
          <template #title>订单管理</template>
          <a-menu-item key="/orders">订单列表</a-menu-item>
          <a-menu-item key="/orders/review">订单审核</a-menu-item>
          <a-menu-item key="/orders/assign">仓库分配</a-menu-item>
          <a-menu-item key="/orders/customized">定制订单</a-menu-item>
        </a-sub-menu>
        <a-menu-item key="/exceptions">
          <template #icon><WarningOutlined /></template>
          <span>异常工作台</span>
        </a-menu-item>
        <a-sub-menu key="dashboard">
          <template #icon><BarChartOutlined /></template>
          <template #title>数据看板</template>
          <a-menu-item key="/chart/operationDashboard">运营驾驶舱</a-menu-item>
          <a-menu-item key="/dashboard">数据看板</a-menu-item>
        </a-sub-menu>
        <a-menu-item key="/performance">
          <template #icon><MonitorOutlined /></template>
          <span>店铺绩效看板</span>
        </a-menu-item>
        <a-menu-item key="/wplus/dashboard">
          <template #icon><ShopOutlined /></template>
          <span>W+库存看板</span>
        </a-menu-item>
        <a-sub-menu key="settings">
          <template #icon><SettingOutlined /></template>
          <template #title>系统设置</template>
          <a-menu-item key="/settings/platforms">平台配置</a-menu-item>
          <a-menu-item key="/settings/sla">SLA 规则配置</a-menu-item>
          <a-menu-item key="/settings/freight-v2">物流运费 V2</a-menu-item>
          <a-menu-item key="/settings/permissions">权限管理</a-menu-item>
        </a-sub-menu>
      </a-menu>
      <div class="sider-trigger" @click="collapsed = !collapsed">
        <MenuUnfoldOutlined v-if="collapsed" />
        <MenuFoldOutlined v-else />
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
  AppstoreOutlined, WarningOutlined, BarChartOutlined,
  BellOutlined, QuestionCircleOutlined,
  MonitorOutlined, SettingOutlined, ShopOutlined,
  MenuFoldOutlined, MenuUnfoldOutlined
} from '@ant-design/icons-vue'

const route = useRoute()
const router = useRouter()

const pathTitleMap = {
  '/orders': '订单列表',
  '/orders/review': '订单审核',
  '/orders/assign': '仓库分配',
  '/orders/customized': '定制订单',
  '/exceptions': '异常工作台',
  '/chart/operationDashboard': '运营驾驶舱',
  '/dashboard': '数据看板',
  '/performance': '店铺绩效看板',
  '/wplus/dashboard': 'W+库存看板',
  '/settings/platforms': '平台配置',
  '/settings/sla': 'SLA 规则配置',
  '/settings/freight-v2': '物流运费 V2',
  '/settings/permissions': '权限管理'
}

const collapsed = ref(false)
const selectedKeys = ref(['/orders'])
const openKeys = ref(['orders'])

const openedTabs = ref([{ path: '/orders', title: '订单列表' }])
const activeTab = ref('/orders')

function normalizeKey(path) {
  if (pathTitleMap[path]) return path
  // 订单详情等深层路由,选中父级「订单列表」
  if (path.startsWith('/orders/')) return '/orders'
  return path
}

function syncFromRoute(path) {
  const key = normalizeKey(path)
  selectedKeys.value = [key]
  if (key.startsWith('/orders')) {
    if (!openKeys.value.includes('orders')) openKeys.value = [...openKeys.value, 'orders']
  } else if (key.startsWith('/settings')) {
    if (!openKeys.value.includes('settings')) openKeys.value = [...openKeys.value, 'settings']
  } else if (key === '/dashboard' || key.startsWith('/chart/')) {
    if (!openKeys.value.includes('dashboard')) openKeys.value = [...openKeys.value, 'dashboard']
  }
  const tabKey = path
  const title = pathTitleMap[key] || '订单详情'
  if (!openedTabs.value.find((t) => t.path === tabKey)) {
    openedTabs.value.push({ path: tabKey, title })
  }
  activeTab.value = tabKey
}

watch(() => route.path, (p) => syncFromRoute(p), { immediate: true })

function onMenuClick({ key }) {
  if (typeof key === 'string' && key.startsWith('/') && route.path !== key) {
    router.push(key)
  }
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
.oms-sider {
  background: #001529;
  position: relative;
  display: flex;
  flex-direction: column;
}
.oms-sider :deep(.ant-layout-sider-children) {
  display: flex; flex-direction: column; height: 100%;
}
.sider-logo {
  height: 48px; display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 16px; font-weight: 700; background: #1677ff;
  letter-spacing: 1px; flex-shrink: 0;
}
.oms-menu { flex: 1; border-right: 0; overflow-y: auto; }
.sider-trigger {
  height: 48px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  color: rgba(255, 255, 255, 0.65); cursor: pointer; font-size: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  transition: color 0.2s, background 0.2s;
}
.sider-trigger:hover { color: #fff; background: rgba(255, 255, 255, 0.06); }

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
