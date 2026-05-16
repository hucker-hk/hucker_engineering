---
name: Hucker Engineer 开发工作流
description: 通用开发工程 harness 的标准流程，包括 commands、agents、skills、rules、hooks 的使用方式
type: project
---

## 标准开发流程

```text
/new-feature {name}
→ 澄清目标、边界、风险、验收标准
→ 保存计划到 .claude/plans/{name}.md
↓ 用户确认计划
/build-feature {name}
→ 读取计划文件
→ 调用 feature-builder agent 实现
→ 调用 test-runner 验证
→ 调用相关 specialist reviewers 审查
↓ 修复 blocker/high
/review-all
→ 并行调用多个 reviewer 做完整审查
↓ 复查通过
/commit-ready
→ 最终验证
```

接入或策略变化时：

```text
/adapt-project
→ 生成 project-profile.md 和 review-routing.md 的本地化建议
→ 用户确认后更新 harness 配置
/project-doctor
→ 检查 settings、hooks、agent 引用、项目画像和 reviewer 路由
```

## Review 闭环流程

```text
代码完成
→ /review-all（并行审查）
→ 汇总 findings
→ 按 severity 排序：blocker > high > medium > low
→ blocker 必须修复；high 必须修复或由用户明确接受并记录风险
→ 修复后重新 review 对应 agent
→ blocker 清零且 high 已处理后
→ /commit-ready（最终验证）
→ 提交
```

规则：
- blocker 必须修复，不能跳过。
- high 必须修复，除非用户明确接受并记录风险。
- medium 可以记录为 follow-up，但建议修复。
- low 可以记录为 follow-up，不阻塞提交。
- 修复后必须重新运行对应 reviewer 确认。
- 所有 blocker 清零，且 high 已修复或由用户明确接受并记录风险后，才能运行 `/commit-ready`。

## 设计文件落盘

设计必须保存到 `.claude/plans/{name}.md`，不依赖对话上下文。

计划文件必须包含 `status: draft` 或 `status: approved`。`/new-feature` 默认写入 `status: draft`；用户确认后把状态改为 `status: approved`，`/build-feature` 才能实现。

## Commands 用途

| 命令 | 作用 | 触发时机 |
|------|------|----------|
| `/project-doctor` | 检查 harness 安装、配置、hooks、agent 引用和项目画像 | 初次接入、迁移或修改 harness 后 |
| `/adapt-project` | 将通用 harness 本地化为项目策略 | 接入新项目或技术栈变化时 |
| `/new-feature {name}` | 需求澄清、影响面分析、生成实现计划 | 开发新功能、bugfix、refactor 或风险任务前 |
| `/build-feature {name}` | 根据 plan 调用 feature-builder 实现，再调用测试/审查 | 计划确认后 |
| `/review-all` | 并行调用多个 agent 做完整审查 | 开发完成后 |
| `/review-architecture` | 调用 architecture-guardian 做架构审查 | 只需检查模块边界时 |
| `/review-ui` | 调用 ui-reviewer 做用户可见体验审查 | 项目有 UI/CLI/文档站/可见输出时 |
| `/review-security` | 调用 security-reviewer 做安全审查 | 只需检查安全时 |
| `/commit-ready` | 提交前验证：类型检查、lint、测试、审查 | 准备提交前 |
| `/clean` | 调用 refactor-cleaner 清理死代码和孤儿文件 | 主要变更后的清理 |
| `/update-docs` | 调用 doc-updater 更新与代码变更相关的文档 | 代码变更涉及文档时 |

## Agents 用途

| Agent | 职责 | 写代码? | 被谁调用 |
|-------|------|---------|----------|
| `product-planner` | 目标、范围、验收标准、风险和开放问题 | 否 | `/new-feature` |
| `feature-builder` | 按计划实现功能和测试 | 是 | `/build-feature` |
| `architecture-guardian` | 检查模块边界、接口、依赖方向和深度 | 否 | review commands |
| `data-reviewer` | 检查 schema、迁移、存储、缓存、队列和数据一致性 | 否 | review commands |
| `api-reviewer` | 检查网络请求、外部 API、AI 调用、SDK、系统命令和边界校验 | 否 | review commands |
| `security-reviewer` | 检查 auth、权限、注入、数据泄露和高风险动作 | 否 | review commands |
| `ui-reviewer` | 检查 UI、CLI 输出、文档站、交互和可访问性 | 否 | review commands |
| `test-runner` | 运行测试、分析失败 | 否 | build/review commands |
| `build-error-resolver` | 诊断构建、类型、lint 和测试错误 | 是 | `/build-feature`, `/commit-ready` |
| `refactor-cleaner` | 清理死代码和孤儿文件 | 是 | `/clean` |
| `doc-updater` | 更新文档 | 是 | `/update-docs` |

## Skills 用途

| Skill | 触发时机 |
|-------|----------|
| `feature-workflow` | 任何非 trivial 开发任务 |
| `review-output-format` | 所有 review agent 输出 |
| `ui-patterns` | 构建或审查用户可见表面 |
| `game-patterns` | 开发游戏逻辑、关卡、分数系统时 |
| `tdd-workflow` | 测试驱动开发 |

## 原则

- commands = 流程入口，主动触发
- project-profile.md = 项目画像、验证命令和风险策略的单一事实来源
- review-routing.md = reviewer 触发和 severity gate 的单一事实来源
- agents = 专业判断，被 commands 调度
- skills = 按需加载的 SOP 和方法
- rules = 长期约束，始终生效
- hooks = 确定性防护，不依赖模型判断
- CLAUDE.md = 项目全局规则，每个会话加载
- 设计落盘 = 重要设计必须保存为文件，不依赖对话上下文
