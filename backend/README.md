# Backend

## Run
1. 启动 MySQL 与 Redis（单体架构不依赖消息中间件）。
2. 首次执行 `src/main/resources/sql/create_database.sql` 创建数据库 `ul`。
3. 复制 `backend/.env.dev.example` 为 `backend/.env.dev` 并填写本地配置。
4. 在 `backend` 目录执行：
   - `mvn spring-boot:run`

## Env File
- 后端默认会尝试导入以下文件（可选）：
  - `backend/.env.dev`
  - `.env.dev`（当前工作目录）
- 文件格式为 `KEY=VALUE`（按 `.properties` 解析）。

## Database Init
- 应用启动时会自动执行 `src/main/resources/sql/schema.sql` 创建/更新表结构。
- `schema.sql` 不再包含 `CREATE DATABASE` 与 `USE`，避免与数据源初始化顺序冲突。

## Repository Mode
- 仅支持 MySQL 持久化仓储实现。
- 启动前请确保数据库可用，并按需设置 `SPRING_SQL_INIT_MODE`（默认 `always`）。

## P0 API
- 用户：`POST /api/users/register`、`POST /api/users/login`
- 用户令牌：`POST /api/users/refresh`、`POST /api/users/logout`
- 用户详情：`GET /api/users/{userId}/detail?tradeLimit=20`
- 用户资料：`PUT /api/users/profile`
- 用户密码：`POST /api/users/password/reset`
- 用户密码修改：`POST /api/users/password/change`
- 任务：`POST /api/tasks`、`POST /api/tasks/{taskId}/approve`、`POST /api/tasks/{taskId}/open`、`POST /api/tasks/apply`、`GET /api/tasks`
- 任务搜索/推荐：`GET /api/tasks?category=design&keyword=logo&sortBy=reward_desc`、`GET /api/tasks/recommend?userId=1&limit=10`
- 订单：`POST /api/orders/{orderId}/approve|reject|submit|confirm|back|dispute|resolve-dispute/receive|resolve-dispute/cancel|receive|abandon|cancel`、`POST /api/orders/timeout/process`、`GET /api/orders?userId=1`
- 订单执行：`POST /api/orders/{orderId}/progress`、`POST /api/orders/{orderId}/deliver`、`GET /api/orders/{orderId}/progress`
- 申诉：`POST /api/appeals`、`POST /api/appeals/{appealId}/process`、`GET /api/appeals?userId=1`
- 支付：`POST /api/payments`、`POST /api/payments/callback`、`GET /api/payments?userId=1`
- 流水：`GET /api/payments/flows?userId=1&bizType=DEPOSIT_OR_BALANCE&status=SUCCESS`、`GET /api/payments/flows/export?userId=1`
- 聊天：`POST /api/chat/send`、`GET /api/chat/history`、`POST /api/chat/sessions/join`、`GET /api/chat/sessions`、`POST /api/chat/sessions/{sessionId}/read|top|mute|delete-view`
- 验证码：`POST /api/captchas/email/send`、`POST /api/captchas/email/verify`
- 通知：`POST /api/notifications`、`GET /api/notifications?userId=1`、`POST /api/notifications/{notificationId}/read`、`POST /api/notifications/read-all?userId=1`
- 组织：`POST /api/org/departments`、`GET /api/org/departments/tree`、`POST /api/org/departments/{departmentId}/users/{userId}`、`GET /api/org/departments/{departmentId}/users`、`POST /api/org/departments/{departmentId}/roles?roleCode=AUDITOR`
- 文件：`POST /api/files/upload-policy`、`GET /api/files/download-url?objectKey=...`
- 头像上传：`POST /api/files/avatar/upload`、`GET /api/files/avatar/{fileName}`
- 统计：`GET /api/stats/user?userId=1`
- WebSocket：`/ws/chat`，STOMP `@MessageMapping('/chat.send')`

## Notes
- 当前仅支持 MySQL 仓储实现。
- 支付/COS 等第三方参数仍是随机占位值，待替换为真实配置。

## RBAC + New Prefix API
- 认证接口：`/api/auth/login|refresh|logout|register/email|register/wechat-bind|wechat/login|wechat/bind-email`
- 用户端接口前缀：`/api/app/**`
- 管理端接口前缀：`/api/admin/**`
- 兼容旧登录接口：`/api/users/login|refresh|logout`（响应头含 `Deprecation: true`）

### RBAC Tables
- `universe_life_sys_role`
- `universe_life_sys_permission`
- `universe_life_sys_user_role_rel`
- `universe_life_sys_role_permission_rel`

### Default Roles
- `SUPER_ADMIN`
- `OPS`
- `AUDITOR`
- `USER`

## Legacy API Deprecation Plan
- Effective date: `2026-02-16`
- Sunset date: `2026-03-16` (RFC 1123 header: `Mon, 16 Mar 2026 00:00:00 GMT`)
- Legacy endpoints now return:
  - `Deprecation: true`
  - `Sunset: Mon, 16 Mar 2026 00:00:00 GMT`
  - `Link: <...>; rel="successor-version"`

### Legacy -> Successor Mapping
| Legacy Endpoint | Successor Endpoint |
|---|---|
| `/api/chat/send` | `/api/admin/chat/send` |
| `/api/chat/history` | `/api/admin/chat/history` |
| `/api/chat/sessions` | `/api/admin/chat/sessions` |
| `/api/chat/sessions/join` | `/api/admin/chat/sessions/join` |
| `/api/chat/sessions/{sessionId}/read` | `/api/admin/chat/sessions/{sessionId}/read` |
| `/api/chat/sessions/{sessionId}/top` | `/api/admin/chat/sessions/{sessionId}/top` |
| `/api/chat/sessions/{sessionId}/mute` | `/api/admin/chat/sessions/{sessionId}/mute` |
| `/api/chat/sessions/{sessionId}/delete-view` | `/api/admin/chat/sessions/{sessionId}/delete-view` |
| `/api/org/departments` | `/api/admin/org/departments` |
| `/api/org/departments/tree` | `/api/admin/org/departments/tree` |
| `/api/org/departments/{departmentId}/users/{userId}` | `/api/admin/org/departments/{departmentId}/users/{userId}` |
| `/api/org/departments/{departmentId}/users` | `/api/admin/org/departments/{departmentId}/users` |
| `/api/org/departments/{departmentId}/roles` | `/api/admin/org/departments/{departmentId}/roles` |
| `/api/files/upload-policy` | `/api/admin/files/upload-policy` |
| `/api/files/download-url` | `/api/admin/files/download-url` |

### Still Active Legacy Endpoints (Not Deprecated)
- `/api/files/avatar/upload`
- `/api/files/avatar/{fileName}`
- `/api/captchas/email/send`
- `/api/captchas/email/verify`
- `/api/users/password/reset`

### Update 2026-02-16 (Auth-prefix migration completion)
- Added auth-prefixed alias endpoints:
  - `/api/auth/password/reset`
  - `/api/auth/captchas/email/send`
  - `/api/auth/captchas/email/verify`
- Legacy compatibility endpoints now deprecated with headers:
  - `/api/users/password/reset` -> `/api/auth/password/reset`
  - `/api/captchas/email/send` -> `/api/auth/captchas/email/send`
  - `/api/captchas/email/verify` -> `/api/auth/captchas/email/verify`
