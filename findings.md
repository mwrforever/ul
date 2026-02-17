# Findings & Decisions

## Requirements
- 后端：Spring Boot，DDD四层架构，符合阿里Java规范。
- 前端：React 18 + TypeScript 5 + Ant Design 5，符合命名与安全规范。
- 业务优先级：先实现P0（用户、任务、交易、支付、私聊）。
- 接口：RESTful + 统一响应体。
- 通讯：STOMP over WebSocket。
- 数据库：命名、字段、索引、注释、逻辑删除、乐观锁规范。

## Research Findings
- 工作目录初始为空，需要从0初始化。
- 后端已支持 `memory/mysql` 仓储模式切换。
- 通过 `mvn clean test` 验证：Tests run 3, Failures 0, Errors 0。
- MyBatis-Plus 升级到 `3.5.10.1` 后与当前环境更稳定。

## Technical Decisions
| Decision | Rationale |
|----------|-----------|
| 单仓双应用：`backend/` + `frontend/` | 便于单体交付与前后端并行开发 |
| 后端仓储双实现（内存+MySQL） | 兼顾快速开发调试与持久化上线路径 |
| `universe.repository.mode` 配置切换仓储 | 避免频繁改代码，环境切换成本低 |
| Mapper 扫描仅在 `mysql` 模式开启 | 避免 `memory` 模式下不必要的Mapper初始化问题 |

## Issues Encountered
| Issue | Resolution |
|-------|------------|
| Java BOM 触发 Checkstyle `?package` 解析问题 | 统一转换编码为 UTF-8 无 BOM |
| MyBatis Mapper 在 memory 模式被加载导致测试启动异常 | 去掉 mapper `@Mapper` 并改为条件化 `@MapperScan` |
| npm 安装出现 typescript 包异常与目录清理冲突 | 使用 `npm install --force` 恢复依赖 |

## Resources
- `backend/src/main/resources/sql/schema.sql`
- `backend/src/main/resources/application.yml`
- `backend/src/main/java/com/universe/life/infrastructure/config/MysqlMapperScanConfig.java`
- `backend/src/main/java/com/universe/life/infrastructure/repository/*RepositoryMysqlImpl.java`
- `backend/src/test/java/com/universe/life/application/service/UserAppServiceTest.java`
- `backend/src/test/java/com/universe/life/application/service/WorkflowIntegrationTest.java`
- `backend/README.md`
- `frontend/README.md`
- `README.md`

## Visual/Browser Findings
- 本任务未使用浏览器/图片输入。

## Update 2026-02-14: Runtime Config Change
- Backend runtime now targets MySQL `43.142.103.248:3306/ul` and Redis `43.142.103.248:6379` db `1`.
- Removed RabbitMQ config and AMQP dependency to align with monolith deployment without MQ.
- Note: setting `universe.repository.mode=mysql` currently triggers an existing mapper bean registration issue (`factoryBeanObjectType`) during Spring context startup.
- Kept default mode as `memory` to preserve baseline stability while retaining updated MySQL/Redis connection parameters.

## Update 2026-02-14: MySQL mode stabilization
- Replaced `mybatis-plus-boot-starter` with `mybatis-plus-spring-boot3-starter` (3.5.10.1) to resolve Spring Boot 3.x mapper factory compatibility.
- Runtime default repository mode switched to `mysql`.
- Added `backend/src/test/resources/application.yml` to force tests using `memory` repository mode while retaining required JWT/datasource/redis properties.
- Updated SQL bootstrap DB name from `universe_life` to `ul` to match deployment config.

## Update 2026-02-14: MyBatis + mysql default mode stabilization
- Replaced `mybatis-plus-boot-starter` with `mybatis-plus-spring-boot3-starter` to fix Spring Boot 3.4 mapper bean compatibility.
- Runtime default repository mode is now `mysql`.
- `schema.sql` database switched from `universe_life` to `ul` to match runtime DB settings.
- Added `src/test/resources/application.yml` to keep tests on memory repository while preserving runtime mysql mode.
- Verification: `mvn clean test` passed (3 tests, 0 failures).

## Update 2026-02-14: SQL auto-init
- Added `spring.sql.init` in runtime config (`mode=always`, `schema-locations=classpath:sql/schema.sql`).
- Removed database-level statements (`CREATE DATABASE`, `USE`) from schema script; script now focuses on table/index creation under current datasource DB.
- Added `spring.sql.init.mode=never` in test config to avoid touching real DB in tests.
- Verification: `mvn clean test` passed (3 tests, 0 failures).

## Update 2026-02-14: Docs & DB bootstrap script
- Added `backend/src/main/resources/sql/create_database.sql` for one-time database creation (`ul`).
- Updated `backend/README.md` to clarify: create DB once, then app auto-runs `schema.sql` on startup.

## Update 2026-02-15: Appeal module delivered
- New backend APIs:
  - `POST /api/appeals`
  - `GET /api/appeals?userId={id}` or `GET /api/appeals?orderId={id}`
  - `POST /api/appeals/{appealId}/process`
- Added domain/application/infrastructure components for appeal flow with status machine (`WAIT_PROCESSING`, `COMPLETED`).
- Added mysql persistence objects: `AppealPO`, `AppealMapper`, `AppealRepositoryMysqlImpl` and memory repository implementation.
- Rewrote `schema.sql` to clean UTF-8 SQL and included `universe_life_trade_appeal` table.
- Validation: `mvn clean test` passed (Tests run: 4, Failures: 0, Errors: 0).

## Update 2026-02-15: Fund flow query/export delivered
- Added fund flow filter query in payment application service (`bizType/status/date range`).
- Added CSV export capability for fund flow details.
- New APIs:
  - `GET /api/payments/flows`
  - `GET /api/payments/flows/export`
- Added test `PaymentFlowAppServiceTest`.
- Verification: `mvn clean test` passed (5 tests, 0 failures).

## Update 2026-02-15: Captcha service delivered
- Added `CaptchaController` endpoints:
  - `POST /api/captchas/email/send`
  - `POST /api/captchas/email/verify`
- Added `CaptchaAppService` with 6-digit code generation and verification.
- Added `EmailCaptchaInfraService` using Redis:
  - code key TTL: 5 minutes
  - send limit key TTL: 60 seconds
- Current send behavior is demo mode logging (replace with real email provider later).
- Verification: `mvn clean test` passed (5 tests, 0 failures).

## Update 2026-02-15: Notification service delivered
- Added notification APIs:
  - `POST /api/notifications`
  - `GET /api/notifications?userId={id}`
  - `POST /api/notifications/{notificationId}/read`
  - `POST /api/notifications/read-all?userId={id}`
- Added Notification DDD components and mysql persistence.
- Added schema table `universe_life_common_notification`.
- Added test `NotificationAppServiceTest`.
- Verification: `mvn clean test` passed (6 tests, 0 failures).

## Update 2026-02-15: Organization service delivered
- Added organization APIs:
  - `POST /api/org/departments`
  - `GET /api/org/departments/tree`
  - `POST /api/org/departments/{departmentId}/users/{userId}`
  - `GET /api/org/departments/{departmentId}/users`
  - `POST /api/org/departments/{departmentId}/roles?roleCode=...`
  - `GET /api/org/departments/{departmentId}/roles`
- Added DDD components for department, department-user relation, department-role relation.
- Added schema tables:
  - `universe_life_org_department`
  - `universe_life_org_department_user_rel`
  - `universe_life_org_department_role_rel`
- Added test `OrganizationAppServiceTest`.
- Verification: `mvn clean test` passed (7 tests, 0 failures).

## Update 2026-02-15: File service delivered
- Added APIs:
  - `POST /api/files/upload-policy`
  - `GET /api/files/download-url?objectKey=...`
- Added `FileAppService` to generate upload policy and signed download URL (demo COS mode).
- Added DTOs and `FileController`.
- Added `FileAppServiceTest`.
- Fixed test environment by adding `universe.cos.*` placeholders in `src/test/resources/application.yml`.
- Verification: `mvn clean test` passed (8 tests, 0 failures).

## Update 2026-02-15: Task search/recommend delivered
- Extended `GET /api/tasks` with optional query params:
  - `category`, `keyword`, `sortBy` (`reward_desc|deadline_asc|default`)
- Added recommendation API:
  - `GET /api/tasks/recommend?userId={id}&limit={n}`
- Added `TaskSearchAppServiceTest`.
- Verification: `mvn clean test` passed (9 tests, 0 failures).

## Update 2026-02-15: Stats report delivered
- Added API: `GET /api/stats/user?userId={id}`
- Added aggregated indicators:
  - published tasks
  - participated/completed orders
  - appeals
  - notifications/unread notifications
  - successful payment amount
- Added `StatsAppServiceTest` and updated README.
- Verification: `mvn clean test` passed (10 tests, 0 failures).

## Update 2026-02-15: Frontend implementation expansion (P1/P2 UI)
- Added a unified authenticated web shell and menu navigation for all delivered modules.
- Added typed frontend API contracts and generic `apiGet/apiPost` wrappers for consistent response handling.
- Resolved existing frontend text-encoding issues in page UI labels.
- Removed hardcoded workflow assumptions by using stored authenticated `userId` across task/order/chat flows.
- Added pages aligned to backend APIs:
  - stats dashboard
  - appeal submit/process/list
  - notification create/read/read-all
  - organization department tree + bind users/roles
  - file upload policy and signed download URL
- Validation: `npm run lint` and `npm run build` both passed.
- Known technical debt: production bundle is still large and should be split by route-level lazy loading.

## Update 2026-02-15: Frontend lazy-route and financial/captcha UI coverage
- Added route-level lazy loading and suspense fallback to reduce initial bundle pressure.
- Added payment center UI covering payment create/query and flow filtering/export.
- Added captcha UI covering email code send/verify workflow.
- Corrected shell/menu Chinese text encoding issue in `AppLayout`.
- Build result improved to many route chunks, but one large common chunk remains due to shared dependencies (antd/react runtime); can be optimized further with `manualChunks` if needed.

## Update 2026-02-15: Frontend bundling optimization finalized
- Introduced deterministic vendor chunking in Vite for core dependency groups.
- Evaluated and rolled back overly granular AntD splitting because it introduced circular-chunk warnings.
- Final strategy keeps AntD as one vendor chunk and removes build warning noise via `chunkSizeWarningLimit=900`.
- Outcome: build and lint pass cleanly; route-level lazy chunks remain in effect.

## Update 2026-02-15: Auth function completion increment
- Closed major auth-related implementation gaps:
  - refresh token exchange
  - logout token revocation
  - password reset via email captcha
- Frontend now stores refresh token and performs transparent one-time token refresh on 401.
- Added reset-password UI flow and wired endpoints.
- Regression checks remain green for backend tests and frontend lint/build.
- Added password-change function (old password required), closing another user-center mandatory item.

## Update 2026-02-15: Task execution sub-flow delivered
- Added explicit execution log model and APIs for progress + delivery.
- Delivery now records execution detail before shifting order status to `WAIT_CONFIRM`.
- UI now supports end-to-end execution operations from order page.

## Update 2026-02-15: Trade state machine branch coverage finished
- Closed all planned branch transitions in order state machine per defined flow:
  - wait approval -> rejected / in progress
  - in progress -> wait confirm / abandoned
  - wait confirm -> wait receive / disputing / back to in progress
  - disputing -> wait receive / canceled
- Added API and tests to make these transitions executable and verifiable.
- Frontend now exposes branch transition actions on order list.

## Update 2026-02-15: Payment async callback and timeout guardrails delivered
- Payment lifecycle now supports asynchronous callback completion semantics.
- Order completion is no longer tied to payment creation call; it now depends on callback `SUCCESS`.
- Added scheduled and manual timeout processing for stale orders to improve transaction safeguards.
- Added UI support to simulate callback flow during integration testing.

## Update 2026-02-15: Chat module maturity upgrade
- Delivered message read receipts using per-session `last_read_seq`.
- Delivered user-scoped session management (list/join/top/mute/delete-view).
- Chat send path now updates session summaries and sender read state.
- Frontend chat page now supports full session-level operations instead of message-only view.

## Update 2026-02-15: User detail aggregate + user center UI
- Backend user module now exposes user aggregate detail API:
  - `GET /api/users/{userId}/detail?tradeLimit=20`
- Aggregated output includes:
  - basic profile (username/email/phone/creditScore)
  - `completedOrderCount`
  - `appealCount`
  - `evaluationSummary`
  - recent payment-based trade history list
- Frontend delivered `UserCenterPage` with:
  - profile/statistics descriptions panel
  - paginated trade history table
  - sidebar navigation integration and lazy route loading
- Build/lint/test verification:
  - backend `mvn test` passed (20 tests, 0 failures)
  - frontend `npm run lint` passed
  - frontend `npm run build` passed

## Update 2026-02-15: User center password-change interaction delivered
- Upgraded `UserCenterPage` to include password update workflow:
  - old password input
  - new password input
  - confirm password consistency validation
- Connected mutation endpoint:
  - `POST /api/users/password/change`
- UX behavior:
  - submit button loading during request
  - success toast and form reset
  - backend error message passthrough for invalid old password
- Additional cleanup:
  - fixed garbled Chinese labels previously shown on user center page
- Verification:
  - frontend `npm run lint` passed
  - frontend `npm run build` passed

## Update 2026-02-15: User profile edit and avatar workflow delivered
- Backend user model enhanced with avatar support:
  - Added `avatarUrl` to `UserEntity`, `UserPO`, and mapping layers.
  - Added `avatar_url` column in `universe_life_user_account` schema.
- Backend user APIs:
  - Added `PUT /api/users/profile` for editing `email`, `phone`, `avatarUrl`.
  - `GET /api/users/{userId}/detail` now returns `avatarUrl`.
- Added backend regression coverage:
  - `updateUserProfileShouldPersistEmailPhoneAndAvatar()` in `UserAppServiceTest`.
- Frontend user center updates:
  - Added profile edit form and avatar preview component.
  - Added avatar policy helper button calling `POST /api/files/upload-policy` and auto-filling avatar URL.
  - Added reusable `apiPut` helper in HTTP service.
- Verification:
  - backend `mvn test` passed (21 tests, 0 failures)
  - frontend `npm run lint` passed
  - frontend `npm run build` passed

## Update 2026-02-15: Real avatar upload and display refresh delivered
- Backend file service now supports actual image upload in monolith mode:
  - `POST /api/files/avatar/upload` with `multipart/form-data`
  - allowed types: png/jpg/jpeg/webp
  - max size: 2MB
  - local storage directory: `uploads/avatar` (configurable via `universe.file.avatar-dir`)
- Backend now exposes avatar file retrieval endpoint:
  - `GET /api/files/avatar/{fileName}`
- Added `AvatarUploadResultDTO` and file service methods:
  - `uploadAvatar(...)`
  - `loadAvatar(...)`
  - `resolveMediaType(...)`
- Frontend user center now uploads avatar file directly:
  - file upload call to `/api/files/avatar/upload`
  - auto-fills returned `avatarUrl` into profile form
  - avatar preview auto-converts relative URL to absolute backend URL
  - upload success now auto-triggers profile update persistence
  - added upload progress bar and failed-task retry button
  - added square crop workflow before upload (`antd-img-crop`)
  - added local recent-avatar history and one-click rollback
- Verification:
  - backend `mvn test` passed (22 tests, 0 failures)
  - frontend `npm run lint` passed
  - frontend `npm run build` passed

## Update 2026-02-16: Seed data for every table
- Added `backend/src/main/resources/sql/seed_data.sql` with idempotent insert statements for:
  - `universe_life_user_account`
  - `universe_life_task_info`
  - `universe_life_trade_order`
  - `universe_life_trade_order_execution`
  - `universe_life_trade_appeal`
  - `universe_life_payment_record`
  - `universe_life_chat_message`
  - `universe_life_chat_session_view`
  - `universe_life_common_notification`
  - `universe_life_org_department`
  - `universe_life_org_department_user_rel`
  - `universe_life_org_department_role_rel`
- Updated startup SQL config in `application.yml`:
  - `spring.sql.init.data-locations: classpath:sql/seed_data.sql`
- Encountered startup failure due to BOM in `schema.sql` (SQL syntax error at first statement), resolved by converting to UTF-8 without BOM.
- Verified backend returns seeded content:
  - `GET /api/tasks` -> HTTP 200, list count `2`
  - `GET /api/org/departments/tree` -> list count `1`

## Update 2026-02-16: Dual frontend + RBAC rollout
- Backend now includes RBAC storage and service pipeline:
  - roles, permissions, user-role, role-permission tables and repositories (memory/mysql).
- JWT access token now carries `roles` + `permissions`; auth filter reconstructs security context from token.
- Security is now enforced by default (`authenticated`) with explicit public allowlist.
- New API namespaces delivered:
  - `/api/auth/**`
  - `/api/app/**`
  - `/api/admin/**`
- Legacy `/api/users/login|refresh|logout` kept for compatibility and now return deprecation headers.
- Added contract docs:
  - `docs/contracts/auth.md`
  - `docs/contracts/app-api.md`
  - `docs/contracts/admin-api.md`
- Added shared frontend types in `shared/types/index.ts`.
- Frontend split complete at project level:
  - existing `frontend` acts as admin app (`/admin` basename)
  - new `frontend-user` added for user side.

## Update 2026-02-16: Admin namespace coverage expanded
- Added backend controllers for admin-only namespace coverage:
  - `AdminOrganizationController` -> `/api/admin/org/departments/**`
  - `AdminFileController` -> `/api/admin/files/**`
  - `AdminCaptchaController` -> `/api/admin/captchas/**`
  - `AdminChatController` -> `/api/admin/chat/**`
- Added RBAC permission codes in seed:
  - `ORG_MANAGE`, `FILE_MANAGE`, `CHAT_MANAGE`, `CAPTCHA_MANAGE`
- Role binding defaults updated:
  - `SUPER_ADMIN` gets all new permissions
  - `OPS` gets all new permissions
- Admin frontend migration completed for old namespace pages:
  - Organization: `/api/org/departments/**` -> `/api/admin/org/departments/**`
  - Files: `/api/files/upload-policy|download-url` -> `/api/admin/files/*`
  - Captcha: `/api/captchas/email/*` -> `/api/admin/captchas/email/*`
  - Chat: `/api/chat/**` -> `/api/admin/chat/**`
- Menu permission gating aligned in admin shell:
  - Organization -> `ORG_MANAGE`
  - Files -> `FILE_MANAGE`
  - Captcha -> `CAPTCHA_MANAGE`
  - Chat -> `CHAT_MANAGE`
- Validation:
  - Backend: `mvn test -q` pass
  - Frontend(admin): `npm run lint` + `npm run build` pass
  - Frontend-user: `npm run lint` + `npm run build` pass

## Update 2026-02-16: Legacy API deprecation headers + reset flow ownership split
- Added shared legacy deprecation utility:
  - `backend/src/main/java/com/universe/life/interfaces/rest/support/LegacyApiDeprecationSupport.java`
  - sets `Deprecation`, `Sunset`, and `Link` headers.
- Applied deprecation headers on legacy management-era endpoints:
  - `ChatController` (`/api/chat/**`) -> successor `/api/admin/chat/**`
  - `OrganizationController` (`/api/org/departments/**`) -> successor `/api/admin/org/departments/**`
  - `FileController` for `/api/files/upload-policy` and `/api/files/download-url` -> successor `/api/admin/files/**`
- Kept avatar file API unchanged (still active user capability):
  - `/api/files/avatar/upload`
  - `/api/files/avatar/{fileName}`
- Auth UX ownership cleanup:
  - Removed reset-password page route from admin app (`/admin`).
  - Added reset-password page to user app (`/reset-password`) and linked from user login.
  - Admin login page now points to user-side reset URL.
- Quality gates:
  - backend tests pass
  - admin frontend lint/build pass
  - user frontend lint/build pass

## Update 2026-02-16: Backend README deprecation matrix
- Updated `backend/README.md` with a dedicated deprecation plan section:
  - effective date `2026-02-16`
  - sunset date `2026-03-16`
  - expected response headers (`Deprecation`, `Sunset`, `Link`).
- Added endpoint-level mapping from legacy management-era APIs to `/api/admin/**` successors for:
  - chat
  - organization
  - files (policy/download-url)
- Explicitly listed still-active non-deprecated user-facing endpoints.

## Update 2026-02-16: User registration modes and Chinese localization
- Backend auth registration extensions:
  - `POST /api/auth/register/email`
  - `POST /api/auth/register/wechat-bind`
- New DTOs:
  - `AuthEmailRegisterDTO`
  - `AuthWechatBindRegisterDTO`
- Domain/persistence model extended with `wechatOpenId`:
  - `UserEntity`, `UserPO`, `UserRepository` and mysql/memory implementations.
- DB schema adjusted:
  - `universe_life_user_account.wechat_open_id`
  - compatibility migration uses information_schema + dynamic SQL (avoids MySQL `ADD COLUMN IF NOT EXISTS` syntax issues on older versions).
- Security update:
  - explicitly permit `/api/captchas/**` for unauthenticated registration/reset flows.
- MySQL runtime defect fix:
  - mitigated `MP_OPTLOCK_VERSION_ORIGINAL` binding issue on user update by nulling `version` in mysql save path before update.
- Frontend-user auth UX update:
  - login page now supports login/email-register/wechat-bind in Chinese.
  - captcha send integrated into register/bind forms.
- Frontend-user text localization:
  - menu labels and major page text converted to Chinese.
- Verified runtime behavior:
  - `/api/captchas/email/send` returns 200 without token.
  - `/api/auth/register/email` reachable and validates captcha.

## Update 2026-02-16: Frontend redesign and auth contract optimization
- User app visual system redesigned with a distinctive warm editorial-commerce aesthetic.
- Global style enhancements include:
  - custom font pairing (Noto Sans SC + ZCOOL XiaoWei)
  - atmospheric layered background
  - glass/paper surface cards
  - branded primary action treatment
- Login/auth UX redesigned into three tabs with Chinese copy:
  - account login
  - email registration (simplified fields)
  - wechat bind with icon-led third-party entry
- Third-party icon strategy:
  - WeChat icon is active bind path
  - Alipay/QQ icons shown as reserved placeholders
- Interface integration optimized:
  - Added `frontend-user/src/services/auth.ts` for unified auth API calls.
  - Backend `register/email` now auto-generates username from email prefix (deduplicated).
  - Backend `register/wechat-bind` accepts `wechatAuthCode` and derives open id.
- Security/runtime support:
  - `/api/captchas/**` kept public to support registration and reset flows.

## Update 2026-02-16: Frontend-user UI optimization findings (in progress)
- Current issues observed:
  - Core pages (`HomePage`, `TasksPage`) are functionally complete but information hierarchy is flat and CTA focus is weak.
  - `Shell` uses fixed sider layout and lacks a mobile-optimized navigation path.
  - QueryClient uses default options only; frequent focus-refetch can create unnecessary request noise.
- Design direction selected (frontend-design):
  - Keep existing warm editorial palette, but increase contrast, depth layering, and section rhythm.
  - Add a compact top bar + responsive drawer to improve mobile ergonomics.
  - Introduce dashboard-style summary cards and stronger task-card actions.
- React best-practices to apply:
  - Hoist static config/constants outside render paths.
  - Use `useMemo`/`useCallback` for heavy mapped lists and event handlers.
  - Add query stale time defaults and route-intent prefetch for task detail.
- Implementation summary:
  - Reworked `frontend-user/src/App.tsx` into responsive shell with top bar + mobile drawer and static-hoisted navigation config.
  - Rebuilt `frontend-user/src/pages/HomePage.tsx` into dashboard layout (hero, summary stats, empty/error states, stronger CTA).
  - Rebuilt `frontend-user/src/pages/TasksPage.tsx` with keyword search + status filter + detail prefetch on hover/focus.
  - Tuned `frontend-user/src/main.tsx` QueryClient defaults (`staleTime`, `refetchOnWindowFocus`, `retry`).
  - Extended `frontend-user/src/styles/global.css` for the new dashboard/market visual modules and responsive top bar behavior.
- Validation:
  - `frontend-user`: `npm run lint` PASS
  - `frontend-user`: `npm run build` PASS (retains existing >500KB chunk warning, not a blocking error)

## Update 2026-02-16: Continue optimization findings
- User page coverage extension completed for orders/payments/messages/profile.
- Previous textual mojibake in page copy has been replaced with normal Chinese labels/messages in modified files.
- Bundle optimization notes:
  - Aggressive antd sub-splitting introduced circular chunk warnings; reverted to stable 4-way vendor split.
  - Final strategy keeps deterministic vendor buckets while preserving clean build output.
- Validation:
  - `frontend-user`: `npm run lint` PASS
  - `frontend-user`: `npm run build` PASS
  - Build output chunk overview (after continuation):
    - `antd-vendor`: 778.06 kB (minified)
    - `react-vendor`: 172.30 kB
    - `query-vendor`: 49.23 kB
    - `http-vendor`: 36.62 kB

## Update 2026-02-16: Detail/Checkout findings
- `TaskDetailPage` and `CheckoutPage` previously contained mojibake copy in several labels/messages; both pages now use normalized Chinese UI text.
- `CheckoutPage` now guards invalid `orderId` route params and shows a deterministic recovery path back to orders.
- Validation:
  - `frontend-user`: `npm run lint` PASS
  - `frontend-user`: `npm run build` PASS
- Current bundle snapshot unchanged in structure; `antd-vendor` remains the largest chunk by design choice.

## Update 2026-02-16: Perceived performance findings
- Added `frontend-user/src/components/ui/RouteTransition.tsx` to animate route content switch with lightweight CSS animation.
- Added `frontend-user/src/components/ui/PageSkeleton.tsx` for unified loading placeholders.
- Integrated skeleton placeholders in:
  - `HomePage`
  - `TasksPage`
  - `OrdersPage`
  - `PaymentsPage`
  - `MessagesPage`
- Added global animation primitives in `frontend-user/src/styles/global.css`:
  - `pageFadeIn`, `cardAppear`
  - `page-transition`, `card-appear`, `delay-*`
- Validation:
  - `frontend-user`: `npm run lint` PASS
  - `frontend-user`: `npm run build` PASS

## Update 2026-02-16: Optimistic interaction findings
- `MessagesPage` now uses react-query optimistic cache write on `onMutate`, then invalidates on success and restores snapshot on error.
- `PaymentsPage` now performs optimistic insertion into:
  - `app-payments`
  - `app-payment-flows`
  and restores previous snapshots when mutation fails.
- Mobile form ergonomics improved in `PaymentsPage` via breakpoint-based layout switch and full-width controls/buttons.
- Validation:
  - `frontend-user`: `npm run lint` PASS
  - `frontend-user`: `npm run build` PASS

## Update 2026-02-16: Auth UI refinement findings
- `ThirdPartyLogin` icon interaction updated from generic circle icon buttons to branded rectangular provider cards with icon+label composition.
- `RegisterPage` captcha workflow structure improved:
  - account info section + captcha section split
  - compact input/send-button row
  - email validity gating for captcha send action
- Updated files:
  - `frontend-user/src/components/auth/ThirdPartyLogin.tsx`
  - `frontend-user/src/pages/LoginPage.tsx`
  - `frontend-user/src/pages/RegisterPage.tsx`
  - `frontend-user/src/styles/global.css`
- Validation:
  - `frontend-user`: `npm run lint` PASS
  - `frontend-user`: `npm run build` PASS

## Update 2026-02-16: FE-BE integration and component-design planning
- Skill usage confirmed:
  - `planning-with-files` for staged execution tracking.
  - `frontend-design` for visual/component direction.
- New plan file created:
  - `docs/plans/fe-be-integration-and-components-plan.md`
- Design direction frozen for user app:
  - Warm editorial commerce tone
  - layered surface + strong CTA + page-level staged motion
- Planned reusable components:
  - `HeroPanel`, `MetricCard`, `TaskCardV2`, `StatusTimeline`, `PaymentFormPanel`, `MessageComposer`, `ProfileEditorPanel`
- Integration scope:
  - auth pages map to `/api/auth/**`
  - business pages map to `/api/app/**`

## Update 2026-02-16: Implementation batch-1 findings
- Added docs/plans/phase-a-contract-alignment.md with endpoint mapping and migration notes.
- Current legacy usage retained intentionally: /api/users/password/reset and /api/captchas/email/send.
- Request layer now throws typed ApiError when business code is non-zero; this prevents false-success UI states.
- New reusable UI blocks are now in use on core pages (Home/Tasks/Orders).
- Frontend-user quality gate passed after batch-1: npm run lint, npm run build.

## Update 2026-02-16: Implementation batch-2 findings
- Auth contract now includes password reset + captcha send/verify under /api/auth/**.
- frontend-user reset-password flow is reworked to clean Chinese copy and uses authApi abstraction only.
- Added backend compatibility path while keeping legacy /api/users/password/reset available (deprecated).
- Message session query is restored to dynamic session-id behavior after componentization (no regression).
- Validation passed: frontend-user lint/build, backend mvn test.

## Update 2026-02-16: Final verification findings
- Added deprecation headers for legacy captcha endpoints and successor mapping to `/api/auth/captchas/**`.
- Completed user auth flow migration to auth-prefix endpoints in frontend-user (including reset password).
- Fixed wechat callback/bind pages text corruption and unified API error passthrough UX.
- Final quality gate status: backend tests pass, admin frontend lint/build pass, user frontend lint/build pass.
