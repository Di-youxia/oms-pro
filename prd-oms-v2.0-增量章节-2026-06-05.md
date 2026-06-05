# OMS 订单管理系统 — PRD v2.0 增量章节（先进流程演进）

**版本**：v2.0（增量）
**日期**：2026-06-05
**作者**：产品战略团队
**状态**：待技术评审
**基线**：在 v1.0（prd-oms-order-management-executable-2026-06-03）之上**增量演进，不推翻**

---

## 目录

1. [版本概述与演进定位](#1-版本概述与演进定位)
2. [模块一：统一逻辑库存中心 ISC](#2-模块一统一逻辑库存中心-isc)
3. [模块二：事件驱动与 Saga 编排](#3-模块二事件驱动与-saga-编排)
4. [模块三：物流编排层 TMS](#4-模块三物流编排层-tms)
5. [模块四：逆向流程（退货/换货/退款）](#5-模块四逆向流程退货换货退款)
6. [新增错误码](#6-新增错误码)
7. [新增配置项](#7-新增配置项)
8. [新增权限点](#8-新增权限点)
9. [新增定时任务](#9-新增定时任务)
10. [非功能性需求增量](#10-非功能性需求增量)
11. [风险与待确认](#11-风险与待确认)
12. [v2.0 Non-goals](#12-v20-non-goals)

---

## 1. 版本概述与演进定位

### 1.1 v2.0 定位

v1.0 已交付"统一拉单 + 状态机 + 异常工作台 + 三维权限"的合格单体 OMS。v2.0 将其演进为**分布式订单编排中台**，补齐当前业界最先进跨境 OMS 的四个核心范式与链路两端，使系统具备**端到端闭环 + 数据一致性保障 + 防超卖**能力。

### 1.2 四大增量模块

| 模块 | 解决的核心问题 | 对应先进范式 |
|------|--------------|------------|
| ISC 统一逻辑库存中心 | v1.0"推 WMS 时才查库存"导致超卖、无法跨仓寻源 | 统一库存账本 + ATP 可承诺库存 |
| 事件驱动与 Saga 编排 | v1.0 同步调用，长链路任一环失败产生脏数据 | 事件驱动 + 分布式事务补偿 |
| TMS 物流编排层 | v1.0 履约止于"标记发货"，承运商/清关缺失 | 承运商智能选择 + 轨迹/清关编排 |
| 逆向流程 | v1.0 仅正向，无退货/换货/退款闭环 | 全生命周期闭环 |

### 1.3 与 v1.0 的关系（关键原则）

- **不改 v1.0 已有表结构**，仅新增表与字段（`orders` 表增加少量外键列，见各模块）。
- **状态机不变**，正向状态码沿用 v1.0 第 5 章；v2.0 新增逆向状态机（第 5 章）。
- **渐进上线**：可先单独上线 ISC（防超卖收益最高），再上 Saga，再上 TMS，最后上逆向。

### 1.4 新增需求池与交付节奏

#### P0 增量 — 4 条 / ~16 人周

| 编号 | 需求 | 估算 | Sprint |
|------|------|------|--------|
| P0-19 | 统一逻辑库存中心 ISC + ATP | 5 人周 | S16-S17 |
| P0-20 | 库存三段式预占（防超卖） | 3 人周 | S17 |
| P0-21 | 事件总线 + 订单履约 Saga 编排 | 5 人周 | S18-S19 |
| P0-22 | Saga 失败补偿（回滚预占/退回状态） | 3 人周 | S19 |

#### P1 增量 — 4 条 / ~15 人周

| 编号 | 需求 | 估算 | Sprint |
|------|------|------|--------|
| P1-23 | TMS 承运商智能选择 | 4 人周 | S20 |
| P1-24 | 物流面单生成 + 轨迹聚合 | 3 人周 | S20-S21 |
| P1-25 | 逆向流程：退货/换货 | 4 人周 | S22 |
| P1-26 | 逆向流程：退款与平台回传 | 4 人周 | S23 |

#### P2 增量 — 3 条 / ~8 人周

| 编号 | 需求 | 估算 | Sprint |
|------|------|------|--------|
| P2-27 | 清关/关务节点（出口报关 + 进口清关状态） | 3 人周 | S24 |
| P2-28 | 库存不足自动补货/调拨建议 | 3 人周 | S24 |
| P2-29 | AI 异常预测（在 v1.0 规则引擎上叠加） | 2 人周 | S25 |

### 1.5 里程碑

| 阶段 | 周次 | Sprint | 核心交付 |
|------|------|--------|---------|
| M5 库存中台 | 31-34 | S16-S17 | ISC + ATP + 三段式预占 |
| M6 事件编排 | 35-38 | S18-S19 | 事件总线 + Saga + 补偿 |
| M7 物流闭环 | 39-43 | S20-S23 | TMS + 逆向 |
| M8 深化上线 | 44-46 | S24-S25 | 清关 + 补货 + AI 预测 + 灰度 |

---


## 2. 模块一：统一逻辑库存中心 ISC

### 2.1 定位与解决的痛点

ISC（Inventory Service Center）是独立于 OMS/WMS 的**逻辑库存账本**，对外提供 **ATP（Available-To-Promise，可承诺库存）** 查询与预占能力。它是防超卖与跨仓寻源的根基。

| 痛点（v1.0） | ISC 解决方案 |
|------|------|
| 推 WMS 时才查库存，并发下超卖 | 审核阶段即预占，三段式扣减 |
| 无法跨仓寻源 | ATP 按仓库维度聚合，支持多仓比对 |
| 在途/采购在途不可见 | 账本聚合在库+在途+预占+缓冲 |
| 库存不足无兜底 | 触发补货/调拨建议（P2-28） |

### 2.2 核心概念：ATP 计算公式

```
ATP（可承诺库存）= 物理在库(on_hand)
                 + 在途入库(inbound_in_transit)
                 - 已预占(reserved)
                 - 安全缓冲(safety_buffer)
```

- ATP 按 `(sku, warehouse_id)` 维度实时计算。
- `safety_buffer` 可按 SKU 或仓库配置（见第 7 章配置项）。
- ATP < 0 时该仓不可承诺，触发跨仓寻源。

### 2.3 数据库 Schema

#### 2.3.1 inventory_ledger（逻辑库存账本）

```sql
CREATE TABLE inventory_ledger (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    sku                   VARCHAR(128) NOT NULL COMMENT 'SKU编码',
    warehouse_id          BIGINT       NOT NULL COMMENT '仓库ID',
    on_hand               INT          NOT NULL DEFAULT 0 COMMENT '物理在库',
    inbound_in_transit    INT          NOT NULL DEFAULT 0 COMMENT '在途入库',
    reserved              INT          NOT NULL DEFAULT 0 COMMENT '已预占',
    safety_buffer         INT          NOT NULL DEFAULT 0 COMMENT '安全缓冲',
    atp                   INT          NOT NULL DEFAULT 0 COMMENT '可承诺库存(冗余,计算后写入)',
    version               INT          NOT NULL DEFAULT 0 COMMENT '乐观锁版本号',
    updated_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE INDEX idx_sku_wh (sku, warehouse_id),
    INDEX idx_atp (atp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='逻辑库存账本';
```

#### 2.3.2 inventory_reservation（库存预占记录）

```sql
CREATE TABLE inventory_reservation (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    reservation_no        VARCHAR(64)  NOT NULL UNIQUE COMMENT '预占单号',
    order_id              BIGINT       NOT NULL COMMENT '订单ID',
    sku                   VARCHAR(128) NOT NULL COMMENT 'SKU',
    warehouse_id          BIGINT       NOT NULL COMMENT '预占仓库',
    quantity              INT          NOT NULL COMMENT '预占数量',
    status                VARCHAR(16)  NOT NULL DEFAULT 'RESERVED' COMMENT '状态:RESERVED/CONFIRMED/RELEASED',
    expire_at             DATETIME     NULL COMMENT '预占过期时间(超时自动释放)',
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_order_id (order_id),
    INDEX idx_status_expire (status, expire_at),
    INDEX idx_sku_wh (sku, warehouse_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='库存预占记录';
```

#### 2.3.3 inventory_transaction（库存流水）

```sql
CREATE TABLE inventory_transaction (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    sku                   VARCHAR(128) NOT NULL COMMENT 'SKU',
    warehouse_id          BIGINT       NOT NULL COMMENT '仓库ID',
    txn_type              VARCHAR(32)  NOT NULL COMMENT '类型:RESERVE/CONFIRM/RELEASE/INBOUND/OUTBOUND/ADJUST',
    quantity_delta        INT          NOT NULL COMMENT '变动数量(可负)',
    ref_type              VARCHAR(32)  NULL COMMENT '关联单据类型:ORDER/RETURN/PO',
    ref_no                VARCHAR(64)  NULL COMMENT '关联单据号',
    operator              VARCHAR(64)  NULL COMMENT '操作人/系统',
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_sku_wh (sku, warehouse_id),
    INDEX idx_ref (ref_type, ref_no),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='库存流水(全量可追溯)';
```

### 2.4 三段式预占机制（防超卖核心）

| 阶段 | 触发时机 | 动作 | reserved 变化 | on_hand 变化 |
|------|---------|------|--------------|-------------|
| ① 预占 RESERVE | 订单审核通过 | 校验 ATP≥数量，写预占记录 | +数量 | 不变 |
| ② 确认 CONFIRM | WMS 出库回调 | 预占转实扣 | -数量 | -数量 |
| ③ 释放 RELEASE | 取消/Saga补偿/预占超时 | 释放预占 | -数量 | 不变 |

- **并发控制**：扣减走 `inventory_ledger.version` 乐观锁 + Redis 分布式锁双保险。
- **预占超时**：`inventory_reservation.expire_at` 到期由定时任务自动 RELEASE（见第 9 章）。
- **幂等**：所有操作以 `reservation_no` 幂等，重复请求不重复扣减。

### 2.5 API 接口清单

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/api/v1/inventory/atp` | 查询 ATP（可按 sku/warehouse 过滤） | inventory:view |
| POST | `/api/v1/inventory/reserve` | 预占库存（返回预占单号） | inventory:reserve |
| POST | `/api/v1/inventory/confirm` | 确认预占（转实扣） | inventory:confirm |
| POST | `/api/v1/inventory/release` | 释放预占 | inventory:release |
| POST | `/api/v1/inventory/inbound` | 入库（在途转在库） | inventory:adjust |
| POST | `/api/v1/inventory/adjust` | 库存调整（盘点差异） | inventory:adjust |
| GET | `/api/v1/inventory/transactions` | 库存流水查询 | inventory:view |
| GET | `/api/v1/inventory/sourcing` | 跨仓寻源（返回可承诺仓库排序） | inventory:view |

### 2.6 需求明细（含验收标准）

#### P0-19：统一逻辑库存中心 ISC + ATP

**验收标准**：

| # | Given | When | Then |
|---|-------|------|------|
| 1 | SKU 在 3 个仓有不同库存 | 查询 ATP | 返回各仓 ATP，按可承诺量降序 |
| 2 | 在途入库 100 件到货 | 调用 inbound | inbound_in_transit-100，on_hand+100，ATP 实时刷新 |
| 3 | 配置安全缓冲 20 | 计算 ATP | ATP 自动扣除缓冲 20 |
| 4 | 单仓 ATP 不足 | 跨仓寻源 | 返回可拆分的多仓组合方案 |

#### P0-20：库存三段式预占（防超卖）

**验收标准**：

| # | Given | When | Then |
|---|-------|------|------|
| 1 | ATP=10 | 同时 15 个并发预占各 1 件 | 仅 10 个成功，5 个返回 ATP 不足，无超卖 |
| 2 | 订单已预占 | WMS 出库回调 | 预占转实扣，on_hand 与 reserved 同步减少 |
| 3 | 订单取消 | 触发 release | 预占释放，ATP 恢复 |
| 4 | 预占超过 expire_at | 定时任务执行 | 自动释放预占并记流水 |
| 5 | 同一 reservation_no 重复 confirm | 重复请求 | 幂等，不重复扣减 |

---


## 3. 模块二：事件驱动与 Saga 编排

### 3.1 定位

将 v1.0 的"同步调用 WMS"升级为**事件驱动 + Saga 编排**。每次状态变更产生领域事件，由编排器协调跨服务长流程，**任一步失败自动触发补偿动作回滚**，保证跨境长链路（拉单→预占→分仓→WMS→TMS→清关）的数据最终一致。

- **消息总线**：Kafka（高吞吐）或 RabbitMQ。
- **编排引擎**：Temporal（推荐，长流程+补偿原生支持）或 Camunda。
- **模式**：编排式 Saga（Orchestration），由中心编排器驱动，便于可视化与排障。

### 3.2 领域事件清单

| 事件名 | 触发点 | 主要载荷 | 订阅方 |
|--------|--------|---------|--------|
| order.created | 订单入库归一化完成 | order_id, platform, items | 编排器、看板 |
| order.reviewed | 审核通过 | order_id, result | 编排器 |
| inventory.reserved | ISC 预占成功 | order_id, reservation_no | 编排器 |
| inventory.reserve_failed | ISC 预占失败 | order_id, reason | 编排器、异常 |
| warehouse.assigned | 仓库分配完成 | order_id, warehouse_id | 编排器 |
| wms.pushed | 推送 WMS 成功 | order_id | 编排器 |
| wms.push_failed | 推送 WMS 失败 | order_id, error | 编排器、异常 |
| wms.shipped | WMS 出库回调 | order_id, tracking_no | 编排器、ISC |
| shipment.created | TMS 生成发货单 | order_id, carrier | 编排器 |
| order.cancelled | 订单取消 | order_id, reason | 编排器、ISC、平台适配器 |

### 3.3 数据库 Schema

#### 3.3.1 domain_events（领域事件表 / 事件溯源）

```sql
CREATE TABLE domain_events (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    event_id              VARCHAR(64)  NOT NULL UNIQUE COMMENT '事件唯一ID(幂等键)',
    event_type            VARCHAR(64)  NOT NULL COMMENT '事件类型:order.created/...',
    aggregate_type        VARCHAR(32)  NOT NULL COMMENT '聚合类型:ORDER/INVENTORY/SHIPMENT',
    aggregate_id          VARCHAR(64)  NOT NULL COMMENT '聚合根ID',
    payload               JSON         NOT NULL COMMENT '事件载荷',
    status                VARCHAR(16)  NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING/PUBLISHED/CONSUMED/FAILED',
    retry_count           INT          NOT NULL DEFAULT 0 COMMENT '重试次数',
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    published_at          DATETIME     NULL COMMENT '发布到总线时间',
    INDEX idx_type_status (event_type, status),
    INDEX idx_aggregate (aggregate_type, aggregate_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='领域事件表(Outbox模式,保证可靠投递)';
```

#### 3.3.2 saga_instances（Saga 实例）

```sql
CREATE TABLE saga_instances (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    saga_id               VARCHAR(64)  NOT NULL UNIQUE COMMENT 'Saga实例ID',
    saga_type             VARCHAR(64)  NOT NULL COMMENT 'Saga类型:ORDER_FULFILLMENT',
    order_id              BIGINT       NOT NULL COMMENT '关联订单',
    current_step          VARCHAR(64)  NOT NULL COMMENT '当前步骤',
    status                VARCHAR(16)  NOT NULL DEFAULT 'RUNNING' COMMENT 'RUNNING/COMPLETED/COMPENSATING/FAILED',
    context               JSON         NULL COMMENT 'Saga上下文(已完成步骤+补偿信息)',
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_order_id (order_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Saga编排实例';
```

> **可靠投递**：采用 Outbox 模式——业务变更与 `domain_events` 写入同一本地事务，再由发布器异步投递到总线，避免"业务成功但事件丢失"。

### 3.4 订单履约 Saga 编排定义

| 步骤 | 正向动作 | 补偿动作（逆序回滚） |
|------|---------|---------------------|
| S1 预占库存 | ISC reserve | ISC release |
| S2 分配仓库 | 仓库分配 | 清空 warehouse_id |
| S3 推送 WMS | WMS push-order | WMS cancel-intercept + 订单退回 REVIEW_PASSED |
| S4 生成发货单 | TMS create-shipment | TMS void-shipment |

**补偿触发规则**：任一步骤超过 `saga.step.timeout_sec` 或返回失败，编排器按已完成步骤**逆序执行补偿**，Saga 置为 COMPENSATING，全部补偿成功后置 FAILED 并进入 v1.0 异常工作台。

### 3.5 API 与配置

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/api/v1/sagas` | Saga 实例列表（监控） | saga:view |
| GET | `/api/v1/sagas/{sagaId}` | Saga 详情（步骤+上下文） | saga:view |
| POST | `/api/v1/sagas/{sagaId}/retry` | 手动重试失败步骤 | saga:manage |
| POST | `/api/v1/sagas/{sagaId}/compensate` | 手动触发补偿 | saga:manage |
| GET | `/api/v1/events` | 领域事件查询（排障） | event:view |
| POST | `/api/v1/events/{eventId}/replay` | 事件重放 | event:manage |

### 3.6 需求明细（含验收标准）

#### P0-21：事件总线 + 订单履约 Saga 编排

**验收标准**：

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 订单审核通过 | 触发履约 Saga | 依次完成预占→分仓→推WMS→发货单，状态实时可查 |
| 2 | 业务写库成功但总线宕机 | Outbox 发布器恢复 | 事件补投，不丢事件 |
| 3 | 同一 event_id 重复消费 | 消费者处理 | 幂等，不重复执行 |
| 4 | Saga 全部步骤成功 | 流程结束 | saga 状态 COMPLETED，订单进入 WMS_PROCESSING |

#### P0-22：Saga 失败补偿

**验收标准**：

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 预占成功但推 WMS 失败 | Saga 检测失败 | 逆序补偿：拦截 WMS→释放预占→订单退回 REVIEW_PASSED |
| 2 | 补偿动作本身失败 | 补偿重试耗尽 | 标记为人工介入，进入异常工作台并告警 |
| 3 | 步骤超时 | 超过 timeout | 自动触发补偿 |
| 4 | 运营手动重试 | 调用 retry | 从失败步骤续跑，不重复已完成步骤 |

---


## 4. 模块三：物流编排层 TMS

### 4.1 定位

v1.0 履约止于"标记发货 / 回传平台物流号"。TMS（Transportation Management）将链路延伸到**承运商智能选择 + 面单生成 + 多承运商轨迹聚合 + 清关编排**，让 OMS 不止于"订单已分派"。

### 4.2 数据库 Schema

#### 4.2.1 carriers（承运商）

```sql
CREATE TABLE carriers (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    carrier_code          VARCHAR(32)  NOT NULL UNIQUE COMMENT '承运商代码:usps/fedex/ups/...',
    carrier_name          VARCHAR(64)  NOT NULL COMMENT '承运商名称',
    service_levels        JSON         NOT NULL COMMENT '服务等级:标准/快速/经济',
    coverage              JSON         NULL COMMENT '覆盖区域(国家/州)',
    cost_table            JSON         NULL COMMENT '计费规则(分区+重量)',
    api_config            JSON         NULL COMMENT '对接配置(密钥AES加密)',
    is_active             TINYINT(1)   NOT NULL DEFAULT 1,
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='承运商表';
```

#### 4.2.2 shipments（发货单）

```sql
CREATE TABLE shipments (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    shipment_no           VARCHAR(64)  NOT NULL UNIQUE COMMENT '发货单号',
    order_id              BIGINT       NOT NULL COMMENT '关联订单',
    warehouse_id          BIGINT       NOT NULL COMMENT '发货仓库',
    carrier_code          VARCHAR(32)  NULL COMMENT '选定承运商',
    service_level         VARCHAR(32)  NULL COMMENT '服务等级',
    tracking_number       VARCHAR(128) NULL COMMENT '物流跟踪号',
    label_url             VARCHAR(512) NULL COMMENT '面单文件URL',
    shipping_cost         DECIMAL(12,2) NULL COMMENT '物流成本',
    weight_g              INT          NULL COMMENT '包裹重量(g)',
    status                VARCHAR(24)  NOT NULL DEFAULT 'CREATED' COMMENT 'CREATED/LABEL_GENERATED/DISPATCHED/IN_TRANSIT/DELIVERED/EXCEPTION/VOID',
    customs_status        VARCHAR(24)  NULL COMMENT '清关状态:EXPORT_DECLARED/IMPORT_CLEARING/CLEARED/HELD',
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_order_id (order_id),
    INDEX idx_tracking (tracking_number),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='发货单';
```

#### 4.2.3 tracking_events（轨迹事件）

```sql
CREATE TABLE tracking_events (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    shipment_id           BIGINT       NOT NULL COMMENT '发货单ID',
    tracking_number       VARCHAR(128) NOT NULL COMMENT '跟踪号',
    event_code            VARCHAR(32)  NULL COMMENT '标准化轨迹码',
    description           VARCHAR(512) NULL COMMENT '轨迹描述',
    location              VARCHAR(256) NULL COMMENT '发生地点',
    event_time            DATETIME     NOT NULL COMMENT '轨迹发生时间',
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_shipment (shipment_id),
    INDEX idx_tracking (tracking_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='物流轨迹事件(多承运商归一化)';
```

### 4.3 承运商智能选择规则

按可配置规则引擎评分选择，默认权重：**时效 40% + 成本 40% + 覆盖/可用性 20%**。

| 因子 | 说明 |
|------|------|
| 时效 | 目的地预计签收天数 |
| 成本 | 按分区+重量计费表估算 |
| 覆盖 | 是否覆盖目的国/州 |
| 健康度 | 承运商 API 近期成功率 |

规则以 JSON DSL 存储，运营可在界面调整权重与硬性约束（如"偏远地区强制 USPS"）。

### 4.4 API 接口清单

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/api/v1/carriers` | 承运商列表 | tms:view |
| POST | `/api/v1/shipments` | 创建发货单 | tms:create |
| POST | `/api/v1/shipments/{id}/select-carrier` | 智能选择承运商 | tms:create |
| POST | `/api/v1/shipments/{id}/label` | 生成面单 | tms:create |
| POST | `/api/v1/shipments/{id}/void` | 作废发货单（补偿用） | tms:manage |
| GET | `/api/v1/shipments/{id}/tracking` | 轨迹查询 | tms:view |
| POST | `/api/v1/tms/tracking/callback` | 承运商轨迹回调 | SYSTEM（内部） |
| GET | `/api/v1/config/carrier-selection` | 承运商选择规则 | config:view |
| PUT | `/api/v1/config/carrier-selection` | 更新选择规则 | config:manage |

### 4.5 需求明细（含验收标准）

#### P1-23：TMS 承运商智能选择

**验收标准**：

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 发货单含目的地+重量 | 触发智能选择 | 按规则评分返回最优承运商+服务等级 |
| 2 | 偏远地区配置强制承运商 | 选择 | 命中硬约束，忽略评分 |
| 3 | 首选承运商 API 不可用 | 选择 | 自动降级到次优承运商 |
| 4 | 管理员调整权重 | 保存规则 | 新规则立即生效 |

#### P1-24：物流面单生成 + 轨迹聚合

**验收标准**：

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 已选承运商的发货单 | 生成面单 | 返回 label_url + tracking_number，回写订单 |
| 2 | 多承运商轨迹格式不同 | 轨迹回调到达 | 归一化为标准轨迹码，统一时间线展示 |
| 3 | 轨迹长时间无更新 | SLA 扫描 | 复用 v1.0 异常工作台触发 NO_TRACKING_* |

---


## 5. 模块四：逆向流程（退货/换货/退款）

### 5.1 定位

v1.0 仅覆盖正向履约。逆向流程补齐**退货（Return）/ 换货（Exchange）/ 退款（Refund）** 闭环，并与平台、WMS、ISC、财务联动，形成真正的订单全生命周期。

### 5.2 逆向状态机

| 状态码 | 中文名 | 说明 |
|--------|--------|------|
| RETURN_REQUESTED | 退货申请中 | 平台/买家发起退货 |
| RETURN_APPROVED | 退货已批准 | 运营审核通过，生成退货面单 |
| RETURN_REJECTED | 退货已拒绝 | 不符合退货政策 |
| RETURN_IN_TRANSIT | 退货在途 | 买家已寄回 |
| RETURN_RECEIVED | 退货已入仓 | WMS 收货并质检 |
| REFUND_PROCESSING | 退款处理中 | 财务/平台退款执行中 |
| REFUND_COMPLETED | 退款完成 | 平台确认退款到账 |
| EXCHANGE_SHIPPED | 换货已发出 | 换货新单出库 |
| RETURN_CLOSED | 逆向关闭 | 流程终结 |

**转换要点**：`RETURN_RECEIVED` 质检合格后 →（退款分支 `REFUND_PROCESSING` 或 换货分支 `EXCHANGE_SHIPPED`）；质检不合格 → 进入 v1.0 异常工作台（DEFECTIVE）。

### 5.3 数据库 Schema

#### 5.3.1 return_orders（退货/换货单）

```sql
CREATE TABLE return_orders (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    return_no             VARCHAR(64)  NOT NULL UNIQUE COMMENT '逆向单号',
    order_id              BIGINT       NOT NULL COMMENT '原订单ID',
    platform              VARCHAR(32)  NOT NULL COMMENT '平台',
    platform_return_no    VARCHAR(128) NULL COMMENT '平台退货单号',
    return_type           VARCHAR(16)  NOT NULL COMMENT '类型:RETURN/EXCHANGE',
    reason_code           VARCHAR(32)  NULL COMMENT '退货原因码',
    return_status         VARCHAR(32)  NOT NULL DEFAULT 'RETURN_REQUESTED' COMMENT '逆向状态',
    warehouse_id          BIGINT       NULL COMMENT '退货入仓仓库',
    return_tracking_no    VARCHAR(128) NULL COMMENT '退货物流号',
    refund_amount         DECIMAL(12,2) NULL COMMENT '退款金额',
    currency              VARCHAR(8)   NULL COMMENT '币种',
    qc_result             VARCHAR(16)  NULL COMMENT '质检结果:PASS/FAIL',
    exchange_order_id     BIGINT       NULL COMMENT '换货新生成订单ID',
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_order_id (order_id),
    INDEX idx_return_status (return_status),
    INDEX idx_platform_return (platform, platform_return_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='退货/换货单';
```

#### 5.3.2 return_items（逆向明细）

```sql
CREATE TABLE return_items (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    return_id             BIGINT       NOT NULL COMMENT '逆向单ID',
    order_item_id         BIGINT       NOT NULL COMMENT '原订单明细ID',
    sku                   VARCHAR(128) NOT NULL COMMENT 'SKU',
    quantity              INT          NOT NULL COMMENT '退货数量',
    qc_result             VARCHAR(16)  NULL COMMENT '单项质检:PASS/FAIL',
    restock               TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '是否回库',
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_return_id (return_id),
    INDEX idx_sku (sku)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='逆向明细';
```

#### 5.3.3 refunds（退款记录）

```sql
CREATE TABLE refunds (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    refund_no             VARCHAR(64)  NOT NULL UNIQUE COMMENT '退款单号',
    return_id             BIGINT       NOT NULL COMMENT '关联逆向单',
    order_id              BIGINT       NOT NULL COMMENT '原订单',
    amount                DECIMAL(12,2) NOT NULL COMMENT '退款金额',
    currency              VARCHAR(8)   NOT NULL COMMENT '币种',
    channel               VARCHAR(32)  NOT NULL COMMENT '退款渠道:PLATFORM/MANUAL',
    status                VARCHAR(16)  NOT NULL DEFAULT 'PROCESSING' COMMENT 'PROCESSING/COMPLETED/FAILED',
    platform_refund_no    VARCHAR(128) NULL COMMENT '平台退款流水号',
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_return_id (return_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='退款记录';
```

### 5.4 与其他模块的联动

| 节点 | 联动动作 |
|------|---------|
| 退货入仓质检合格 | ISC `inbound`/`adjust` 回库，库存流水 `txn_type=INBOUND ref_type=RETURN` |
| 换货分支 | 生成换货新订单，复用正向履约 Saga |
| 退款完成 | 写 `refunds`，回传平台，触发财务对账（第 10 章） |
| 平台适配器 | 新增 `fetchReturns()` / `acknowledgeRefund()` 接口（v1.0 适配器接口扩展） |

### 5.5 API 接口清单

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/api/v1/returns` | 逆向单列表 | return:view |
| GET | `/api/v1/returns/{id}` | 逆向单详情 | return:view |
| POST | `/api/v1/returns` | 创建退货/换货单 | return:create |
| POST | `/api/v1/returns/{id}/approve` | 批准退货（生成退货面单） | return:approve |
| POST | `/api/v1/returns/{id}/reject` | 拒绝退货 | return:approve |
| POST | `/api/v1/returns/{id}/receive` | 退货入仓+质检 | return:receive |
| POST | `/api/v1/returns/{id}/refund` | 发起退款 | return:refund |
| POST | `/api/v1/returns/{id}/exchange` | 创建换货新单 | return:exchange |

### 5.6 需求明细（含验收标准）

#### P1-25：逆向流程 — 退货/换货

**验收标准**：

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 平台推送退货申请 | 拉取入库 | 生成 return_order，状态 RETURN_REQUESTED |
| 2 | 运营批准退货 | approve | 生成退货面单，状态转 RETURN_APPROVED |
| 3 | 退货入仓质检合格且回库 | receive | ISC 库存回补，记 INBOUND 流水 |
| 4 | 换货请求 | exchange | 生成换货新订单并进入正向履约 Saga |
| 5 | 质检不合格 | receive | 进入异常工作台 DEFECTIVE，不回库 |

#### P1-26：逆向流程 — 退款与平台回传

**验收标准**：

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 退货已入仓合格 | 发起退款 | 写 refunds(PROCESSING)，调用平台退款 |
| 2 | 平台确认退款到账 | 退款回调 | refunds 转 COMPLETED，逆向单转 REFUND_COMPLETED |
| 3 | 平台退款失败 | 回调失败 | refunds 转 FAILED，告警+进入异常工作台 |
| 4 | 退款完成 | 触发对账 | 生成对账记录（落地成本 vs 退款） |

---


## 6. 新增错误码

> 沿用 v1.0 分段约定，v2.0 新增 6xxxx（库存）、7xxxx（事件/Saga）、8xxxx（TMS）、9xxxx（逆向）。

### 6.1 库存模块错误码（6xxxx）

| 错误码 | HTTP 状态 | 说明 |
|--------|----------|------|
| 60001 | 409 | ATP 不足，预占失败 |
| 60002 | 409 | 库存乐观锁冲突（并发） |
| 60003 | 404 | 预占单不存在 |
| 60004 | 409 | 预占已确认/已释放，不可重复操作 |
| 60005 | 400 | 库存调整数量非法 |

### 6.2 事件/Saga 错误码（7xxxx）

| 错误码 | HTTP 状态 | 说明 |
|--------|----------|------|
| 70001 | 500 | 事件发布失败 |
| 70002 | 409 | 事件重复消费（已幂等拦截） |
| 70003 | 500 | Saga 步骤执行失败 |
| 70004 | 500 | Saga 补偿失败（需人工介入） |
| 70005 | 404 | Saga 实例不存在 |

### 6.3 TMS 错误码（8xxxx）

| 错误码 | HTTP 状态 | 说明 |
|--------|----------|------|
| 80001 | 409 | 无可用承运商 |
| 80002 | 502 | 承运商 API 不可用 |
| 80003 | 500 | 面单生成失败 |
| 80004 | 409 | 发货单状态不允许作废 |

### 6.4 逆向流程错误码（9xxxx）

| 错误码 | HTTP 状态 | 说明 |
|--------|----------|------|
| 90001 | 409 | 退货条件不满足（超退货期/不可退） |
| 90002 | 409 | 逆向单状态不允许此操作 |
| 90003 | 502 | 平台退款调用失败 |
| 90004 | 409 | 质检结果缺失，不可发起退款 |

---

## 7. 新增配置项

| 配置项 | 所属模块 | 类型 | 默认值 | 说明 |
|--------|---------|------|--------|------|
| inventory.safety_buffer.default | ISC | Int | 0 | 默认安全缓冲 |
| inventory.reservation.expire_min | ISC | Int | 120 | 预占超时自动释放（分钟） |
| inventory.lock.timeout_ms | ISC | Int | 3000 | 分布式锁超时（毫秒） |
| inventory.sourcing.allow_split | ISC | Bool | true | 跨仓寻源是否允许拆分 |
| saga.step.timeout_sec | Saga | Int | 30 | 单步超时触发补偿（秒） |
| saga.compensation.max_retry | Saga | Int | 3 | 补偿重试次数 |
| event.outbox.publish_interval_ms | 事件 | Int | 1000 | Outbox 发布器轮询间隔（毫秒） |
| event.consumer.max_retry | 事件 | Int | 5 | 消费失败重试次数 |
| tms.carrier_selection.weight_time | TMS | Int | 40 | 时效权重 |
| tms.carrier_selection.weight_cost | TMS | Int | 40 | 成本权重 |
| tms.carrier_selection.weight_coverage | TMS | Int | 20 | 覆盖/可用性权重 |
| tms.tracking.scan_interval_min | TMS | Int | 30 | 轨迹拉取兜底间隔（分钟） |
| return.window_days | 逆向 | Int | 30 | 退货有效期（天） |
| return.auto_restock_on_qc_pass | 逆向 | Bool | true | 质检合格自动回库 |
| refund.platform_callback_timeout_sec | 逆向 | Int | 60 | 平台退款回调超时（秒） |

---

## 8. 新增权限点

| 权限编码 | 资源类型 | 操作 | 说明 |
|---------|---------|------|------|
| inventory:view | INVENTORY | VIEW | 查看库存/ATP/流水 |
| inventory:reserve | INVENTORY | UPDATE | 预占库存 |
| inventory:confirm | INVENTORY | UPDATE | 确认预占 |
| inventory:release | INVENTORY | UPDATE | 释放预占 |
| inventory:adjust | INVENTORY | UPDATE | 入库/调整 |
| saga:view | SAGA | VIEW | 查看 Saga 实例 |
| saga:manage | SAGA | UPDATE | 重试/补偿 Saga |
| event:view | EVENT | VIEW | 查询领域事件 |
| event:manage | EVENT | UPDATE | 事件重放 |
| tms:view | TMS | VIEW | 查看发货单/轨迹 |
| tms:create | TMS | CREATE | 创建发货单/选承运商/出面单 |
| tms:manage | TMS | UPDATE | 作废发货单/管理承运商 |
| return:view | RETURN | VIEW | 查看逆向单 |
| return:create | RETURN | CREATE | 创建退货/换货 |
| return:approve | RETURN | UPDATE | 批准/拒绝退货 |
| return:receive | RETURN | UPDATE | 退货入仓质检 |
| return:refund | RETURN | UPDATE | 发起退款 |
| return:exchange | RETURN | CREATE | 创建换货新单 |

> **三维权限模型不变**：以上为"角色操作权限"维度新增项；店铺/仓库数据权限维度沿用 v1.0，逆向单按原订单的店铺/仓库继承数据权限。

---

## 9. 新增定时任务

| 任务 | 频率 | 说明 |
|------|------|------|
| 预占超时释放扫描 | 每 5 分钟 | 扫描 `inventory_reservation.expire_at` 到期记录并 RELEASE |
| Outbox 事件发布器 | 每 1 秒 | 发布 PENDING 事件到总线，失败重试 |
| Saga 超时巡检 | 每 1 分钟 | 检测超 `saga.step.timeout_sec` 的步骤，触发补偿 |
| 轨迹兜底拉取 | 每 30 分钟 | 对无 Webhook 承运商主动拉取轨迹 |
| 退款回调超时巡检 | 每 10 分钟 | 超时未回调的退款标记异常 |

---

## 10. 非功能性需求增量

| 类别 | 指标 | 目标值 |
|------|------|--------|
| 性能 | ATP 查询响应 | < 200 ms |
| 性能 | 库存预占并发 | ≥ 2000 TPS，零超卖 |
| 性能 | 事件端到端延迟 P99 | < 2 秒 |
| 可靠性 | 事件不丢失 | Outbox 保证至少一次投递 |
| 可靠性 | Saga 最终一致性 | 补偿成功率 ≥ 99.9% |
| 可观测 | 全链路追踪 | 每笔订单可串联 Saga + 事件 + 库存流水 |
| 安全 | 承运商/退款密钥 | AES-256 加密存储 |

---

## 11. 风险与待确认

### 11.1 关键风险

| # | 风险 | 等级 | 缓解措施 |
|---|------|------|---------|
| R7 | 引入事件总线/Saga 增加架构复杂度 | 🔴 | 先在订单履约单链路落地，验证后再推广 |
| R8 | ISC 与 WMS 物理库存对账偏差 | 🟠 | 定时对账任务 + 差异 > 1% 告警 |
| R9 | 多承运商 API 标准不一，轨迹归一化成本高 | 🟠 | 优先接 Top3 承运商，其余走聚合服务 |
| R10 | 逆向与平台退款接口差异大 | 🟡 | 适配器接口扩展，分平台灰度 |

### 11.2 待确认问题

| # | 问题 | 影响范围 | 截止时间 |
|---|------|---------|---------|
| 12 | 物理库存来源是 WMS 还是 ERP？对账主数据归属？ | P0-19 | M5 前 |
| 13 | 编排引擎选型 Temporal vs Camunda vs 自研？ | P0-21 | M6 前 |
| 14 | 5 仓是否统一 WMS 出库回调格式？ | 三段式 CONFIRM | M5 前 |
| 15 | 承运商对接清单与优先级？ | P1-23/24 | M7 前 |
| 16 | 退款由平台代退还是自有支付通道？ | P1-26 | S22 前 |
| 17 | 清关是否自报关，HS Code 主数据来源？ | P2-27 | S24 前 |

---

## 12. v2.0 Non-goals（本期不做）

| # | 不做 | 原因 |
|---|------|------|
| 1 | 采购/供应商补货自动下单 | 仅做补货建议，下单在 ERP |
| 2 | 多币种汇率实时换算与结汇 | 仅存原币种，结汇独立规划 |
| 3 | 承运商合同/账单自动对账 | 物流财务下期 |
| 4 | AI 模型自训练平台 | 先用规则+轻量预测，模型平台另立项 |
| 5 | 逆向换货的差价补/退 | 首期换货仅等值，差价人工处理 |

---

> 本增量文档与 v1.0（prd-oms-order-management-executable-2026-06-03）配套使用，编号、错误码、配置项均为增量、不冲突。
> 技术栈增量：消息总线 Kafka/RabbitMQ | 编排 Temporal/Camunda | 缓存/分布式锁 Redis | 审计溯源 EventStore（可选）。
