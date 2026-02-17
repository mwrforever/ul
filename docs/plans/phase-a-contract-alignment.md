# Phase A Contract Alignment (2026-02-16)

## Scope
- Frontend app: `frontend-user`
- Contracts:
  - `docs/contracts/auth.md`
  - `docs/contracts/app-api.md`

## Endpoint Mapping Check
| Frontend Call Site | Current Endpoint | Contract Status | Action |
|---|---|---|---|
| `frontend-user/src/services/auth.ts` `login` | `/api/auth/login` | Aligned | Keep |
| `frontend-user/src/services/auth.ts` `registerByEmail` | `/api/auth/register/email` | Aligned | Keep |
| `frontend-user/src/services/auth.ts` `wechatLogin` | `/api/auth/wechat/login` | Aligned | Keep |
| `frontend-user/src/services/auth.ts` `bindWechatByEmail` | `/api/auth/wechat/bind-email` | Aligned | Keep |
| `frontend-user/src/services/auth.ts` `getWechatOauthUrl` | `/api/auth/wechat/oauth-url` | Aligned | Keep |
| `frontend-user/src/pages/HomePage.tsx` | `/api/app/tasks/recommend` | Aligned | Keep |
| `frontend-user/src/pages/TasksPage.tsx` | `/api/app/tasks`, `/api/app/tasks/apply`, `/api/app/tasks/{id}` | Aligned | Keep |
| `frontend-user/src/pages/OrdersPage.tsx` | `/api/app/orders` | Aligned | Keep |
| `frontend-user/src/pages/PaymentsPage.tsx` | `/api/app/payments`, `/api/app/payments/flows` | Aligned | Keep |
| `frontend-user/src/pages/MessagesPage.tsx` | `/api/app/chat/send`, `/api/app/chat/history` | Aligned | Keep |
| `frontend-user/src/pages/ProfilePage.tsx` | `/api/app/profile` | Aligned | Keep |
| `frontend-user/src/pages/ResetPasswordPage.tsx` | `/api/auth/password/reset` | Aligned | Keep |
| `frontend-user/src/services/auth.ts` `sendEmailCaptcha` | `/api/auth/captchas/email/send` | Aligned | Keep |

## Type/Response Alignment
- Unified response envelope in frontend request layer:
  - `IApiResponse<T> = { code, message, data }`
- Added runtime guard:
  - if `code !== 0`, frontend now throws a typed `ApiError`.
- Impact:
  - page mutations can show backend `message` directly via `parseApiError`.

## Next Changes for Full Freeze
1. Keep legacy endpoints (`/api/users/password/reset`, `/api/captchas/**`) as compatibility aliases during migration window.
2. Add deprecation header plan for the legacy reset-password route.
3. Continue aligning all user frontend actions to `auth.md` and `app-api.md` only.
