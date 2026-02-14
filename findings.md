# Findings & Decisions

## Requirements
- 后端：Spring Boot，DDD四层架构，符合阿里Java规范。
- 前端：React 18 + TypeScript 5 + Ant Design 5，符合命名与安全规范。
- 业务优先级：先实现P0（用户、任务、交易、支付、私聊）。
- 接口：RESTful + 统一响应体。
- 通讯：STOMP over WebSocket，JWT鉴权。
- 数据库：命名、字段、索引、注释、逻辑删除、乐观锁规范。

## Research Findings
- 当前工作目录为空，需要从0初始化项目。
- 技能 `planning-with-files` 要求先创建 task_plan.md/findings.md/progress.md。
- 当前环境默认只读，写入需提权。

## Technical Decisions
| Decision | Rationale |
|----------|-----------|
| 项目采用“单仓双应用”：`backend/` + `frontend/` | 便于单体交付与前后端并行开发 |
| 后端按 `interfaces/application/domain/infrastructure` 分层 | 满足DDD约束，边界清晰 |
| 支付、COS、短信邮件先做可替换适配层 + 配置占位 | 先保证P0流程可跑通，后续替换真实参数 |

## Issues Encountered
| Issue | Resolution |
|-------|------------|
| 目录无现成工程脚手架 | 从零初始化标准工程结构 |

## Resources
- C:/Users/18229/.agents/skills/planning-with-files/SKILL.md
- C:/Users/18229/.agents/skills/planning-with-files/templates/task_plan.md
- C:/Users/18229/.agents/skills/planning-with-files/templates/findings.md
- C:/Users/18229/.agents/skills/planning-with-files/templates/progress.md

## Visual/Browser Findings
- 本任务未使用浏览器/图片输入。
