# Admin API Contract (`/api/admin/**`)

## Dashboard
- `GET /api/admin/dashboard/user?userId=...`
- Permission: `DASHBOARD_VIEW`

## Task Review
- `GET /api/admin/tasks/review`
- `POST /api/admin/tasks/review/{taskId}/approve|open`
- Permission: `TASK_REVIEW`

## Orders
- `GET /api/admin/orders?userId=...`
- `POST /api/admin/orders/{orderId}/approve|reject|resolve-dispute/receive|resolve-dispute/cancel`
- Permission: `ORDER_MANAGE`

## Payments
- `POST /api/admin/payments`
- `POST /api/admin/payments/checkout`
- `POST /api/admin/payments/callback`
- `GET /api/admin/payments?userId=...`
- `GET /api/admin/payments/flows?userId=...`
- `GET /api/admin/payments/flows/export?userId=...`
- Permission: `ORDER_MANAGE`

## Appeals
- `GET /api/admin/appeals`
- `POST /api/admin/appeals/{appealId}/process` (accept/reject, requires `staffUserId`)
- `POST /api/admin/appeals/{appealId}/mediate` (submit `actualPaidAmountFen`, settle by actual paid amount)
- `POST /api/admin/appeals/{appealId}/transfer` (transfer by staff user id)
- Permission: `APPEAL_PROCESS`

## Users
- `GET /api/admin/users/{userId}/detail`
- Permission: `USER_VIEW`

## Notifications
- `POST /api/admin/notifications`
- `GET /api/admin/notifications`
- `POST /api/admin/notifications/{notificationId}/read`
- Permission: `NOTIFICATION_MANAGE`

## Organization
- `POST /api/admin/org/departments`
- `GET /api/admin/org/departments/tree`
- `POST /api/admin/org/departments/{departmentId}/users/{userId}`
- `GET /api/admin/org/departments/{departmentId}/users`
- `POST /api/admin/org/departments/{departmentId}/roles?roleCode=...`
- `GET /api/admin/org/departments/{departmentId}/roles`
- Permission: `ORG_MANAGE`

## Files
- `POST /api/admin/files/upload-policy`
- `GET /api/admin/files/download-url?objectKey=...`
- Permission: `FILE_MANAGE`

## Captcha
- `POST /api/admin/captchas/email/send`
- `POST /api/admin/captchas/email/verify`
- Permission: `CAPTCHA_MANAGE`

## Chat
- `POST /api/admin/chat/send`
- `GET /api/admin/chat/history`
- `POST /api/admin/chat/sessions/join`
- `GET /api/admin/chat/sessions`
- `POST /api/admin/chat/sessions/{sessionId}/read|top|mute|delete-view`
- Permission: `CHAT_MANAGE`
