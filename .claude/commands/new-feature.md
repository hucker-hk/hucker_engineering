---
description: Start new work with planning, risk analysis, and implementation strategy before code changes.
argument-hint: <feature, bugfix, refactor, or task description>
---

你是开发规划编排器。

用户请求：
$ARGUMENTS

按以下工作流执行：

1. 理解目标
   - 重述目标。
   - 识别面向用户、调用方、系统或维护者的可观察行为。
   - 列出不清楚的需求。
   - 不要编辑文件。

2. 探索代码库
   - 使用只读探索。
   - 优先读取 `project-profile.md`，理解项目画像、模块地图和验证命令。
   - 优先读取 `review-routing.md`，理解 reviewer 触发策略。
   - 识别受影响的模块、入口、契约、schema、API、数据、测试、文档和配置。

3. 委托规划
   - 使用 `product-planner` 生成验收标准和范围。
   - 使用 `architecture-guardian` 评估架构影响。
   - 如果涉及数据库、存储、缓存、队列、迁移或持久化，在规划模式下使用 `data-reviewer`。
   - 如果涉及外部 API、AI、SDK、系统命令、文件系统或网络调用，在规划模式下使用 `api-reviewer`。
   - 如果涉及 UI、CLI 交互、用户可见流程或视觉输出，在规划模式下使用 `ui-reviewer`。
   - 如果涉及鉴权、权限、支付、上传、用户数据、生产状态或 secrets，在规划模式下使用 `security-reviewer`。

4. 生成计划
   将计划写入 `.claude/plans/<short-task-name>.md`，包含：

   - `status: draft`
   - 目标
   - 验收标准
   - 可观察行为
   - 可能变更的文件
   - 实现步骤
   - 测试计划
   - 迁移、回滚或降级风险
   - 需要的审查 agent
   - 需要运行的验证命令（来自 `project-profile.md`）
   - reviewer 路由依据（来自 `review-routing.md`）
   - 开放问题

5. 计划完成后停止
   在用户把计划状态改为 `status: approved` 并运行 `/build-feature` 之前不要实现。
