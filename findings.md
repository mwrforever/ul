# 研究发现 - 万象生活平台

## 项目背景

**项目名称**：万象生活平台（Universe Life）- 单体版本
**项目定位**：一个提供任务发布、接单、交易、支付、即时通讯的全栈平台

---

## 1. 技术栈调研

### 1.1 后端技术栈
| 技术 | 版本 | 用途 |
|------|------|------|
| Spring Boot | 3.x | 核心框架 |
| JDK | 17 | Java运行时 |
| MySQL | 8.0 | 关系型数据库 |
| Redis | 7.0 | 缓存、会话存储 |
| Kafka | - | 消息队列 |
| 腾讯云COS | - | 文件存储 |

### 1.2 前端技术栈
| 技术 | 版本 | 用途 |
|------|------|------|
| React | 18 | UI框架 |
| TypeScript | 5 | 类型系统 |
| Ant Design | 5 | UI组件库 |
| Redux Toolkit | - | 状态管理 |
| Axios | - | HTTP请求 |
| STOMP.js | - | WebSocket |

---

## 2. 架构设计

### 2.1 后端DDD四层架构
```
src/main/java/com/universe/life/
├── interfaces/          # 接口层（接收请求、参数校验）
├── application/         # 应用层（编排领域对象、事务控制）
├── domain/              # 领域层（实体、值对象、领域服务）
└── infrastructure/     # 基础设施层（仓储实现、外部服务）
```

### 2.2 模块划分
| 模块 | 包名 | 功能 |
|------|------|------|
| 用户中心 | user | 认证、用户管理、权限 |
| 任务管理 | task | 任务发布、审核、接单 |
| 交易管理 | trade | 订单、申诉 |
| 支付管理 | payment | 保证金、余额、支付 |
| 即时通讯 | chat | WebSocket、消息 |
| 公共服务 | common | 文件、验证码、通知 |

---

## 3. 数据库设计要点

### 3.1 通用字段
所有表必须包含：
- `id` - 主键ID
- `create_time` - 创建时间
- `update_time` - 更新时间
- `deleted` - 逻辑删除标志
- `version` - 乐观锁版本号

### 3.2 核心表设计
| 表名 | 说明 |
|------|------|
| universe_life_user_* | 用户相关表 |
| universe_life_task_* | 任务相关表 |
| universe_life_trade_* | 交易相关表 |
| universe_life_payment_* | 支付相关表 |
| universe_life_chat_* | 通讯相关表 |

---

## 4. API设计规范

### 4.1 RESTful规范
- 资源名复数：`/api/users`、`/api/tasks`
- HTTP方法：
  - GET：查询
  - POST：创建
  - PUT：全量更新
  - PATCH：部分更新
  - DELETE：删除

### 4.2 响应格式
```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```

### 4.3 WebSocket
- 连接地址：`/ws/chat`
- 协议：STOMP over WebSocket
- 认证：JWT作为query参数
- 心跳：客户端10秒，服务端20秒

---

## 5. 安全规范

### 5.1 认证授权
- JWT签名算法：HS256，密钥长度≥256位
- 双令牌：AccessToken(2小时) + RefreshToken(7天)
- 登录失败锁定：5次失败锁定5分钟

### 5.2 数据安全
- 密码：BCrypt加密
- 敏感字段：AES加密
- SQL注入：参数化查询
- 传输：全站HTTPS

---

## 6. 功能优先级

### P0 - 核心功能（必须实现）
1. 用户注册/登录/权限管理
2. 任务发布/审核/浏览
3. 任务接单/审批/状态流转
4. 订单创建/状态机管理
5. 保证金支付/余额管理
6. 即时通讯基础功能（私聊）

### P1 - 重要功能（建议实现）
1. 申诉处理流程
2. 资金流水查询
3. 文件上传下载
4. 验证码服务
5. 消息通知

### P2 - 增强功能（可选实现）
1. 群聊功能
2. 客服调解会话
3. 任务搜索/推荐
4. 第三方登录

---

## 7. 开发规范要点

### 7.1 后端规范
- DDD分层：接口层→应用层→领域层→基础设施层
- 命名：`UserEntity`、`UserDTO`、`UserAppService`
- 数据库：`universe_life_user_account`
- 字段：小写下划线

### 7.2 前端规范
- 组件：PascalCase（如`TaskPublishForm.tsx`）
- Hooks：camelCase，以`use`开头
- 接口：I前缀
- 严格TypeScript配置

---

## 8. 参考文档

- 阿里Java开发手册
- Ant Design 5 组件文档
- Spring Boot 3 文档
- STOMP协议规范
