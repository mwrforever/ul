# Findings & Decisions

## Requirements
- åç«¯ï¼šSpring Bootï¼ŒDDDå››å±‚æ¶æ„ï¼Œç¬¦åˆé˜¿é‡ŒJavaè§„èŒƒã€‚
- å‰ç«¯ï¼šReact 18 + TypeScript 5 + Ant Design 5ï¼Œç¬¦åˆå‘½åä¸å®‰å…¨è§„èŒƒã€‚
- ä¸šåŠ¡ä¼˜å…ˆçº§ï¼šå…ˆå®ç°P0ï¼ˆç”¨æˆ·ã€ä»»åŠ¡ã€äº¤æ˜“ã€æ”¯ä»˜ã€ç§èŠï¼‰ã€‚
- æ¥å£ï¼šRESTful + ç»Ÿä¸€å“åº”ä½“ã€‚
- é€šè®¯ï¼šSTOMP over WebSocketã€‚
- æ•°æ®åº“ï¼šå‘½åã€å­—æ®µã€ç´¢å¼•ã€æ³¨é‡Šã€é€»è¾‘åˆ é™¤ã€ä¹è§‚é”è§„èŒƒã€‚

## Research Findings
- å·¥ä½œç›®å½•åˆå§‹ä¸ºç©ºï¼Œéœ€è¦ä»0åˆå§‹åŒ–ã€‚
- åç«¯å·²æ”¯æŒ `memory/mysql` ä»“å‚¨æ¨¡å¼åˆ‡æ¢ã€‚
- é€šè¿‡ `mvn clean test` éªŒè¯ï¼šTests run 3, Failures 0, Errors 0ã€‚
- MyBatis-Plus å‡çº§åˆ° `3.5.10.1` åä¸å½“å‰ç¯å¢ƒæ›´ç¨³å®šã€‚

## Technical Decisions
| Decision | Rationale |
|----------|-----------|
| å•ä»“åŒåº”ç”¨ï¼š`backend/` + `frontend/` | ä¾¿äºå•ä½“äº¤ä»˜ä¸å‰åç«¯å¹¶è¡Œå¼€å‘ |
| åç«¯ä»“å‚¨åŒå®ç°ï¼ˆå†…å­˜+MySQLï¼‰ | å…¼é¡¾å¿«é€Ÿå¼€å‘è°ƒè¯•ä¸æŒä¹…åŒ–ä¸Šçº¿è·¯å¾„ |
| `universe.repository.mode` é…ç½®åˆ‡æ¢ä»“å‚¨ | é¿å…é¢‘ç¹æ”¹ä»£ç ï¼Œç¯å¢ƒåˆ‡æ¢æˆæœ¬ä½ |
| Mapper æ‰«æä»…åœ¨ `mysql` æ¨¡å¼å¼€å¯ | é¿å… `memory` æ¨¡å¼ä¸‹ä¸å¿…è¦çš„Mapperåˆå§‹åŒ–é—®é¢˜ |

## Issues Encountered
| Issue | Resolution |
|-------|------------|
| Java BOM è§¦å‘ Checkstyle `?package` è§£æé—®é¢˜ | ç»Ÿä¸€è½¬æ¢ç¼–ç ä¸º UTF-8 æ—  BOM |
| MyBatis Mapper åœ¨ memory æ¨¡å¼è¢«åŠ è½½å¯¼è‡´æµ‹è¯•å¯åŠ¨å¼‚å¸¸ | å»æ‰ mapper `@Mapper` å¹¶æ”¹ä¸ºæ¡ä»¶åŒ– `@MapperScan` |
| npm å®‰è£…å‡ºç° typescript åŒ…å¼‚å¸¸ä¸ç›®å½•æ¸…ç†å†²çª | ä½¿ç”¨ `npm install --force` æ¢å¤ä¾èµ– |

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
- æœ¬ä»»åŠ¡æœªä½¿ç”¨æµè§ˆå™¨/å›¾ç‰‡è¾“å…¥ã€‚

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

## Update 2026-02-17: User frontend style baseline
- Current user frontend uses desktop `Sider + topbar` admin-like shell; this weakens ecommerce feel.
- Business routes and data APIs are already complete, so this task should focus on shell and visual system refactor without changing API contracts.
- Redesign direction: marketplace storefront with brand top navigation, promotional hero, category quick actions, product-like recommendation cards, and stronger mobile navigation ergonomics.
- React best-practice focus for this refactor:
  - keep route-level lazy loading
  - avoid additional request waterfalls
  - preserve stable callbacks/dependencies where interaction handlers are passed to child components

## Update 2026-02-17: Ecommerce redesign outcomes
- Shell changed from admin-style side navigation to storefront-style top navigation + mobile bottom dock.
- Home page transformed into ecommerce landing layout: promotional hero, quick-action categories, recommended task stream.
- Visual system updated with ecommerce color palette, layered backgrounds, stronger card hierarchy, and refined interactive states.
- Kept API contracts and route structure unchanged; preserved lazy-loaded page boundaries.
- Fixed mojibake in task card labels (reward/cutoff/detail/apply).
- Validation passed: `frontend-user` `npm run lint` and `npm run build`.

## Update 2026-02-17: Chat/Payment refactor findings
- Message UX issue root cause: page required manual sessionId input and directly loaded one fixed session (`task_2001`), not session-list driven.
- Payment UX issue root cause: page allowed arbitrary orderId payment, not bound to actual payable orders, causing business disconnect.
- Refactor strategy:
  - chat: query `/api/app/chat/sessions`, select active session, then load `/history`
  - payment: query `/api/app/orders`, restrict payment initiation to `WAIT_RECEIVE` orders
  - recharge: keep backend contract unchanged while forcing recharge path to stay order-bound on frontend
- Validation passed with current backend APIs; no contract break introduced.

## Update 2026-02-17: Ecommerce UX alignment for chat/payments
- Messages page now follows ecommerce IM pattern: searchable conversation list, unread filter, active conversation pane, bubble chat input area.
- Payments page now follows ecommerce checkout pattern: pending order selection, cashier form, method selection including balance payment, and transaction summaries.
- Removed ad-hoc operator-style forms and replaced with business-flow-driven interactions.
- Fixed mojibake text in both pages by rewriting source files in UTF-8.

## Update 2026-02-17: UX refinements by user feedback
- Payments no longer split records into multiple always-visible modules; records are now user-selected via status filters.
- Messages conversation pane and chat pane now maintain fixed viewport heights with internal scrolling.
- Message history uses incremental fetching by increasing pageSize when chat panel scroll reaches bottom.

## Update 2026-02-17: Wallet module integration
- Wallet entry moved from top-level nav into profile submodule.
- Profile page now owns both profile editing and wallet records filtering.
- Legacy `/payments` path remains compatible via redirect to profile wallet tab.

## Update 2026-02-18: Initial findings for integration task
- Ç°¶Ë·ÖÎªÁ½¸ö¶ÀÁ¢¹¤³Ì£º`frontend-user`£¨ÓÃ»§¶Ë£©Óë `frontend`£¨¹ÜÀí¶Ë£©¡£
- ÓÃ»§¶ËÒÑ´óÁ¿Ê¹ÓÃ `/api/app/**`£¬¹ÜÀí¶ËÒÑ´óÁ¿Ê¹ÓÃ `/api/admin/**`£¬»ù´¡ÁªÍ¨´æÔÚ¡£
- Ö§¸¶ºó¶Ëµ±Ç°ÎªÕ¼Î»ÊµÏÖ£º`PaymentAppService#createPayment` ½öÂä¿â²¢·µ»Ø `paymentId`£¬Î´ÕæÕıµ÷ÓÃÇşµÀ SDK¡£
- µ±Ç°ÅäÖÃÀï `universe.payment.wechat` ÎªÑİÊ¾×Ö¶Î£¨`app-id/mch-id/api-key`£©£¬²»×ãÒÔÖ§³Å¹Ù·½ SDK£¨Í¨³£»¹ĞèÉÌ»§Ö¤ÊéĞòÁĞºÅ¡¢APIv3 key¡¢Ë½Ô¿Â·¾¶¡¢notify URL£©¡£
- ÓÃ»§¶Ë `CheckoutPage` Óë¹ÜÀí¶Ë `PaymentPage` µ±Ç°Ö»Ïû·Ñ `paymentId`£¬Î´Õ¹Ê¾ÇşµÀÖ§¸¶Òıµ¼²ÎÊı£¨Èç code_url£©¡£
- Òò¡°×îĞÂ SDK¡±ÒªÇó£¬ĞèÔÚÏßºËÑé¹Ù·½¿â°æ±¾²¢ÒÔ¹Ù·½ÎÄµµ/²Ö¿âÊ¾ÀıÎª×¼¡£

## Update 2026-02-18: Component/API gap plan (planned + delivered)
### ÓÃ»§¶Ë£¨frontend-user£©
- È±Ê§/ÓÅ»¯Ïî£¨¹æ»®£©£º
  - Ö§¸¶½áËãÒ³È±ÉÙÇşµÀÖ§¸¶Òıµ¼ĞÅÏ¢Õ¹Ê¾£¨¶şÎ¬ÂëÁ´½Ó/ÇşµÀµ¥ºÅ£©¡£
  - Ö§¸¶Á÷³ÌÈ±ÉÙ¡°´´½¨Ö§¸¶ºó¼ÌĞøÖ§¸¶¡±µÄÏÔÊ½¶¯×÷·´À¡¡£
  - Ö§¸¶Ïà¹ØÀàĞÍÎ´³éÏó¶ÀÁ¢ checkout ·µ»Ø½á¹¹¡£
- ÒÑÂäµØ£º
  - `CheckoutPage` ¶Ô½Ó `/api/app/payments/checkout`¡£
  - ĞÂÔö `IPaymentCheckoutResult` ÀàĞÍ²¢Õ¹Ê¾ `channelType/channelOrderNo/channelPayUrl`¡£

### ¹ÜÀí¶Ë£¨frontend£©
- È±Ê§/ÓÅ»¯Ïî£¨¹æ»®£©£º
  - Ö§¸¶´´½¨ºóÎŞ·¨²é¿´ÇşµÀ·µ»Ø²ÎÊı£¬ÅÅÕÏĞÅÏ¢²»×ã¡£
  - ¹ÜÀí¶Ë´´½¨Ö§¸¶ÈÔ×ß¾É½Ó¿Ú£¬È±ÉÙÓëÓÃ»§¶ËÒ»ÖÂµÄ checkout ÓïÒå¡£
- ÒÑÂäµØ£º
  - `PaymentPage` ¶Ô½Ó `/api/admin/payments/checkout`¡£
  - ĞÂÔö¡°Latest Checkout Result¡±Õ¹Ê¾ÇşµÀÖ§¸¶ĞÅÏ¢¡£

### ºó¶Ë£¨backend£©
- È±Ê§/ÓÅ»¯Ïî£¨¹æ»®£©£º
  - Ö§¸¶´´½¨½öÂä¿â£¬ÎŞ¹Ù·½Ö§¸¶ SDK ÏÂµ¥ÄÜÁ¦¡£
  - ÅäÖÃ×Ö¶Î²»×ãÒÔÖ§³ÅÎ¢ĞÅÖ§¸¶¹Ù·½ Java SDK¡£
  - È±ÉÙÍ³Ò»ÇşµÀÍø¹Ø³éÏó£¬²»ÀûÓÚÀ©Õ¹Ö§¸¶±¦/ÒøĞĞ¿¨¡£
- ÒÑÂäµØ£º
  - ÒıÈë `wechatpay-java:0.2.17`¡£
  - ĞÂÔöÖ§¸¶Íø¹Ø³éÏó£º`PaymentChannelGateway` + `PaymentChannelGatewayRouter`¡£
  - ĞÂÔöÎ¢ĞÅÍø¹ØÊµÏÖ£º`WechatNativePaymentChannelGateway`£¨ÆôÓÃºó×ß¹Ù·½ SDK£©¡£
  - ĞÂÔö¶µµ×ÊµÏÖ£º`MockPaymentChannelGateway`£¨±ãÓÚ±¾µØÁªµ÷£©¡£
  - ĞÂÔö checkout ·µ»Ø DTO£º`PaymentCheckoutResultDTO`¡£
  - ĞÂÔö½Ó¿Ú£º
    - `POST /api/app/payments/checkout`
    - `POST /api/admin/payments/checkout`
    - `POST /api/payments/checkout`

## Update 2026-02-20: è®¢å•çŠ¶æ€é‡æ„å‰ç½®å‘ç°

### æœ¬æ¬¡ä»»åŠ¡ç›®æ ‡ï¼ˆç”¨æˆ·æ–°å¢ï¼‰
- å…ˆè¿è¡Œé¡¹ç›®å¹¶é‡æ„ `frontend-user` è®¢å•å‰ç«¯ç»„ä»¶ã€‚
- åˆ†ç±»å¿…é¡»åŸºäºä¸¤å¥—çŠ¶æ€å®šä¹‰ï¼š
  - å‘å¸ƒä»»åŠ¡çŠ¶æ€ï¼ˆå¾…å®¡æ ¸/å®¡æ ¸æ‹’ç»/æ‹›å‹Ÿä¸­/å¾…æ”¯ä»˜/æ”¯ä»˜ä¸­/æ”¯ä»˜å¤±è´¥/è¿›è¡Œä¸­/å·²å®Œæˆ/å·²å–æ¶ˆ/å·²ä¸‹æ¶/å¾…é€€æ¬¾/é€€æ¬¾ä¸­/é€€æ¬¾å¤±è´¥ï¼‰ã€‚
  - æ¥å•åæ ¸å¿ƒçŠ¶æ€ï¼ˆå¾…å®¡æ‰¹/å·²æ‹’ç»/è¿›è¡Œä¸­/å¾…ç¡®è®¤/å¾…æ”¶æ¬¾/äº‰è®®ä¸­/ä»˜æ¬¾ä¸­/å·²å®Œæˆ/å·²æ”¾å¼ƒ/å·²å–æ¶ˆ/å¾…è¯„ä»·ï¼‰ã€‚
- æ˜ç¡®ä¸šåŠ¡å…³é”®ç‚¹ï¼šå‘å¸ƒæ–¹ç¡®è®¤æ¥å•æ—¶ï¼Œéœ€è¦æ”¯ä»˜ 50% å®šé‡‘ã€‚
- æ–°å¢â€œå‘å¸ƒéœ€æ±‚â€ç»„ä»¶å…¥å£ã€‚

### ä»£ç ç°çŠ¶
- è®¢å•é¡µä½äº `frontend-user/src/pages/OrdersPage.tsx`ã€‚
- ç°æœ‰åˆ†ç±»é€»è¾‘ä½¿ç”¨å­—ç¬¦ä¸²æ¨¡ç³ŠåŒ¹é…ï¼š`WAIT_RECEIVE/IN_PROGRESS/PROCESS/SUCCESS/...`ï¼Œä¸æœ€æ–°çŠ¶æ€å®šä¹‰ä¸ä¸€è‡´ã€‚
- é¡µé¢é¡¶éƒ¨å­˜åœ¨ä¸å‡†ç¡®ç»Ÿè®¡å¡ç‰‡ï¼ˆè®¢å•æ€»æ•°/å¾…æ”¯ä»˜/å¤„ç†ä¸­/å·²å®Œæˆï¼‰ï¼Œéœ€åˆ é™¤ã€‚
- æ–‡ä»¶å­˜åœ¨ä¸­æ–‡ä¹±ç ï¼ˆMojibakeï¼‰ï¼Œå½±å“å¯è¯»æ€§å’Œå¯ç»´æŠ¤æ€§ã€‚
- ä»»åŠ¡å¸‚åœºé¡µ `frontend-user/src/pages/TasksPage.tsx` ä»ä½¿ç”¨æ—§çŠ¶æ€æšä¸¾ï¼ˆå¦‚ `IN_PROGRESS`ï¼‰ï¼Œéœ€åœ¨é‡æ„æ—¶ç»Ÿä¸€çŠ¶æ€æ˜ å°„ã€‚

### è¿è¡Œä¸ç¯å¢ƒå‘ç°
- `frontend-user` å­˜åœ¨æ ‡å‡† Vite å¯åŠ¨è„šæœ¬ï¼š`npm run dev`ã€‚
- å¯åŠ¨å‘½ä»¤æ‰§è¡Œä¸­è¢«ç”¨æˆ·ä¸­æ–­ï¼Œå°šæœªå®Œæˆå½“å‰ä¼šè¯ä¸‹çš„é¡µé¢è¡Œä¸ºæ ¸éªŒï¼ˆéœ€è¦åœ¨æ‰§è¡Œé˜¶æ®µé‡è¯•ï¼‰ã€‚

### æŠ€æœ¯å†³ç­–ï¼ˆæœ¬ä»»åŠ¡ï¼‰
- ä½¿ç”¨ `frontend-design`ï¼šåœ¨ç°æœ‰äº§å“é£æ ¼ä¸‹åšä¿¡æ¯æ¶æ„å‡çº§ï¼Œé‡ç‚¹æé«˜çŠ¶æ€å¯ç†è§£æ€§ä¸å¯æ“ä½œæ€§ã€‚
- ä½¿ç”¨ `vercel-react-best-practices`ï¼šæŠ½ç¦»çŠ¶æ€æ˜ å°„å¸¸é‡ã€ä½¿ç”¨æ´¾ç”Ÿæ•°æ®ä¸ç¨³å®šè¿‡æ»¤é€»è¾‘ï¼Œé¿å…é­”æ³•å­—ç¬¦ä¸²ä¸é‡å¤è®¡ç®—ã€‚
- ä¿ç•™å†å²è§„åˆ’æ–‡ä»¶ï¼Œé‡‡ç”¨â€œè¿½åŠ ä¸“é¡¹åŒºå—â€æ–¹å¼è®°å½•æœ¬æ¬¡ä»»åŠ¡ï¼Œé¿å…è¦†ç›–å·²æœ‰ä¸Šä¸‹æ–‡ã€‚

## Update 2026-02-20: è®¢å•çŠ¶æ€é‡æ„æ‰§è¡Œå‘ç°
- `OrdersPage` å·²ä»â€œæ€»æ•°/å¾…æ”¯ä»˜/å¤„ç†ä¸­/å·²å®Œæˆâ€æ”¹ä¸ºâ€œå…¨éƒ¨/å¾…å¤„ç†/æ‰§è¡Œä¸­/ç»“ç®—ä¸­/å·²å®Œæˆ/å¼‚å¸¸å…³é—­â€åˆ†ç»„è§†å›¾ï¼Œå¹¶å±•ç¤ºæ¯ç»„æ•°é‡ã€‚
- æ–°å¢ `orderStatus` çŠ¶æ€æ˜ å°„å·¥å…·ï¼Œå…¼å®¹åç«¯å½“å‰æ—§çŠ¶æ€ï¼ˆå¦‚ `WAIT_APPROVAL`ï¼‰ä¸ç›®æ ‡æ ¸å¿ƒçŠ¶æ€ï¼ˆå¦‚ `PENDING/SUBMIT/PAYMENT`ï¼‰ã€‚
- å‘å¸ƒéœ€æ±‚å…¥å£å·²è½åœ°ä¸ºå¯æäº¤è¡¨å•ç»„ä»¶ï¼Œè°ƒç”¨ `POST /api/app/tasks`ï¼Œå¹¶åœ¨é¡µé¢æ˜ç¡®æç¤ºâ€œç¡®è®¤æ¥å•æ—¶éœ€æ”¯ä»˜ 50% å®šé‡‘â€ã€‚
- åŒæ­¥ä¿®å¤ä»»åŠ¡å¡ç‰‡å’Œä»»åŠ¡è¯¦æƒ…é¡µçš„ä¸­æ–‡å±•ç¤ºä¸ä»»åŠ¡çŠ¶æ€æ˜ å°„ï¼Œé¿å…ç»§ç»­æ˜¾ç¤ºä¹±ç ã€‚
- å‰ç«¯è¿è¡ŒéªŒè¯ç»“æœï¼šVite å¼€å‘æœåŠ¡å¯å¯åŠ¨å¹¶ç›‘å¬ `http://127.0.0.1:5173`ã€‚

## Update 2026-02-20: ç”¨æˆ·ç«¯å…¨å¤±è´¥æ ¹å› ä¸å¤„ç†
- æœ¬åœ°éªŒè¯ `/api/app/tasks` è¿æ¥ `http://localhost:8080` è¿”å› `ECONNREFUSED`ï¼Œå½“å‰ä¼šè¯ä¸‹åç«¯æœªå¯åŠ¨ã€‚
- å‰ç«¯å·²ä»ç¡¬ç¼–ç  `http://localhost:8080` æ”¹ä¸ºï¼š
  - ä¼˜å…ˆ `VITE_API_BASE_URL`
  - é»˜è®¤èµ°ç›¸å¯¹è·¯å¾„ `/api`ï¼ˆç”± Vite ä»£ç†è½¬å‘åˆ° `VITE_API_PROXY_TARGET`ï¼Œé»˜è®¤ `http://localhost:8080`ï¼‰
- äº¤æ˜“é¡µç»“æ„å·²æŒ‰ä¸šåŠ¡æ‹†åˆ†ï¼š
  - æˆ‘çš„éœ€æ±‚ï¼šçŠ¶æ€åˆ†ç»„ + å‘å¸ƒéœ€æ±‚å¼¹çª—
  - æˆ‘çš„è®¢å•ï¼šè®¢å•æ ¸å¿ƒçŠ¶æ€åˆ†ç»„
- å‘å¸ƒéœ€æ±‚è§¦å‘ç‚¹å·²æ”¾åœ¨â€œæˆ‘çš„éœ€æ±‚â€åˆ†ç±»ç»„ä»¶å¤´éƒ¨ã€‚

## Update 2026-02-20: åŒç«¯æ¥å£æ ¸å¯¹ç»“æœ
- ç”¨æˆ·ç«¯ï¼ˆfrontend-userï¼‰ï¼šå½“å‰è°ƒç”¨æ¥å£å‡å¯åœ¨ `/api/app/**`ã€`/api/auth/**`ã€`/api/files/**` åç«¯æ§åˆ¶å™¨ä¸­æ‰¾åˆ°å¯¹åº”å®ç°ã€‚
- ç®¡ç†ç«¯ï¼ˆfrontendï¼‰ï¼šå½“å‰è°ƒç”¨æ¥å£å‡å¯åœ¨ `/api/admin/**`ã€`/api/auth/**`ã€`/api/users/**` åç«¯æ§åˆ¶å™¨ä¸­æ‰¾åˆ°å¯¹åº”å®ç°ã€‚
- å·²æ¸…ç†â€œä¼ªè”è°ƒâ€æ¥æºï¼š
  - ç¡¬ç¼–ç åç«¯åœ°å€ `localhost:8080`ï¼ˆHTTP/WSï¼‰
  - ç®¡ç†é¡µé¢é»˜è®¤æµ‹è¯•ç”¨æˆ·ID `1001`
  - ç®¡ç†èŠå¤©é¡µé»˜è®¤æµ‹è¯•ä¼šè¯ `session_123`
- å¤‡æ³¨ï¼šæ¥å£æ–‡æ¡£ä¸æ§åˆ¶å™¨å®ç°ä¿æŒä¸€è‡´ï¼Œå½“å‰å‰ç«¯è°ƒç”¨æœªå‘ç°è·¯å¾„çº§ä¸åŒ¹é…ã€‚

## Update 2026-02-20: ç”³è¯‰ç”Ÿå‘½å‘¨æœŸèƒ½åŠ›è½åœ°
- ç”¨æˆ·æ¥å•åçš„è®¢å•å¯åœ¨ç”³è¯‰å—ç†åè¿›å…¥ `DISPUTING`ï¼Œå¹¶ä¿ç•™ç”³è¯‰å‰è®¢å•çŠ¶æ€å¿«ç…§ã€‚
- ç”³è¯‰å—ç†åŠ¨ä½œä¼šå†»ç»“å…³é”®é‡‘é¢ï¼ˆè®¢å•é‡‘é¢ã€ä¿è¯é‡‘ï¼‰å¹¶è®°å½•åˆ°ç”³è¯‰è¡¨ã€‚
- å—ç†åè‡ªåŠ¨åˆ›å»ºä¸¤æ¡ç‹¬ç«‹å®¢æœä¼šè¯ï¼šå‘˜å·¥-å‘å¸ƒæ–¹ã€å‘˜å·¥-æ¥å•æ–¹ã€‚
- æ–°å¢å®¢æœè½¬æ¥æ¥å£ï¼ŒæŒ‰å‘˜å·¥IDåˆ‡æ¢å¹¶é‡å»ºä¼šè¯æ¥å…¥ã€‚
- åè°ƒå®šä»·ç»“ç®—é€»è¾‘ï¼š
  - åè°ƒä»· > ä¿è¯é‡‘ï¼šç”Ÿæˆè¡¥æ¬¾è®°å½•ï¼ˆéœ€æ±‚æ–¹è¡¥å·®é¢ï¼‰ï¼›
  - åè°ƒä»· < ä¿è¯é‡‘ï¼šç”Ÿæˆé€€æ¬¾è®°å½•ï¼ˆå¹³å°é€€æ¬¾å·®é¢ï¼‰ï¼›
  - åè°ƒä»· = ä¿è¯é‡‘ï¼šç›´æ¥ç»“æ¡ˆã€‚

## Update 2026-02-21: ½Óµ¥ÉóÅúÓë±£Ö¤½ğÁ÷³ÌÅÅ²é
- ÏÖ×´Æ«²î: approveOrder°Ñ¶©µ¥ÖÃÎªIN_PROGRESS, ÓëÏÈ¸¶±£Ö¤½ğ¹æÔò³åÍ»¡£
- ÏÖ×´Æ«²î: /api/app/orders·µ»Ø·¢²¼·½+½Óµ¥·½¶©µ¥, Ç°¶ËÎÒµÄ½Óµ¥Î´Çø·Ö½ÇÉ«¡£
- ÏÖ×´Æ«²î: WAIT_PAY³¬Ê±½ö¸ÄÈÎÎñ×´Ì¬, Î´Í¬²½¸Ä¶©µ¥×´Ì¬ÇÒÎ´»Ø¹öµ½RECRUITING¡£
- ÏÖ×´Æ«²î: ÎÒµÄĞèÇóÈ±ÉÙ¸ÃÈÎÎñÏÂ½Óµ¥¼ÇÂ¼ÓëÉóÅú²Ù×÷Èë¿Ú¡£


## Update 2026-02-21: Óà¶îÖ§¸¶¹¦ÄÜ¹æ»®Ç°ÖÃ·¢ÏÖ
- ºó¶Ëµ±Ç°²»´æÔÚÕæÊµÇ®°üÕË»§Ä£ĞÍ:
  - `UserEntity` / `UserPO` / `universe_life_user_account` ¾ùÎŞÓà¶î×Ö¶Î¡£
  - `UserDetailDTO` ÎŞ `balanceAmount`£¬Ç°¶Ë `profile.balanceAmount` Îª¿ÉÑ¡Õ¼Î»£¬µ±Ç°¶àÎª `--`¡£
- `PaymentAppService` ¶Ô `BALANCE` Ö§¸¶½öÖ´ĞĞÖ§¸¶ÃÜÂëĞ£Ñé:
  - Î´×öÓà¶î³ä×ãĞÔĞ£Ñé¡£
  - Î´×öÓà¶î¿Û¼õ¡£
  - Î´×öÓà¶îÁ÷Ë®¼ÇÕË¡£
- ³äÖµ/ÌáÏÖ½Ó¿ÚÄ¿Ç°½öĞ´ `payment_record`£¬²¢Î´Ó°ÏìÓÃ»§Óà¶î:
  - `/api/app/payments/wallet/recharge`
  - `/api/app/payments/wallet/withdraw`
- ¶©µ¥Ö§¸¶×´Ì¬ÍÆ½øÒÑ¾ß±¸£¬µ«ÓëÓà¶îÕË»§Î´´òÍ¨:
  - `handlePaymentCallback` ¿ÉÍÆ½ø `WAIT_PAY -> IN_PROGRESS`¡£
  - Óà¶îÖ§¸¶Èô²»ÂäµØÕË»§¿Û¼õ£¬»á²úÉú¡°Ö§¸¶³É¹¦µ«Óà¶î²»±ä¡±µÄÒµÎñÈ±¿Ú¡£

### ½áÂÛ
- Óà¶îÖ§¸¶¹¦ÄÜ²»ÊÇ´¿Ç°¶ËÎÊÌâ£¬±ØĞëÍ¬²½×öºó¶ËÊı¾İÄ£ĞÍºÍ½»Ò×Ô­×ÓĞÔ¸ÄÔì¡£
- ×îĞ¡¿ÉÓÃ±Õ»·Ó¦°üº¬: Óà¶î×Ö¶Î + Óà¶îÁ÷Ë® + BALANCE ¿Û¼õ + ¸öÈËÖĞĞÄÓà¶îÕ¹Ê¾ + ´íÎóÌáÊ¾±ê×¼»¯¡£

## Update 2026-02-21: Óà¶îÖ§¸¶ÊµÊ©½×¶Î·¢ÏÖ
- ±¾ÂÖ²ÉÈ¡×îĞ¡¿ÉÓÃ±Õ»·£ºĞÂÔöÓÃ»§Óà¶î×Ö¶Î + ¸´ÓÃ payment_record ×÷Îª×Ê½ğÁ÷Ë®À´Ô´¡£
- BALANCE Ö§¸¶²»ÔÙ×ßÇşµÀÏÂµ¥£¬´´½¨Ö§¸¶µ¥ºóÖ±½ÓÍê³É¿Û¿îÓë×´Ì¬ÍÆ½ø¡£
- ³äÖµÈëÕË¸ÄÎªÓÉÖ§¸¶»Øµ÷ SUCCESS ´¥·¢£¬ÇÒÍ¨¹ı×´Ì¬ÃİµÈ±ÜÃâÖØ¸´ÈëÕË¡£
- Ç°¶Ë¼æÈİ balanceAmount Îª number/string Á½ÖÖĞòÁĞ»¯ĞÎÊ½£¨formatYuan ÒÑ¿É¼æÈİ£©¡£

## Update 2026-02-23: ÉóÅúÖ§¸¶Á´Â·ÓëÖĞÎÄ»¯×¨ÏîÏÖ×´
### 1) ÓÃ»§¶ËÉóÅúºóÎ´×Ô¶¯Ìø×ªÖ§¸¶Ò³
- Î»ÖÃ£º`frontend-user/src/pages/orders/DemandDetailPage.tsx`
- ÏÖ×´£º`approveMutation.onSuccess` Ö»µ¯ÌáÊ¾²¢Ë¢ĞÂ²éÑ¯£¬Î´Ìø×ªµ½½áËãÒ³¡£

### 2) Ö§¸¶½ğ¶îËäÇ°¶Ë½û¸Ä£¬µ«ºó¶ËÈÔĞÅÈÎÇ°¶ËÈë²Î
- Ç°¶Ë£º`frontend-user/src/components/ui/PaymentFormPanel.tsx` ÔÚ `fixedAmount` ³¡¾°½ûÓÃ½ğ¶îÊäÈë¡£
- ºó¶Ë£º`backend/src/main/java/com/universe/life/application/service/PaymentAppService.java`
  - ÏÈ½âÎö `payDTO.amount/amountFen` µÃµ½ `amount`£¬ÔÙÓë `expectedAmount` ±È½Ï¡£
  - ÈÔÊôÓÚ¡°ÒÀÀµÇ°¶Ë´«½ğ¶îÔÙĞ£Ñé¡±µÄÄ£Ê½£¬²»ÊÇ¡°ºó¶ËÄÚ²¿¼ÆËã½ğ¶î²¢¿Û¿î¡±¡£

### 3) ±£Ö¤½ğ¹æÔòÒÑÓĞ»ù´¡µ«Ğèºó¶ËÊÕ¿Ú
- ·¢²¼ĞèÇóÊ±ÒÑ°´ 50% ¼ÆËã±£Ö¤½ğ£º`backend/src/main/java/com/universe/life/application/service/TaskAppService.java`¡£
- Ö§¸¶Ê± `WAIT_PAY` Ê¹ÓÃ `task.depositAmount`£¬µ«µ±Ç°ÈÔÍ¨¹ı±È½ÏÇ°¶Ë´«Èë½ğ¶îÊµÏÖ¡£

### 4) Ö§¸¶³É¹¦Ò³È±Ê§£¬ÎŞ·¨ 5 Ãë×Ô¶¯»ØÌøÉóÅúÒ³
- Î»ÖÃ£º`frontend-user/src/pages/CheckoutPage.tsx`
- ÏÖ×´£º³É¹¦ºó½öÔÚµ±Ç°Ò³Õ¹Ê¾Ö§¸¶Òıµ¼ĞÅÏ¢£¬Ã»ÓĞ¶ÀÁ¢³É¹¦Ò³Óëµ¹¼ÆÊ±»ØÌøÂß¼­¡£

### 5) ¹ÜÀí¶Ë¿´°å¡°09ÔÂÔÂ¡±¸ùÒò
- Î»ÖÃ£º`frontend/src/pages/StatsPage.tsx`
- ÏÖ×´£º`Intl.DateTimeFormat('zh-CN', { month: '2-digit' })` ½á¹û±¾ÉíÒÑº¬¡°ÔÂ¡±£¬´úÂëÓÖÆ´½ÓÒ»´Î¡°ÔÂ¡±¡£

### 6) Ç°¶Ë´íÎóÎÄ°¸ map ÈÔ´æÔÚ
- Î»ÖÃ£º`frontend-user/src/services/http.ts` µÄ `parseApiError`¡£
- ÏÖ×´£º´æÔÚÓ¢ÎÄ key -> ÖĞÎÄÎÄ°¸Ó³Éä±í£¬Óë¡°ºó¶Ë³£Á¿Ö±³öÖĞÎÄ´íÎó¡±ÒªÇó³åÍ»¡£

### 7) ºó¶Ë´íÎó³£Á¿ÏÖ×´·çÏÕ
- Î»ÖÃ£º`backend/src/main/java/com/universe/life/common/exception/ErrorMessageConstants.java`
- ÏÖ×´£ºÒÑÓĞ¼¯ÖĞ³£Á¿£¬µ«´æÔÚ±àÂëÏÔÊ¾Òì³££¬ÇÒÈÔÓĞÉ¢ÂäÓ¢ÎÄÓ²±àÂë `BizException("...")`¡£

### 8) ±¾×¨ÏîÖ±½ÓÓ°ÏìÎÄ¼ş
- ÓÃ»§¶Ë£º
  - `frontend-user/src/pages/orders/DemandDetailPage.tsx`
  - `frontend-user/src/pages/CheckoutPage.tsx`
  - `frontend-user/src/components/ui/PaymentFormPanel.tsx`
  - `frontend-user/src/services/http.ts`
  - `frontend-user/src/utils/orderStatus.ts`
  - `frontend-user/src/utils/taskStatus.ts`
- ºó¶Ë£º
  - `backend/src/main/java/com/universe/life/application/service/PaymentAppService.java`
  - `backend/src/main/java/com/universe/life/interfaces/rest/AppPaymentController.java`
  - `backend/src/main/java/com/universe/life/interfaces/rest/dto/app/AppPayDTO.java`
  - `backend/src/main/java/com/universe/life/common/exception/ErrorMessageConstants.java`
- ¹ÜÀí¶Ë£º
  - `frontend/src/pages/StatsPage.tsx`