# 万象生活平台 - 单体项目功能列表与开发规范

## 一、功能模块清单

### 1. 用户中心模块（User Module）

#### 1.1 用户认证
- 用户注册（手机号/邮箱/用户名）
- 用户登录（账号密码/邮箱验证码）
- JWT双令牌机制（AccessToken 2小时 + RefreshToken 7天）
- 登录失败锁定（5次失败锁定5分钟）
- 密码找回/重置
- 退出登录/令牌刷新

#### 1.2 用户管理
- 用户信息查看与编辑
- 头像上传（腾讯云COS直传）
- 密码修改（需验证旧密码）
- 用户详情页（展示信用评分、历史交易记录、评价信息）

#### 1.3 权限管理（RBAC）
- 资源管理（菜单、按钮、接口、数据）
- 角色管理（系统管理员、审核员、普通用户）
- 数据权限范围（全部/本部门/本部门及下级/仅自己）
- 用户角色分配（支持多角色）
- 组织架构管理（部门树、员工管理、部门角色关联）

---

### 2. 任务管理模块（Task Module）

#### 2.1 任务发布
- 任务信息填写（标题、描述、分类、悬赏金额、截止时间、最大接单人数）
- 富文本编辑器（支持图片、链接插入）
- 任务分类选择（游戏、企业、校园、设计创意等）
- 保证金计算（悬赏金额的50%）
- 任务提交审核

#### 2.2 任务审核
- 待审核任务列表
- 任务详情查看
- 审核通过（进入待支付状态）
- 审核拒绝（填写拒绝原因，退回修改）
- 审核记录查询

#### 2.3 任务浏览与接单
- 任务列表（分类筛选、关键词搜索、排序）
- 任务详情查看（发布者信息、悬赏金额、截止时间、当前接单人数）
- 申请接单（检查接单条件：是否已接、是否满员、是否截止）
- 发布者审批接单申请
- 乐观锁防超额接单

#### 2.4 任务执行
- 任务状态跟踪（待支付/招募中/进行中/待确认/已完成/已取消）
- 进度提交
- 成果交付
- 任务确认完成

---

### 3. 交易管理模块（Trade Module）

#### 3.1 订单管理
- 订单自动创建（接单申请通过后）
- 订单状态机管理：
  - 待审批 → 已拒绝/进行中
  - 进行中 → 待确认/已放弃
  - 待确认 → 待收款/争议中/进行中（打回）
  - 待收款 → 已完成
  - 争议中 → 待收款/已取消
- 订单时间线记录（申请、审批、提交、完成时间）

#### 3.2 交易保障
- 订单超时处理机制
- 争议状态锁定
- 订单取消/放弃处理

#### 3.3 申诉处理
- 申诉提交（选择申诉类型、填写原因、上传图片证据）
- 申诉状态跟踪（待处理/处理中/已完成）
- 平台介入（创建客服调解会话）
- 处理结果记录（支持申诉/驳回）

---

### 4. 支付管理模块（Payment Module）

支付需要支持微信，支付宝，银行卡支付（确实的信息在配置文件中填写一个随机值并给上注释，我之后再完善）

#### 4.1 保证金管理
- 保证金支付（任务审核通过后支付）
- 保证金退还（任务正常完成后）
- 保证金扣除（发布者违约时）

#### 4.2 余额管理
- 余额充值（微信支付/支付宝）
- 余额提现（银行卡/第三方支付）
- 余额查询
- 乐观锁并发控制（防止重复扣款）

#### 4.3 支付流程
- 创建支付订单
- 调用第三方支付接口
- 异步回调处理
- 支付状态更新
- 消息通知（RabbitMQ）

#### 4.4 资金流水
- 流水记录（充值、支付、冻结、解冻、收入、提现）
- 流水查询与导出
- 账户余额变动明细

---

### 5. 即时通讯模块（Chat Module）

#### 5.1 WebSocket连接
- 连接建立（JWT认证）
- 心跳保活机制
- 断线重连
- 连接状态管理

#### 5.2 消息功能
- 私聊（一对一）
- 群聊（任务相关群组）
- 客服调解会话（申诉时创建）
- 消息发送与接收
- 已读回执

#### 5.3 消息持久化
- 消息落库（Kafka异步处理）
- 历史消息分页加载
- 消息顺序保证（分布式序号生成器）
- 消息重发机制

#### 5.4 会话管理
- 会话列表（显示最后消息摘要、未读数）
- 会话置顶/取消置顶
- 免打扰设置
- 会话删除（仅移除用户视图）

---

### 6. 公共服务模块（Common Module）

#### 6.1 文件服务
- 文件上传（腾讯云COS直传，STS临时密钥）
- 分片上传/断点续传
- 文件安全扫描
- 文件下载（签名URL，15分钟有效期）
- 图片压缩/水印

#### 6.2 验证码服务
- 邮箱验证码发送
- 验证码校验（Redis存储，5分钟有效期）
- 发送频率限制（防刷）

#### 6.3 通知服务
- 站内消息通知
- 邮件通知
- 通知列表与已读标记

---

## 二、后端开发规范（Spring Boot）

### 2.1 架构分层（DDD四层架构）

| 层级 | 职责 | 禁止事项 |
|------|------|----------|
| **接口层**（interfaces） | 接收请求、参数校验、返回DTO | 禁止写业务逻辑、禁止直接操作数据库 |
| **应用层**（application） | 编排领域对象、事务控制、发布事件 | 禁止包含领域业务规则 |
| **领域层**（domain） | 实体、值对象、领域服务、领域事件 | 禁止依赖Spring框架、禁止直接操作数据库 |
| **基础设施层**（infrastructure） | 仓储实现、消息队列、外部服务调用 | 禁止包含业务逻辑 |

### 2.2 命名规范（阿里巴巴Java开发手册）

**类名规范：**
- 领域实体：`{名称}Entity`（如`UserEntity`）
- 值对象：`{名称}VO`（如`MoneyVO`）
- 数据传输对象：`{名称}DTO`（如`UserRegisterDTO`）
- 应用服务：`{名称}AppService`（如`UserAppService`）
- 领域服务：`{名称}DomainService`（如`PermissionDomainService`）
- 仓储接口：`{名称}Repository`（如`UserRepository`）
- 仓储实现：`{名称}RepositoryImpl`（如`UserRepositoryImpl`）

**方法名规范：**
- 查询：`get{名称}`、`query{名称}`、`findBy{条件}`
- 创建：`create{名称}`、`register{名称}`
- 更新：`update{名称}`、`modify{名称}`
- 删除：`remove{名称}`、`delete{名称}`（物理删除慎用）
- 保存：`save{名称}`（新增或更新）

**变量与常量：**
- 局部变量：lowerCamelCase（如`userName`）
- 常量：UPPER_SNAKE_CASE（如`MAX_RETRY_TIMES`）
- 包名：全小写，单数（如`com.universe.life.domain.entity`）

### 2.3 编码规范

**强制项：**
- 所有POJO必须重写`toString()`、`equals()`、`hashCode()`
- 集合初始化必须指定容量：`new HashMap<>(16)`
- 禁止使用`java.util.Date`，使用`java.time.LocalDateTime`
- 金额使用`BigDecimal`，禁止使用`float/double`
- 字符串比较使用`equals`，禁止使用`==`
- 异常捕获禁止忽略，必须记录日志或抛出
- 接口入参必须`@Valid`校验
- 敏感字段必须加密存储（密码BCrypt，身份证/银行卡AES）

**数据库规范：**
- 表名：`universe_life_{模块}_{表}`（如`universe_life_user_account`）
- 字段：小写下划线（如`create_time`）
- 必须字段：`id`、`create_time`、`update_time`、`deleted`
- 逻辑删除：使用`deleted`字段（0未删除，1已删除）
- 索引命名：`idx_{表名}_{字段名}`
- 注释：表和字段必须加中文注释

### 2.4 安全规范

**认证授权：**
- JWT签名算法：HS256，密钥长度≥256位
- 密钥定期轮换（7天），支持紧急吊销
- 敏感操作需二次验证（短信/邮箱验证码）
- 接口权限注解：`@PreAuthorize("@pms.hasPermission('user:add')")`

**数据安全：**
- 密码：BCrypt加密，强度10+
- 传输：全站HTTPS
- SQL注入：必须使用参数化查询（`#{}`），禁止`${}`拼接
- XSS：输入过滤，输出转义
- CSRF：JWT验证 + SameSite=Strict

**审计日志：**
- 记录用户关键操作（登录、权限变更、资金操作）
- 日志保留180天
- 异步写入，不影响主流程性能

---

## 三、前端开发规范（React + TypeScript）


### 3.1 命名规范

**文件命名：**
- 组件：PascalCase（如`TaskPublishForm.tsx`）
- 工具/Hooks：camelCase（如`useAuth.ts`）
- 样式：`{组件}.module.less`（CSS Modules）
- 常量：UPPER_SNAKE_CASE（如`API_BASE_URL`）

**代码命名：**
- 组件：PascalCase（如`const TaskList: React.FC<Props> = () => {}`）
- Hooks：camelCase，以`use`开头（如`useTaskList`）
- 接口：I前缀（如`interface IUserDTO`）
- 类型别名：T前缀（如`type TTaskStatus`）
- 枚举：全大写（如`enum TASK_STATUS { PENDING = 'pending' }`）

### 3.2 TypeScript规范

**强制配置：**
```json
{
  "strict": true,
  "noImplicitAny": true,
  "strictNullChecks": true,
  "noUnusedLocals": true,
  "noUnusedParameters": true
}
```

**编码规范：**
- 禁止`any`类型，必须使用具体类型或`unknown`
- 组件Props必须定义接口
- 函数返回值必须显式声明
- 使用`const enum`替代`enum`
- 可选属性使用`?`，禁止`undefined`类型滥用

### 3.3 React规范

**组件规范：**
- 优先使用函数组件 + Hooks
- Props解构使用默认值
- 副作用`useEffect`必须有依赖数组
- 事件处理使用`useCallback`缓存
- 大数据列表使用`React.memo`优化

**状态管理：**
- 全局状态：Redux Toolkit（用户登录、权限、主题）
- 服务端状态：React Query或SWR（任务列表、消息列表）
- 表单状态：React Hook Form
- 禁止直接修改Redux state，必须使用immer

**样式规范：**
- 使用CSS Modules或Styled Components
- 颜色、字体使用变量（`styles/variables.less`）
- 响应式断点：
    - sm: 576px
    - md: 768px
    - lg: 992px
    - xl: 1200px
- 禁止使用`!important`

### 3.4 安全规范

- XSS防护：禁止`dangerouslySetInnerHTML`，必须使用转义
- 敏感数据：localStorage仅存储JWT，禁止存储密码
- 请求安全：Axios拦截器统一加Token，401跳转登录
- 路由守卫：私有路由验证Token有效性
- 输入校验：表单使用Yup或Zod校验，前后端双重校验

---

## 四、接口规范

### 4.1 RESTful API规范

**URL设计：**
- 资源名复数：`/api/users`、`/api/tasks`
- 动作：HTTP方法表示
    - GET：查询
    - POST：创建
    - PUT：全量更新
    - PATCH：部分更新
    - DELETE：删除

**响应格式：**
```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```

**错误码规范：**
- 200：成功
- 400：参数错误
- 401：未认证
- 403：无权限
- 404：资源不存在
- 429：请求过于频繁
- 500：服务器内部错误

### 4.2 WebSocket规范

**连接地址：** `/ws/chat`
**协议：** STOMP over WebSocket
**认证：** 连接时携带JWT作为query参数`?token={jwt}`
**心跳：** 客户端10秒发送一次，服务端20秒检测

**消息格式：**
```json
{
  "type": "CHAT_MESSAGE",
  "sessionId": "session_123",
  "senderId": "user_456",
  "content": "消息内容",
  "timestamp": 1704067200000,
  "seq": 1001
}
```

---

## 五、数据库规范

### 5.1 表结构规范

**必须字段：**
```sql
`id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
`create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
`update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
`deleted` tinyint NOT NULL DEFAULT '0' COMMENT '逻辑删除标志(0未删除,1已删除)',
`version` int NOT NULL DEFAULT '0' COMMENT '乐观锁版本号',
PRIMARY KEY (`id`),
KEY `idx_update_time` (`update_time`)
```

### 5.2 索引规范

- 主键：单列主键，bigint unsigned自增
- 唯一索引：业务唯一字段（如用户名、邮箱）
- 普通索引：查询条件字段（如`user_id`、`task_id`）
- 联合索引：最左前缀原则，区分度高的放左边
- 禁止：索引过多（不超过5个），冗余索引

### 5.3 字段类型规范

| 数据类型 | 使用场景 | 示例 |
|---------|---------|------|
| bigint unsigned | 主键ID、外键ID | `user_id` |
| varchar(64) | 用户名、标题 | `username` |
| varchar(255) | 邮箱、地址 | `email` |
| text | 长文本描述 | `task_description` |
| decimal(19,4) | 金额 | `reward_amount` |
| tinyint | 状态标志(0/1) | `status` |
| int | 计数、状态枚举 | `apply_count` |
| datetime | 时间戳 | `deadline` |
| json | 扩展字段 | `extra_info` |

---

## 六、部署与运维规范

### 6.1 环境配置

**开发环境：**
- JDK 17
- MySQL 8.0
- Redis 7.0
- Node.js 22+

**生产环境：**
- 服务器
- 数据库
- Redis
- 文件存储：腾讯云COS

### 6.2 日志规范

**日志级别：**
- ERROR：系统错误，需要立即处理
- WARN：警告，潜在问题
- INFO：业务关键节点
- DEBUG：开发调试信息

**日志格式：**
```
[{timestamp}] [{level}] [{traceId}] [{className}] - {message}
```

**日志输出：**
- 业务日志：异步写入文件
- 错误日志：实时告警（钉钉/企业微信）
- 审计日志：单独存储，保留180天

### 6.3 监控告警

**监控指标：**
- QPS、RT（响应时间）、错误率
- JVM内存、GC频率
- 数据库连接池使用率
- Redis命中率
- 磁盘IO、网络IO

**告警规则：**
- 错误率>1%：立即告警
- RT>500ms：持续5分钟告警
- CPU>80%：持续10分钟告警
- 内存>85%：立即告警

---

## 七、功能实现优先级

### P0（核心功能，必须实现）
1. 用户注册/登录/权限管理
2. 任务发布/审核/浏览
3. 任务接单/审批/状态流转
4. 订单创建/状态机管理
5. 保证金支付/余额管理
6. 即时通讯基础功能（私聊）

### P1（重要功能，建议实现）
1. 申诉处理流程
2. 资金流水查询
3. 文件上传下载
4. 验证码服务
5. 消息通知
6. 组织架构管理

### P2（增强功能，可选实现）
1. 群聊功能
2. 客服调解会话
3. 任务搜索/推荐
4. 数据统计报表
5. 第三方登录（微信）
6. 移动端适配优化

---

## 八、代码审查Checklist

### 8.1 后端审查项
- [ ] DDD分层正确，业务逻辑在领域层
- [ ] 命名符合阿里巴巴规范
- [ ] 数据库字段有注释，索引合理
- [ ] 敏感数据加密存储
- [ ] 接口有权限控制
- [ ] 异常处理完善，有日志记录
- [ ] 单元测试覆盖核心逻辑

### 8.2 前端审查项
- [ ] TypeScript类型完整，无any
- [ ] 组件拆分合理，复用性高
- [ ] 状态管理清晰，无冗余
- [ ] 接口错误处理完善
- [ ] 敏感信息不暴露
- [ ] 性能优化到位（memo、useCallback）
- [ ] 响应式布局适配

---

**Prompt执行指令：**

基于以上功能列表和规范，实现万象生活平台单体版本。要求：
1. 后端严格遵循DDD四层架构和阿里巴巴Java开发规范
2. 前端使用React 18 + TypeScript 5 + Ant Design 5，代码规范符合阿里云前端标准
3. 优先实现P0核心功能，确保任务发布-接单-交易-支付-通讯主流程跑通
4. 所有接口符合RESTful规范，WebSocket使用STOMP协议
5. 数据库设计符合规范，含完整索引和注释
6. 代码通过ESLint/Checkstyle检查，无警告
