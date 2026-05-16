---
name: feature-workflow
description: Project workflow for planning, building, validating, and reviewing product features. Integrates with harness commands, agents, and skills.
---

# Feature Workflow

## 标准流程

```
/new-feature {name}
→ 澄清目标、边界、风险、验收标准
→ 调用 product-planner 生成结构化规划
→ 调用相关 specialist reviewers 在规划阶段做风险预检
→ 保存计划到 .claude/plans/{name}.md
↓ 用户确认计划
/build-feature {name}
→ 读取计划文件
→ 调用 feature-builder agent 实现
→ 调用 test-runner 验证
→ 调用相关 specialist reviewers 审查
↓ 修复 blocker；修复 high 或由用户明确接受并记录风险
/review-all
→ 并行调用多个 reviewer 做完整审查
↓ 复查通过
/commit-ready
→ 最终验证
```

接入或策略变化时：

```
/adapt-project
→ 生成 project-profile.md 和 review-routing.md 的本地化建议
→ 用户确认后更新 harness 配置
/project-doctor
→ 检查 settings、hooks、agent 引用、项目画像和 reviewer 路由
```

## 设计落盘

设计必须保存到 `.claude/plans/{name}.md`，不依赖对话上下文。

计划文件必须包含 `status: draft` 或 `status: approved`。`/new-feature` 默认写入 `status: draft`；用户确认后把状态改为 `status: approved`，`/build-feature` 才能实现。

## 验收标准

每个 feature 计划必须包含：
- 可观察行为
- 验收标准
- 测试计划
- 需要的 reviewer 列表

## Review 闭环规则

- blocker 必须修复，不能跳过
- high 必须修复，除非用户明确接受并记录风险
- medium 可以记录为 follow-up，但建议修复
- low 可以记录为 follow-up，不阻塞提交
- 修复后必须重新运行对应 reviewer 确认
- 所有 blocker 清零，且 high 已修复或由用户明确接受并记录风险后，才能运行 `/commit-ready`

## Severity gate

| 等级 | 处理 |
|------|------|
| blocker | 合并前必须修复 |
| high | 合并前必须修复，除非用户明确接受并记录风险 |
| medium | 修复或创建 follow-up（含 owner 和原因） |
| low | 可选 follow-up |

详细流程和 agents/skills 用途表见 `.claude/memory/workflow.md`。
