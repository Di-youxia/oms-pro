<template>
  <div class="operation-shell">
    <aside class="operation-sidebar">
      <div class="operation-sidebar__brand">
        <div class="operation-sidebar__logo">
          <RocketOutlined />
        </div>
      </div>
      <button
        v-for="item in operationNavItems"
        :key="item.key"
        class="operation-sidebar__item"
        :class="{ 'is-active': item.active }"
        type="button"
      >
        <component :is="navIconMap[item.key] || AppstoreOutlined" class="operation-sidebar__icon" />
        <span>{{ item.label }}</span>
      </button>
      <button class="operation-sidebar__collapse" type="button">
        <MenuFoldOutlined />
      </button>
    </aside>

    <div class="operation-main">
      <header class="operation-header">
        <div class="operation-header__left">
          <button class="operation-header__menu" type="button">
            <MenuUnfoldOutlined />
          </button>
          <div class="operation-header__tab">
            <span>运营驾驶舱</span>
            <ReloadOutlined />
          </div>
        </div>
      </header>

      <main class="operation-content">
        <button class="operation-settings-trigger" type="button" @click="moduleSettingsOpen = !moduleSettingsOpen">
          <AppstoreOutlined />
        </button>

        <div v-if="moduleSettingsOpen" class="module-settings-panel">
          <div class="module-settings-panel__header">
            <span>模块设置</span>
            <button type="button" @click="resetModules">重置</button>
          </div>
          <label v-for="module in operationModuleMeta" :key="module.id" class="module-settings-panel__row">
            <input v-model="moduleState[module.id].visible" type="checkbox" />
            <span>{{ module.title }}</span>
          </label>
        </div>

        <div class="operation-grid">
          <section
            v-for="module in visibleModules"
            :key="module.id"
            class="operation-module"
            :class="[`operation-module--${module.id}`, { 'operation-module--tall': module.rows > 1 }]"
            :style="{
              gridColumn: `span ${module.span}`,
              gridRow: `span ${module.rows}`
            }"
            draggable="true"
            @dragstart="onModuleDragStart($event, module.id)"
            @dragover.prevent
            @drop="onModuleDrop(module.id)"
            @dragend="onModuleDragEnd"
          >
            <header class="operation-module__header">
              <div class="operation-module__title">
                <button class="operation-module__drag-button" type="button" @mousedown="armDrag(module.id)">
                  <HolderOutlined class="operation-module__drag" />
                </button>
                <span>{{ module.title }}</span>
                <ReloadOutlined
                  class="operation-module__refresh"
                  :class="{ 'is-spinning': refreshingModules.includes(module.id) }"
                  @click="refreshModule(module.id)"
                />
              </div>
              <div class="operation-module__actions">
                <a-dropdown :trigger="['click']">
                  <button class="operation-icon-button" type="button">
                    <MoreOutlined />
                  </button>
                  <template #overlay>
                    <a-menu @click="({ key }) => handleModuleAction(module.id, key)">
                      <a-menu-item key="grow">放大一格</a-menu-item>
                      <a-menu-item key="shrink">缩小一格</a-menu-item>
                      <a-menu-item key="fill">铺满整行</a-menu-item>
                    </a-menu>
                  </template>
                </a-dropdown>
                <button class="operation-icon-button" type="button" @click="removeModule(module.id)">
                  <CloseOutlined />
                </button>
              </div>
            </header>

            <div v-if="module.id === 'stocking'" class="stocking-board">
              <div v-for="step in stockingSteps" :key="step.key" class="stocking-step" :class="step.theme">
                <div class="stocking-step__head">
                  <div class="stocking-step__line" />
                  <div class="stocking-step__badge">{{ step.key }}</div>
                </div>
                <div class="stocking-step__title">
                  <span>{{ step.title }}</span>
                  <button v-if="step.route" class="stocking-step__jump" type="button" @click="showDestination(step.destination, '', step.route)">
                    <ExportOutlined />
                  </button>
                </div>
                <div v-if="step.placeholder" class="stocking-placeholder">{{ step.placeholder }}</div>
                <div v-else class="stocking-card">
                  <div class="stocking-card__head">
                    <span>类型</span>
                    <span>条数</span>
                    <span>SKU数量</span>
                  </div>
                  <button
                    v-for="row in step.rows"
                    :key="row.label"
                    class="stocking-card__row"
                    :class="{ 'is-clickable': !!step.destination }"
                    type="button"
                    @click="step.destination ? showDestination(step.destination, `${step.title} / ${row.label}`, step.route) : null"
                  >
                    <span class="stocking-card__label">
                      {{ row.label }}
                      <QuestionCircleOutlined class="stocking-card__tip" />
                    </span>
                    <span class="stocking-card__count">{{ row.count }}</span>
                    <strong :class="{ 'is-accent': row.accent }">{{ row.sku }}</strong>
                  </button>
                </div>
              </div>
            </div>

            <div v-else-if="module.id === 'todo'" class="todo-board">
              <article v-for="section in todoSections" :key="section.title" class="todo-card" :class="section.theme">
                <div class="todo-card__header">
                  <strong>{{ section.title }}</strong>
                  <button
                    v-if="section.route"
                    class="todo-card__jump"
                    type="button"
                    @click="showDestination(section.destination, '', section.route)"
                  >
                    <ExportOutlined />
                  </button>
                  <button
                    v-else-if="section.action"
                    class="todo-card__action"
                    type="button"
                    @click="requirementModalOpen = true"
                  >
                    {{ section.action }}
                  </button>
                </div>
                <div class="todo-card__main">
                  <button
                    v-for="item in section.items"
                    :key="item.label"
                    class="todo-card__metric"
                    :class="{ 'todo-card__metric--clickable': !!item.clickable }"
                    type="button"
                    @click="item.clickable ? showDestination(section.destination || '待办详情页', `${section.title} / ${item.label}`, section.route) : null"
                  >
                    <span class="todo-card__label">
                      {{ item.label }}
                      <QuestionCircleOutlined v-if="item.clickable" class="todo-card__tip" />
                    </span>
                    <strong class="todo-card__value" :class="item.tone ? `todo-card__value--${item.tone}` : ''">{{ item.value }}</strong>
                  </button>
                </div>
              </article>
            </div>

            <div v-else-if="module.id === 'redundant'" class="redundant-board">
              <button
                v-for="card in redundantGroups"
                :key="card.title"
                class="redundant-card"
                type="button"
                @click="showDestination(card.destination, card.title)"
              >
                <div class="redundant-card__title">{{ card.title }}</div>
                <div class="redundant-card__stats">
                  <div v-for="stat in card.stats" :key="stat.label" class="redundant-card__stat">
                    <span>{{ stat.label }}</span>
                    <strong>{{ stat.value }}</strong>
                  </div>
                </div>
              </button>
            </div>

            <div v-else-if="module.id === 'achievement'" class="achievement-board">
              <div class="achievement-board__toolbar">
                <div class="achievement-board__range">
                  <span>月度</span>
                  <a-date-picker v-model:value="achievementMonth" picker="month" format="YYYY-MM" value-format="YYYY-MM" />
                  <span class="achievement-board__divider">→</span>
                  <a-date-picker v-model:value="achievementMonthEnd" picker="month" format="YYYY-MM" value-format="YYYY-MM" />
                </div>
                <div class="achievement-board__range achievement-board__range--note">
                  <span>年度</span>
                  <span class="achievement-board__hint">(目标及达成取值从2026年06月开始)</span>
                </div>
              </div>
              <div class="achievement-board__panes">
                <div class="achievement-pane">
                  <div class="achievement-pane__head">
                    <span>业绩渠道</span>
                    <span>已达成 / 目标</span>
                    <span>进度</span>
                  </div>
                  <button
                    v-for="item in achievementChannels.month"
                    :key="item.name"
                    class="achievement-pane__row achievement-pane__row--clickable"
                    type="button"
                    @click="showDestination(item.destination, item.name)"
                  >
                    <span>{{ item.name }}</span>
                    <strong>¥{{ item.current }} / ¥{{ item.target }}</strong>
                    <div class="achievement-pane__progress">
                      <a-progress :percent="item.percent" :show-info="false" stroke-color="#dbe5ff" trail-color="#eef2f8" />
                      <span>{{ item.percent.toFixed(2) }}%</span>
                    </div>
                  </button>
                </div>
                <div class="achievement-pane">
                  <div class="achievement-pane__head">
                    <span>业绩渠道</span>
                    <span>已达成 / 目标</span>
                    <span>进度</span>
                  </div>
                  <button
                    v-for="item in achievementChannels.year"
                    :key="item.name"
                    class="achievement-pane__row achievement-pane__row--clickable"
                    type="button"
                    @click="showDestination(item.destination, item.name)"
                  >
                    <span>{{ item.name }}</span>
                    <strong>¥{{ item.current }} / ¥{{ item.target }}</strong>
                    <div class="achievement-pane__progress">
                      <a-progress :percent="item.percent" :show-info="false" stroke-color="#dbe5ff" trail-color="#eef2f8" />
                      <span>{{ item.percent.toFixed(2) }}%</span>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <div v-else-if="module.id === 'daily'" class="daily-board">
              <div class="daily-board__toolbar">
                <a-range-picker v-model:value="dailyRange" value-format="YYYY-MM-DD" />
                <a-radio-group v-model:value="currency" button-style="solid" size="small">
                  <a-radio-button value="usd">美元</a-radio-button>
                  <a-radio-button value="rmb">人民币</a-radio-button>
                </a-radio-group>
              </div>
              <div class="daily-board__summary">
                <article class="summary-card">
                  <span>总销售额</span>
                  <strong class="is-sales">{{ summarySymbol }}0.0000</strong>
                </article>
                <article class="summary-card">
                  <span>总销量</span>
                  <strong class="is-volume">0件</strong>
                </article>
                <article class="summary-card">
                  <span>总毛利润</span>
                  <strong>{{ summarySymbol }}0.0000</strong>
                </article>
              </div>
              <div class="daily-board__legend">
                <span>单位：件</span>
                <span>单位：{{ currency === 'rmb' ? '人民币' : '美元' }}</span>
              </div>
              <div class="daily-chart">
                <svg viewBox="0 0 1480 320" preserveAspectRatio="none" class="daily-chart__svg">
                  <g v-for="line in dailyGridLines" :key="line.value">
                    <line x1="60" :y1="line.y" x2="1420" :y2="line.y" class="daily-chart__grid-line" />
                    <text x="20" :y="line.y + 4" class="daily-chart__axis-label">{{ line.value }}</text>
                    <text x="1434" :y="line.y + 4" class="daily-chart__axis-label">{{ line.value }}</text>
                  </g>
                  <g v-for="bar in dailyBars" :key="bar.label">
                    <rect :x="bar.x" :y="bar.y" :width="bar.width" :height="bar.height" rx="4" class="daily-chart__bar" />
                    <text :x="bar.x + bar.width / 2" y="296" class="daily-chart__x-label">{{ bar.label }}</text>
                  </g>
                  <polyline :points="dailySalesPoints" class="daily-chart__line daily-chart__line--sales" />
                  <polyline :points="dailyProfitPoints" class="daily-chart__line daily-chart__line--profit" />
                </svg>
              </div>
            </div>

            <div v-else-if="module.id === 'storePerformance'" class="store-performance-board">
              <div class="store-performance-board__header">
                <div class="summary-info">
                  <span class="summary-item">
                    <span class="summary-icon good">🟢</span>
                    {{ performanceSummary.normal }} 正常
                  </span>
                  <span class="summary-item">
                    <span class="summary-icon warn">⚠️</span>
                    {{ performanceSummary.warning }} 预警
                  </span>
                  <span class="summary-item">
                    <span class="summary-icon bad">🔴</span>
                    {{ performanceSummary.bad }} 异常
                  </span>
                </div>
                <a-button size="small" type="primary" @click="refreshPerformance">
                  <ReloadOutlined />
                  刷新全部
                </a-button>
              </div>

              <div class="platform-section">
                <div class="platform-header">
                  <ShoppingOutlined class="platform-icon" />
                  <span class="platform-title">Amazon 店铺 ({{ amazonStores.length }} 个)</span>
                </div>
                <div class="store-cards-grid">
                  <StorePerformanceCard
                    v-for="store in amazonStores"
                    :key="store.code"
                    :store="store"
                    platform="amazon"
                  />
                </div>
              </div>

              <div class="platform-section">
                <div class="platform-header">
                  <ShoppingCartOutlined class="platform-icon" />
                  <span class="platform-title">Walmart 店铺 ({{ walmartStores.length }} 个)</span>
                </div>
                <div class="store-cards-grid">
                  <StorePerformanceCard
                    v-for="store in walmartStores"
                    :key="store.code"
                    :store="store"
                    platform="walmart"
                  />
                </div>
              </div>
            </div>

            <div v-else-if="module.id === 'skuFlow'" class="sku-board">
              <div class="sku-board__filters">
                <div class="sku-filter-group">
                  <a-textarea v-model:value="skuFilters.spu" :auto-size="{ minRows: 1, maxRows: 1 }" placeholder="SPU" />
                  <a-select v-model:value="skuFilters.spuMode" style="width: 78px">
                    <a-select-option value="exact">精确</a-select-option>
                    <a-select-option value="fuzzy">模糊</a-select-option>
                  </a-select>
                  <a-button @click="openPicker('spu', 'skuFlow')">选择</a-button>
                </div>
                <div class="sku-filter-group">
                  <a-textarea v-model:value="skuFilters.sku" :auto-size="{ minRows: 1, maxRows: 1 }" placeholder="SKU" />
                  <a-select v-model:value="skuFilters.skuMode" style="width: 78px">
                    <a-select-option value="exact">精确</a-select-option>
                    <a-select-option value="fuzzy">模糊</a-select-option>
                  </a-select>
                  <a-button @click="openPicker('sku', 'skuFlow')">选择</a-button>
                </div>
                <a-select
                  v-model:value="skuFilters.department"
                  mode="multiple"
                  allow-clear
                  placeholder="运营事业部"
                  style="min-width: 190px"
                >
                  <a-select-option v-for="item in skuDepartments" :key="item.value" :value="item.label">
                    {{ item.label }}
                  </a-select-option>
                </a-select>
                <a-button type="primary" @click="searchSkuFlow">查询</a-button>
                <a-button @click="resetSkuFlow">重置</a-button>
              </div>

              <div v-if="skuQueryRows.length" class="sku-result">
                <div class="sku-result__cards">
                  <article v-for="row in skuQueryRows" :key="row.key" class="sku-result-card">
                    <div class="sku-result-card__head">
                      <span>{{ row.spu }}</span>
                      <strong>{{ row.sku }}</strong>
                    </div>
                    <div class="sku-result-card__meta">
                      <span>{{ row.department }}</span>
                      <span>{{ row.warehouse }}</span>
                    </div>
                    <div class="sku-result-card__stats">
                      <div>
                        <span>国内库存</span>
                        <strong>{{ row.domesticStock }}</strong>
                      </div>
                      <div>
                        <span>在途</span>
                        <strong>{{ row.inTransit }}</strong>
                      </div>
                      <div>
                        <span>待上架</span>
                        <strong>{{ row.shelfPending }}</strong>
                      </div>
                      <div>
                        <span>可用库存</span>
                        <strong>{{ row.available }}</strong>
                      </div>
                    </div>
                  </article>
                </div>
              </div>
              <div v-else class="sku-empty">
                <a-empty description="请输入 SPU/SKU 后查询" />
              </div>
            </div>

            <div v-else-if="module.id === 'ageAnalysis'" class="age-board">
              <div class="age-board__filters">
                <a-select v-model:value="ageFilters.warehouseType" allow-clear placeholder="仓库类型" style="width: 140px">
                  <a-select-option v-for="item in warehouseTypeOptions" :key="item.value" :value="item.value">
                    {{ item.label }}
                  </a-select-option>
                </a-select>
                <a-select v-model:value="ageFilters.department" allow-clear placeholder="运营事业部" style="width: 160px">
                  <a-select-option v-for="item in skuDepartments" :key="item.value" :value="item.label">
                    {{ item.label }}
                  </a-select-option>
                </a-select>
                <a-input v-model:value="ageFilters.spu" placeholder="SPU" style="width: 140px" />
                <a-select v-model:value="ageFilters.spuMode" style="width: 78px">
                  <a-select-option value="exact">精确</a-select-option>
                  <a-select-option value="fuzzy">模糊</a-select-option>
                </a-select>
                <a-button @click="openPicker('spu', 'age')">选择</a-button>
                <a-input v-model:value="ageFilters.sku" placeholder="SKU" style="width: 140px" />
                <a-select v-model:value="ageFilters.skuMode" style="width: 78px">
                  <a-select-option value="exact">精确</a-select-option>
                  <a-select-option value="fuzzy">模糊</a-select-option>
                </a-select>
                <a-button @click="openPicker('sku', 'age')">选择</a-button>
                <a-button type="primary" @click="applyAgeFilters">查询</a-button>
                <a-button @click="resetAgeFilters">重置</a-button>
              </div>

              <div class="age-board__body">
                <div class="age-board__chart-panel">
                  <div class="age-board__chart">
                    <div class="age-board__donut" :style="ageDonutStyle">
                      <div class="age-board__donut-center">
                        <strong>8,946,348</strong>
                        <span>总库存</span>
                      </div>
                    </div>
                  </div>
                  <button
                    v-for="item in ageLegendState"
                    :key="item.key"
                    class="age-board__legend-item"
                    :class="{ 'is-muted': !item.active }"
                    type="button"
                    @click="toggleAgeLegend(item.key)"
                  >
                    <i :style="{ background: item.color }" />
                    <span>{{ item.key }}</span>
                    <strong>{{ formatNumber(item.value) }} ({{ item.percent }}%)</strong>
                  </button>
                </div>

                <div class="age-board__table-panel">
                  <a-table
                    :columns="ageColumns"
                    :data-source="pagedAgeRows"
                    :pagination="false"
                    :scroll="{ x: 1180, y: 360 }"
                    size="small"
                    row-key="key"
                  >
                    <template #summary>
                      <a-table-summary>
                        <a-table-summary-row>
                          <a-table-summary-cell>合计</a-table-summary-cell>
                          <a-table-summary-cell />
                          <a-table-summary-cell />
                          <a-table-summary-cell />
                          <a-table-summary-cell />
                          <a-table-summary-cell />
                          <a-table-summary-cell>{{ pageTotals.age0to30 }}</a-table-summary-cell>
                          <a-table-summary-cell>{{ pageTotals.age31to60 }}</a-table-summary-cell>
                          <a-table-summary-cell>{{ pageTotals.age61to90 }}</a-table-summary-cell>
                          <a-table-summary-cell>{{ pageTotals.age91to180 }}</a-table-summary-cell>
                          <a-table-summary-cell>{{ pageTotals.ageOver180 }}</a-table-summary-cell>
                        </a-table-summary-row>
                      </a-table-summary>
                    </template>
                  </a-table>

                  <div class="age-board__pagination">
                    <span>共 {{ filteredAgeRows.length }} 条</span>
                    <a-pagination
                      v-model:current="agePagination.current"
                      v-model:pageSize="agePagination.pageSize"
                      :total="filteredAgeRows.length"
                      :show-size-changer="true"
                      :page-size-options="['10', '20', '50']"
                      size="small"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>

    <a-modal
      v-model:open="destinationPrompt.open"
      title="页面跳转提示"
      :footer="null"
      :width="380"
      wrap-class-name="destination-modal-wrap"
    >
      <p class="destination-prompt">
        当前原型不会离开驾驶舱页面。原系统中，这个动作会跳转到
        <strong>{{ destinationPrompt.label }}</strong>。
      </p>
      <p v-if="destinationPrompt.route" class="destination-route">目标路由：{{ destinationPrompt.route }}</p>
      <div class="modal-actions">
        <a-button type="primary" @click="destinationPrompt.open = false">我知道了</a-button>
      </div>
    </a-modal>

    <a-modal v-model:open="requirementModalOpen" title="创建需求" :footer="null" width="980">
      <div class="requirement-form">
        <div class="requirement-form__row">
          <label>标题：</label>
          <a-input v-model:value="requirementForm.title" placeholder="请输入标题" />
          <label>期望上线日期：</label>
          <a-date-picker v-model:value="requirementForm.expectedDate" value-format="YYYY-MM-DD" placeholder="选择日期" />
        </div>
        <div class="requirement-form__row requirement-form__row--upload">
          <label>附件：</label>
          <a-button>
            <UploadOutlined />
            上传
          </a-button>
        </div>
        <div class="requirement-form__editor">
          <div class="editor-toolbar">
            <button type="button">正文</button>
            <button type="button"><BoldOutlined /></button>
            <button type="button"><UnderlineOutlined /></button>
            <button type="button"><ItalicOutlined /></button>
            <button type="button"><PicCenterOutlined /></button>
            <button type="button"><OrderedListOutlined /></button>
            <button type="button"><UnorderedListOutlined /></button>
            <button type="button"><LinkOutlined /></button>
            <button type="button"><PictureOutlined /></button>
            <button type="button"><VideoCameraOutlined /></button>
          </div>
          <a-textarea
            v-model:value="requirementForm.content"
            :auto-size="{ minRows: 12, maxRows: 12 }"
            placeholder="请输入内容..."
          />
        </div>
        <div class="modal-actions">
          <a-button @click="requirementModalOpen = false">关闭</a-button>
          <a-button @click="saveRequirement('草稿')">保存</a-button>
          <a-button type="primary" @click="saveRequirement('提交')">保存并提交</a-button>
        </div>
      </div>
    </a-modal>

    <a-modal
      v-model:open="pickerState.open"
      :title="pickerState.type === 'spu' ? '选择SPU' : '选择SKU'"
      :footer="null"
      width="920"
    >
      <div class="picker-modal">
        <div class="picker-modal__toolbar">
          <a-input v-model:value="pickerState.keyword" :placeholder="pickerState.type.toUpperCase()" style="width: 160px" />
          <a-select v-model:value="pickerState.mode" style="width: 78px">
            <a-select-option value="exact">精确</a-select-option>
            <a-select-option value="fuzzy">模糊</a-select-option>
          </a-select>
          <a-input v-model:value="pickerState.nameKeyword" placeholder="款式名称" style="width: 180px" />
          <a-button type="primary">查询</a-button>
          <a-button @click="resetPicker">重置</a-button>
        </div>
        <a-table
          :columns="pickerColumns"
          :data-source="pickerPageRows"
          :pagination="false"
          :row-selection="pickerRowSelection"
          row-key="key"
          size="small"
        />
        <div class="picker-modal__footer">
          <a-pagination
            v-model:current="pickerState.current"
            :total="pickerFilteredRows.length"
            :page-size="10"
            size="small"
          />
          <div class="modal-actions">
            <a-button @click="pickerState.open = false">取消</a-button>
            <a-button @click="clearPickerSelection">清空</a-button>
            <a-button type="primary" @click="confirmPicker">确定</a-button>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { message, Modal } from 'ant-design-vue'
import StorePerformanceCard from '@/components/StorePerformance/StorePerformanceCard.vue'
import {
  AppstoreOutlined,
  RocketOutlined,
  SearchOutlined,
  BarChartOutlined,
  ClockCircleOutlined,
  ShoppingOutlined,
  TeamOutlined,
  ShoppingCartOutlined,
  CustomerServiceOutlined,
  ProfileOutlined,
  InboxOutlined,
  CarOutlined,
  BranchesOutlined,
  DollarOutlined,
  FileTextOutlined,
  UserOutlined,
  SettingOutlined,
  ToolOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  ReloadOutlined,
  MoreOutlined,
  CloseOutlined,
  ExportOutlined,
  HolderOutlined,
  QuestionCircleOutlined,
  UploadOutlined,
  BoldOutlined,
  UnderlineOutlined,
  ItalicOutlined,
  PicCenterOutlined,
  OrderedListOutlined,
  UnorderedListOutlined,
  LinkOutlined,
  PictureOutlined,
  VideoCameraOutlined
} from '@ant-design/icons-vue'
import {
  achievementChannels,
  ageLegendItems,
  createAgeRows,
  dailyPerformance,
  inventoryNodeRows,
  operationModuleDefaults,
  operationModuleMeta,
  operationNavItems,
  pickerRecords,
  redundantGroups,
  skuDepartments,
  stockingSteps,
  todoSections,
  warehouseTypeOptions
} from '@/mock/operationDashboard'
import { AMAZON_STORES, WALMART_STORES } from '@/mock/storePerformance'

const navIconMap = {
  search: SearchOutlined,
  data: BarChartOutlined,
  workbench: ClockCircleOutlined,
  product: ShoppingOutlined,
  supplier: TeamOutlined,
  sales: DollarOutlined,
  service: CustomerServiceOutlined,
  order: ProfileOutlined,
  purchase: ShoppingCartOutlined,
  warehouse: InboxOutlined,
  logistics: CarOutlined,
  headway: BranchesOutlined,
  finance: DollarOutlined,
  profit: DollarOutlined,
  report: FileTextOutlined,
  hr: UserOutlined,
  settings: SettingOutlined,
  ops: ToolOutlined
}

const moduleOrder = ref(operationModuleMeta.map((module) => module.id))
const moduleState = reactive(JSON.parse(JSON.stringify(operationModuleDefaults)))
const moduleSettingsOpen = ref(false)
const refreshingModules = ref([])
const dragArmed = ref('')
const draggedModuleId = ref('')

const destinationPrompt = reactive({
  open: false,
  label: '',
  route: ''
})

const requirementModalOpen = ref(false)
const requirementForm = reactive({
  title: '',
  expectedDate: '',
  content: ''
})

const achievementMonth = ref('2026-07')
const achievementMonthEnd = ref('2026-07')
const dailyRange = ref(['2026-06-29', '2026-07-06'])
const currency = ref('rmb')

const skuFilters = reactive({
  spu: '',
  spuMode: 'exact',
  sku: '',
  skuMode: 'exact',
  department: []
})
const skuQueryRows = ref([])

const ageFilters = reactive({
  warehouseType: undefined,
  department: undefined,
  spu: '',
  spuMode: 'exact',
  sku: '',
  skuMode: 'exact'
})
const appliedAgeFilters = reactive({
  warehouseType: undefined,
  department: undefined,
  spu: '',
  spuMode: 'exact',
  sku: '',
  skuMode: 'exact'
})
const agePagination = reactive({
  current: 1,
  pageSize: 10
})
const ageLegendState = ref(ageLegendItems.map((item) => ({ ...item, active: true })))

const pickerState = reactive({
  open: false,
  type: 'spu',
  source: 'skuFlow',
  keyword: '',
  nameKeyword: '',
  mode: 'exact',
  current: 1,
  selectedKey: ''
})

const ageRows = createAgeRows()

// 店铺绩效数据
const amazonStores = ref(AMAZON_STORES)
const walmartStores = ref(WALMART_STORES)

// 店铺绩效汇总
const performanceSummary = computed(() => {
  const allStores = [...amazonStores.value, ...walmartStores.value]
  let normal = 0
  let warning = 0
  let bad = 0

  allStores.forEach(store => {
    const hasWarning = store.exceptionOrders > 0
    const hasBad = store.exceptionOrders > 10

    if (hasBad) bad++
    else if (hasWarning) warning++
    else normal++
  })

  return { normal, warning, bad }
})

// 刷新店铺绩效数据
function refreshPerformance() {
  message.loading('正在刷新店铺绩效数据...', 1)
  setTimeout(() => {
    message.success('店铺绩效数据已刷新')
  }, 1000)
}

const visibleModules = computed(() =>
  moduleOrder.value
    .map((id) => operationModuleMeta.find((module) => module.id === id))
    .filter(Boolean)
    .filter((module) => moduleState[module.id].visible)
    .map((module) => ({
      ...module,
      ...moduleState[module.id]
    }))
)

const summarySymbol = computed(() => (currency.value === 'rmb' ? '¥' : '$'))

const dailyGridLines = [
  { value: 100, y: 46 },
  { value: 90, y: 74 },
  { value: 60, y: 138 },
  { value: 30, y: 206 },
  { value: 0, y: 272 }
]

const dailyBars = computed(() => {
  const startX = 110
  const gap = 168
  const width = 22
  const baseline = 272
  return dailyPerformance.dates.map((label, index) => ({
    label,
    x: startX + index * gap,
    y: baseline - Math.max(2, dailyPerformance.volume[index] * 2.1),
    width,
    height: Math.max(2, dailyPerformance.volume[index] * 2.1)
  }))
})

function buildPolyline(values) {
  const startX = 121
  const gap = 168
  const baseline = 272
  return values
    .map((value, index) => `${startX + index * gap},${baseline - value * 2.1}`)
    .join(' ')
}

const dailySalesPoints = computed(() =>
  buildPolyline(currency.value === 'rmb' ? dailyPerformance.salesRmb : dailyPerformance.salesUsd)
)

const dailyProfitPoints = computed(() =>
  buildPolyline(currency.value === 'rmb' ? dailyPerformance.profitRmb : dailyPerformance.profitUsd)
)

const ageDonutStyle = computed(() => {
  const activeItems = ageLegendState.value.filter((item) => item.active)
  if (!activeItems.length) {
    return { background: 'conic-gradient(#dfe7f3 0 360deg)' }
  }
  let start = 0
  const segments = activeItems.map((item) => {
    const end = start + item.percent * 3.6
    const segment = `${item.color} ${start}deg ${end}deg`
    start = end
    return segment
  })
  if (start < 360) {
    segments.push(`#edf1f6 ${start}deg 360deg`)
  }
  return { background: `conic-gradient(${segments.join(', ')})` }
})

const filteredAgeRows = computed(() => {
  return ageRows.filter((row) => {
    if (appliedAgeFilters.warehouseType && row.warehouseType !== appliedAgeFilters.warehouseType) return false
    if (appliedAgeFilters.department && row.department !== appliedAgeFilters.department) return false
    if (appliedAgeFilters.spu) {
      const value = appliedAgeFilters.spuMode === 'exact'
        ? row.spu === appliedAgeFilters.spu
        : row.spu.includes(appliedAgeFilters.spu)
      if (!value) return false
    }
    if (appliedAgeFilters.sku) {
      const value = appliedAgeFilters.skuMode === 'exact'
        ? row.sku === appliedAgeFilters.sku
        : row.sku.includes(appliedAgeFilters.sku)
      if (!value) return false
    }
    return true
  })
})

const pagedAgeRows = computed(() => {
  const start = (agePagination.current - 1) * agePagination.pageSize
  return filteredAgeRows.value.slice(start, start + agePagination.pageSize)
})

const pageTotals = computed(() =>
  pagedAgeRows.value.reduce(
    (totals, row) => ({
      age0to30: totals.age0to30 + row.age0to30,
      age31to60: totals.age31to60 + row.age31to60,
      age61to90: totals.age61to90 + row.age61to90,
      age91to180: totals.age91to180 + row.age91to180,
      ageOver180: totals.ageOver180 + row.ageOver180
    }),
    { age0to30: 0, age31to60: 0, age61to90: 0, age91to180: 0, ageOver180: 0 }
  )
)

const pickerSourceRows = computed(() =>
  pickerState.type === 'spu'
    ? pickerRecords
    : pickerRecords.map((item) => ({
        ...item,
        key: `${item.key}-sku`,
        code: `${item.code}-SKU`,
        name: `${item.name}-SKU`
      }))
)

const pickerFilteredRows = computed(() =>
  pickerSourceRows.value.filter((item) => {
    if (pickerState.keyword) {
      const pass = pickerState.mode === 'exact' ? item.code === pickerState.keyword : item.code.includes(pickerState.keyword)
      if (!pass) return false
    }
    if (pickerState.nameKeyword && !item.name.includes(pickerState.nameKeyword)) return false
    return true
  })
)

const pickerPageRows = computed(() => {
  const start = (pickerState.current - 1) * 10
  return pickerFilteredRows.value.slice(start, start + 10)
})

const pickerColumns = [
  { title: '序号', dataIndex: 'index', key: 'index', width: 80, customRender: ({ index }) => index + 1 + (pickerState.current - 1) * 10 },
  { title: 'SPU / SKU', dataIndex: 'code', key: 'code', width: 200 },
  { title: '款式名称', dataIndex: 'name', key: 'name' },
  { title: '开发事业部', dataIndex: 'dept', key: 'dept', width: 180 }
]

const pickerRowSelection = computed(() => ({
  type: 'radio',
  selectedRowKeys: pickerState.selectedKey ? [pickerState.selectedKey] : [],
  onChange: (selectedKeys) => {
    pickerState.selectedKey = selectedKeys[0] || ''
  }
}))

const ageColumns = [
  { title: '序号', dataIndex: 'index', key: 'index', width: 72 },
  { title: '仓库类型', dataIndex: 'warehouseType', key: 'warehouseType', width: 100 },
  { title: '运营事业部', dataIndex: 'department', key: 'department', width: 150 },
  { title: 'SPU', dataIndex: 'spu', key: 'spu', width: 120 },
  { title: 'SKU', dataIndex: 'sku', key: 'sku', width: 140 },
  { title: '中文名称', dataIndex: 'chineseName', key: 'chineseName', width: 220 },
  { title: '0-30天', dataIndex: 'age0to30', key: 'age0to30', width: 96 },
  { title: '31-60天', dataIndex: 'age31to60', key: 'age31to60', width: 96 },
  { title: '61-90天', dataIndex: 'age61to90', key: 'age61to90', width: 96 },
  { title: '91-180天', dataIndex: 'age91to180', key: 'age91to180', width: 110 },
  { title: '180天以上', dataIndex: 'ageOver180', key: 'ageOver180', width: 110 }
]

function formatNumber(value) {
  return new Intl.NumberFormat('zh-CN').format(value)
}

function resetModules() {
  Object.assign(moduleState, JSON.parse(JSON.stringify(operationModuleDefaults)))
  moduleOrder.value = operationModuleMeta.map((module) => module.id)
}

function armDrag(moduleId) {
  dragArmed.value = moduleId
}

function onModuleDragStart(event, moduleId) {
  if (dragArmed.value !== moduleId) {
    event.preventDefault()
    return
  }
  draggedModuleId.value = moduleId
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/plain', moduleId)
}

function onModuleDrop(targetModuleId) {
  if (!draggedModuleId.value || draggedModuleId.value === targetModuleId) return
  const current = [...moduleOrder.value]
  const fromIndex = current.indexOf(draggedModuleId.value)
  const toIndex = current.indexOf(targetModuleId)
  if (fromIndex === -1 || toIndex === -1) return
  current.splice(toIndex, 0, current.splice(fromIndex, 1)[0])
  moduleOrder.value = current
}

function onModuleDragEnd() {
  dragArmed.value = ''
  draggedModuleId.value = ''
}

function handleModuleAction(moduleId, action) {
  const module = moduleState[moduleId]
  if (!module) return
  if (action === 'grow') module.span = Math.min(12, module.span + 1)
  if (action === 'shrink') module.span = Math.max(2, module.span - 1)
  if (action === 'fill') module.span = 12
}

function removeModule(moduleId) {
  const meta = operationModuleMeta.find((item) => item.id === moduleId)
  Modal.confirm({
    title: '确定移除该模块？',
    content: `${meta?.title || '模块'} 将从驾驶舱中隐藏，可在模块设置里重新勾选。`,
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      moduleState[moduleId].visible = false
    }
  })
}

function refreshModule(moduleId) {
  if (refreshingModules.value.includes(moduleId)) return
  refreshingModules.value = [...refreshingModules.value, moduleId]
  window.setTimeout(() => {
    refreshingModules.value = refreshingModules.value.filter((item) => item !== moduleId)
    message.success('模块数据已刷新')
  }, 900)
}

function showDestination(label, detail = '', route = '') {
  destinationPrompt.label = detail ? `${label}（${detail}）` : label
  destinationPrompt.route = route
  destinationPrompt.open = true
}

function saveRequirement(mode) {
  requirementForm.title = ''
  requirementForm.expectedDate = ''
  requirementForm.content = ''
  requirementModalOpen.value = false
  message.success(`需求已${mode === '草稿' ? '保存为草稿' : '保存并提交'}`)
}

function openPicker(type, source) {
  pickerState.type = type
  pickerState.source = source
  pickerState.open = true
  pickerState.selectedKey = ''
  pickerState.current = 1
}

function resetPicker() {
  pickerState.keyword = ''
  pickerState.nameKeyword = ''
  pickerState.mode = 'exact'
  pickerState.current = 1
}

function clearPickerSelection() {
  pickerState.selectedKey = ''
}

function confirmPicker() {
  const selected = pickerFilteredRows.value.find((item) => item.key === pickerState.selectedKey)
  if (!selected) {
    message.warning('请先选择一条记录')
    return
  }
  if (pickerState.type === 'spu' && pickerState.source === 'skuFlow') {
    skuFilters.spu = selected.code
  } else if (pickerState.type === 'sku' && pickerState.source === 'skuFlow') {
    skuFilters.sku = selected.code
  } else if (pickerState.type === 'spu') {
    ageFilters.spu = selected.code
  } else {
    ageFilters.sku = selected.code
  }
  pickerState.open = false
}

function searchSkuFlow() {
  if (!skuFilters.spu && !skuFilters.sku && !skuFilters.department.length) {
    message.warning('请输入 SPU / SKU 或选择运营事业部后查询')
    return
  }
  skuQueryRows.value = inventoryNodeRows.filter((row) => {
    if (skuFilters.spu) {
      const pass = skuFilters.spuMode === 'exact' ? row.spu === skuFilters.spu : row.spu.includes(skuFilters.spu)
      if (!pass) return false
    }
    if (skuFilters.sku) {
      const pass = skuFilters.skuMode === 'exact' ? row.sku === skuFilters.sku : row.sku.includes(skuFilters.sku)
      if (!pass) return false
    }
    if (skuFilters.department.length && !skuFilters.department.includes(row.dept)) return false
    return true
  })
  if (!skuQueryRows.value.length) {
    message.info('未找到匹配结果，已保留空态表现')
  }
}

function resetSkuFlow() {
  skuFilters.spu = ''
  skuFilters.spuMode = 'exact'
  skuFilters.sku = ''
  skuFilters.skuMode = 'exact'
  skuFilters.department = []
  skuQueryRows.value = []
}

function applyAgeFilters() {
  Object.assign(appliedAgeFilters, ageFilters)
  agePagination.current = 1
}

function resetAgeFilters() {
  ageFilters.warehouseType = undefined
  ageFilters.department = undefined
  ageFilters.spu = ''
  ageFilters.spuMode = 'exact'
  ageFilters.sku = ''
  ageFilters.skuMode = 'exact'
  Object.assign(appliedAgeFilters, ageFilters)
  agePagination.current = 1
}

function toggleAgeLegend(key) {
  ageLegendState.value = ageLegendState.value.map((item) =>
    item.key === key ? { ...item, active: !item.active } : item
  )
}

applyAgeFilters()
</script>

<style scoped>
.operation-shell {
  min-height: 100vh;
  display: flex;
  background: #eef2f7;
  color: #1f2937;
}

.operation-sidebar {
  width: 60px;
  background: linear-gradient(180deg, #051b31 0%, #082344 100%);
  display: flex;
  flex-direction: column;
  align-items: stretch;
  padding: 8px 0 10px;
  gap: 4px;
  flex-shrink: 0;
}

.operation-sidebar__brand,
.operation-sidebar__collapse {
  display: flex;
  justify-content: center;
}

.operation-sidebar__logo {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: rgba(92, 213, 150, 0.15);
  color: #78e9a4;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.operation-sidebar__item,
.operation-sidebar__collapse {
  border: 0;
  background: transparent;
  color: #95aac5;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 8px 6px;
  font-size: 11px;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}

.operation-sidebar__item:hover,
.operation-sidebar__collapse:hover,
.operation-sidebar__item.is-active {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.operation-sidebar__item.is-active {
  box-shadow: inset 3px 0 0 #78e9a4;
}

.operation-sidebar__icon {
  font-size: 16px;
}

.operation-sidebar__collapse {
  margin-top: auto;
  font-size: 14px;
}

.operation-main {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.operation-header {
  height: 46px;
  background: #ffffff;
  border-bottom: 1px solid #e7ecf3;
  display: flex;
  align-items: center;
  padding: 0 14px;
}

.operation-header__left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.operation-header__menu {
  width: 28px;
  height: 28px;
  border: 0;
  background: #f4f7fb;
  color: #55657c;
  border-radius: 8px;
  cursor: pointer;
}

.operation-header__tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 10px 10px 0 0;
  border: 1px solid #dfe7f1;
  border-bottom: 0;
  background: #ffffff;
  color: #48af6d;
  font-size: 14px;
  font-weight: 600;
}

.operation-content {
  position: relative;
  flex: 1;
  overflow: auto;
  padding: 8px;
}

.operation-settings-trigger {
  position: fixed;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  width: 42px;
  height: 42px;
  border: 0;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 10px 24px rgba(31, 41, 55, 0.14);
  color: #48af6d;
  font-size: 18px;
  z-index: 20;
  cursor: pointer;
}

.module-settings-panel {
  position: fixed;
  right: 20px;
  top: calc(50% + 34px);
  width: 168px;
  padding: 12px;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 12px 30px rgba(31, 41, 55, 0.16);
  z-index: 20;
}

.module-settings-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 13px;
  font-weight: 600;
}

.module-settings-panel__header button {
  border: 0;
  background: transparent;
  color: #48af6d;
  cursor: pointer;
  padding: 0;
}

.module-settings-panel__row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #4d5b70;
  margin-bottom: 8px;
}

.operation-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 8px;
  grid-auto-rows: minmax(160px, auto);
}

.operation-module {
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.operation-module--tall {
  min-height: 0;
}

.operation-module__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 47px;
  padding: 10px 8px;
  border-bottom: 1px solid #e9ecef;
}

.operation-module__title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 400;
  color: #344256;
}

.operation-module__drag,
.operation-module__refresh {
  color: #9aa5b5;
  font-size: 14px;
}

.operation-module__drag-button {
  width: 18px;
  height: 18px;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: move;
}

.operation-module__drag-button:active {
  cursor: move;
}

.operation-module__refresh {
  cursor: pointer;
}

.operation-module__refresh.is-spinning {
  animation: spin 0.8s linear infinite;
}

.operation-module__actions {
  display: flex;
  align-items: center;
  gap: 2px;
}

.operation-icon-button {
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #9aa5b5;
  cursor: pointer;
}

.operation-icon-button:hover {
  background: #f4f7fb;
  color: #516174;
}

.stocking-board {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
  padding: 8px 12px 12px;
}

.stocking-step__head {
  position: relative;
  display: flex;
  justify-content: center;
  margin-bottom: 10px;
}

.stocking-step__line {
  position: absolute;
  top: 14px;
  left: 18px;
  right: 18px;
  height: 6px;
  border-radius: 999px;
  background: #edf1f6;
}

.stocking-step__badge {
  position: relative;
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: #4f7cff;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
}

.stocking-step__title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 40px;
  margin-bottom: 8px;
  text-align: center;
  font-size: 13px;
  font-weight: 600;
  color: #49566a;
}

.stocking-step__jump {
  border: 0;
  background: transparent;
  color: #a0acbd;
  cursor: pointer;
}

.stocking-placeholder,
.stocking-card {
  min-height: 138px;
  border-radius: 10px;
  border: 1px solid #edf0f4;
  background: #ffffff;
}

.stocking-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6a7b92;
  font-size: 15px;
  font-weight: 600;
}

.stocking-card {
  padding: 12px;
}

.stocking-card__head,
.stocking-card__row {
  display: grid;
  grid-template-columns: 1fr 50px 74px;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}

.stocking-card__head {
  color: #7f8ba0;
  font-weight: 600;
  margin-bottom: 8px;
  font-size: 12px;
}

.stocking-card__row {
  width: 100%;
  border: 0;
  background: transparent;
  padding: 0;
  min-height: 32px;
  border-top: 1px solid #f2f5f9;
  color: #4b596d;
  text-align: left;
}

.stocking-card__row strong {
  color: #1f2937;
}

.stocking-card__row strong.is-accent {
  color: #ff5b5b;
}

.stocking-card__row.is-clickable {
  cursor: pointer;
}

.stocking-card__row.is-clickable:hover {
  color: #3150b8;
}

.stocking-card__label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  font-size: 14px;
}

.stocking-card__count {
  font-weight: 500;
  white-space: nowrap;
}

.stocking-card__tip {
  color: #b7c1cf;
  font-size: 12px;
}

.stocking-card__row strong {
  white-space: nowrap;
}

.todo-board {
  padding: 12px;
  display: grid;
  gap: 10px;
}

.todo-card {
  border: 1px solid #edf0f4;
  border-radius: 10px;
  background: #f8f8f8;
  padding: 14px 16px;
}

.todo-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 14px;
}

.todo-card__jump,
.todo-card__action {
  border: 0;
  background: transparent;
  color: #4f7cff;
  cursor: pointer;
  font-size: 12px;
}

.todo-card__main {
  display: grid;
  gap: 8px;
}

.todo-card__metric {
  width: 100%;
  border: 0;
  padding: 0;
  background: transparent;
  font: inherit;
  color: #5e6d83;
  display: flex;
  align-items: center;
  justify-content: space-between;
  text-align: left;
  font-size: 14px;
}

.todo-card__metric--clickable {
  cursor: pointer;
}

.todo-card__metric--clickable:hover .todo-card__label,
.todo-card__metric--clickable:hover .todo-card__value,
.redundant-card:hover .redundant-card__title,
.achievement-pane__row--clickable:hover {
  color: #3150b8;
}

.todo-card__label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.todo-card__tip {
  color: #b7c1cf;
  font-size: 12px;
}

.todo-card__value {
  color: #1f2937;
  font-size: 32px;
  line-height: 1;
}

.todo-card__value--orange {
  color: #ff9b2f;
}

.todo-card.theme-blue {
  background: #f8f8f8;
}

.todo-card.theme-purple {
  background: #faf8ff;
}

.todo-card.theme-green {
  background: #f7fbf8;
}

.todo-card.theme-cyan {
  background: #f7fbfc;
}

.redundant-board {
  padding: 12px;
  display: grid;
  gap: 10px;
}

.redundant-card {
  width: 100%;
  border: 1px solid #ffd8cd;
  background: #fffaf8;
  border-radius: 10px;
  padding: 10px 14px;
  text-align: left;
  cursor: pointer;
  font: inherit;
}

.redundant-card__title {
  color: #ff6630;
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 14px;
}

.redundant-card__stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}

.redundant-card__stat {
  display: grid;
  gap: 6px;
}

.redundant-card__stat span {
  color: #a5afbc;
  font-size: 12px;
}

.redundant-card__stat strong {
  color: #344256;
  font-size: 15px;
}

.achievement-board {
  padding: 12px;
}

.achievement-board__toolbar,
.daily-board__toolbar,
.age-board__filters,
.sku-board__filters {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.achievement-board__toolbar {
  justify-content: space-between;
  margin-bottom: 14px;
}

.achievement-board__range {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #46556a;
  font-size: 13px;
}

.achievement-board__range--note {
  color: #9aa5b5;
}

.achievement-board__hint {
  font-size: 12px;
}

.achievement-board__divider {
  color: #b7c1cf;
}

.achievement-board__panes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.achievement-pane {
  border: 1px solid #edf0f4;
  border-radius: 10px;
  padding: 14px;
}

.achievement-pane__head,
.achievement-pane__row {
  display: grid;
  grid-template-columns: 90px 1fr 170px;
  gap: 12px;
  align-items: center;
}

.achievement-pane__head {
  color: #95a0b0;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 14px;
}

.achievement-pane__row {
  width: 100%;
  border: 0;
  background: transparent;
  font: inherit;
  padding: 12px 0;
  border-top: 1px dashed #edf1f6;
  font-size: 13px;
  color: #49566a;
  text-align: left;
}

.achievement-pane__row:first-of-type {
  border-top: 0;
}

.achievement-pane__row strong {
  font-weight: 600;
}

.achievement-pane__row--clickable {
  cursor: pointer;
}

.achievement-pane__progress {
  display: flex;
  align-items: center;
  gap: 10px;
}

.achievement-pane__progress span {
  min-width: 44px;
  text-align: right;
  color: #3f4b5d;
  font-weight: 600;
}

.daily-board {
  padding: 12px;
}

.daily-board__toolbar {
  justify-content: flex-end;
  margin-bottom: 12px;
}

.daily-board__summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 10px;
}

.summary-card {
  min-height: 54px;
  border-radius: 10px;
  background: #f7f7f8;
  padding: 0 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.summary-card span {
  color: #7b8798;
  font-size: 13px;
}

.summary-card strong {
  font-size: 20px;
  color: #1f2937;
}

.summary-card strong.is-sales {
  color: #ff7c45;
}

.summary-card strong.is-volume {
  color: #5b68ff;
}

.daily-board__legend {
  display: flex;
  justify-content: space-between;
  color: #97a3b6;
  font-size: 12px;
  margin-bottom: 12px;
}

.daily-chart {
  height: 348px;
  padding-top: 26px;
}

.daily-chart__svg {
  width: 100%;
  height: 100%;
}

.daily-chart__grid-line {
  stroke: #e9eef5;
  stroke-dasharray: 4 6;
}

.daily-chart__axis-label,
.daily-chart__x-label {
  fill: #97a3b6;
  font-size: 12px;
}

.daily-chart__x-label {
  text-anchor: middle;
}

.daily-chart__bar {
  fill: #4f7cff;
  opacity: 0.9;
}

.daily-chart__line {
  fill: none;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.daily-chart__line--sales {
  stroke: #ff8f5b;
}

.daily-chart__line--profit {
  stroke: #b9c2d1;
}

.sku-board,
.age-board {
  padding: 12px;
}

.sku-filter-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sku-filter-group :deep(.ant-input),
.age-board__filters :deep(.ant-input),
.picker-modal__toolbar :deep(.ant-input) {
  min-height: 36px;
}

.sku-result {
  margin-top: 12px;
}

.sku-result__cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.sku-result-card {
  border: 1px solid #edf1f6;
  border-radius: 12px;
  padding: 14px;
}

.sku-result-card__head,
.sku-result-card__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.sku-result-card__head span {
  color: #4f7cff;
  font-weight: 700;
}

.sku-result-card__head strong {
  font-size: 15px;
}

.sku-result-card__meta {
  color: #97a3b6;
  font-size: 12px;
  margin: 10px 0 14px;
}

.sku-result-card__stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 14px;
}

.sku-result-card__stats div {
  display: grid;
  gap: 4px;
}

.sku-result-card__stats span {
  color: #97a3b6;
  font-size: 12px;
}

.sku-result-card__stats strong {
  color: #1f2937;
  font-size: 16px;
}

.sku-empty {
  min-height: 170px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.age-board__body {
  margin-top: 12px;
  display: grid;
  grid-template-columns: 390px minmax(0, 1fr);
  gap: 12px;
}

.age-board__chart-panel {
  padding: 2px 0 0;
}

.age-board__chart {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.age-board__donut {
  width: 250px;
  height: 250px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.age-board__donut-center {
  width: 152px;
  height: 152px;
  border-radius: 50%;
  background: #ffffff;
  display: grid;
  place-items: center;
  align-content: center;
  box-shadow: inset 0 0 0 1px #edf1f6;
}

.age-board__donut-center strong {
  font-size: 30px;
  line-height: 1;
}

.age-board__donut-center span {
  color: #97a3b6;
  font-size: 14px;
}

.age-board__legend-item {
  width: 100%;
  border: 0;
  background: transparent;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  color: #516174;
  cursor: pointer;
}

.age-board__legend-item i {
  width: 9px;
  height: 9px;
  border-radius: 999px;
  display: inline-block;
}

.age-board__legend-item strong {
  margin-left: auto;
  font-weight: 500;
}

.age-board__legend-item.is-muted {
  opacity: 0.48;
}

.age-board__table-panel {
  border: 1px solid #edf1f6;
  border-radius: 10px;
  padding: 10px;
}

.destination-route {
  margin-top: -4px;
  color: #7c8798;
  font-size: 12px;
}

:deep(.destination-modal-wrap .ant-modal) {
  width: 380px !important;
  max-width: calc(100vw - 32px);
}

.age-board__pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
  color: #7f8ba0;
  font-size: 12px;
}

.destination-prompt {
  color: #4d5b70;
  font-size: 14px;
  line-height: 1.8;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
}

.requirement-form {
  display: grid;
  gap: 16px;
}

.requirement-form__row {
  display: grid;
  grid-template-columns: 70px 1fr 110px 1fr;
  gap: 10px;
  align-items: center;
}

.requirement-form__row--upload {
  grid-template-columns: 70px auto;
}

.requirement-form__row label {
  color: #5d6b80;
  font-size: 13px;
  text-align: right;
}

.requirement-form__editor {
  border: 1px solid #e7ecf3;
  border-radius: 12px;
  overflow: hidden;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  padding: 10px;
  border-bottom: 1px solid #edf1f6;
  background: #fafbfd;
}

.editor-toolbar button {
  min-width: 30px;
  height: 30px;
  border: 1px solid #e1e7ef;
  background: #ffffff;
  border-radius: 8px;
  color: #54657a;
  cursor: pointer;
}

.editor-toolbar button:first-child {
  padding: 0 10px;
}

.picker-modal {
  display: grid;
  gap: 14px;
}

.picker-modal__toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.picker-modal__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* 店铺绩效模块样式 */
.store-performance-board {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.store-performance-board__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12px;
  border-bottom: 1px solid #edf1f6;
}

.summary-info {
  display: flex;
  align-items: center;
  gap: 24px;
}

.summary-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #344256;
  font-weight: 500;
}

.summary-icon {
  font-size: 16px;
}

.platform-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.platform-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #344256;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

.platform-icon {
  font-size: 18px;
  color: #48af6d;
}

.platform-title {
  color: #49566a;
}

.store-cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
}

@media (max-width: 1360px) {
  .stocking-board,
  .achievement-board__panes,
  .sku-result__cards,
  .age-board__body {
    grid-template-columns: 1fr;
  }

  .operation-grid {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }

  .operation-module {
    grid-column: span 6 !important;
  }

  .store-cards-grid {
    grid-template-columns: 1fr;
  }
}
</style>
