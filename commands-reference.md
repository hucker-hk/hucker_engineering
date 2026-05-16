# Hucker Engineer 工作流命令手册

> 所有命令通过 Claude Code CLI 的斜杠命令触发。输入 `/` + 命令名即可使用。

---

## 快速参考

| 命令 | 用途 | 何时使用 |
|------|------|----------|
| `/project-doctor` | 配置自检 | 初次接入、修改 harness 后 |
| `/adapt-project` | 项目本地化 | 接入新项目、技术栈变化时 |
| `/new-feature` | 需求澄清 + 计划 | 开发任何非 trivial 功能前 |
| `/build-feature` | 按计划实现 + 验证 | 计划批准后 |
| `/review-all` | 全面并行审查 | 代码完成后 |
| `/review-architecture` | 架构边界审查 | 只需检查模块边界时 |
| `/review-security` | 安全审查 | 只需检查安全时 |
| `/review-ui` | UI/交互审查 | 只需检查用户可见面时 |
| `/commit-ready` | 提交前最终验证 | 准备提交前 |
| `/clean` | 清理死代码 | 主要变更后的清理 |
| `/update-docs` | 同步文档 | 代码变更涉及文档时 |

---

## 接入新项目流程

将 harness 应用到新项目时，按以下步骤操作：

### 第一步：把 harness 文件放入新项目

在新项目根目录下执行：

```bash
git clone https://github.com/hucker-hk/hucker_engineering.git temp_harness
cp -r temp_harness/.claude/ .claude/
cp temp_harness/CLAUDE.md CLAUDE.md
cp temp_harness/project-profile.md project-profile.md
cp temp_harness/review-routing.md review-routing.md
rm -rf temp_harness
```

### 第二步：验证文件完整性

**必须先跑确定性脚本，不能先跑斜杠命令。** 斜杠命令依赖 `.claude/commands/` 文件被 Claude Code 发现，如果文件有问题，斜杠命令根本不会出现。

```bash
git status              # 确认所有 .claude/ 文件和根目录配置文件都在
node .claude/doctor.js  # 确定性自检（不依赖斜杠命令）
```

doctor.js 通过（或 pass with warnings）后，打开 Claude Code 进入新项目目录，再运行：

```
/project-doctor         # Claude 编排的完整检查
/adapt-project          # 把通用 harness 本地化到新项目
```

`/adapt-project` 会根据新项目的技术栈、目录结构、验证命令和风险面，生成适合该项目的 `project-profile.md`、`review-routing.md` 和 `.claude/settings.json` 配置建议。用户确认后才修改。

### 常见接入问题

| 问题 | 原因 | 解决 |
|------|------|------|
| 输入 `/doctor` 得到 Claude 自检而非 harness 自检 | `/doctor` 是 Claude Code 内置命令，会覆盖自定义命令 | 使用 `/project-doctor` |
| 斜杠命令不识别 | `.claude/commands/` 文件缺失或 Claude Code 工作目录不对 | 先跑 `git status` 和 `node .claude/doctor.js` 定位缺失文件 |
| doctor.js 报文件缺失/untracked | harness 文件未被 git 追踪或未正确复制到项目 | 确认 `cp` 操作完整，必要时 `git add .claude/` |
| `settings.local.json` 冲突 | 该文件被追踪到 git（应 gitignore） | 确认 `.gitignore` 包含 `.claude/settings.local.json` |

---

## 标准开发闭环

```text
/new-feature {name}
  → 澄清目标、边界、风险、验收标准
  → 保存计划到 .claude/plans/{name}.md
  ↓ 用户审查计划，改 status: draft → approved

/build-feature {name}
  → 读取计划，调用 feature-builder 实现
  → 运行验证命令（typecheck、lint、test）
  → 调用专业 reviewer 审查
  ↓ 修复 blocker/high

/review-all
  → 并行调用多个 reviewer 做完整审查
  ↓ blocker/high 清零

/commit-ready
  → 最终验证 + 审查 + 检查无 secrets 暂存
  → 输出 commit message
```

---

## 命令详细说明

### `/project-doctor`

**用途**：检查 harness 是否安装正确、配置一致、hooks 生效、权限合理。

**参数**：可选 — 关注领域（如 `hooks`、`permissions`）

**工作流**：

1. **运行确定性自检脚本**
   ```
   node .claude/doctor.js
   ```
   自动检查：必需文件/目录、settings JSON 合法性、hook 脚本可执行性、agent 定义完整性、project-profile 填写、权限策略合理性。

2. **补充判断**（仅在脚本通过后）
   - 确认 `project-profile.md` 技术栈与验证命令与项目实际一致。
   - 确认 `review-routing.md` 路径覆盖项目主要目录。
   - 确认 settings allow/ask/deny 与项目验证命令和风险策略一致。

3. **输出**：脚本原始输出、补充发现、总体结论（pass / pass-with-warnings / fail）、建议修复。

**注意**：除非用户明确要求修复，否则不编辑文件。

---

### `/adapt-project`

**用途**：把通用 harness 模板调整为当前项目可执行的本地工程策略。

**参数**：可选 — 项目关注点或约束

**工作流**：

1. **只读探索项目**
   - 识别语言、框架、包管理器、运行时和部署方式
   - 识别目录结构、模块边界、入口类型和测试体系
   - 识别 CI、lint、format、typecheck、build、test、migration、contract/e2e 命令
   - 识别主要风险面：安全、数据、API、UI、性能、发布、兼容性、合规等

2. **生成本地化建议**（输出建议修改，不直接编辑）
   - `CLAUDE.md` 项目定位、技术栈和验证命令
   - `project-profile.md` 项目画像、模块地图、验证命令和风险策略
   - `review-routing.md` 路径触发规则和 reviewer 策略
   - `.claude/settings.json` allow/ask/deny 命令
   - 哪些 reviewer 默认启用，哪些按需启用
   - 哪些 rules/skills 需要强化、弱化或忽略
   - hooks 是否需要改成项目本地脚本
   - 高风险动作的人工确认、dry-run、回滚策略

3. **等待确认** — 用户确认后才按建议修改 harness 文件。

**输出**：项目画像、推荐配置内容、推荐修改文件列表、开放问题。

---

### `/new-feature`

**用途**：需求澄清、影响面分析、生成实现计划。**不写代码。**

**参数**：必填 — 功能、bugfix、refactor 或任务描述

**工作流**：

1. **理解目标**
   - 重述目标
   - 识别面向用户/调用方/系统的可观察行为
   - 列出不清楚的需求
   - 不编辑文件

2. **探索代码库**（只读）
   - 读取 `project-profile.md` 理解项目画像、模块地图和验证命令
   - 读取 `review-routing.md` 理解 reviewer 触发策略
   - 识别受影响的模块、入口、契约、schema、API、数据、测试、文档和配置

3. **委托规划**
   - `product-planner` → 验收标准和范围
   - `architecture-guardian` → 架构影响评估
   - `data-reviewer` → 数据/存储/迁移影响（如涉及）
   - `api-reviewer` → 外部 API/SDK/网络影响（如涉及）
   - `ui-reviewer` → UI/交互影响（如涉及）
   - `security-reviewer` → 安全敏感影响（如涉及）

4. **生成计划** — 写入 `.claude/plans/<short-task-name>.md`
   包含：
   - `status: draft`
   - 目标
   - 验收标准
   - 可观察行为
   - 可能变更的文件
   - 实现步骤
   - 测试计划
   - 迁移/回滚/降级风险
   - 需要的审查 agent
   - 需要运行的验证命令（来自 project-profile.md）
   - reviewer 路由依据（来自 review-routing.md）
   - 开放问题

5. **停止** — 用户将计划改为 `status: approved` 后运行 `/build-feature`。

---

### `/build-feature`

**用途**：按批准的计划实现功能，运行验证和审查。

**参数**：必填 — 计划路径或任务名

**前置条件**：`.claude/plans/` 中必须存在 `status: approved` 的计划。

**工作流**：

1. **定位计划**
   - 读取 `.claude/plans/` 识别相关计划
   - 读取 `project-profile.md` 使用真实验证命令
   - 读取 `review-routing.md` 使用 reviewer 触发规则
   - 计划不存在 → 要求运行 `/new-feature`
   - 计划为 draft → 要求用户先批准

2. **实现** — 使用 `feature-builder` 进行代码变更，保持最小化与计划对齐。

3. **验证**
   - `test-runner` 运行最小范围相关测试
   - 按 `project-profile.md` Verification Commands 运行 typecheck、lint、build
   - 失败 → 使用 `build-error-resolver` 修复

4. **专业审查** — 按 `review-routing.md` 和计划文件判断需要哪些 reviewer：
   - `architecture-guardian` — 架构影响
   - `data-reviewer` — 数据/存储/迁移变更
   - `api-reviewer` — 外部 API/SDK/网络变更
   - `ui-reviewer` — UI/交互变更
   - `security-reviewer` — 安全敏感变更

5. **输出**：变更内容、验证命令结果、已修复的审查发现、剩余风险、建议 commit message。

---

### `/review-all`

**用途**：对当前工作区变更做全面多 agent 并行审查。

**参数**：可选 — 关注领域

**工作流**：

1. **确定审查范围**
   - 运行 `git status --short --untracked-files=all` 获取 tracked 与 untracked 文件
   - 无 HEAD（无初始提交）时，用 `rg --files --hidden -g '!.git'` 的文件作为审查范围
   - 有 HEAD 时，审查 tracked diff + untracked 文件

2. **读取配置**
   - `project-profile.md`
   - `review-routing.md`

3. **并行运行审查**（尽可能并行）：
   - `architecture-guardian`
   - `data-reviewer`（如数据/存储变更）
   - `api-reviewer`（如外部 API/SDK/网络变更）
   - `ui-reviewer`（如 UI/交互/输出变更）
   - `security-reviewer`
   - `test-runner`

4. **每个 agent 输出必须遵循 `review-output-format` skill 格式**

5. **severity gate 规则以 `review-routing.md` 为准**

**注意**：除非用户明确要求修复，否则不编辑文件。

---

### `/review-architecture`

**用途**：快速运行架构边界审查。

**工作流**：

- 优先读取 `project-profile.md`（Reviewer Strategy 和 Module Map）和 `review-routing.md`（Path Hints）
- 使用 `architecture-guardian` 审查当前 diff
- 重点：模块隔离和边界、层职责、耦合和依赖方向、命名和文件位置一致性
- 输出遵循 `review-output-format` skill 格式

---

### `/review-security`

**用途**：对当前变更做安全审查。

**工作流**：

- 优先读取 `project-profile.md`（Risk Policy）和 `review-routing.md`（Path Hints）
- 使用 `security-reviewer` 审查当前 diff
- 重点：
  - 鉴权和权限控制
  - 用户数据、隐私和敏感业务数据
  - 支付、计费、额度、资产和生产状态
  - 注入风险：SQL、XSS、命令注入、路径穿越、模板注入
  - API key、token、cookie、session、私钥和 credentials
  - 外部调用、文件系统、系统命令和上传边界
  - deploy、publish、migration、生产修改等高风险动作
- 输出遵循 `review-output-format` skill 格式

---

### `/review-ui`

**用途**：对当前变更做 UI/交互审查（项目有用户可见面时使用）。

**工作流**：

- 优先读取 `project-profile.md`（UI 相关入口）和 `review-routing.md`（用户可见表面路径）
- 使用 `ui-reviewer` 审查当前 diff
- 重点：
  - UI / CLI / 文档站 / 游戏界面 / 用户可见流程是否清晰
  - 交互状态是否完整：loading、error、empty、success、cancel、retry
  - 组件、命令输出或交互片段是否过度封装
  - 样式、文案、可访问性、响应式或终端输出是否符合项目约定
  - 动画、视觉反馈或交互复杂度是否必要
- 输出遵循 `review-output-format` skill 格式

---

### `/commit-ready`

**用途**：提交前最终验证、审查和安全检查。

**参数**：可选 — 关注领域

**工作流**：

1. **验证**
   - 读取 `project-profile.md` Verification Commands
   - 运行标记为 before done / before commit 必需的命令
   - 运行与当前 diff 相关的条件命令
   - 失败 → 使用 `build-error-resolver` 修复

2. **审查**（并行运行）
   - 读取 `review-routing.md`
   - `architecture-guardian`：模块边界、接口和依赖方向
   - `data-reviewer`：如数据/存储/缓存/migration 变更
   - `api-reviewer`：如外部 API/SDK/网络变更
   - `ui-reviewer`：如 UI/交互/输出变更
   - `security-reviewer`：如鉴权/权限/secrets/生产状态变更

3. **最终检查**
   - 无 `.env`、密钥、生产 dump 或敏感材料暂存
   - 无无关文件被修改
   - blocker 清零，high 已修复或用户明确接受风险
   - commit message 描述"为什么"而非"做了什么"

4. **输出**：验证结果、审查结论、是否可以提交（yes/no）、建议 commit message。

---

### `/clean`

**用途**：清理当前变更导致的死代码、孤儿文件和未使用的 import。

**参数**：可选 — 范围或文件模式

**工作流**：

1. 从变更 diff 中识别被删除或重命名的符号
2. 全项目搜索这些符号的所有引用
3. 对确认无引用的项，执行删除并运行验证
4. 对不确定的项（动态引用、公共 API），标记为 follow-up，不删除

**原则**：只清理当前变更直接导致的，不主动清理预先存在的。

---

### `/update-docs`

**用途**：更新与当前代码变更相关的文档。

**参数**：可选 — 范围或文档类型

**工作流**：

1. 从变更 diff 中识别涉及文档的行为变更
2. 搜索项目中所有文档文件，找出需要同步更新的位置
3. 对每个位置检查现有描述是否与代码行为一致
4. 只修改与当前变更直接相关的段落
5. 如涉及公共 API 或配置，确保使用示例同步更新

**原则**：只更新与当前变更直接相关的段落，不添加代码中不存在的特性描述。超出范围时停下来确认。

---

## Severity Gate 规则

所有审查输出按严重程度分级：

| 级别 | 处理方式 |
|------|----------|
| **blocker** | 必须修复才能合并，不可跳过 |
| **high** | 必须修复，除非用户明确接受风险并记录 |
| **medium** | 建议修复，或记录为 follow-up（含负责人和原因） |
| **low** | 可选 follow-up，不阻塞提交 |

**闭环规则**：
- blocker/high 必须修复
- 修复后必须重新运行对应 reviewer 确认
- 所有 blocker/high 清零后才能 `/commit-ready`

---

## 自动生效的安全防护

以下防护不需要任何命令触发，每个会话自动生效：

| 层 | 机制 | 覆盖范围 |
|---|------|---------|
| PreToolUse hook | `protect-sensitive-files.js` | 编辑 .env、secrets、credentials、*.pem、*.key 等自动拦截 |
| PostToolUse hook | `post-edit-check.js` | 编辑 .ts/.prisma/.sql 等后自动提醒运行验证 |
| Settings deny | 永久禁止 | Read .env、curl/wget、force-push、deploy |
| Settings ask | 必须确认 | rm、git commit、git push、npx |
| Rules | 7 个 rule 文件 | 架构约束、安全约束、测试约束、git 约束、UI 约束、LLM 行为约束、clone/migration 约束 |