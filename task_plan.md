# Task Plan: 万象生活平台单体版（P0主流程）

## Goal
在单体项目中落地“用户认证与权限、任务发布-接单、订单状态机、支付基础、私聊通讯”P0主流程，采用后端DDD四层与前端React+TS规范，并可本地启动联调。

## Current Phase
Phase 5

## Phases
### Phase 1: 需求拆解与边界确认
- [x] 解析用户提供的功能清单与规范
- [x] 确定优先级：先实现P0主流程
- [x] 确定技术栈与单体目录结构
- **Status:** complete

### Phase 2: 基础工程与架构骨架
- [x] 创建后端Spring Boot分层结构
- [x] 创建前端React18+TS5+AntD5工程
- [x] 创建通用配置（lint、checkstyle、环境配置）
- **Status:** complete

### Phase 3: P0后端能力实现
- [x] 用户模块：注册/登录/JWT双令牌/RBAC基础
- [x] 任务模块：发布/审核/浏览/接单与并发控制
- [x] 交易模块：订单状态机与时间线
- [x] 支付模块：保证金与余额核心流程（基础）
- [x] 通讯模块：STOMP私聊与消息持久化接口
- **Status:** complete

### Phase 4: P0前端页面与联调
- [x] 登录与鉴权守卫
- [x] 任务发布、任务列表、接单流程页面
- [x] 订单页面与状态流转操作
- [x] 私聊页面（WebSocket STOMP）
- **Status:** complete

### Phase 5: 数据库、测试与交付
- [x] 建表SQL（注释、索引、逻辑删除、乐观锁）
- [x] 核心单元/集成测试
- [x] 编译/构建验证
- [x] ESLint/Checkstyle校验
- [x] 文档与运行说明
- **Status:** complete

## Key Questions
1. 支付、COS、短信邮件当前采用占位配置与适配层，后续接入真实第三方。
2. 当前后端仓储为内存实现，后续切换 MyBatis-Plus 持久化实现。

## Decisions Made
| Decision | Rationale |
|----------|-----------|
| 先实现P0闭环再扩展P1/P2 | 降低交付风险，尽快跑通业务主链路 |
| 后端使用Spring Boot 3 + JDK17 + WebSocket + 安全框架 | 满足规范并支持状态机、消息与鉴权 |
| 前端使用React18 + TS5 + AntD5 + RTK + React Query | 满足规范并保持开发效率 |
| 后端仓储支持 `memory/mysql` 双实现切换 | 保持开发便捷性并预留生产持久化路径 |

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
| 早期命令因权限策略中断 | 1 | 调整执行方式并重试成功 |
| Java文件BOM导致Checkstyle解析失败 | 1 | 统一转为UTF-8无BOM |
| 前端依赖安装损坏（typescript包异常） | 1 | `npm install --force` 修复 |

## Notes
- 严格遵循DDD分层边界（接口/应用/领域/基础设施）。
- 当前功能以P0跑通为目标，P1/P2留作后续增量。
- 后端 `mvn test` 已通过（3 tests, 0 failures）。

## Update 2026-02-14 (DB/Redis fixed config + remove MQ)
- [x] Update backend runtime config to use fixed MySQL/Redis endpoint and credentials.
- [x] Remove RabbitMQ usage in monolith baseline.
- [ ] Re-run backend tests after dependency cleanup.
- [x] Fix mysql mode mapper compatibility by using Boot3 MyBatis-Plus starter.
- [x] Set runtime repository default mode to mysql.
- [x] Add test-only config to force memory mode and keep CI/local tests stable.

## Update 2026-02-14 (mysql mode fix + test isolation)
- [x] Switched MyBatis-Plus starter to Boot3 variant to resolve mapper bean compatibility in mysql mode.
- [x] Set runtime repository mode default to mysql.
- [x] Aligned schema default database to `ul`.
- [x] Added test-only config to force memory repository and keep CI tests stable.
- [x] Re-ran backend tests successfully.

## Update 2026-02-14 (sql init on startup)
- [x] Enabled Spring SQL initialization on app startup.
- [x] Removed `CREATE DATABASE/USE` from schema script to avoid datasource bootstrap conflicts.
- [x] Disabled SQL init in test profile.
- [x] Re-ran backend tests successfully.
- [x] Add separate database bootstrap script for first-time setup.
- [x] Update backend README to reflect auto schema init behavior.

## Update 2026-02-15 (P1 appeal flow)
- [x] Implemented backend appeal workflow (submit/query/process) with DDD layering.
- [x] Added memory/mysql dual repository support for appeal module.
- [x] Added SQL table `universe_life_trade_appeal`.
- [x] Added appeal service integration test and passed all backend tests.

## Update 2026-02-15 (P1 fund flow)
- [x] Implemented fund flow query endpoint with filters.
- [x] Implemented fund flow CSV export endpoint.
- [x] Added payment flow integration test.
- [x] Backend regression tests passed.

## Update 2026-02-15 (P1 captcha service)
- [x] Implemented email captcha send/verify APIs.
- [x] Added Redis-based 5-minute captcha TTL and send frequency limit.
- [x] Updated backend API docs.
- [x] Backend tests and checkstyle passed.

## Update 2026-02-15 (P1 notification service)
- [x] Implemented notification APIs (create/list/read/read-all).
- [x] Added notification domain and dual repositories (memory/mysql).
- [x] Added notification SQL table.
- [x] Added notification service test and passed full backend tests.

## Update 2026-02-15 (P1 organization)
- [x] Implemented organization APIs (department tree, bind users, bind roles).
- [x] Added organization domain/repository with memory+mysql implementations.
- [x] Added organization SQL tables.
- [x] Added organization service test and passed full backend tests.

## Update 2026-02-15 (P1 file service)
- [x] Implemented file upload-policy and download-url APIs.
- [x] Added COS placeholder signing logic with 15-minute download expiry.
- [x] Added file service test and fixed test config placeholders.
- [x] Passed full backend tests and checkstyle.

## Update 2026-02-15 (P2 task search/recommend)
- [x] Implemented task search filters (category/keyword/sort).
- [x] Implemented task recommendation endpoint.
- [x] Added task search/recommend test.
- [x] Passed full backend tests.

## Update 2026-02-15 (P2 stats report)
- [x] Implemented user stats report API.
- [x] Added stats DTO/service/controller.
- [x] Added stats integration test.
- [x] Passed full backend tests.

## Update 2026-02-15 (Frontend continuation for P1/P2 modules)
- [x] Refactored frontend app shell with sidebar navigation and protected nested routes.
- [x] Added typed API response/model layer to align backend DTOs.
- [x] Reworked existing pages (login/task/order/chat) to remove hardcoded user behavior and encoding issues.
- [x] Implemented new pages for P1/P2 APIs: stats, appeals, notifications, organization, files.
- [x] Frontend quality checks passed: `npm run lint` and `npm run build`.
- [ ] Pending: split large bundle via route-level lazy loading.
- [x] Added route-level lazy loading with `React.lazy + Suspense`.
- [x] Added payment web page (create payment, query records, filter/export flow CSV).
- [x] Added captcha web page (email send + verify).
- [x] Fixed sidebar/menu mojibake labels and expanded module navigation.
- [ ] Optional next: manualChunks split for Ant Design/runtime shared chunk.
- [x] Added stable manual chunk strategy in Vite (react/router/query/state/http/ws/antd).
- [x] Removed build-time circular chunk warnings by simplifying AntD chunk split strategy.
- [x] Set `chunkSizeWarningLimit=900` to align warning threshold with current AntD payload.
- [x] Verified frontend build/lint with zero warnings.

## Update 2026-02-15 (Auth gap closing)
- [x] Backend added user token refresh API.
- [x] Backend added logout (refresh token revoke) API.
- [x] Backend added password reset by email captcha API.
- [x] Backend user repository extended with `findByEmail` (memory+mysql).
- [x] Frontend auth store upgraded to persist refresh token.
- [x] Frontend axios interceptor supports one-time 401 refresh retry.
- [x] Frontend added reset-password page and login entry link.
- [x] Added backend password-change API with old-password verification.
- [x] Added backend unit test coverage for password change.
- [x] Implemented task execution flow: order progress submit/query and delivery submit.
- [x] Added execution log persistence (memory+mysql) and DB schema.
- [x] Integrated frontend order page for progress/delivery/history.
- [x] Completed remaining order state-machine branches: reject/back/dispute/resolve/abandon/cancel.
- [x] Added backend tests for branch transitions.
- [x] Added frontend operation buttons for the new order branch endpoints.
- [x] Implemented payment async callback API and state transition handling.
- [x] Changed payment creation to PROCESSING state (callback-driven completion).
- [x] Implemented trade timeout processing (scheduled + manual trigger endpoint).
- [x] Added backend tests for payment callback and timeout processing.
- [x] Added frontend payment callback simulation UI.
- [x] Implemented chat read receipt via session last-read sequence.
- [x] Implemented chat session management APIs: list/join/top/mute/delete-view/read.
- [x] Added chat session view persistence (memory+mysql) and schema.
- [x] Enhanced chat page for session management and read operations.

## Update 2026-02-15 (User center detail page)
- [x] Added backend user detail API `GET /api/users/{userId}/detail`.
- [x] Added user detail aggregate DTOs and service aggregation logic (credit score/order completion/appeal count/trade history).
- [x] Added frontend User Center page and integrated route/menu navigation.
- [x] Added frontend API types for user detail and trade history.
- [x] Updated backend README API list.
- [x] Validation passed: backend `mvn test`, frontend `npm run lint`, frontend `npm run build`.

## Update 2026-02-15 (User center password change UI)
- [x] Refactored `UserCenterPage` and fixed mojibake text.
- [x] Added password change form with frontend validation (old/new/confirm).
- [x] Integrated `POST /api/users/password/change` via React Query mutation.
- [x] Added success/error feedback and submit loading state.
- [x] Validation passed: frontend `npm run lint`, frontend `npm run build`.

## Update 2026-02-15 (User profile edit + avatar url workflow)
- [x] Added backend avatar field `avatar_url` to user model and schema.
- [x] Added backend user profile update API `PUT /api/users/profile`.
- [x] Extended user detail API payload with `avatarUrl`.
- [x] Added backend unit test for profile update persistence.
- [x] Upgraded frontend user center with profile edit form and avatar URL preview.
- [x] Added avatar upload-policy helper button (file service integration placeholder).
- [x] Validation passed: backend `mvn test`, frontend `npm run lint`, frontend `npm run build`.

## Update 2026-02-15 (Real avatar upload delivery)
- [x] Added backend real avatar upload API `POST /api/files/avatar/upload` (multipart).
- [x] Added backend avatar static read API `GET /api/files/avatar/{fileName}`.
- [x] Added backend avatar upload validation (type/size) and local file persistence.
- [x] Added backend test coverage for avatar upload/load.
- [x] Upgraded frontend user center to upload avatar file and auto-fill `avatarUrl`.
- [x] Avatar preview now supports relative URL auto-prefix (`http://localhost:8080`).
- [x] Validation passed: backend `mvn test`, frontend `npm run lint`, frontend `npm run build`.
- [x] Avatar upload now auto-saves profile (no extra manual save click needed).
- [x] Added upload progress display, failed-upload retry, and pre-upload crop workflow.
- [x] Added avatar history and one-click rollback (recent uploads).

## Update 2026-02-16 (Full-table seed initialization)
- [x] Added idempotent seed script for all current business tables.

## Update 2026-02-20 (frontend-user 订单状态重构专项)

### Goal
在 `frontend-user` 中重构“订单/任务”相关前端组件，按你提供的两套状态机进行合理分类展示，提升状态可理解性与转化效率；新增“发布需求”组件入口，并移除不准确的顶部统计卡片（订单总数/待支付/处理中/已完成）。

### Scope
- 页面：`frontend-user/src/pages/OrdersPage.tsx`
- 相关：`frontend-user/src/pages/TasksPage.tsx`、`frontend-user/src/pages/HomePage.tsx`、`frontend-user/src/App.tsx`
- 可能新增：`frontend-user/src/components/*`、`frontend-user/src/utils/*`

### Phase A: 运行与现状核对
- [x] 定位当前订单页实现与错误分类逻辑
- [ ] 启动前端确认页面行为（用户中断后需重试）
- [ ] 核对后端返回的 `status` 实际枚举值（任务状态、接单后订单状态）
- **Status:** in_progress

### Phase B: 状态模型抽象与分组设计
- [ ] 建立“发布任务状态”与“接单后核心状态”前端映射常量（code/desc/group/color）
- [ ] 定义分组 Tab（示例：全部、待处理、执行中、结算/收尾、异常/终态），替换“全部/待支付/处理中/已完成/其他”
- [ ] 设计“发布方确认接单需支付50%定金”的关键提示文案与交互位置
- **Status:** pending

### Phase C: 组件重构（Frontend Design + React Best Practices）
- [ ] 重构订单页视觉结构与信息层级（保留现有设计语言，增强可读性）
- [ ] 删除不准确统计卡片；改为“状态分组 + 数量徽标 + 列表”
- [ ] 新增“发布需求”组件入口（按钮/面板，跳转到发布任务流程）
- [ ] 修复中文乱码文本并统一状态标签显示
- [ ] 按 React 最佳实践优化：纯函数映射、`useMemo` 派生、避免重复过滤与魔法字符串
- **Status:** pending

### Phase D: 校验与交付
- [ ] 运行 `npm run lint`
- [ ] 运行 `npm run build`
- [ ] 本地手动验证：各状态筛选、空态、错误态、定金提示、发布需求入口跳转
- **Status:** pending

### Acceptance Criteria
1. 订单页筛选分类必须可追溯到你给出的状态定义，不再使用模糊匹配。
2. 顶部“订单总数/待支付/处理中/已完成”统计区域已移除。
3. 页面提供清晰“发布需求”入口，用户可直接进入发布流程。
4. “发布方确认接单时需支付一半定金”在关键节点有明确提示。
5. 前端 `lint` 与 `build` 通过。

### Risks / Open Questions
- 后端接口是否返回状态 `code`、`name` 或 `desc` 可能不一致；需以真实返回为准做兼容。
- 若当前无发布任务路由，需要先补路由与占位页，再接入真实发布表单。
- [x] Wired `spring.sql.init.data-locations` to auto-load seed data on backend startup.
- [x] Fixed backend startup SQL failure caused by UTF-8 BOM in `schema.sql`.
- [x] Verified backend startup and seeded data visibility via API (`/api/tasks`, `/api/org/departments/tree`).

## Update 2026-02-16 (Dual frontend + RBAC implementation)
- [x] Added RBAC domain/repository layers (memory + mysql) and schema/seed tables.
- [x] Enabled JWT authentication filter and secure `SecurityConfig` (auth routes public, others authenticated).
- [x] Added `/api/auth/**`, `/api/app/**`, `/api/admin/**` controller sets.
- [x] Added deprecation headers for legacy `/api/users/login|refresh|logout`.
- [x] Added contracts docs (`docs/contracts/*.md`) and shared TS types (`shared/types/index.ts`).
- [x] Converted existing `frontend` to admin app baseline (`/admin` basename + permission-aware menu + auth endpoint migration).
- [x] Added new `frontend-user` app and wired key `/api/app/**` flows.
- [x] Validation passed: backend `mvn test`, frontend `npm run lint/build`, frontend-user `npm run lint/build`.

## Update 2026-02-16 (Admin namespace hardening continuation)
- [x] Added admin controllers for remaining management pages:
  - `/api/admin/org/departments/**`
  - `/api/admin/files/**`
  - `/api/admin/captchas/**`
  - `/api/admin/chat/**`
- [x] Added RBAC permission codes for new admin capabilities:
  - `ORG_MANAGE`, `FILE_MANAGE`, `CHAT_MANAGE`, `CAPTCHA_MANAGE`
- [x] Bound new permissions to default roles in seed data (`SUPER_ADMIN`, `OPS`).
- [x] Migrated admin frontend pages to `/api/admin/**`:
  - `OrganizationPage`, `FilePage`, `CaptchaPage`, `ChatPage`
- [x] Added menu-level permission gating for new admin modules in `AppLayout`.
- [x] Updated `docs/contracts/admin-api.md` with new admin endpoints and permissions.
- [x] Verification passed: backend `mvn test`, frontend `npm run lint && npm run build`, frontend-user `npm run lint && npm run build`.

## Update 2026-02-16 (Deprecation window + reset flow split)
- [x] Added deprecation helper for legacy APIs with explicit sunset window:
  - `Deprecation: true`
  - `Sunset: Mon, 16 Mar 2026 00:00:00 GMT`
  - `Link: <...>; rel="successor-version"`
- [x] Marked legacy old-prefix endpoints as deprecated:
  - `/api/chat/**` -> successor `/api/admin/chat/**`
  - `/api/org/departments/**` -> successor `/api/admin/org/departments/**`
  - `/api/files/upload-policy|download-url` -> successor `/api/admin/files/*`
- [x] Moved reset password UI out of admin app:
  - removed admin route `/admin/reset-password`
  - admin login now points users to `/reset-password` in user app
- [x] Added reset password page in user app and wired route/login entry:
  - `frontend-user` route `/reset-password`
  - user login page link to reset page
- [x] Validation passed: backend `mvn test`, frontend/admin `npm run lint && npm run build`, frontend-user `npm run lint && npm run build`.

## Update 2026-02-16 (Docs: legacy deprecation mapping published)
- [x] Added explicit deprecation policy section to backend docs.
- [x] Added `2026-03-16` sunset date and header examples.
- [x] Added full legacy->successor endpoint mapping table for chat/org/files old prefixes.
- [x] Clarified non-deprecated legacy endpoints still owned by user flows.

## Update 2026-02-16 (User registration modes + Chinese copy)
- [x] Added user-side registration modes:
  - Email registration: `POST /api/auth/register/email`
  - WeChat bind registration: `POST /api/auth/register/wechat-bind`
- [x] Added backend DTOs for new auth registration contracts.
- [x] Extended user model/repository with `wechatOpenId` query and persistence mapping.
- [x] Updated DB schema and seed for `wechat_open_id` field (with legacy-compatible schema migration SQL).
- [x] Fixed security whitelist to allow unauthenticated captcha send/verify (`/api/captchas/**`).
- [x] Fixed mysql-mode user update path error by bypassing optimistic-lock placeholder mismatch in current setup.
- [x] Upgraded `frontend-user` login to three Chinese tabs:
  - 账号登录
  - 邮箱注册
  - 微信关联注册
- [x] Converted user-side UI copy to Chinese across core pages and menus.
- [x] Validation passed: backend `mvn test`, frontend-user `npm run lint && npm run build`, frontend/admin `npm run lint && npm run build`.
- [x] Runtime check passed:
  - captcha endpoint available without login
  - email register endpoint available and enforces captcha validation

## Update 2026-02-16 (Frontend-design: auth UI redesign + registration simplification)
- [x] Applied `frontend-design` style direction for user app (editorial-commerce warm theme, custom typography, layered background, glass panels).
- [x] Reworked user shell styling and navigation surface.
- [x] Rebuilt login/auth page with icon-based third-party section.
- [x] Simplified email registration fields to: `email + password + captchaCode`.
- [x] WeChat bind no longer requires manual OpenID in UI; client sends `wechatAuthCode` and backend maps to open id.
- [x] Added frontend auth SDK for unified auth/captcha API calls.
- [x] Backend API updated to support simplified registration payload and wechat auth-code binding.
- [x] Validation passed (backend test + frontend builds/lint).

## Update 2026-02-16 (Frontend UI optimization coordination)
- [x] Activated skills in sequence: `planning-with-files` -> `frontend-design` -> `vercel-react-best-practices`.
- [x] Scoped implementation target to `frontend-user` to avoid coupling with admin app.
- [x] Refactor shell information architecture and responsive behavior.
- [x] Redesign `HomePage` and `TasksPage` for stronger visual hierarchy and interaction clarity.
- [x] Apply React best-practice optimizations (stable callbacks, reusable components, query defaults/prefetch).
- [x] Run `frontend-user` lint/build validation and record outputs.


## Update 2026-02-16 (Continue: user pages enhancement + bundle strategy)
- [x] Enhanced user pages visual/UX consistency:
  - `OrdersPage`
  - `PaymentsPage`
  - `MessagesPage`
  - `ProfilePage`
- [x] Added list empty/error handling and stronger information hierarchy across user pages.
- [x] Applied stable bundle split strategy in `frontend-user/vite.config.ts`:
  - `react-vendor`
  - `query-vendor`
  - `http-vendor`
  - `antd-vendor`
- [x] Set `chunkSizeWarningLimit` to 900 to avoid noisy warning for current Ant Design footprint.
- [x] Re-validated `frontend-user` lint/build after continuation changes.

## Update 2026-02-16 (Continue: detail + checkout refinement)
- [x] Refined `TaskDetailPage` with dashboard-style summary, Chinese copy normalization, and error/empty handling.
- [x] Refined `CheckoutPage` with order-id validation, clearer payment form flow, and fallback navigation.
- [x] Re-validated `frontend-user` lint/build after detail-checkout updates.

## Update 2026-02-16 (Continue: perceived performance upgrade)
- [x] Added route-level transition wrapper for content area (`RouteTransition`).
- [x] Added reusable `PageSkeleton` component and integrated into major list pages.
- [x] Applied staged appear animations (`card-appear` + delays) across dashboard/market/list cards.
- [x] Revalidated frontend-user lint/build after animation and skeleton integration.

## Update 2026-02-16 (Continue: optimistic UX + mobile payment form)
- [x] Added optimistic message sending for `MessagesPage` with rollback on error.
- [x] Added optimistic payment record insertion for `PaymentsPage` and flow list, with rollback on error.
- [x] Upgraded payment form to responsive layout (`inline` desktop / `vertical` mobile).
- [x] Re-validated `frontend-user` lint/build after optimistic + responsive updates.

## Update 2026-02-16 (Frontend-design: auth third-party icon + captcha form structure)
- [x] Redesigned third-party login icon shapes to card-style provider buttons with stronger visual identity.
- [x] Refactored email captcha registration form into grouped sections with compact code input + send button layout.
- [x] Normalized Chinese copy in login/register/third-party auth modules.
- [x] Re-validated `frontend-user` lint/build after auth UI refinements.

## Update 2026-02-16 (Planning: FE-BE integration + frontend component development)
- [x] Activated skills in sequence: planning-with-files -> frontend-design.
- [x] Audited current contracts and user-side route/page structure:
  - docs/contracts/auth.md
  - docs/contracts/app-api.md
  - frontend-user/src/App.tsx
- [x] Created execution plan document:
  - docs/plans/fe-be-integration-and-components-plan.md
- [ ] Execute Phase A: freeze contract diff and complete field alignment table.
- [ ] Execute Phase B: harden request/query/error handling baseline.
- [ ] Execute Phase C: build reusable frontend-design component set (HeroPanel/MetricCard/TaskCardV2/StatusTimeline/...).
- [ ] Execute Phase D/E: finish page-level integration matrix and quality gates.

## Update 2026-02-16 (Implementation start: Phase A/B/C batch-1)
- [x] Completed Phase A baseline contract alignment doc: docs/plans/phase-a-contract-alignment.md
- [x] Hardened frontend-user request layer in frontend-user/src/services/http.ts
- [x] Added reusable components: HeroPanel, MetricCard, TaskCardV2, StatusTimeline
- [x] Integrated componentized UI into pages: HomePage, TasksPage, OrdersPage
- [ ] Pending: complete Phase B error-message unification across all remaining pages
- [ ] Pending: deliver remaining planned components (PaymentFormPanel/MessageComposer/ProfileEditorPanel)

## Update 2026-02-16 (Implementation continue: Phase B + Phase C batch-2)
- [x] Completed auth-prefix migration for user reset/captcha in frontend-user auth flows.
- [x] Added backend auth alias endpoints:
  - POST /api/auth/password/reset
  - POST /api/auth/captchas/email/send
  - POST /api/auth/captchas/email/verify
- [x] Added frontend reusable components: PaymentFormPanel, MessageComposer, ProfileEditorPanel.
- [x] Integrated componentized forms/pages: PaymentsPage, MessagesPage, CheckoutPage, ProfilePage, ResetPasswordPage.
- [x] Standardized mutation error handling with parseApiError across key user pages.
- [ ] Pending: complete deprecation header alignment for legacy captcha endpoints if needed.

## Update 2026-02-16 (Finalization: all planned tasks for this round completed)
- [x] Phase A: contract alignment finished (`docs/plans/phase-a-contract-alignment.md`).
- [x] Phase B: request/error handling baseline unified across user core/auth/wechat flows.
- [x] Phase C: planned reusable components all delivered and integrated.
- [x] Phase D: page-to-API matrix implemented and migrated to `/api/auth/**` + `/api/app/**` for user app flows.
- [x] Phase E: quality gates passed for all projects (backend/frontend/frontend-user).

## Update 2026-02-17 (frontend-user ecommerce redesign)

## Current Phase
Phase 6

### Phase 6: 用户端电商风格重构
- [ ] 基于现有路由重构用户端应用壳为电商导航模式（去管理后台感）
- [ ] 重构首页为电商化首屏（营销 Hero + 推荐区 + 快捷入口）
- [ ] 统一视觉变量、卡片、按钮、背景与动效规范
- [ ] 对关键页面容器做风格一致性适配（任务/订单/支付/消息/我的）
- [ ] 执行 frontend-user lint/build 验证
- **Status:** in_progress

## Update 2026-02-17 (frontend-user ecommerce redesign completed)
- [x] 基于现有路由重构用户端应用壳为电商导航模式（去管理后台感）
- [x] 重构首页为电商化首屏（营销 Hero + 推荐区 + 快捷入口）
- [x] 统一视觉变量、卡片、按钮、背景与动效规范
- [x] 对关键页面容器做风格一致性适配（任务/订单/支付/消息/我的）
- [x] 执行 frontend-user lint/build 验证
- **Status:** complete

## Update 2026-02-17 (chat/payment business binding refactor)
- [x] 修复任务详情页显示体验（状态文案映射，消除异常感知）
- [x] 重构消息模块为会话列表驱动（sessions + active conversation）
- [x] 重构支付模块为业务订单绑定流程（仅可支付订单选择）
- [x] 增加余额充值“绑定订单”流程，避免脱离业务场景
- [x] 执行 frontend-user lint/build 验证
- **Status:** complete

## Update 2026-02-17 (ecommerce-like message/payment UX refactor)
- [x] 重建消息模块为标准会话工作台（会话检索/筛选/聊天区）
- [x] 重建支付模块为标准收银台（待支付订单列表 + 支付方式 + 金额确认）
- [x] 修复消息与支付页面中文文案乱码
- [x] 执行 frontend-user lint/build 验证
- **Status:** complete

## Update 2026-02-17 (record filter + fixed-height chat/pay layout)
- [x] 支付记录改为状态筛选视图（待支付/全部/处理中/成功/失败/流水）
- [x] 消息会话区与聊天区改为固定高度，超出后内部滚动
- [x] 消息列表支持滚动触底增量加载（pageSize 递增）
- [x] 重新执行 frontend-user lint/build 验证通过
- **Status:** complete

## Update 2026-02-17 (wallet merged into profile module)
- [x] 移除顶层导航独立钱包入口
- [x] 将钱包作为“我的”模块子页签（资料管理/我的钱包）
- [x] `/payments` 路由改为重定向到 `/profile?tab=wallet`
- [x] 执行 frontend-user lint/build 验证
- **Status:** complete

## Update 2026-02-18 (Front/Admin integration + official payment SDK)

### Goal
- 梳理并规划前端用户端、管理端缺失/可优化组件，以及后端缺失/可优化接口。
- 引入官方最新支付 SDK（优先微信支付 Java SDK）替换当前支付占位流程中的“渠道下单”能力。
- 完成用户端与管理端和后端支付接口的对接，形成可联调闭环。

### Current Phase
Phase A (analysis and implementation)

### Phases
### Phase A: Gap analysis and plan output
- [ ] 盘点用户端缺失/可优化组件
- [ ] 盘点管理端缺失/可优化组件
- [ ] 盘点后端缺失/可优化接口（重点支付）
- **Status:** in_progress

### Phase B: Backend payment SDK integration
- [ ] 接入官方支付 SDK 依赖与配置模型
- [ ] 新增支付网关抽象并实现微信 Native 下单
- [ ] PaymentAppService 输出支付引导参数
- [ ] 保留回调兼容并完善错误处理
- **Status:** pending

### Phase C: Frontend integration (user/admin)
- [ ] 用户端 checkout 对接新支付返回结构
- [ ] 管理端 payment 页面对接新支付返回结构
- [ ] 收敛类型定义与调用规范
- **Status:** pending

### Phase D: Validation
- [ ] backend test
- [ ] frontend-admin lint/build
- [ ] frontend-user lint/build
- **Status:** pending

## Update 2026-02-18 (Execution result)
- [x] Phase A completed: 已输出前后端与后端接口缺口盘点（见 findings 更新段）。
- [x] Phase B completed: 已接入微信支付官方 SDK（wechatpay-java 0.2.17）并新增支付网关路由。
- [x] Phase C completed: 用户端/管理端均已对接 `/checkout` 接口并展示渠道支付参数。
- [x] Phase D completed: backend `mvn -q test`、frontend `npm run build`、frontend-user `npm run build` 均通过。

## Update 2026-02-20 (frontend-user 订单状态重构专项执行结果)
- [x] Phase A: 完成现状核对并成功启动前端服务（Vite 本地地址 http://127.0.0.1:5173）。
- [x] Phase B: 完成状态模型抽象，兼容新旧状态枚举并按核心阶段分组。
- [x] Phase C: 完成订单页重构，移除错误统计卡片，新增发布需求组件并接入发布接口。
- [x] Phase D: 完成质量校验（`npm run lint`、`npm run build` 均通过）。
- **Status:** complete

## Update 2026-02-20 (交易分类二次调整)
- [x] 交易页改为“我的需求 / 我的订单”双分类视图。
- [x] 发布需求入口移动到“我的需求”分区，并改为弹窗表单提交。
- [x] 用户端 API 调用改为可配置地址（`VITE_API_BASE_URL`）+ Vite `/api` 代理。
- [x] 修复查询互相影响问题：按当前分类独立 loading/error。
- [x] 校验通过：frontend-user `npm run lint`、`npm run build`。
- **Status:** complete

## Update 2026-02-20 (双端接口对接核对)
- [x] 完成用户端与管理端 API 调用清单提取并对照后端 Controller 核验。
- [x] 修复管理端联调层硬编码（HTTP/WS/baseURL/proxy）并移除静态测试默认值。
- [x] 移除管理端聊天页硬编码会话ID（`session_123`）。
- [x] 完成构建与测试校验：backend `mvn -q test`、frontend-user `npm run build`、frontend `npm run lint && npm run build`。
- **Status:** complete

## Update 2026-02-20 (申诉争议流程扩展)
- [x] 新增申诉冻结快照字段与协调结算字段（申诉前订单状态、冻结金额、协调金额、差额方向）。
- [x] 实现申诉受理后自动进入争议态并分配客服，创建客服与双方独立会话。
- [x] 实现客服转接（按员工ID）并自动建立新客服会话。
- [x] 实现协调后定价结案：高于保证金触发补款记录，低于保证金触发退款记录。
- [x] 管理端申诉页面对接新接口（受理/驳回、协调、转接）。
- [x] 验证通过：backend `mvn -q test`，frontend `npm run lint`，frontend `npm run build`。
- **Status:** complete

## 2026-02-20 新增执行（管理端UI重构）
- [x] 三项目运行：backend(8080)、frontend(5173)、frontend-user(5174)。
- [x] 修复后端 schema 初始化兼容性（移除不兼容的 ADD COLUMN IF NOT EXISTS 写法，改为按 information_schema 判断）。
- [x] 管理端重构：统一主题 token、布局结构、全局样式体系，重写 Login/Stats/Appeal/Payment 页视觉与文案。
- [x] 管理端 lint/build 通过。

## 2026-02-20 管理端登录与数据管理改造（本轮完成）
- [x] 管理端登录页改为仅登录，移除注册入口与测试账号展示
- [x] 修复登录404兼容：支持 /api/auth/login，404回退 /api/users/login
- [x] 管理端用户模块改为分页表格，并支持查看/编辑/删除
- [x] 后端新增管理用户分页、编辑、删除接口并完成联调
- [x] 组织管理模块改为表格化展示，保留部门分配/角色分配业务操作
- [x] 前后端构建与测试通过（backend test, frontend lint/build, frontend-user build）

## Update 2026-02-21 (需求发布-接单-支付流程修正)
- [x] 管理端审核通过后任务状态保持为招募中，拒绝为已拒绝。
- [x] 需求方同意接单后任务转待支付，并进入保证金支付流程。
- [x] 用户端待支付/待结算状态增加‘取消订单’和‘立即支付’操作。
- [x] 接单详情页增加‘立即接单’与‘聊聊’，并自动创建双方会话。
- [x] 会话列表任务会话默认显示任务标题。
- [x] 验证通过：backend compile、frontend-user lint/build。

## Update 2026-02-21 (需求审批+保证金支付状态流)
- [ ] 后端: 审批后订单进入WAIT_PAY并强制50%保证金支付
- [ ] 后端: 30分钟未支付超时回滚(订单CANCELED, 任务RECRUITING)
- [ ] 后端: 提供需求下接单记录查询与需求取消接口
- [ ] 前端: 我的接单仅显示接单方订单, 移除付款入口
- [ ] 前端: 我的需求新增审批列表、状态筛选、审批/支付/取消操作
- [ ] 联调验证与关键测试

- [x] 后端: 审批后订单进入WAIT_PAY并强制50%保证金支付
- [x] 后端: 30分钟未支付超时回滚(订单CANCELED, 任务RECRUITING)
- [x] 后端: 提供需求下接单记录查询与需求取消接口
- [x] 前端: 我的接单仅显示接单方订单, 移除付款入口
- [x] 前端: 我的需求新增审批列表、状态筛选、审批/支付/取消操作
- [x] 联调验证与关键测试

- [x] 订单模块页面拆分为子路由并接入路径导航

## Update 2026-02-21 (余额支付功能规划 with planning-with-files)
- **Goal:** 实现可用的余额支付能力（真实扣减、可追溯流水、可展示余额、支付密码校验），并与“我的需求-接单审批-保证金支付”流程闭环。
- **Scope:** `backend` + `frontend-user`（本轮不改管理端支付页面）
- **Status:** in_progress

### Phase A: 需求与契约收敛
- [ ] 明确余额支付适用场景：订单保证金支付（WAIT_PAY）与尾款支付（WAIT_RECEIVE）。
- [ ] 明确余额不足、支付密码错误、重复支付、超时取消后的行为约束。
- [ ] 固化接口契约：余额字段、流水字段、错误码文案、前端按钮显隐规则。

### Phase B: 后端账户与流水模型
- [ ] 数据库迁移：新增用户余额字段（建议 `balance_amount`）与余额流水表（建议 `universe_life_wallet_ledger`）。
- [ ] 领域模型扩展：`UserEntity/UserPO/UserRepository` 增加余额读写；新增 `WalletLedgerEntity/Repository`。
- [ ] 余额操作服务：新增充值入账、提现出账、订单支付扣款的统一原子方法（带并发保护与余额不足校验）。

### Phase C: 支付主流程改造
- [ ] `PaymentAppService#createPaymentCheckout` 在 `BALANCE` 分支执行支付密码校验 + 余额扣减 + 记账流水。
- [ ] 对订单支付成功逻辑收口：余额支付应直接落 `SUCCESS` 并触发订单/需求状态推进；非余额渠道维持回调驱动。
- [ ] 对 wallet 充值/提现补齐余额变更（充值成功入账，提现申请或成功出账，按现有业务简化落地）。

### Phase D: 前端用户端改造
- [ ] 个人中心显示真实余额（`/api/app/profile` 返回 `balanceAmount`）。
- [ ] 支付页保持“固定保证金金额不可编辑”，余额支付触发 6 位支付密码弹窗。
- [ ] 支付方式分组保持：余额支付 / 银行卡号支付列表 / 其他支付方式（微信、支付宝）。
- [ ] 在“我的需求-接单列表”中仅在对应状态显示“立即支付/立即结算”。

### Phase E: 事务一致性与测试
- [ ] 后端补单测：余额不足、支付密码错误、重复支付、并发扣减、超时回滚后再支付。
- [ ] 前端联调回归：审批->待支付->余额支付成功->进行中；余额不足失败提示。
- [ ] 构建验证：`backend mvn -q test`、`frontend-user npm run lint && npm run build`。

### 交付验收标准
- [ ] 余额支付成功后，订单状态和需求状态按规则流转（WAIT_PAY -> IN_PROGRESS）。
- [ ] 余额可在个人中心准确展示，且与余额流水可对账。
- [ ] 余额不足时支付失败并给出明确提示，不发生状态错推进。


## Update 2026-02-21 (余额支付功能实施结果)
- [x] 后端: 用户余额字段落地（UserEntity/UserPO/schema/seed_data）。
- [x] 后端: UserRepository 增加余额增减能力（含余额不足校验路径）。
- [x] 后端: BALANCE 支付改为即时扣减余额并直接支付成功流转。
- [x] 后端: 充值回调成功时入账余额，避免重复回调重复入账。
- [x] 后端: 提现前校验并扣减余额。
- [x] 前端: 支付错误文案新增“余额不足”映射；余额支付成功时不再提示外链跳转。
- [x] 测试: PaymentFlowAppServiceTest/PaymentCallbackAppServiceTest 通过，backend compile 通过，frontend-user build 通过。
- [ ] 后续增强: 独立 wallet_ledger 表（当前阶段先复用 payment_record 作为流水视图）。

## Update 2026-02-23 (用户端审批-支付闭环与中文化专项规划)
- **Goal:** 修复用户端枚举英文显示、审批后支付跳转链路、保证金金额不可改、防前端篡改扣款、支付成功页回跳，以及管理端看板月份文案异常；同时移除前端错误文案 map 映射，改为后端常量直出中文错误信息。
- **Scope:** `backend` + `frontend-user` + `frontend`（本轮包含管理端看板修复）
- **Status:** planned

### Phase A: 枚举与文案基线收敛
- [ ] 梳理用户端仍直出英文枚举的页面与字段（`paymentType`、`bizType`、`status`、订单/任务状态）。
- [ ] 统一新增/复用中文枚举标签工具（按用户端与管理端共享规则拆分）。
- [ ] 明确“后端错误信息常量直出中文，前端不做中英文 mapping”的改造边界。

### Phase B: 接单审批后直达付款界面
- [ ] 调整用户端“同意接单”成功回调：从当前仅提示改为自动跳转 `/checkout/{orderId}`。
- [ ] 保留状态刷新与消息提示，避免跳转前数据未刷新导致界面抖动。
- [ ] 增加防重入（同一订单审批按钮 loading/禁用）。

### Phase C: 固定保证金金额与后端防篡改扣款
- [ ] 前端支付表单保持金额只读（保证金/尾款均不可编辑），提交不再作为金额权威来源。
- [ ] 后端 `createPaymentCheckout` 改为内部计算应付金额（`WAIT_PAY` 固定取需求保证金，即任务金额一半；`WAIT_RECEIVE` 取尾款规则）。
- [ ] 后端在接口层弱化/移除 `amount/amountFen` 作为必需输入，拒绝依赖前端传入金额。
- [ ] 补充异常常量：金额不匹配/状态不允许支付/余额不足等中文常量化抛出。

### Phase D: 支付成功页与自动回跳
- [ ] 新增用户端“支付成功页”路由（展示当前订单支付信息：支付单号、渠道、金额、状态、时间）。
- [ ] 从 checkout 成功后跳转至成功页。
- [ ] 成功页 5 秒自动返回“接单审批界面”（`/orders/demands/{taskId}`），并提供立即返回按钮。

### Phase E: 管理端数据看板月份标签修复
- [ ] 修复 `StatsPage` 近 6 个月 X 轴文案拼接，消除“09月月”。
- [ ] 统一显示为 `9月` / `10月`（不重复补“月”）。
- [ ] 增加跨年月份显示校验（例如 2025-12 到 2026-01）。

### Phase F: 错误信息机制改造（去前端 map）
- [ ] 删除用户端 `parseApiError` 内中英文映射表，保留通用网络异常与后端 message 透传。
- [ ] 管理端保持同样策略（后端 message 直出）。
- [ ] 后端统一使用 `ErrorMessageConstants` 提供中文错误文本，清理散落英文字符串抛错。
- [ ] 回归验证：关键交互错误提示中文准确，无前端 map 依赖。

### 交付验收标准
- [ ] 用户端枚举在核心页面均显示中文，不再出现英文状态值直出。
- [ ] 同意接单后自动进入付款页，且保证金金额不可修改。
- [ ] 后端按内部规则扣款（保证金=需求金额一半），不依赖前端金额字段。
- [ ] 支付成功后进入成功页，5 秒自动返回接单审批页。
- [ ] 管理端看板 X 轴月份显示正常，不出现“09月月”。
- [ ] 前端不再做中英文错误映射，错误文案由后端常量统一输出中文。
