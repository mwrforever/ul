# App API Contract (`/api/app/**`)

## Tasks
- `GET /api/app/tasks`
- `GET /api/app/tasks/recommend`
- `POST /api/app/tasks`
- `POST /api/app/tasks/apply`

## Orders
- `GET /api/app/orders`
- `GET /api/app/orders/{orderId}/progress`
- `POST /api/app/orders/{orderId}/progress`
- `POST /api/app/orders/{orderId}/deliver`
- `POST /api/app/orders/{orderId}/confirm|back|dispute`

## Payments
- `POST /api/app/payments`
- `POST /api/app/payments/checkout`
- `POST /api/app/payments/wallet/recharge`
- `POST /api/app/payments/wallet/withdraw`
- `GET /api/app/payments`
- `GET /api/app/payments/flows`

## Appeals
- `POST /api/app/appeals`
- `GET /api/app/appeals`

## Chat
- `POST /api/app/chat/send`
- `GET /api/app/chat/history`
- `GET /api/app/chat/sessions`
- `POST /api/app/chat/sessions/join|{sessionId}/read|{sessionId}/top|{sessionId}/mute|{sessionId}/delete-view`

## Profile
- `GET /api/app/profile`
- `PUT /api/app/profile`

All endpoints require `Authorization: Bearer <accessToken>`.
