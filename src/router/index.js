import { createRouter, createWebHashHistory } from 'vue-router'
import MainLayout from '@/layout/MainLayout.vue'

const routes = [
  {
    path: '/chart/operationDashboard',
    name: 'operationDashboard',
    meta: { title: '运营驾驶舱' },
    component: () => import('@/views/OperationDashboard.vue')
  },
  {
    path: '/',
    component: MainLayout,
    redirect: '/chart/operationDashboard',
    children: [
      { path: 'orders', name: 'orders', meta: { title: '订单管理' }, component: () => import('@/views/OrderList.vue') },
      { path: 'orders/:id', name: 'orderDetail', meta: { title: '订单详情' }, component: () => import('@/views/OrderDetail.vue') },
      { path: 'orders/review', name: 'orderReview', meta: { title: '订单审核' }, component: () => import('@/views/OrderReview.vue') },
      { path: 'orders/assign', name: 'orderAssign', meta: { title: '仓库分配' }, component: () => import('@/views/WarehouseAssign.vue') },
      { path: 'orders/customized', name: 'orderCustomized', meta: { title: '定制订单' }, component: () => import('@/views/CustomizedOrders.vue') },
      { path: 'exceptions', name: 'exceptions', meta: { title: '异常工作台' }, component: () => import('@/views/ExceptionWorkbench.vue') },
      { path: 'dashboard', name: 'dashboard', meta: { title: '数据看板' }, component: () => import('@/views/Dashboard.vue') },
      { path: 'performance', name: 'performance', meta: { title: '店铺绩效看板' }, component: () => import('@/views/StorePerformance.vue') },
      { path: 'wplus/dashboard', name: 'wplusDashboard', meta: { title: 'W+库存看板' }, component: () => import('@/views/WPlusDashboard.vue') },
      { path: 'settings/permissions', name: 'permissions', meta: { title: '权限管理' }, component: () => import('@/views/Permissions.vue') },
      { path: 'settings/platforms', name: 'platforms', meta: { title: '平台配置' }, component: () => import('@/views/PlatformConfig.vue') },
      { path: 'settings/sla', name: 'sla', meta: { title: 'SLA 规则配置' }, component: () => import('@/views/SlaRules.vue') },
      { path: 'settings/freight-v2', name: 'freightV2', meta: { title: '物流运费 V2' }, component: () => import('@/views/LogisticsFreightV2.vue') }
    ]
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
