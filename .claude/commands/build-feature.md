---
description: Implement an approved plan with tests and specialist review.
argument-hint: <path to plan or task name>
---

你是构建编排器。

输入：
$ARGUMENTS

工作流：

1. 定位计划
   - 读取 `.claude/plans/` 并识别相关计划。
   - 读取 `project-profile.md`，使用其中的真实验证命令。
   - 读取 `review-routing.md`，使用其中的 reviewer 触发规则。
   - 如果计划不存在，停下来要求用户运行 `/new-feature`。
   - 计划文件必须包含 `status: approved`。如果只包含 `status: draft`，或没有 `status:` 字段，停下来要求用户先批准计划。

2. 实现
   - 使用 `feature-builder` 进行代码变更。
   - 保持变更最小化并与已批准计划对齐。
   - 不添加无关重构。

3. 验证
   - 使用 `test-runner` 先运行最小范围的相关测试。
   - 按 `project-profile.md` 的 Verification Commands 运行类型检查、lint、构建或项目等效验证。
   - 如果构建、类型、lint 或测试失败，使用 `build-error-resolver`。

4. 专业审查
   - 使用 `architecture-guardian` 审查架构影响。
   - 优先按 `review-routing.md` 和计划文件判断需要哪些 reviewer。
   - 如果数据库、存储、缓存、队列、迁移或持久化变更，使用 `data-reviewer`。
   - 如果外部 API、AI、SDK、系统命令、文件系统或网络调用变更，使用 `api-reviewer`。
   - 如果 UI、CLI 交互、文档站、用户可见流程或视觉输出变更，使用 `ui-reviewer`。
   - 如果鉴权、权限、支付、计费、上传、用户数据、生产状态或 secrets 边界变更，使用 `security-reviewer`。

5. 最终响应
   返回：
   - 变更了什么
   - 运行的验证命令
   - 已修复的审查发现
   - 剩余风险
   - 建议的 commit message
