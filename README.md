# 万象生活平台（双前端 + RBAC）

## 目录
- `backend`：Spring Boot 3 + DDD 四层 + JWT + RBAC
- `frontend`：管理后台（部署路径 `/admin`）
- `frontend-user`：用户端（部署路径 `/`）
- `shared/types`：前后端共享 TS 类型
- `docs/contracts`：接口契约文档

## 启动
1. 启动 MySQL 8、Redis 7。
2. 首次执行 `backend/src/main/resources/sql/create_database.sql` 创建 `ul`。
3. 启动后端：
   - `cd backend`
   - `mvn spring-boot:run`
4. 启动管理端：
   - `cd frontend`
   - `npm install`
   - `npm run dev`
5. 启动用户端：
   - `cd frontend-user`
   - `npm install`
   - `npm run dev`

## API 路径约定
- 认证：`/api/auth/**`
- 用户端：`/api/app/**`
- 管理端：`/api/admin/**`
- 兼容旧接口：`/api/users/login|refresh|logout`（带 `Deprecation` 响应头）
