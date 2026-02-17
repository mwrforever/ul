# 前后端对接与前端组件开发规划（2026-02-16）

## 1. 目标与范围
- 目标：完成 `frontend-user` 与 `/api/auth/**`、`/api/app/**` 的稳定联调，补齐关键页面组件体系，确保移动端与桌面端一致体验。
- 范围：用户端应用（`frontend-user`）优先；管理端（`frontend`）仅做契约兼容验证，不做本轮 UI 重构。

## 2. 执行顺序（Phase）
### Phase A: 契约冻结与差异清单
- 对齐文件：`docs/contracts/auth.md`、`docs/contracts/app-api.md`、`shared/types/index.ts`
- 输出：
  - 接口字段差异表（前端类型 vs 后端 DTO）
  - 错误码与提示语统一表（登录态失效、参数校验失败、权限不足）
- 验收：
  - 所有页面接口调用均指向 `/api/auth/**` 或 `/api/app/**`
  - 不再使用 legacy `/api/users/**`

### Phase B: 联调基础设施
- 任务：
  - 统一请求层：token 刷新、401 重试、业务错误码映射
  - 统一查询策略：`staleTime`、重试次数、请求并发保护
  - 统一空态/错态处理：页面级 `PageSkeleton` + empty + error 卡片
- 验收：
  - 登录、注册、刷新 token、退出登录全链路可回归
  - 网络波动下无重复提交和明显状态错乱

### Phase C: 组件体系（frontend-design）
- 设计方向：`Warm Editorial Commerce`（暖色编辑风 + 玻璃/纸感分层）
- 视觉规则：
  - 字体：标题使用有识别度展示字体，正文使用可读性高的中文字体
  - 色彩：暖底色 + 高对比 CTA，避免默认紫色渐变套路
  - 动效：页面级渐入 + 卡片分层出现，减少零散小动效
  - 布局：非对称留白与分区节奏，移动端采用抽屉导航
- 核心组件清单（优先级）：
  1. `HeroPanel`（首页主视觉与 CTA）
  2. `MetricCard`（订单/支付/消息统计）
  3. `TaskCardV2`（任务信息层级 + 快速操作）
  4. `StatusTimeline`（订单状态流转）
  5. `PaymentFormPanel`（桌面 inline / 移动 vertical）
  6. `MessageComposer`（发送态、重试态、已读态）
  7. `ProfileEditorPanel`（资料编辑 + 头像上传反馈）
- 验收：
  - 以上组件在页面复用，不再散落重复样式
  - 桌面与移动端断点下布局无溢出

### Phase D: 页面联调矩阵
- 页面 -> API：
  - `LoginPage/RegisterPage/ResetPasswordPage` -> `/api/auth/**`
  - `TasksPage/TaskDetailPage` -> `/api/app/tasks**`
  - `OrdersPage` -> `/api/app/orders**`
  - `PaymentsPage/CheckoutPage` -> `/api/app/payments**`
  - `MessagesPage` -> `/api/app/chat**`
  - `ProfilePage` -> `/api/app/profile`
- 验收：
  - 每个页面至少覆盖：加载成功、空态、异常态三种路径
  - 关键流程（接单->交付->支付）端到端一次通过

### Phase E: 质量门禁与交付
- 检查项：
  - `frontend-user`: `npm run lint`、`npm run build`
  - `backend`: `mvn test`
  - 抽样接口联调回归（auth/tasks/orders/payments/chat/profile）
- 交付物：
  - 组件清单与页面映射表
  - 联调问题清单（含定位和修复记录）
  - 发布说明（风险与回滚点）

## 3. 风险与应对
- 风险：后端字段变更导致前端类型漂移
  - 应对：`shared/types` 作为单一对齐源，接口变更先改 contract 再改实现
- 风险：高并发操作出现重复提交
  - 应对：提交按钮 loading 锁 + mutation 去重 + 幂等提示
- 风险：移动端体验下降
  - 应对：每个新组件必须补移动断点样式并实机检查

## 4. 里程碑建议（3 天）
1. Day 1: 完成 Phase A/B（契约与请求层）
2. Day 2: 完成 Phase C（核心组件开发）
3. Day 3: 完成 Phase D/E（页面回归与交付）

