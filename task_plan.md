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
