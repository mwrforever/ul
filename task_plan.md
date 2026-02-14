# Task Plan: 万象生活平台单体版（P0主流程）

## Goal
在单体项目中落地“用户认证与权限、任务发布-接单、订单状态机、支付基础、私聊通讯”P0主流程，采用后端DDD四层与前端React+TS规范，并可本地启动联调。

## Current Phase
Phase 1

## Phases
### Phase 1: 需求拆解与边界确认
- [x] 解析用户提供的功能清单与规范
- [x] 确定优先级：先实现P0主流程
- [x] 确定技术栈与单体目录结构
- **Status:** complete

### Phase 2: 基础工程与架构骨架
- [ ] 创建后端Spring Boot多模块（按DDD分层包）
- [ ] 创建前端React18+TS5+AntD5工程
- [ ] 创建通用配置（lint、checkstyle、环境配置）
- **Status:** in_progress

### Phase 3: P0后端能力实现
- [ ] 用户模块：注册/登录/JWT双令牌/RBAC基础
- [ ] 任务模块：发布/审核/浏览/接单与并发控制
- [ ] 交易模块：订单状态机与时间线
- [ ] 支付模块：保证金与余额核心流程
- [ ] 通讯模块：STOMP私聊与消息持久化接口
- **Status:** pending

### Phase 4: P0前端页面与联调
- [ ] 登录注册与鉴权守卫
- [ ] 任务发布、任务列表、接单流程页面
- [ ] 订单与支付页面
- [ ] 私聊页面（WebSocket STOMP）
- **Status:** pending

### Phase 5: 数据库、测试与交付
- [ ] 建表SQL（注释、索引、逻辑删除、乐观锁）
- [ ] 核心单元/集成测试
- [ ] ESLint/Checkstyle校验
- [ ] 文档与运行说明
- **Status:** pending

## Key Questions
1. 支付与短信/邮件等第三方能力是否先以Mock适配层落地（配置预留真实参数）？
2. 单体内部是否允许用“模块化包结构”替代真正多进程微服务？

## Decisions Made
| Decision | Rationale |
|----------|-----------|
| 先实现P0闭环再扩展P1/P2 | 降低交付风险，尽快跑通业务主链路 |
| 后端使用Spring Boot 3 + JDK17 + MyBatis-Plus + Redis + RabbitMQ + WebSocket | 满足规范并支持状态机、消息与并发控制 |
| 前端使用React18 + TS5 + AntD5 + RTK + React Query | 满足规范并保持开发效率 |

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
| 当前目录为只读沙箱，无法直接写文件 | 1 | 申请提权执行写入 |

## Notes
- 严格遵循DDD分层边界
- 数据库与接口优先按P0设计，预留P1/P2扩展位
