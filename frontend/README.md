# Frontend Admin

## Run
- `npm install`
- `npm run dev`

## Deploy Base
- This app is the admin console and is mounted at `/admin` (configured by `BrowserRouter basename="/admin"`).

## Auth
- Login/refresh/logout use `/api/auth/**`.
- JWT payload carries `roles` and `permissions` and menu items are filtered by permission.

## Contract
- Admin API contract: `../docs/contracts/admin-api.md`
