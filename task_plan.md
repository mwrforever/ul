# Task Plan

## Goal
在不破坏现有业务行为的前提下，按阿里 Java DDD 分层规范重构聊天图片/文件上传能力：
1. 前端仅直传临时桶（COS）。
2. 后端只负责签发上传临时密钥、临时桶到正式桶搬迁、下载签名。
3. 文件访问必须使用签名 URL。
4. 清理当前 FileAppService 的职责堆叠问题，拆分为符合 DDD 的应用层编排 + 领域规则 + 基础设施实现。
5. 文件对象键目录必须按天分层：`yyyy/MM/dd`（例如 `chat/2026/02/24/uuid-name.png`）。

## Constraints
- 必须兼容当前会话消息发送/附件消息格式。
- 不能破坏头像上传等非聊天文件能力。
- 保留现有接口语义，必要时通过渐进方式迁移。
- 仓库当前存在大量未提交改动，重构只触达本任务相关文件。

## Phases
- [completed] Phase 1: 现状审计与目标架构设计（文件上传链路、DDD 分层边界、迁移策略）
- [completed] Phase 2: 后端领域与应用重构（拆分 FileAppService，抽象 domain/infrastructure 网关）
- [completed] Phase 3: 接口层与前端联调（仅直传模式，移除聊天文件后端直传依赖）
- [completed] Phase 4: 回归验证与文档（编译、关键路径验证、迁移说明）

## Target DDD Structure (Planned)
- interfaces
  - `FileController` 仅做 DTO 入参校验与调用应用服务。
- application
  - `ChatFileAppService`：编排“签发上传凭证 -> 提交搬迁 -> 签发下载 URL”。
  - `AvatarFileAppService`：头像上传独立用例。
  - `assembler`：DTO 与领域对象转换。
- domain
  - `model/file`：值对象（ObjectKey、BucketName、SignedUrlSpec、UploadCredentialSpec）。
  - `service/ChatFileDomainService`：object key 规则、业务校验。
  - `repository`：`ObjectStorageRepository`、`TemporaryCredentialRepository`（端口）。
- infrastructure
  - `storage/cos/TencentCosObjectStorageRepository`
  - `storage/cos/TencentStsTemporaryCredentialRepository`
  - `config/CosStorageProperties`（统一配置聚合）

## Detailed Implementation Blueprint

### Backend Refactor Plan
1. 新增配置聚合对象
   - `infrastructure/config/properties/CosStorageProperties`
   - 统一承载 bucket/tempBucket/region/secret/sts/chatSignExpire 等配置，替换 service 内散落 `@Value`。
2. 新增领域端口（domain repository interfaces）
   - `domain/repository/ObjectStorageRepository`
     - `copyObject(...)`, `deleteObject(...)`, `headObject(...)`, `signDownloadUrl(...)`
   - `domain/repository/TemporaryCredentialRepository`
     - `issueChatUploadCredential(...)`
3. 新增领域服务（domain service）
   - `domain/service/ChatFileDomainService`
   - 负责 objectKey 规则（temp/formal，按天目录 `yyyy/MM/dd`）、输入合法性校验、批量签名数量约束等纯业务规则。
4. 新增应用服务（application service）
   - `application/service/ChatFileAppService`
     - `createUploadCredential`
     - `commitUploadedFile`
     - `signFile`
     - `signFiles`
   - `application/service/AvatarFileAppService`
     - 头像上传/读取能力迁移，保持原行为。
5. 基础设施实现（infrastructure）
   - `infrastructure/storage/cos/TencentCosObjectStorageRepository`
   - `infrastructure/storage/cos/TencentStsTemporaryCredentialRepository`
   - COS SDK 细节只在 infrastructure 层出现。
6. 接口层改造（interfaces）
   - `FileController` 与 `AdminFileController` 仅依赖应用服务。
   - 移除聊天文件后端直传主流程依赖：
     - 将 `/api/files/chat/upload` 标记废弃并从前端调用路径移除。
     - 可选：短期保留接口但返回明确错误码/提示，用于压测和灰度过渡。

### Frontend Refactor Plan
1. 管理端、用户端统一聊天上传流程：
   - `upload-credential` -> 前端 COS 直传临时桶 -> `commit`
2. 删除用户端 fallback `/api/files/chat/upload` 逻辑。
3. 保留签名 URL 展示逻辑（commit 结果中的 `fileUrl`）。
4. 错误提示统一：
   - STS 配置错误
   - commit 失败
   - 签名失败

### Compatibility & Migration
1. 先引入新应用服务与端口，不立即改 controller 路由。
2. controller 先平滑切换到新应用服务，保持 API schema 不变。
3. 前端在同一批次切掉 fallback，确保上线后只有直传链路。
4. 观察期后再决定是否完全下线 `/api/files/chat/upload`。

## Validation Matrix
- 编译验证：`backend mvn -DskipTests compile`。
- 前端构建：`frontend npm run build`、`frontend-user npm run build`。
- 功能回归：
  - 用户端上传图片/文件成功并发送消息。
  - 管理端实时接收并可下载附件。
  - 附件访问 URL 过期后不可用（签名时效生效）。
  - commit 后临时桶对象被删除、正式桶对象存在。

## Acceptance Criteria
- 用户端/管理端聊天附件上传均走：`upload-credential -> 前端直传临时桶 -> commit`。
- `/api/files/chat/upload` 不再作为聊天附件主流程依赖（可下线或显式废弃）。
- commit 后返回正式桶 objectKey + 签名 URL，前端展示可用。
- 访问链接无签名不可直接下载（由 COS 策略+签名控制）。
- `backend` 编译通过，`frontend`/`frontend-user` 构建通过。

## Risks & Mitigations
- 风险：重构跨度大，影响现有接口。
  - 缓解：先引入新应用服务并保持 controller API 不变，逐步替换。
- 风险：COS/STS 配置不全导致 500。
  - 缓解：配置前置校验、业务异常分级、日志可观测。
- 风险：前端改为严格直传后，历史 fallback 路径失效。
  - 缓解：明确错误提示与迁移文档；如需过渡可短期保留受控开关。

## Error Log
| Time | Error | Attempt | Resolution |
|---|---|---|---|
| 2026-02-24 | planning files missing | 1 | recreated `task_plan.md/findings.md/progress.md` |
