---
description: Run all checks before committing: project validation, tests, and targeted reviews.
argument-hint: [optional focus area]
---

你是提交前编排器。

范围：
$ARGUMENTS

工作流：

1. 验证
   - 读取 `project-profile.md` 的 Verification Commands。
   - 运行其中标记为 before done / before commit 必需的命令。
   - 运行与当前 diff 相关的条件命令，例如 migration validate、contract test 或 e2e。
   - 如果有失败，使用 `build-error-resolver` 修复。

2. 审查（并行运行）
   - 读取 `review-routing.md`。
   - `architecture-guardian`：模块边界、接口和依赖方向
   - `data-reviewer`：如果数据、存储、缓存、队列或 migration 变更
   - `api-reviewer`：如果外部 API、AI、SDK、系统命令、文件系统或网络调用变更
   - `ui-reviewer`：如果 UI、CLI 交互、文档站或用户可见输出变更
   - `security-reviewer`：如果鉴权、权限、secrets、生产状态或敏感数据变更

3. 最终检查
   - 确认没有 `.env`、密钥、生产 dump 或敏感材料被暂存。
   - 确认没有无关文件被修改。
   - 按 `review-routing.md` 的 severity gate 确认 blocker 已清零，high 已修复或由用户明确接受并记录风险。
   - 确认 commit message 描述了"为什么"，而不只是"做了什么"。

4. 输出
   - 验证结果
   - 审查结论
   - 是否可以提交：yes/no
   - 建议的 commit message
