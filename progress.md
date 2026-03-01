# Progress Log

## 2026-02-24
- 重建 planning-with-files 所需文件：`task_plan.md`、`findings.md`、`progress.md`。
- 完成当前代码与目标需求对齐分析：
  - 明确聊天上传目标链路为“前端直传临时桶 + 后端搬迁 + 签名访问”。
  - 明确 `FileAppService` 为本次 DDD 重构核心对象。
- 完成 Phase 1 详细设计落盘：
  - 输出目标 DDD 分层、类级改造蓝图、迁移顺序、验证矩阵。
  - 明确前端需移除 `/api/files/chat/upload` fallback。
- 落实新增约束“文件按天划分目录”：
  - `FileAppService` 的 temp/formal/uploads object key 统一改为 `yyyy/MM/dd` 分层目录。
  - 计划文档同步更新按天目录规则，作为后续 DDD 拆分硬约束。
- 实施 DDD 重构（Phase 2）：
  - 新增 `CosStorageProperties` 统一 COS 配置聚合。
  - 新增领域模型/端口：`TemporaryCredential`、`StoredObjectMetadata`、`TemporaryCredentialRepository`、`ObjectStorageRepository`。
  - 新增领域服务：`ChatFileDomainService`（object key 规则、按天目录、批量约束、输入校验）。
  - 新增基础设施实现：`TencentStsTemporaryCredentialRepository`、`TencentCosObjectStorageRepository`。
  - 新增应用服务：`ChatFileAppService`，负责“签发凭证 -> commit 搬迁 -> 签名访问”编排。
- 接口层联调（Phase 3）：
  - `FileController` 聊天相关接口切换到 `ChatFileAppService`。
  - `/api/files/chat/upload` 改为显式废弃（返回 410 业务错误），不再作为主流程。
  - 用户端 `MessagesPage` 移除 `/api/files/chat/upload` fallback，仅保留直传链路。
- 清理与回归（Phase 4）：
  - `FileAppService` 移除聊天上传/STS/commit 签名相关职责，仅保留通用上传策略、下载签名、头像与本地资源读取。
  - 编译验证通过：`backend mvn -DskipTests compile`、`frontend-user npm run build`、`frontend npm run build`。
  - 新增并通过定向单元测试：
    - `ChatFileDomainServiceTest`（按天目录与 temp key 校验）。
    - `ChatFileAppServiceTest`（签发凭证/commit 搬迁/签名 URL/直传废弃行为）。
    - 执行命令：`mvn -Dtest=ChatFileDomainServiceTest,ChatFileAppServiceTest test`。
