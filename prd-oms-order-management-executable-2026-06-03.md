# OMS 订单管理系统 — 工程级产品需求文档（PRD）

**版本**：v1.0  
**日期**：2026-06-03  
**作者**：产品战略团队  
**状态**：待技术评审

---

## 目录

1. [概述与核心结论](#1-概述与核心结论)
2. [优先级与交付节奏](#2-优先级与交付节奏)
3. [数据库 Schema](#3-数据库-schema)
4. [统一数据模型](#4-统一数据模型)
5. [状态机规格](#5-状态机规格)
6. [平台适配器规格](#6-平台适配器规格)
7. [API 接口清单](#7-api-接口清单)
8. [页面与字段规格](#8-页面与字段规格)
9. [需求明细（含验收标准）](#9-需求明细含验收标准)
10. [异常处理规格](#10-异常处理规格)
11. [权限模型规格](#11-权限模型规格)
12. [定时任务规格](#12-定时任务规格)
13. [错误码定义](#13-错误码定义)
14. [配置项清单](#14-配置项清单)
15. [非功能性需求](#15-非功能性需求)
16. [风险与待确认](#16-风险与待确认)
17. [Non-goals](#17-non-goals)

---

## 1. 概述与核心结论

### 1.1 系统定位

为 WECHARMER 集团建设统一的 OMS 订单管理系统，覆盖 **13 个跨境电商平台 × 5 个北美海外仓** 的订单全生命周期管理。

### 1.2 解决的四大痛点

| # | 痛点 | 现状 | 解决方案 |
|---|------|------|---------|
| 1 | 多平台订单割裂 | 13 个平台后台频繁切换，漏单错单 | 统一拉取+统一数据模型 |
| 2 | 状态流转黑箱 | WMS 状态与 OMS 状态脱节，不知道订单在哪 | 可配置状态机+WMS 双向同步 |
| 3 | 异常处理低效 | 逐条人工判断处理，超时无兜底 | 智能分类+批量处理+SLA 自动升级 |
| 4 | 权限粒度粗 | 跨店铺可操作，财务数据无隔离 | 三维权限模型 |

### 1.3 核心结论卡片

| 项目 | 内容 |
|------|------|
| 推荐方案 | 统一 OMS + 可配置状态机 + 智能异常工作台 + 三维权限体系 + 定制订单全流程 |
| 优先级调整 | ⬆️ SLA 自动升级（#11）P1→P0；⬇️ 可配置状态机（#4）P0→P1 |
| 预期影响 | 履约率 ≥ 97%，异常处理效率 +60%，漏单率 ≤ 0.1%，零越权事故 |
| 资源需求 | 4 后端 + 3 前端 + 2 测试 + 1 产品 + 0.5 PM = 10.5 人 |
| 交付周期 | 30 周（7.5 个月），第 9 周可 Demo 核心 MVP |
| 风险等级 | **高** — 13 平台 API 对接不确定性 |

---

## 2. 优先级与交付节奏

### 2.1 需求池（经路线图评估调整后）

#### P0 — 9 条 / ~32 人周

| 编号 | 需求 | 估算 | Sprint |
|------|------|------|--------|
| P0-01 | 多平台订单统一拉取引擎 | 5 人周 | S3(5 平台)+S5(8 平台) |
| P0-02 | 统一订单数据模型 | 3 人周 | S2 |
| P0-03 | 平台状态→标准状态自动映射 | 3 人周 | S3+S5 |
| P0-05 | OMS↔WMS 状态双向同步 | 4 人周 | S6 |
| P0-06 | 多维度订单查询 | 3 人周 | S4 |
| P0-07 | 订单审核与合并拆分 | 3 人周 | S7 |
| P0-08 | 仓库智能分配 | 4 人周 | S7 |
| P0-11 | SLA 自动升级规则 ⬆️ | 3 人周 | S4 |
| ~~P0-04~~ | ~~可配置订单状态机~~ | ~~4 人周~~ | **降级至 P1，S11 交付** |

#### P1 — 6 条 / ~18 人周

| 编号 | 需求 | 估算 | Sprint |
|------|------|------|--------|
| P1-04 | 可配置订单状态机 ⬇️ | 4 人周 | S11 |
| P1-09 | 异常订单智能分类 | 4 人周 | S8 |
| P1-10 | 异常订单批量处理 | 3 人周 | S9 |
| P1-12 | 店铺级数据权限隔离 | 3 人周 | S10 |
| P1-13 | 角色操作权限配置 | 3 人周 | S10 |
| P1-14 | 操作按钮条件逻辑联动 | 2 人周 | S11 |

#### P2 — 4 条 / 10 人周

| 编号 | 需求 | 估算 | Sprint |
|------|------|------|--------|
| P2-15 | Amazon 定制信息结构化解析 | 3 人周 | S12 |
| P2-16 | 定制订单打印模板自动匹配 | 3 人周 | S12 |
| P2-17 | 定制订单独立异常流程 | 2 人周 | S13 |
| P2-18 | 操作行为分析与权限优化建议 | 2 人周 | S13 |

### 2.2 里程碑与 Sprint 规划

| 阶段 | 周次 | Sprint | 核心交付 |
|------|------|--------|---------|
| M0 技术预研 | 1-3 | S1 | 架构设计 + Top5 平台 API 验证 |
| M1-A P0 批次 1 | 4-9 | S2-S4 | 5 平台拉取+数据模型+状态映射+查询+SLA |
| M1-B P0 批次 2 | 10-14 | S5-S7 | 8 平台+WMS 同步+审核合并+仓库分配 |
| M2 P1 攻坚 | 15-22 | S8-S11 | 异常闭环+权限+状态机配置化 |
| M3 P2 深化 | 23-26 | S12-S13 | Amazon 定制+行为分析 |
| M4 集成上线 | 27-30 | S14-S15 | 全量集成+UAT+灰度+上线 |

---

## 3. 数据库 Schema

### 3.1 核心表 — orders（订单主表）

```sql
CREATE TABLE orders (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    order_no              VARCHAR(64)  NOT NULL UNIQUE COMMENT 'OMS内部订单号',
    platform              VARCHAR(32)  NOT NULL COMMENT '平台标识：amazon/temu/walmart/...',
    platform_order_no     VARCHAR(128) NOT NULL COMMENT '平台原始订单号',
    shop_id              BIGINT       NOT NULL COMMENT '店铺ID',
    warehouse_id          BIGINT       NULL COMMENT '分配仓库ID',
    
    -- 买家信息
    buyer_name            VARCHAR(256) NULL COMMENT '买家姓名',
    buyer_email           VARCHAR(256) NULL COMMENT '买家邮箱',
    buyer_phone           VARCHAR(64)  NULL COMMENT '买家电话',
    
    -- 金额信息
    currency              VARCHAR(8)   NOT NULL DEFAULT 'USD' COMMENT '币种',
    order_amount           DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '订单总金额',
    shipping_fee          DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '运费',
    tax_amount            DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '税费',
    
    -- 地址信息
    shipping_country      VARCHAR(64)  NULL COMMENT '收货国家',
    shipping_state        VARCHAR(64)  NULL COMMENT '收货州/省',
    shipping_city         VARCHAR(128) NULL COMMENT '收货城市',
    shipping_address1     VARCHAR(512) NULL COMMENT '收货地址1',
    shipping_address2     VARCHAR(512) NULL COMMENT '收货地址2',
    shipping_zip          VARCHAR(32)  NULL COMMENT '邮编',
    
    -- 状态
    order_status          VARCHAR(32)  NOT NULL DEFAULT 'PENDING_PULL' COMMENT 'OMS标准状态',
    platform_status       VARCHAR(64)  NULL COMMENT '平台原始状态',
    status_mapped_at      DATETIME     NULL COMMENT '状态映射时间',
    
    -- SLA
    sla_level             TINYINT      NOT NULL DEFAULT 0 COMMENT 'SLA等级：0=正常,1=P3,2=P2,3=P1',
    sla_deadline          DATETIME     NULL COMMENT 'SLA截止时间',
    sla_escalated_at      DATETIME     NULL COMMENT 'SLA升级时间',
    
    -- 标记
    is_customized         TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '是否定制订单：0=否,1=是',
    is_merged             TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '是否合并订单：0=否,1=是',
    is_split              TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '是否拆分订单：0=否,1=是',
    parent_order_id       BIGINT       NULL COMMENT '合并前的原始订单ID',
    merge_group_id        VARCHAR(64)  NULL COMMENT '合并组ID',
    
    -- 物流
    tracking_number       VARCHAR(128) NULL COMMENT '物流跟踪号',
    carrier_code          VARCHAR(32)  NULL COMMENT '承运商代码',
    shipped_at            DATETIME     NULL COMMENT '发货时间',
    delivered_at          DATETIME     NULL COMMENT '签收时间',
    
    -- 时间
    platform_created_at   DATETIME     NULL COMMENT '平台下单时间',
    pulled_at             DATETIME     NULL COMMENT '拉取到OMS时间',
    assigned_at           DATETIME     NULL COMMENT '分配仓库时间',
    pushed_to_wms_at      DATETIME     NULL COMMENT '推送WMS时间',
    
    -- 审计
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by            VARCHAR(64)  NULL COMMENT '创建人',
    updated_by            VARCHAR(64)  NULL COMMENT '更新人',
    
    -- 索引
    INDEX idx_platform_order (platform, platform_order_no),
    INDEX idx_order_status (order_status),
    INDEX idx_shop_id (shop_id),
    INDEX idx_warehouse_id (warehouse_id),
    INDEX idx_sla_level (sla_level),
    INDEX idx_platform_created (platform_created_at),
    INDEX idx_tracking_number (tracking_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单主表';
```

### 3.2 核心表 — order_items（订单明细表）

```sql
CREATE TABLE order_items (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    order_id              BIGINT       NOT NULL COMMENT '订单ID',
    sku                   VARCHAR(128) NOT NULL COMMENT 'SKU编码',
    product_name          VARCHAR(512) NULL COMMENT '商品名称',
    quantity              INT          NOT NULL DEFAULT 1 COMMENT '数量',
    unit_price            DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '单价',
    item_amount           DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '行金额',
    
    -- 定制信息
    is_customized         TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '是否定制项',
    customization_type    VARCHAR(64)  NULL COMMENT '定制类型：engraving/printing/embroidery/...',
    customization_data    JSON         NULL COMMENT '定制结构化数据',
    customization_raw     TEXT         NULL COMMENT '定制原始数据(BuyerCustomizedInfo原始值)',
    
    -- 平台差异字段
    ext_fields            JSON         NULL COMMENT '平台差异扩展字段',
    
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_order_id (order_id),
    INDEX idx_sku (sku),
    INDEX idx_customization_type (customization_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单明细表';
```

### 3.3 核心表 — order_status_logs（状态流转日志）

```sql
CREATE TABLE order_status_logs (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    order_id              BIGINT       NOT NULL COMMENT '订单ID',
    from_status           VARCHAR(32)  NULL COMMENT '源状态',
    to_status             VARCHAR(32)  NOT NULL COMMENT '目标状态',
    trigger_type          VARCHAR(32)  NOT NULL COMMENT '触发类型：AUTO/MANUAL/WMS_CALLBACK/SLA',
    trigger_by            VARCHAR(64)  NULL COMMENT '触发人/系统',
    remark                VARCHAR(512) NULL COMMENT '备注',
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_order_id (order_id),
    INDEX idx_to_status (to_status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单状态流转日志';
```

### 3.4 核心表 — platform_adapters（平台适配器配置）

```sql
CREATE TABLE platform_adapters (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    platform              VARCHAR(32)  NOT NULL UNIQUE COMMENT '平台标识',
    platform_name         VARCHAR(64)  NOT NULL COMMENT '平台中文名',
    pull_mode             VARCHAR(16)  NOT NULL COMMENT '拉取模式：API/MANUAL/EXCEL',
    webhook_supported     TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '是否支持Webhook',
    api_rate_limit        INT          NULL COMMENT 'API每分钟调用限额',
    pull_interval_sec     INT          NOT NULL DEFAULT 300 COMMENT '轮询间隔(秒)',
    status_mapping        JSON         NOT NULL COMMENT '平台状态→标准状态映射规则',
    field_mapping         JSON         NOT NULL COMMENT '平台字段→标准字段映射规则',
    is_active             TINYINT(1)   NOT NULL DEFAULT 1 COMMENT '是否启用',
    config                JSON         NULL COMMENT '平台特定配置(API密钥等,加密存储)',
    
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='平台适配器配置';
```

### 3.5 核心表 — exception_orders（异常订单表）

```sql
CREATE TABLE exception_orders (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    order_id              BIGINT       NOT NULL COMMENT '订单ID',
    exception_type        VARCHAR(32)  NOT NULL COMMENT '异常类型：NO_TRACKING_7D/NO_TRACKING_15D/NOT_DELIVERED_15D/FROZEN/PRESALE_EXPIRED/DEFECTIVE',
    sla_level             TINYINT      NOT NULL COMMENT 'SLA等级：1=P3,2=P2,3=P1',
    status                VARCHAR(16)  NOT NULL DEFAULT 'OPEN' COMMENT '异常状态：OPEN/PROCESSING/RESOLVED/CLOSED',
    recommended_action    VARCHAR(64)  NULL COMMENT '推荐处理方案',
    assigned_to           VARCHAR(64)  NULL COMMENT '处理人',
    resolved_at           DATETIME     NULL COMMENT '解决时间',
    resolve_action        VARCHAR(256) NULL COMMENT '解决操作',
    resolve_remark         VARCHAR(512) NULL COMMENT '解决备注',
    
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    UNIQUE INDEX idx_order_exception (order_id, exception_type),
    INDEX idx_exception_type (exception_type),
    INDEX idx_sla_level (sla_level),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='异常订单表';
```

### 3.6 核心表 — shops（店铺表）

```sql
CREATE TABLE shops (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    shop_name             VARCHAR(128) NOT NULL COMMENT '店铺名称',
    platform              VARCHAR(32)  NOT NULL COMMENT '所属平台',
    shop_code             VARCHAR(64)  NOT NULL UNIQUE COMMENT '店铺编码',
    is_active             TINYINT(1)   NOT NULL DEFAULT 1,
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='店铺表';
```

### 3.7 核心表 — warehouses（仓库表）

```sql
CREATE TABLE warehouses (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    warehouse_name        VARCHAR(128) NOT NULL COMMENT '仓库名称',
    warehouse_code        VARCHAR(64)  NOT NULL UNIQUE COMMENT '仓库编码',
    country               VARCHAR(64)  NOT NULL COMMENT '所在国家',
    state                 VARCHAR(64)  NULL COMMENT '所在州',
    city                  VARCHAR(128) NULL COMMENT '所在城市',
    is_active             TINYINT(1)   NOT NULL DEFAULT 1,
    wms_endpoint          VARCHAR(512) NULL COMMENT 'WMS接口地址',
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='仓库表';
```

### 3.8 核心表 — roles / permissions（权限相关）

```sql
CREATE TABLE roles (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    role_name             VARCHAR(64)  NOT NULL UNIQUE COMMENT '角色名称',
    role_code             VARCHAR(64)  NOT NULL UNIQUE COMMENT '角色编码：admin/ops_manager/ops_staff/warehouse_staff/cs_staff/finance_staff',
    description           VARCHAR(256) NULL COMMENT '角色描述',
    is_active             TINYINT(1)   NOT NULL DEFAULT 1,
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色表';

CREATE TABLE permissions (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    permission_code       VARCHAR(128) NOT NULL UNIQUE COMMENT '权限编码：order:view/order:cancel/order:merge/...',
    permission_name       VARCHAR(128) NOT NULL COMMENT '权限名称',
    resource_type         VARCHAR(32)  NOT NULL COMMENT '资源类型：ORDER/EXCEPTION/REPORT/CONFIG',
    action                VARCHAR(32)  NOT NULL COMMENT '操作类型：VIEW/CREATE/UPDATE/DELETE/EXPORT',
    description           VARCHAR(256) NULL,
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='权限表';

CREATE TABLE role_permissions (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    role_id               BIGINT       NOT NULL COMMENT '角色ID',
    permission_id         BIGINT       NOT NULL COMMENT '权限ID',
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE INDEX idx_role_perm (role_id, permission_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色-权限关联表';

CREATE TABLE user_shop_access (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id               BIGINT       NOT NULL COMMENT '用户ID',
    shop_id               BIGINT       NOT NULL COMMENT '可访问店铺ID',
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE INDEX idx_user_shop (user_id, shop_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户-店铺数据权限表';

CREATE TABLE user_warehouse_access (
    id                    BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id               BIGINT       NOT NULL COMMENT '用户ID',
    warehouse_id          BIGINT       NOT NULL COMMENT '可访问仓库ID',
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE INDEX idx_user_warehouse (user_id, warehouse_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户-仓库数据权限表';
```

---

## 4. 统一数据模型

### 4.1 标准字段（所有平台共用）

| 字段分类 | 字段名 | 类型 | 必填 | 说明 |
|---------|--------|------|------|------|
| 标识 | order_no | String(64) | 是 | OMS 内部订单号，格式 `OMS{yyMMdd}{6位序列号}` |
| 标识 | platform | String(32) | 是 | 平台枚举值 |
| 标识 | platform_order_no | String(128) | 是 | 平台原始订单号 |
| 标识 | shop_id | Long | 是 | 店铺 ID |
| 买家 | buyer_name | String(256) | 否 | 买家姓名 |
| 买家 | buyer_email | String(256) | 否 | 买家邮箱 |
| 买家 | buyer_phone | String(64) | 否 | 买家电话 |
| 金额 | currency | String(8) | 是 | 币种，默认 USD |
| 金额 | order_amount | Decimal(12,2) | 是 | 订单总金额 |
| 金额 | shipping_fee | Decimal(12,2) | 是 | 运费 |
| 金额 | tax_amount | Decimal(12,2) | 是 | 税费 |
| 地址 | shipping_country | String(64) | 否 | 收货国家 |
| 地址 | shipping_state | String(64) | 否 | 收货州/省 |
| 地址 | shipping_city | String(128) | 否 | 收货城市 |
| 地址 | shipping_address1 | String(512) | 否 | 收货地址 1 |
| 地址 | shipping_address2 | String(512) | 否 | 收货地址 2 |
| 地址 | shipping_zip | String(32) | 否 | 邮编 |
| 状态 | order_status | String(32) | 是 | OMS 标准状态枚举 |
| 状态 | platform_status | String(64) | 否 | 平台原始状态 |
| 时间 | platform_created_at | DateTime | 否 | 平台下单时间 |
| 时间 | pulled_at | DateTime | 否 | 拉取时间 |
| 物流 | tracking_number | String(128) | 否 | 物流跟踪号 |
| 物流 | carrier_code | String(32) | 否 | 承运商代码 |

### 4.2 平台差异扩展字段映射（ext_fields JSON）

| 平台 | 扩展字段 | JSON 路径 | 说明 |
|------|---------|----------|------|
| Amazon | BuyerCustomizedInfo | `ext_fields.amazon.customization_raw` | 定制信息原始 XML/JSON |
| Amazon | AmazonOrderId | `ext_fields.amazon.amazon_order_id` | Amazon 订单 ID |
| Amazon | OrderType | `ext_fields.amazon.order_type` | 订单类型：StandardOrder/Preorder/... |
| Amazon | IsBusinessOrder | `ext_fields.amazon.is_business_order` | 是否 B2B 订单 |
| TEMU | 预售标记 | `ext_fields.temu.is_presale` | 是否预售订单 |
| TEMU | 预计发货时间 | `ext_fields.temu.expected_ship_date` | 预售预计发货日 |
| Walmart | shippingProgramType | `ext_fields.walmart.shipping_program_type` | TWO_DAY= W+ |
| Walmart | shipNode.type | `ext_fields.walmart.ship_node_type` | SellerFulfilled= W+ |
| TikTok | 包裹类型 | `ext_fields.tiktok.package_type` | TikTok 包裹分类 |
| Wayfair | PO 号 | `ext_fields.wayfair.po_number` | Wayfair 采购单号 |
| HomeDepot | 订单类型 | `ext_fields.homedepot.order_type` | HD 订单类型 |
| Target | Partners 订单标识 | `ext_fields.target.is_partners` | Target+ 标识 |
| SHEIN | 订单标签 | `ext_fields.shein.order_tag` | SHEIN 内部标签 |
| Kohl's | 退货关联 ID | `ext_fields.kohls.return_id` | Mirakl 退货 ID |
| Lowes | 发货指令 | `ext_fields.lowes.ship_instruction` | Lowes 发货指令 |

### 4.3 去重策略

- **唯一键**：`platform` + `platform_order_no` 联合唯一
- **幂等处理**：同订单重复拉取时，按 `updated_at` 判断是否更新（平台数据有变更才覆盖）

---

## 5. 状态机规格

### 5.1 OMS 标准状态枚举

| 状态码 | 中文名 | 说明 |
|--------|--------|------|
| PENDING_PULL | 待拉取 | 平台有新订单但未拉取到 OMS |
| PENDING_REVIEW | 待审核 | 已入库，等待运营审核 |
| REVIEW_PASSED | 审核通过 | 审核通过，等待分配仓库 |
| REVIEW_REJECTED | 审核拒绝 | 审核不通过，订单取消 |
| WAREHOUSE_ASSIGNED | 已分配仓库 | 已指定发货仓库 |
| WMS_PROCESSING | 仓库处理中 | 已推送 WMS，仓库作业中 |
| SHIPPED | 已出库 | 仓库已发货出库 |
| IN_TRANSIT | 运输中 | 物流在途 |
| DELIVERED | 已签收 | 买家已签收 |
| EXCEPTION | 异常 | 订单标记异常 |
| CANCELLED | 已取消 | 订单已取消 |

### 5.2 状态转换矩阵（MVP 硬编码版，P1 阶段开放配置）

```
                  ┌──────────────┐
                  │ PENDING_PULL │
                  └──────┬───────┘
                         │ 自动拉取
                  ┌──────▼───────┐
           ┌──────│ PENDING_REVIEW│──────┐
           │      └──────┬───────┘      │ 审核拒绝
           │ 审核通过        │              │
    ┌──────▼──────┐  ┌────▼─────┐   ┌────▼──────┐
    │REVIEW_PASSED│  │ (并行处理) │   │REVIEW_    │
    └──────┬──────┘  │          │   │REJECTED   │
           │         │          │   └───────────┘
    ┌──────▼──────────▼──┐
    │ WAREHOUSE_ASSIGNED │← 自动/手动分配仓库
    └──────┬─────────────┘
           │ 推送 WMS
    ┌──────▼───────┐
    │WMS_PROCESSING│← WMS 作业中
    └──────┬──┬────┘
           │  │ 问题件
  正常出库  │  └──────► EXCEPTION
    ┌──────▼──────┐
    │   SHIPPED   │
    └──────┬──────┘
           │ 物流在途
    ┌──────▼──────┐
    │ IN_TRANSIT  │
    └──────┬──┬───┘
           │  │ 异常签收
  正常签收  │  └──────► EXCEPTION
    ┌──────▼──────┐
    │  DELIVERED  │
    └─────────────┘
```

### 5.3 状态转换规则表

| 源状态 | 目标状态 | 触发方式 | 前置条件 | 允许角色 |
|--------|---------|---------|---------|---------|
| PENDING_PULL | PENDING_REVIEW | 自动（拉取引擎完成） | 平台订单拉取成功 | SYSTEM |
| PENDING_REVIEW | REVIEW_PASSED | 手动 | 订单信息完整 | ops_staff, ops_manager |
| PENDING_REVIEW | REVIEW_REJECTED | 手动 | — | ops_staff, ops_manager |
| PENDING_REVIEW | CANCELLED | 手动 | 平台订单已取消 | ops_staff |
| REVIEW_PASSED | WAREHOUSE_ASSIGNED | 自动/手动 | 有可用仓库+库存 | SYSTEM, ops_staff |
| WAREHOUSE_ASSIGNED | WMS_PROCESSING | 自动 | WMS 推送成功 | SYSTEM |
| WAREHOUSE_ASSIGNED | PENDING_REVIEW | 手动 | 仅主管可退回 | ops_manager |
| WMS_PROCESSING | SHIPPED | WMS 回调 | WMS 出库确认 | SYSTEM |
| WMS_PROCESSING | EXCEPTION | 自动/手动 | 问题件上报 | SYSTEM, warehouse_staff |
| SHIPPED | IN_TRANSIT | 自动 | 物流轨迹更新 | SYSTEM |
| IN_TRANSIT | DELIVERED | 自动 | 物流签收确认 | SYSTEM |
| IN_TRANSIT | EXCEPTION | 自动/手动 | 异常签收/破损 | SYSTEM, ops_staff |
| EXCEPTION | WMS_PROCESSING | 手动 | 问题件修复后恢复 | ops_staff |
| EXCEPTION | CANCELLED | 手动 | 无法修复，取消订单 | ops_manager |
| 任意状态 | CANCELLED | 手动/自动 | 平台取消通知到达 | SYSTEM, ops_staff(仅待审核) |

### 5.4 13 平台状态映射规则

| 平台 | 平台原始状态 | → OMS 标准状态 | 映射类型 |
|------|------------|---------------|---------|
| Amazon | Pending | PENDING_REVIEW | 一对一 |
| Amazon | Unshipped | PENDING_REVIEW | 一对一 |
| Amazon | PartiallyShipped | WMS_PROCESSING | 一对一 |
| Amazon | Shipped | SHIPPED | 一对一 |
| Amazon | Cancelled | CANCELLED | 一对一 |
| Amazon | Unfulfillable | EXCEPTION | 一对一 |
| TEMU | 待发货 | PENDING_REVIEW | 一对一 |
| TEMU | 已发货 | SHIPPED | 一对一 |
| TEMU | 已签收 | DELIVERED | 一对一 |
| TEMU | 已取消 | CANCELLED | 一对一 |
| Walmart | Created | PENDING_REVIEW | 一对一 |
| Walmart | Shipped | SHIPPED | 一对一 |
| Walmart | Delivered | DELIVERED | 一对一 |
| Walmart | Cancelled | CANCELLED | 一对一 |
| TikTok | AWAITING_SHIPMENT | PENDING_REVIEW | 一对一 |
| TikTok | SHIPPED | SHIPPED | 一对一 |
| TikTok | DELIVERED | DELIVERED | 一对一 |
| Wayfair | Open | PENDING_REVIEW | 一对一 |
| Wayfair | Shipped | SHIPPED | 一对一 |
| HomeDepot | NEW | PENDING_REVIEW | 一对一 |
| HomeDepot | SHIPPED | SHIPPED | 一对一 |
| Target | NEW | PENDING_REVIEW | 一对一 |
| Target | SHIPPED | SHIPPED | 一对一 |
| SHEIN | 未发货 | PENDING_REVIEW | 一对一 |
| SHEIN | 已发货 | SHIPPED | 一对一 |
| Kohl's | New | PENDING_REVIEW | 一对一 |
| Kohl's | Shipped | SHIPPED | 一对一 |
| Lowes | New | PENDING_REVIEW | 一对一 |
| Lowes | Shipped | SHIPPED | 一对一 |
| eBay | Active | PENDING_REVIEW | 一对一 |
| eBay | Completed | DELIVERED | 一对一 |

> ⚠️ 上述映射为 MVP 初版，需在 M0 阶段由技术团队逐平台核实 API 文档中的完整状态枚举值后修正。未覆盖的状态默认映射为 EXCEPTION，触发人工审核。

---

## 6. 平台适配器规格

### 6.1 平台接入策略

| 平台 | 接入模式 | 拉取方式 | Webhook | 优先级 | Sprint |
|------|---------|---------|---------|--------|--------|
| Amazon | API | SP-API Orders | ✅ 通知 | 首批 | S3 |
| SHEIN | API | Open API | ✅ 通知 | 首批 | S3 |
| TEMU | API | Open API | ✅ 通知 | 首批 | S3 |
| Walmart | API | Walmart API | ❌ 轮询 | 首批 | S3 |
| eBay | API | eBay API | ✅ 通知 | 首批 | S3 |
| TikTok | API | TikTok Shop API | ✅ 通知 | 二批 | S5 |
| Wayfair | API | Wayfair API | ❌ 轮询 | 二批 | S5 |
| HomeDepot | API | Mirakl API | ❌ 轮询 | 二批 | S5 |
| Target | API | Target API | ❌ 轮询 | 二批 | S5 |
| Kohl's | API | Mirakl MMP API | ❌ 轮询 | 二批 | S5 |
| Lowes | API | Mirakl API | ❌ 轮询 | 二批 | S5 |
| Shopify | 待确认 | 待确认 | 待确认 | 二批 | S5 |
| WooCommerce | 模拟/Excel | 人工录入 | ❌ | 二批 | S5 |

### 6.2 适配器接口规范

每个平台适配器必须实现以下统一接口：

```typescript
interface PlatformAdapter {
  /** 平台标识 */
  platformCode: string;
  
  /** 拉取订单列表 */
  fetchOrders(params: FetchOrdersParams): Promise<PaginatedResult<RawOrder>>;
  
  /** 拉取单笔订单详情 */
  fetchOrderDetail(platformOrderNo: string): Promise<RawOrder>;
  
  /** 平台原始数据 → 统一数据模型 */
  normalizeOrder(rawOrder: RawOrder): NormalizedOrder;
  
  /** 平台原始状态 → 标准状态映射 */
  mapStatus(platformStatus: string): OrderStatus;
  
  /** 标记发货（向平台回传物流信息） */
  markShipped(params: MarkShippedParams): Promise<MarkShippedResult>;
  
  /** 确认取消 */
  acknowledgeCancel(platformOrderNo: string): Promise<void>;
  
  /** 健康检查 */
  healthCheck(): Promise<boolean>;
}
```

### 6.3 拉取策略

- **Webhook 优先**：平台支持 Webhook 时，以推送为主、5 分钟轮询兜底
- **纯轮询**：不支持 Webhook 的平台，默认 5 分钟轮询（可通过 `platform_adapters.pull_interval_sec` 配置）
- **失败重试**：指数退避重试 3 次（1s → 2s → 4s），超过 3 次进入异常队列
- **限流保护**：每个适配器维护令牌桶，按 `api_rate_limit` 配额控制调用频率

---

## 7. API 接口清单

### 7.1 订单管理 API

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/api/v1/orders` | 订单列表（分页+多维筛选） | order:view |
| GET | `/api/v1/orders/{id}` | 订单详情（含 items + status_logs） | order:view |
| GET | `/api/v1/orders/search` | 多维度搜索（订单号/SKU/买家/物流号） | order:view |
| POST | `/api/v1/orders/{id}/review` | 审核订单（通过/拒绝） | order:review |
| POST | `/api/v1/orders/{id}/cancel` | 取消订单 | order:cancel |
| POST | `/api/v1/orders/{id}/assign-warehouse` | 分配仓库 | order:assign_warehouse |
| POST | `/api/v1/orders/push-to-wms` | 批量推送 WMS | order:push_wms |
| POST | `/api/v1/orders/merge` | 合并订单 | order:merge |
| POST | `/api/v1/orders/{id}/split` | 拆分订单 | order:split |
| GET | `/api/v1/orders/{id}/timeline` | 订单全链路时间线 | order:view |
| GET | `/api/v1/orders/{id}/tracking` | 物流轨迹查询 | order:view |
| POST | `/api/v1/orders/{id}/mark-shipped` | 标记发货（回传平台） | order:mark_shipped |
| POST | `/api/v1/orders/sync` | 手动触发平台订单同步 | order:sync |
| GET | `/api/v1/orders/export` | 导出订单 | order:export |

### 7.2 异常管理 API

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/api/v1/exceptions` | 异常订单列表（分页+筛选） | exception:view |
| GET | `/api/v1/exceptions/{id}` | 异常详情 | exception:view |
| POST | `/api/v1/exceptions/batch-process` | 批量处理异常 | exception:batch_process |
| POST | `/api/v1/exceptions/{id}/resolve` | 单条解决异常 | exception:resolve |
| GET | `/api/v1/exceptions/statistics` | 异常统计（按类型/平台/等级） | exception:view |

### 7.3 WMS 对接 API

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/api/v1/wms/push-order` | 推送订单到 WMS | order:push_wms |
| POST | `/api/v1/wms/callback/status` | WMS 状态回调接口 | SYSTEM（内部调用） |
| POST | `/api/v1/wms/cancel-intercept` | 取消拦截请求 | order:cancel |
| GET | `/api/v1/wms/sync-status` | 查询 WMS 同步状态 | order:view |

### 7.4 权限管理 API

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/api/v1/roles` | 角色列表 | role:view |
| POST | `/api/v1/roles` | 创建角色 | role:manage |
| PUT | `/api/v1/roles/{id}` | 更新角色权限 | role:manage |
| GET | `/api/v1/permissions` | 权限列表 | permission:view |
| GET | `/api/v1/users/{id}/shops` | 用户可访问店铺 | user:manage |
| PUT | `/api/v1/users/{id}/shops` | 设置用户店铺权限 | user:manage |
| GET | `/api/v1/users/{id}/warehouses` | 用户可访问仓库 | user:manage |
| PUT | `/api/v1/users/{id}/warehouses` | 设置用户仓库权限 | user:manage |

### 7.5 配置管理 API

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/api/v1/config/platforms` | 平台适配器配置列表 | config:view |
| PUT | `/api/v1/config/platforms/{platform}` | 更新平台配置 | config:manage |
| GET | `/api/v1/config/status-mapping` | 状态映射规则 | config:view |
| PUT | `/api/v1/config/status-mapping/{platform}` | 更新状态映射 | config:manage |
| GET | `/api/v1/config/sla-rules` | SLA 升级规则 | config:view |
| PUT | `/api/v1/config/sla-rules` | 更新 SLA 规则 | config:manage |
| GET | `/api/v1/config/warehouse-allocation` | 仓库分配规则 | config:view |
| PUT | `/api/v1/config/warehouse-allocation` | 更新仓库分配规则 | config:manage |

### 7.6 数据看板 API

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/api/v1/dashboards/fulfillment` | 订单履约全景 | dashboard:view |
| GET | `/api/v1/dashboards/flow-health` | 订单流转健康度 | dashboard:view |
| GET | `/api/v1/dashboards/exception-center` | 异常预警中心 | dashboard:view |
| GET | `/api/v1/dashboards/warehouse-efficiency` | 仓库协作效能 | dashboard:view |
| GET | `/api/v1/dashboards/behavior-analysis` | 操作行为分析 | dashboard:view |

---

## 8. 页面与字段规格

### 8.1 页面清单

| 页面 | 路由 | 优先级 | 角色 |
|------|------|--------|------|
| 订单列表 | `/orders` | P0 | 全部 |
| 订单详情 | `/orders/:id` | P0 | 全部 |
| 订单审核 | `/orders/review` | P0 | ops_staff, ops_manager |
| 异常工作台 | `/exceptions` | P1 | ops_staff, ops_manager |
| 仓库分配 | `/orders/assign` | P0 | ops_staff |
| 权限管理 | `/settings/permissions` | P1 | admin |
| 数据看板 | `/dashboard` | P1 | ops_manager, admin |
| 平台配置 | `/settings/platforms` | P0 | admin |
| SLA 规则配置 | `/settings/sla` | P0 | admin |
| 定制订单 | `/orders/customized` | P2 | ops_staff |

### 8.2 订单列表页字段规格

| 列名 | 字段 | 宽度 | 可排序 | 可筛选 | 说明 |
|------|------|------|--------|--------|------|
| ☐ | — | 40px | — | — | 批量选择 |
| OMS 订单号 | order_no | 140px | ✅ | — | 点击进入详情 |
| 平台 | platform | 80px | — | ✅ 下拉 | 平台图标+名称 |
| 平台订单号 | platform_order_no | 140px | ✅ | ✅ 输入 | — |
| 店铺 | shop_name | 100px | — | ✅ 下拉 | — |
| 买家 | buyer_name | 120px | — | ✅ 输入 | — |
| 金额 | order_amount | 100px | ✅ | ✅ 范围 | 含币种符号 |
| 状态 | order_status | 100px | — | ✅ 下拉 | 色标+文字 |
| SLA | sla_level | 60px | — | ✅ 下拉 | P1=红, P2=橙, P3=黄, 正常=绿 |
| 仓库 | warehouse_name | 100px | — | ✅ 下拉 | — |
| 物流号 | tracking_number | 140px | — | ✅ 输入 | 点击查轨迹 |
| 定制 | is_customized | 60px | — | ✅ | 标签式展示 |
| 下单时间 | platform_created_at | 140px | ✅ | ✅ 日期范围 | — |
| 操作 | — | 120px | — | — | 按状态动态显隐 |

**默认排序**：`platform_created_at DESC`  
**默认筛选**：`order_status = PENDING_REVIEW`（新用户进来看待审核）

### 8.3 订单详情页区段

| 区段 | 内容 | 说明 |
|------|------|------|
| 基本信息卡 | 订单号、平台、店铺、状态、SLA、金额 | 顶部固定 |
| 买家信息卡 | 姓名、邮箱、电话、收货地址 | 可折叠 |
| 商品明细 | SKU、名称、数量、单价、定制信息 | 表格 |
| 状态时间线 | 纵向时间线：每个状态节点+时间戳+操作人 | 实时更新 |
| 物流轨迹 | 物流商+跟踪号+轨迹节点 | 可折叠 |
| 操作日志 | 所有操作记录（含批量操作） | 可折叠 |
| 操作区 | 根据当前状态动态渲染的操作按钮 | 底部固定 |

### 8.4 异常工作台页字段规格

| 列名 | 字段 | 宽度 | 可排序 | 可筛选 | 说明 |
|------|------|------|--------|--------|------|
| ☐ | — | 40px | — | — | 批量选择 |
| 异常类型 | exception_type | 120px | — | ✅ 下拉 | 中文名+图标 |
| SLA 等级 | sla_level | 80px | — | ✅ 下拉 | P1/P2/P3 色标 |
| SLA 倒计时 | sla_deadline | 100px | ✅ | — | 倒计时显示 |
| OMS 订单号 | order_no | 140px | ✅ | ✅ 输入 | — |
| 平台 | platform | 80px | — | ✅ 下拉 | — |
| 推荐方案 | recommended_action | 120px | — | — | 可点击执行 |
| 状态 | status | 80px | — | ✅ 下拉 | OPEN/PROCESSING/RESOLVED |
| 处理人 | assigned_to | 80px | — | ✅ 下拉 | — |
| 创建时间 | created_at | 140px | ✅ | ✅ 日期范围 | — |

**底部操作栏**：批量选择后显示「批量处理」按钮，弹出方案选择弹窗

---

## 9. 需求明细（含验收标准）

### P0-01：多平台订单统一拉取引擎

**描述**：对接 13 个跨境电商平台，将订单数据统一拉取到 OMS 系统。

**验收标准（Given/When/Then）**：

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 13 个平台均有新订单 | 系统按配置间隔定时拉取 | 所有订单在 5 分钟内出现在统一订单列表，同步延迟 P99 < 30s |
| 2 | 平台 API 返回错误 | 拉取失败 | 指数退避重试 3 次（1s→2s→4s），3 次失败后进入异常队列 |
| 3 | 平台推送 Webhook 通知 | 收到新订单通知 | 立即拉取该订单，延迟 < 10s |
| 4 | 同一订单被重复拉取 | 二次拉取同订单 | 幂等处理：无变更则跳过，有变更则更新 |
| 5 | 新增一个平台 | 管理员在平台配置页新增适配器 | 新平台订单可在 5 分钟内正常拉取（需先开发适配器代码） |

**性能要求**：
- 单平台拉取 QPS ≥ 10
- 13 平台并行拉取总耗时 P99 < 5 分钟
- 单日可处理订单量 ≥ 50 万

---

### P0-02：统一订单数据模型

**描述**：设计并实现跨平台统一的订单数据模型，公共字段标准化存储，差异字段 JSON 扩展存储。

**验收标准**：

| # | Given | When | Then |
|---|-------|------|------|
| 1 | Amazon 订单含 BuyerCustomizedInfo 字段 | 订单入库 | 公共字段映射到标准模型，定制信息存入 ext_fields.amazon.customization_raw |
| 2 | TEMU 订单含预售标记 | 订单入库 | 预售标记存入 ext_fields.temu.is_presale，标准字段正常映射 |
| 3 | 任意平台订单入库 | 字段映射完成 | 字段映射准确率 ≥ 99.5% |
| 4 | 未知平台字段 | 映射规则未覆盖 | 存入 ext_fields._unmapped，不丢数据 |

---

### P0-03：平台状态→标准状态自动映射

**描述**：将各平台原始订单状态自动映射为 OMS 标准状态。

**验收标准**：

| # | Given | When | Then |
|---|-------|------|------|
| 1 | Amazon 订单状态变为 "Shipped" | 状态变更推送到达 | 自动映射为 SHIPPED，映射准确率 ≥ 99.5% |
| 2 | 平台状态映射规则更新 | 管理员修改映射配置 | 新映射规则 5 分钟内生效，无需重启 |
| 3 | 遇到未知平台状态 | 映射规则无匹配 | 默认映射为 EXCEPTION，触发人工审核 |

---

### P0-05：OMS↔WMS 状态双向同步

**描述**：OMS 推送订单到 WMS 后，WMS 作业状态变更自动同步回 OMS；OMS 订单取消时自动拦截 WMS 未出库订单。

**验收标准**：

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 订单已推送至 WMS | WMS 状态从"拣货"变为"打包" | OMS 订单状态 5 秒内同步更新为 WMS_PROCESSING |
| 2 | WMS 出库完成 | WMS 回调出库确认 | OMS 订单状态更新为 SHIPPED，记录 shipped_at |
| 3 | OMS 订单被取消 | WMS 订单尚未出库 | 取消拦截成功推送，拦截成功率 ≥ 95% |
| 4 | WMS 回调接口不可用 | 同步失败 | 自动降级为轮询模式（5 分钟间隔），并发送告警 |

**WMS 回调接口规范**：
```
POST /api/v1/wms/callback/status
Content-Type: application/json

{
  "warehouse_code": "US-CA-01",
  "order_no": "OMS260603000001",
  "status": "SHIPPED",
  "tracking_number": "1Z999AA10123456784",
  "carrier_code": "UPS",
  "shipped_at": "2026-06-03T10:30:00Z",
  "items": [
    {"sku": "SKU-001", "quantity": 2}
  ]
}
```

---

### P0-06：多维度订单查询

**描述**：支持按订单号、SKU、买家信息、物流单号、平台订单号等多维度快速查询。

**验收标准**：

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 客服输入 OMS 订单号 | 点击查询 | 1 秒内返回匹配结果 |
| 2 | 客服输入平台订单号 | 点击查询 | 1 秒内返回匹配结果（跨平台搜索） |
| 3 | 客服输入买家姓名 | 点击查询 | 1 秒内返回该买家所有关联订单 |
| 4 | 客服输入物流跟踪号 | 点击查询 | 1 秒内返回对应订单+物流轨迹 |
| 5 | 客服输入 SKU | 点击查询 | 返回包含该 SKU 的所有订单 |

**搜索接口参数**：
```json
GET /api/v1/orders/search?q={keyword}&type={order_no|platform_order_no|sku|buyer|tracking}&platform={platform}&status={status}&page=1&size=20
```

---

### P0-07：订单审核与合并拆分

**描述**：运营审核订单后，支持同买家多笔订单合并发货、按仓库自动拆分。

**验收标准**：

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 同买家、同收货地址的多笔待审核订单 | 运营选择合并 | 合并为一个发货单，保留原始订单关联 |
| 2 | 合并后订单含不同仓库的 SKU | 系统按仓库拆分 | 自动拆分为多个子发货单，每个子单对应一个仓库 |
| 3 | 运营手动拆分订单 | 选择拆分方式 | 按行项目或按仓库拆分，拆分后各子单独立流转 |
| 4 | 合并后的订单 | 运营取消合并 | 恢复为原始独立订单 |

**MVP 合并规则（MVP 阶段硬编码，P1 可配置）**：
- 同买家 + 同收货地址 + 同平台 + 下单时间 ≤ 24 小时 → 自动提示合并
- 合并不自动执行，需运营确认

---

### P0-08：仓库智能分配

**描述**：根据 SKU 库存、仓库距离、成本等规则自动分配发货仓库。

**验收标准**：

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 订单含 3 个 SKU | 系统自动分配 | 优先匹配有全部库存的最近仓库 |
| 2 | 无单仓有全部库存 | 系统自动分配 | 支持跨仓拆分，每个子单分配最优仓库 |
| 3 | 管理员修改分配规则 | 规则保存 | 新规则立即生效，已有分配不受影响 |

**分配策略（可配置优先级）**：
1. **库存优先**：有全部库存的仓库优先 → 最近仓库优先
2. **距离优先**：距离收货地最近的仓库优先 → 有库存的仓库
3. **成本优先**：仓储+物流综合成本最低的仓库优先

---

### P0-11：SLA 自动升级规则 ⬆️（从 P1 升级）

**描述**：对异常订单建立 SLA 倒计时与自动升级机制，确保异常不被遗漏。

**验收标准**：

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 订单发货后 7 天无物流信息 | SLA 扫描任务执行 | 自动标记为 P3 异常，站内提示运营 |
| 2 | P3 异常 7 天内未解决 | SLA 升级任务执行 | 升级为 P2，发送邮件通知运营 |
| 3 | 订单发货后 15 天未送达 | SLA 扫描任务执行 | 升级为 P1，自动创建物流工单 + 短信通知运营主管 |
| 4 | 管理员修改 SLA 规则 | 规则保存 | 新规则立即生效 |

**SLA 升级规则配置项**：

| 规则 | 触发条件 | 升级等级 | 通知方式 | 自动动作 |
|------|---------|---------|---------|---------|
| 规则 1 | 发货后 7 天无物流轨迹 | P3 | 站内提示 | — |
| 规则 2 | 发货后 15 天无物流轨迹 | P2 | 站内提示 + 邮件 | — |
| 规则 3 | 发货后 15 天未签收 | P1 | 站内提示 + 邮件 + 短信 | 自动创建物流工单 |
| 规则 4 | P2 异常 48 小时未处理 | P1 | 站内提示 + 短信 | 通知运营主管 |

---

### P1-04：可配置订单状态机 ⬇️（从 P0 降级）

**描述**：开放状态机配置能力，运营主管可通过界面自定义状态流转规则。

**MVP 方案**（P0 阶段）：硬编码状态转换矩阵（见第 5.3 节）。

**P1 增强方案**：
- 可视化状态流转编辑器（拖拽配置）
- 自定义状态节点与流转规则
- 流转前置条件表达式编辑
- 流转触发动作配置（如：状态变为 SHIPPED 时自动回传平台）

---

### P1-09：异常订单智能分类

**描述**：系统自动扫描并分类异常订单，推荐处理方案。

**异常类型定义**：

| 异常类型编码 | 中文名 | 识别规则 | 推荐方案 |
|------------|--------|---------|---------|
| NO_TRACKING_7D | 超 7 天未上网 | shipped_at + 7d < now AND tracking 无更新 | 提醒运营联系物流商 |
| NO_TRACKING_15D | 超 15 天未上网 | shipped_at + 15d < now AND tracking 无更新 | 批量查询物流轨迹+标记需跟进 |
| NOT_DELIVERED_15D | 超 15 天未送达 | shipped_at + 15d < now AND status != DELIVERED | 自动创建物流工单+通知主管 |
| FROZEN | 冻结件 | platform_status 含 frozen/hold | 解冻操作/联系平台 |
| PRESALE_EXPIRED | 预售超时 | ext_fields.temu.is_presale=true AND expected_ship_date < now | 联系供应商+更新预计发货时间 |
| DEFECTIVE | 问题件 | WMS 回调 status=DEFECTIVE | 退回/换标/补发 |

---

### P1-10：异常订单批量处理

**描述**：支持同类型异常批量选择并一键执行修复操作。

**批量操作清单**：

| 操作 | 适用异常类型 | 说明 |
|------|------------|------|
| 批量重推 WMS | NO_TRACKING_7D, FROZEN | 重新推送订单到 WMS |
| 批量取消 | NO_TRACKING_15D, FROZEN | 批量取消订单并通知平台 |
| 批量标记跟进 | NO_TRACKING_7D, NO_TRACKING_15D | 标记为已关注，暂停 SLA 升级 |
| 批量创建物流工单 | NOT_DELIVERED_15D | 批量向物流商发起查询工单 |
| 批量解冻 | FROZEN | 批量执行解冻操作 |

---

### P1-12：店铺级数据权限隔离

**描述**：运营仅可见被授权的店铺订单数据，无法查看/操作其他店铺。

**验收标准**：

| # | Given | When | Then |
|---|-------|------|------|
| 1 | 运营 A 仅被授权 Amazon-US 店铺 | 登录系统 | 仅可见该店铺订单数据 |
| 2 | 运营 A 尝试访问 Amazon-UK 店铺订单 | 访问 API | 返回 403 Forbidden |
| 3 | 管理员新增运营 A 的店铺权限 | 权限变更 2 小时内 | 运营 A 可见新增店铺数据 |

---

### P1-13：角色操作权限配置

**描述**：管理员可为不同角色配置可执行的操作权限。

**预置角色与权限矩阵**：

| 操作 | admin | ops_manager | ops_staff | warehouse_staff | cs_staff | finance_staff |
|------|-------|-------------|-----------|----------------|----------|---------------|
| 查看订单 | ✅ | ✅ | ✅(本店铺) | ✅(本仓库) | ✅(本店铺) | ✅(只读) |
| 审核订单 | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| 取消订单 | ✅ | ✅ | ✅(待审核) | ❌ | ❌ | ❌ |
| 合并订单 | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| 拆分订单 | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| 分配仓库 | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| 推送 WMS | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| 标记发货 | ✅ | ✅ | ❌ | ✅(本仓库) | ❌ | ❌ |
| 处理异常 | ✅ | ✅ | ✅(P3/P2) | ✅(本仓库) | ❌ | ❌ |
| 批量操作 | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| 导出数据 | ✅ | ✅ | ✅(本店铺) | ❌ | ✅(本店铺) | ✅ |
| 管理权限 | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| 配置系统 | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |

---

### P1-14：操作按钮条件逻辑联动

**描述**：根据订单当前状态动态显隐/启用/禁用操作按钮。

**按钮状态规则**：

| 按钮 | 可见状态 | 可点击条件 | 灰置提示 |
|------|---------|-----------|---------|
| 审核 | PENDING_REVIEW | — | — |
| 取消 | PENDING_REVIEW, PENDING_PULL | 订单未推 WMS | "已推 WMS 订单不可取消，请先拦截" |
| 合并 | PENDING_REVIEW | 同买家同地址订单 ≥ 2 | "无可合并的订单" |
| 拆分 | WAREHOUSE_ASSIGNED | 订单行项目 ≥ 2 | "单行项订单无需拆分" |
| 分配仓库 | REVIEW_PASSED | 有可用仓库 | "无可用仓库" |
| 推送 WMS | WAREHOUSE_ASSIGNED | WMS 连接正常 | "WMS 连接异常" |
| 标记发货 | WMS_PROCESSING | 本仓库订单 | — |
| 处理异常 | EXCEPTION | 异常未解决 | — |

---

## 10. 异常处理规格

### 10.1 平台 API 异常处理

| 异常场景 | 处理策略 | 告警 |
|---------|---------|------|
| API 调用超时（>30s） | 重试 3 次，指数退避 | 第 3 次失败告警 |
| API 返回 429（限流） | 等待 Retry-After 头后重试 | 连续 3 次 429 告警 |
| API 返回 5xx | 重试 3 次 | 第 3 次失败告警 |
| API 返回 4xx（非 429） | 不重试，记录错误日志 | 首次即告警 |
| API 密钥过期 | 不重试，标记平台不可用 | 立即告警 |
| 响应数据格式变更 | 映射失败，进入异常队列 | 立即告警 |

### 10.2 WMS 同步异常处理

| 异常场景 | 处理策略 | 告警 |
|---------|---------|------|
| WMS 推送失败 | 重试 3 次，失败后进入异常队列 | 第 3 次失败告警 |
| WMS 回调超时（>10s） | 降级为轮询模式 | 降级时告警 |
| WMS 回调数据不匹配 | 记录差异日志，人工确认 | 差异率 > 1% 告警 |
| 取消拦截失败 | 标记为异常，通知运营 | 立即告警 |

### 10.3 状态映射异常

| 异常场景 | 处理策略 |
|---------|---------|
| 未知平台状态 | 默认映射为 EXCEPTION，触发人工审核 |
| 映射规则冲突 | 取最新映射规则，记录冲突日志 |
| 映射后状态回退 | 仅允许定义的回退路径，非法回退拦截 |

---

## 11. 权限模型规格

### 11.1 三维权限模型

```
权限判定 = f(角色操作权限, 店铺数据权限, 仓库数据权限)

角色操作权限 → 能做什么操作（按钮级）
店铺数据权限 → 能看哪些店铺的数据（行级过滤）
仓库数据权限 → 能看哪些仓库的订单（行级过滤）
```

### 11.2 数据过滤实现

- **订单列表**：`WHERE shop_id IN (用户可访问店铺) AND (warehouse_id IN (用户可访问仓库) OR warehouse_id IS NULL)`
- **异常工作台**：基于订单的 shop_id + warehouse_id 同样过滤
- **数据看板**：仅统计用户可见店铺/仓库的数据

---

## 12. 定时任务规格

| 任务 | Cron 表达式 | 说明 | 超时 |
|------|-----------|------|------|
| 平台订单拉取（Webhook 不支持的平台） | `0 */5 * * * *` | 每 5 分钟轮询 | 3 分钟 |
| WMS 状态同步（降级轮询模式） | `0 */5 * * * *` | 每 5 分钟轮询 | 3 分钟 |
| SLA 异常扫描 | `0 */10 * * * *` | 每 10 分钟扫描 | 5 分钟 |
| SLA 自动升级 | `0 0 * * * *` | 每小时检查升级 | 10 分钟 |
| 订单超时自动取消 | `0 */30 * * * *` | 每 30 分钟检查 | 5 分钟 |
| 数据看板指标刷新 | `0 */5 * * * *` | 每 5 分钟刷新 | 2 分钟 |
| 平台 API 健康检查 | `0 */15 * * * *` | 每 15 分钟探测 | 30 秒 |

---

## 13. 错误码定义

### 13.1 系统级错误码（1xxxx）

| 错误码 | HTTP 状态 | 说明 |
|--------|----------|------|
| 10001 | 500 | 系统内部错误 |
| 10002 | 503 | 服务暂不可用 |
| 10003 | 429 | 请求过于频繁 |

### 13.2 订单模块错误码（2xxxx）

| 错误码 | HTTP 状态 | 说明 |
|--------|----------|------|
| 20001 | 404 | 订单不存在 |
| 20002 | 409 | 订单状态不允许此操作 |
| 20003 | 409 | 订单已存在（重复拉取） |
| 20004 | 400 | 订单数据校验失败 |
| 20005 | 409 | 订单已被其他人操作（乐观锁冲突） |
| 20006 | 400 | 合并条件不满足 |
| 20007 | 400 | 拆分条件不满足 |
| 20008 | 409 | 仓库分配失败（无库存/无可用仓库） |
| 20009 | 409 | WMS 推送失败 |
| 20010 | 409 | 取消拦截失败（已出库） |

### 13.3 平台对接错误码（3xxxx）

| 错误码 | HTTP 状态 | 说明 |
|--------|----------|------|
| 30001 | 502 | 平台 API 不可用 |
| 30002 | 401 | 平台 API 密钥过期 |
| 30003 | 429 | 平台 API 限流 |
| 30004 | 502 | 平台 API 响应超时 |
| 30005 | 500 | 平台状态映射失败（未知状态） |
| 30006 | 500 | 平台数据解析失败 |

### 13.4 权限模块错误码（4xxxx）

| 错误码 | HTTP 状态 | 说明 |
|--------|----------|------|
| 40001 | 403 | 无操作权限 |
| 40002 | 403 | 无店铺数据权限 |
| 40003 | 403 | 无仓库数据权限 |
| 40004 | 403 | 角色不可操作此按钮 |

### 13.5 WMS 对接错误码（5xxxx）

| 错误码 | HTTP 状态 | 说明 |
|--------|----------|------|
| 50001 | 502 | WMS 推送失败 |
| 50002 | 504 | WMS 回调超时 |
| 50003 | 409 | WMS 数据不匹配 |
| 50004 | 409 | 取消拦截失败 |

---

## 14. 配置项清单

| 配置项 | 所属模块 | 类型 | 默认值 | 说明 |
|--------|---------|------|--------|------|
| pull.interval_sec | 平台拉取 | Int | 300 | 轮询间隔（秒） |
| pull.retry.max_attempts | 平台拉取 | Int | 3 | 失败重试次数 |
| pull.retry.backoff_base_sec | 平台拉取 | Int | 1 | 退避基数（秒） |
| wms.callback.timeout_sec | WMS 同步 | Int | 10 | 回调超时（秒） |
| wms.fallback_polling_enabled | WMS 同步 | Bool | true | 是否启用降级轮询 |
| wms.polling_interval_sec | WMS 同步 | Int | 300 | 降级轮询间隔 |
| wms.cancel_intercept.max_retry | WMS 同步 | Int | 3 | 取消拦截重试次数 |
| sla.scan.interval_min | SLA | Int | 10 | 扫描间隔（分钟） |
| sla.rule.no_tracking_7d.level | SLA | String | P3 | 7 天未上网等级 |
| sla.rule.no_tracking_15d.level | SLA | String | P2 | 15 天未上网等级 |
| sla.rule.not_delivered_15d.level | SLA | String | P1 | 15 天未送达等级 |
| sla.rule.p2_escalation_hours | SLA | Int | 48 | P2→P1 升级时效（小时） |
| order.merge.auto_suggest | 订单合并 | Bool | true | 是否自动提示合并 |
| order.merge.time_window_hours | 订单合并 | Int | 24 | 合并时间窗口（小时） |
| order.auto_assign_warehouse | 仓库分配 | Bool | true | 是否自动分配仓库 |
| order.warehouse_allocation_strategy | 仓库分配 | String | INVENTORY_FIRST | 分配策略：INVENTORY_FIRST/DISTANCE_FIRST/COST_FIRST |
| order.cancel_intercept_check_before_push | 订单取消 | Bool | true | 推 WMS 前检查平台取消状态 |
| order.cancel_check_interval_min | 订单取消 | Int | 5 | 取消检查间隔（分钟） |
| permission.cache_ttl_sec | 权限 | Int | 7200 | 权限缓存 TTL（秒） |

---

## 15. 非功能性需求

| 类别 | 指标 | 目标值 |
|------|------|--------|
| 性能 | 订单列表加载时间 | < 1 秒 |
| 性能 | 订单搜索响应时间 | < 1 秒 |
| 性能 | 订单同步延迟 P99 | < 30 秒 |
| 性能 | WMS 状态同步延迟 | < 5 秒 |
| 性能 | 数据看板加载时间 | < 3 秒 |
| 性能 | 单日可处理订单量 | ≥ 50 万 |
| 可用性 | 系统可用率 | ≥ 99.9% |
| 可用性 | 平台 API 失败降级时间 | < 5 分钟 |
| 安全 | 数据传输 | 全链路 HTTPS/TLS 1.2+ |
| 安全 | API 密钥存储 | AES-256 加密 |
| 安全 | 操作审计 | 100% 操作可追溯 |
| 兼容性 | 浏览器 | Chrome 90+, Edge 90+, Firefox 90+ |
| 国际化 | 时区 | 所有时间字段存 UTC，前端按用户时区显示 |
| 国际化 | 币种 | 支持多币种原始金额存储，汇率转换不在本期 |

---

## 16. 风险与待确认

### 16.1 关键风险

| # | 风险 | 等级 | 缓解措施 |
|---|------|------|---------|
| R1 | 13 平台 API 对接不确定性 | 🔴 | M0 前置验证 Top5，准备模拟+Excel 降级方案 |
| R2 | WMS 回调接口不支持 | 🟠 | 提前与仓库团队确认，备选轮询方案 |
| R3 | 状态映射准确率不达 99.5% | 🟠 | 建立映射测试用例集+灰度比对 |
| R4 | 合并拆分规则边界膨胀 | 🟡 | PRD 阶段明确 MVP 边界 |
| R5 | 与现有监控系统集成的技术债务 | 🟡 | M0 评估复用 vs 重建 |
| R6 | 权限粒度争议导致需求反复 | 🟡 | 提前与业务方确认操作级 vs 字段级 |

### 16.2 待确认问题

| # | 问题 | 影响范围 | 截止时间 |
|---|------|---------|---------|
| 1 | 各平台 API 对接能力与配额限制？ | P0-01 工期 | M0（第 1-3 周） |
| 2 | WMS 回推接口方案（Webhook vs 轮询）？ | P0-05 工期 | M0（第 1-3 周） |
| 3 | 现有监控/规则引擎集成方式（复用 vs 重建）？ | 架构设计 | M0（第 1-3 周） |
| 4 | 权限粒度到字段级还是操作级？ | P1-12/P1-13 工期 | M0（第 2-3 周） |
| 5 | Amazon 定制字段是否有统一标准？ | P2-15 工期 | S12 前 |
| 6 | 合并拆分规则 MVP 边界？ | P0-07 工期 | S2（第 3-4 周） |
| 7 | 跨仓拆分物流费用分摊逻辑？ | P0-08 分配策略 | S3（第 6 周前） |
| 8 | 状态机灵活度与开发成本平衡？ | P1-04 工期 | S10（第 20 周前） |
| 9 | 13 平台中哪些无 API 需用模拟/Excel？ | P0-01 架构方案 | M0 |
| 10 | 5 个北美仓的 WMS 系统是否统一？ | P0-05 对接工作量 | M0 |
| 11 | 日均订单量级与峰值？ | 性能测试基准 | S1 |

---

## 17. Non-goals（本期不做）

| # | 不做 | 原因 |
|---|------|------|
| 1 | 采购管理与供应商管理 | 供应链上游，本期聚焦订单履约 |
| 2 | 广告投放管理 | 不在 OMS 核心链路 |
| 3 | 产品 Listing 管理 | 商品管理模块，与订单正交 |
| 4 | 客服工单系统 | 现有系统独立运行，OMS 仅提供查询 API |
| 5 | WMS 仓库作业系统重建 | WMS 已有，OMS 仅对接同步 |
| 6 | 多币种结算与汇率管理 | 财务结算模块独立规划 |
| 7 | 移动端 App | 首期仅 Web |
| 8 | AI 智能推荐发货方案 | 需积累数据后训练模型 |
| 9 | 非 Amazon 平台定制订单 | 首期仅支持 Amazon BuyerCustomizedInfo |
| 10 | 跨公司/跨集团多租户 | 仅服务 WECHARMER 内部 |
| 11 | 费用分摊与对账逻辑 | 建议下期 |

---

## 附录 A：13 平台枚举值

| 枚举值 | 平台 | 中文名 |
|--------|------|--------|
| amazon | Amazon | 亚马逊 |
| temu | TEMU | TEMU |
| walmart | Walmart | 沃尔玛 |
| tiktok | TikTok Shop | TikTok |
| wayfair | Wayfair | Wayfair |
| homedepot | Home Depot | 家得宝 |
| target | Target | Target |
| shein | SHEIN | SHEIN |
| kohls | Kohl's | Kohl's |
| lowes | Lowe's | Lowe's |
| ebay | eBay | eBay |
| shopify | Shopify | Shopify |
| woocommerce | WooCommerce | WooCommerce |

## 附录 B：关键决策记录

| 日期 | 决策 | 决策人 | 理由 |
|------|------|--------|------|
| 2026-06-03 | SLA 自动升级规则从 P1 升级至 P0 | 产品战略团队 | RICE 评分 7.20 全量最高，是订单履约兜底机制 |
| 2026-06-03 | 可配置状态机从 P0 降级至 P1 | 产品战略团队 | MVP 可用硬编码映射表替代，拖拽配置是锦上添花 |
| 2026-06-03 | 总工期从 26 周调整为 30 周 | 产品战略团队 | M1 拆分+预留缓冲，但第 9 周即可 Demo MVP |

---

> 本文档由产品战略团队协作生成。重要决策请由产品负责人审定后生效。
> 前端技术栈：Ant Design of Vue | 数据库：MySQL 8.0+ | 缓存：Redis | 消息队列：RabbitMQ/Kafka
