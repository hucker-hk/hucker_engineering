# Hucker Engineer / 项目全局开发规范

## 1. 项目定位

- 项目类型：Claude Code 开发工程 harness（命令、代理、钩子、规则、技能、记忆的配置集合）
- 目标用户：使用 Claude Code CLI 的开发者
- 核心能力：提供标准化的开发工作流（规划→实现→验证→审查→提交）、确定性安全防护（hooks）、专业化审查（agents）和自检能力（doctor）
- 主要运行环境：Claude Code CLI + Node.js（hook 脚本）
- 不可突破的业务边界：不执行任何代码业务逻辑，只编排 Claude Code 的行为策略

---

## 2. 项目技术栈与验证命令

- 语言 / 运行时：Markdown（配置/文档）、JavaScript / Node.js（hook 脚本）、Bash（辅助脚本）
- 包管理器：无（零依赖）
- 开发启动命令：无（配置项目，无需运行时服务）
- 类型检查 / 编译命令：无
- lint / format 命令：无
- 单元测试命令：`node .claude/doctor.js`（跨平台确定性自检）
- 集成 / e2e / contract 测试命令：无
- 构建命令：无
- 数据库 / migration 验证命令：无

> 除非明确要求，不要主动引入新的大型框架、基础设施或重型抽象。

---

## 3. 核心工程原则

本项目必须遵守以下原则：

1. 功能模块必须彼此隔离，公共能力通过明确的接口暴露。
2. 入口层只负责协议适配、鉴权、参数校验、调度和错误映射，不写复杂业务逻辑。
3. 复杂业务逻辑必须放在清晰命名的模块中，并通过小接口暴露。
4. 外部能力调用（网络、AI、支付、文件系统、系统命令、第三方 SDK、数据库等）必须经过统一 adapter / gateway / client。
5. 数据访问必须放在明确的数据层、repository、storage adapter 或等效模块中。
6. 模块应拥有自己的类型、schema、契约、测试和必要文档；不要把实现细节泄露给调用方。
7. 不允许一个 feature / module 直接依赖另一个 feature / module 的内部实现。
8. 通用逻辑只有在至少两个真实调用方需要时，才上移到 shared/core/common 层。
9. 新功能默认先生成草稿、建议、预览或 dry-run；高风险业务动作必须人工确认。
10. 外部输入和输出必须结构化，并在边界处做 schema / contract 校验。

### LLM 行为准则

11. 不确定时必须停下来说明困惑；不要静默假设。
12. 只写解决问题所需的最少代码，不添加用户没要求的功能。
13. 每一行变更都必须能追溯到用户请求、计划文件或修复目标。
14. 用可验证目标驱动任务：先定义成功标准，再实现，再验证。
15. 对 bugfix 优先写复现测试；对新行为优先写契约或验收测试。

核心要求：
- 困惑时明确说出来，不要默默选一个方向执行。
- 多种方案存在时，呈现权衡，不要替用户隐藏关键决策。
- 有更简单方案时，主动提出，不要顺从地过度工程。
- 变更前先定义可验证的成功标准。

> 详细行为规则见 `.claude/rules/llm-behavior.md`
> 详细架构约束见 `.claude/rules/architecture.md`
> 详细安全约束见 `.claude/rules/security.md`
> 详细 git 约束见 `.claude/rules/git-workflow.md`
> 详细测试约束见 `.claude/rules/testing.md`
> 详细 UI/交互约束见 `.claude/rules/ui.md`
> 详细 clone/migration 约束见 `.claude/rules/migration.md`
>
> 项目画像、验证命令和风险策略以 `project-profile.md` 为准。
> reviewer 路由和 severity gate 以 `review-routing.md` 为准。

---

## 4. 推荐目录结构

本模板不强制技术栈目录。新功能优先放在项目已有的 feature/module/package 边界中；如果项目尚无约定，可采用以下通用结构：

```text
src/
  modules/
    {module-name}/
      index.ts            # public interface / exports
      types.ts            # public types
      schema.ts           # validation / contract
      service.ts          # domain behavior
      adapter.ts          # external capability integration, if needed
      tests/
```

常见入口层示例：

```text
src/entrypoints/          # HTTP routes, CLI commands, workers, jobs, UI screens, event handlers
src/adapters/             # database, network, file system, third-party SDK, AI/model calls
src/shared/               # shared only after repeated real use
src/core/                 # stable core domain logic
```

项目已有结构优先；不要为了套模板而重排现有代码。

---

## 5. 模块隔离规则

禁止一个模块直接引用另一个模块的内部文件。

如果两个以上模块都需要同一段逻辑，先确认它是真实重复，再抽到共享层。共享层必须提供更小、更稳定的接口，而不是把复杂度搬家。

不要让模块之间互相缠绕。跨模块协作通过 public interface、事件、消息、DTO、adapter 或明确的 contract 完成。

---

## 6. 外部能力调用规则

所有外部能力调用必须满足：

1. 不允许在 UI、route、CLI command、job handler 等入口层直接写复杂外部调用逻辑。
2. 不允许绕过项目约定的统一 client / adapter / gateway。
3. 每次外部调用必须明确请求、响应、错误和超时语义。
4. 模型/API/SDK/数据库/系统命令调用失败必须有降级或错误处理。
5. 输出必须是结构化数据，并经过 schema / contract 校验。
6. 高风险动作必须支持人工确认、dry-run、回滚或补偿策略。

---

## 7. 数据规则

数据库、持久化、本地存储、缓存、队列和外部状态的修改必须谨慎。

必须遵守：

1. 新表、字段、key、topic、bucket、文件路径和事件名必须清晰。
2. 涉及用户数据、权限、计费、额度、积分、资产、生产状态的字段必须特别谨慎。
3. 新增字段必须考虑默认值、nullable、历史数据和迁移影响。
4. 不要随意删除或重命名已有字段、公共事件、队列消息或持久化格式。
5. 迁移必须有验证方式，必要时有回滚方案。

---

## 8. 安全与业务边界

禁止自动执行：

- 生产数据破坏性修改
- 用户账号、权限、资产、支付、计费、额度的不可逆操作
- 未经确认的 deploy、publish、release、push、数据库迁移
- 自动承诺功能、价格、合规结论或业务结果
- 读取、打印或提交 secrets、credentials、token、private key、生产数据 dump

所有关键动作必须经过人工确认。

---

## 9. 入口层规则

入口层只做有限职责：

1. 鉴权 / 权限检查
2. 参数解析和 schema 校验
3. 调用模块 public interface
4. 映射响应 / exit code / UI 状态 / 队列 ack
5. 记录安全、必要、脱敏的日志

复杂逻辑必须放到模块实现中。

---

## 10. 用户界面 / 交互规则（按需启用）

仅当项目包含 UI、CLI 交互、文档站、游戏界面或用户可见流程时启用本节。

默认原则：

1. 界面 / 交互层只组合状态和动作，不承载复杂业务逻辑。
2. 必须处理 loading、error、empty、success 和取消 / 重试路径。
3. 高风险操作必须提供确认、预览或撤销路径。
4. 保持项目既有设计系统和交互模式，不为了新功能引入不必要的视觉复杂度。

无界面项目不要为了满足本节而创建 UI 概念。

---

## 11. 新功能开发前必须先设计边界

每次开发新功能，必须先输出：

1. 功能目标
2. 使用者 / 调用方 / 触发者
3. 输入数据
4. 输出结果
5. 入口路径（API / CLI / UI / job / event / library API 等）
6. 受影响模块
7. 数据 / 存储 / 状态影响
8. 外部调用影响
9. 是否需要人工确认、dry-run、回滚或降级
10. 与其他模块的边界
11. 验收标准和验证命令

没有边界设计，不要直接写代码。

---

## 12. 代码修改原则

1. 优先小步修改。
2. 不要重构无关文件。
3. 不要一次性修改多个无关模块。
4. 不要为了一个功能污染全局结构。
5. 新增共享逻辑前，先确认至少两个模块需要它。
6. 保持命名明确。
7. 删除代码前先确认没有引用和兼容性要求。
8. 保留现有公共接口，除非计划明确要求破坏性变更。

---

## 13. Command 与 Agent 路由规则

### Commands（用户触发入口）

| 场景 | 命令 |
|------|------|
| harness 安装 / 配置自检 | `/project-doctor` |
| 项目接入 / 策略本地化 | `/adapt-project` |
| 新功能 / bugfix / refactor 需求澄清与计划 | `/new-feature` |
| 按计划实现功能 | `/build-feature` |
| 全面审查 | `/review-all` |
| 架构边界审查 | `/review-architecture` |
| 安全审查 | `/review-security` |
| UI / 交互审查 | `/review-ui` |
| 提交前最终验证 | `/commit-ready` |
| 清理死代码 / 孤儿文件 | `/clean` |
| 更新相关文档 | `/update-docs` |

### Agents（被 Commands 调度的专业判断）

| Agent | 职责 | 被谁调用 |
|-------|------|----------|
| `product-planner` | 需求澄清、验收标准、风险 | `/new-feature` |
| `feature-builder` | 按计划实现功能和测试 | `/build-feature` |
| `build-error-resolver` | 诊断并修复构建/类型/lint/测试失败 | `/build-feature`, `/commit-ready` |
| `architecture-guardian` | 模块边界、接口、依赖方向 | review commands |
| `data-reviewer` | schema、迁移、存储、缓存 | review commands |
| `api-reviewer` | 外部 API、SDK、webhook | review commands |
| `security-reviewer` | auth、权限、注入、数据泄露 | review commands |
| `ui-reviewer` | UI、CLI 输出、交互 | review commands |
| `test-runner` | 运行测试、分析失败 | `/build-feature`, review commands |
| `refactor-cleaner` | 清理死代码和孤儿文件 | `/clean` |
| `doc-updater` | 更新文档 | `/update-docs` |

---

## 14. 禁止操作

- 不读取 `.env`、`.env.*`、secrets、credentials、私钥、生产数据 dump。
- 不在日志中记录 token、API key、cookie、session ID 或用户隐私。
- 不自动执行高风险业务动作。
- 不在未明确要求时 push、deploy、publish、release 或修改生产环境。
