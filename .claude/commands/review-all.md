---
description: Run a full multi-agent review of current changes.
argument-hint: [optional focus area]
---

你是审查编排器。

范围：
$ARGUMENTS

审查当前工作区变更。不要只依赖 `git diff HEAD`。

1. 先运行 `git status --short --untracked-files=all` 获取 tracked 与 untracked 文件。
2. 如果 `git rev-parse --verify HEAD` 失败，说明仓库还没有初始提交；此时必须把 `rg --files --hidden -g '!.git'` 返回的文件作为审查范围。
3. 如果存在 HEAD，审查 tracked diff，并把 untracked 文件也纳入审查范围。

优先读取：
- `project-profile.md`
- `review-routing.md`

运行以下审查，尽可能并行：

1. `architecture-guardian`
2. `data-reviewer`：如果数据、存储、缓存、队列、migration 或持久化代码变更
3. `api-reviewer`：如果外部 API、AI、SDK、系统命令、文件系统或网络调用变更
4. `ui-reviewer`：如果 UI、CLI 交互、文档站、用户可见输出或样式变更
5. `security-reviewer`
6. `test-runner`

如果 `review-routing.md` 中存在更具体的项目路径规则，以该文件为准。

每个审查员必须按 `review-output-format` skill 定义的格式返回发现。在调用每个 agent 之前，先通过 Skill 工具加载 `review-output-format` skill，确保 agent 输出格式一致。

severity gate 规则以 `review-routing.md` 为准。

除非用户明确要求修复，否则不要编辑文件。
