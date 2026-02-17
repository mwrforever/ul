# Auth Contract

## Endpoints
- `POST /api/auth/login`
- `POST /api/auth/register/email`
- `POST /api/auth/register/wechat-bind`
- `GET /api/auth/wechat/oauth-url?redirectUri={encodedUri}`
- `POST /api/auth/wechat/login`
- `POST /api/auth/wechat/bind-email`
- `GET /api/auth/wechat/callback/verify?signature=...&timestamp=...&nonce=...&echostr=...`
- `POST /api/auth/captchas/email/send`
- `POST /api/auth/captchas/email/verify`
- `POST /api/auth/password/reset`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`

## WeChat OAuth
- `GET /api/auth/wechat/oauth-url` response:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "authorizeUrl": "https://open.weixin.qq.com/connect/oauth2/authorize?...",
    "state": "random_state_token"
  }
}
```
- `POST /api/auth/wechat/login` request:
```json
{
  "wechatAuthCode": "code_from_wechat_callback",
  "state": "random_state_token"
}
```

## Login Response
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "accessToken": "string",
    "refreshToken": "string",
    "userId": 1001,
    "roles": ["SUPER_ADMIN"],
    "permissions": ["DASHBOARD_VIEW", "TASK_REVIEW"]
  }
}
```

## Compatibility
Legacy endpoints `/api/users/login|refresh|logout` are available with `Deprecation: true` response header.
