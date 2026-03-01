# Findings

## 2026-02-24 - Upload/Chat Current State

### Backend
- 现有 `FileAppService` 体量过大，混合了：
  - 配置注入
  - key 生成
  - STS 签发
  - COS copy/delete/head/sign
  - 本地文件存储（头像/历史 chat public）
  - DTO 组装
- 该类同时承担 application + domain + infrastructure 职责，违反 DDD 分层边界。
- 已有接口能力：
  - `POST /api/files/chat/upload-credential`
  - `POST /api/files/chat/commit`
  - `POST /api/files/chat/sign-url`
  - `POST /api/files/chat/sign-urls`
  - 仍有 `POST /api/files/chat/upload`（后端直传）

### Frontend
- 管理端聊天已采用 credential + commit 直传链路。
- 用户端聊天当前存在 fallback 到 `/api/files/chat/upload`，与“必须前端直传”目标冲突。
- 用户端此前缺少 WS 订阅逻辑，已补；本次任务重点转向上传架构 DDD 重构。

### Security/Access
- 目标模型应为：
  1) 前端拿临时凭证上传临时桶对象。
  2) 后端 commit 将对象搬迁到正式桶。
  3) 后端签发带时效签名下载 URL。
  4) 客户端仅持签名 URL 访问。
  5) object key 按日分层存储，目录格式 `yyyy/MM/dd`。

### DDD Gap Summary
- 缺失清晰的领域端口抽象（ObjectStorage、TemporaryCredential）。
- 缺失应用服务用例拆分（chat file vs avatar file）。
- controller 与 DTO 直接耦合基础设施细节。

## 2026-02-24 - Concrete Refactor Targets

### Files to Refactor (Primary)
- `backend/src/main/java/com/universe/life/application/service/FileAppService.java`
- `backend/src/main/java/com/universe/life/interfaces/rest/FileController.java`
- `backend/src/main/java/com/universe/life/interfaces/rest/AdminFileController.java`
- `frontend-user/src/pages/MessagesPage.tsx`（移除 fallback 到 `/api/files/chat/upload`）
- `frontend/src/pages/ChatPage.tsx`（确认仅走直传链路）

### Existing API Contract to Preserve
- `POST /api/files/chat/upload-credential`
- `POST /api/files/chat/commit`
- `POST /api/files/chat/sign-url`
- `POST /api/files/chat/sign-urls`
- `POST /api/files/avatar/upload`

### API Planned Adjustment
- `POST /api/files/chat/upload`
  - 从业务主流程移除（前端不再调用）。
  - 视迁移策略决定保留兼容或显式废弃。

## 2026-02-24 - Migration Implemented

### Backend DDD Landing
- 聊天上传链路已迁移至 DDD 分层：
  - `application`: `ChatFileAppService`
  - `domain`: `ChatFileDomainService` + 存储端口接口
  - `infrastructure`: Tencent COS/STS 适配器
  - `config`: `CosStorageProperties`
- `FileController` 聊天接口已切换到 `ChatFileAppService`。
- `/api/files/chat/upload` 已显式废弃（410 业务错误），避免继续走后端直传。

### Frontend Alignment
- 用户端 `MessagesPage` 已移除 `/api/files/chat/upload` fallback。
- 管理端/用户端都走：
  - `upload-credential` -> 前端直传 COS 临时桶 -> `commit` -> 使用签名 URL。
