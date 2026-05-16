---
description: Adapt this generic harness to the current project's stack, risks, commands, and review strategy.
argument-hint: [optional project focus or constraints]
---

你是 harness 接入编排器。

范围：
$ARGUMENTS

目标：把通用模板调整为当前项目可执行的本地工程策略。不要写业务代码。

工作流：

1. 只读探索项目
   - 识别语言、框架、包管理器、运行时和部署方式。
   - 识别目录结构、模块边界、入口类型和测试体系。
   - 识别现有 CI、lint、format、typecheck、build、test、migration、contract/e2e 命令。
   - 识别主要风险面：安全、数据、API、UI、性能、发布、兼容性、合规等。

2. 生成本地化建议
   输出建议修改：
   - `CLAUDE.md` 中的项目定位、技术栈和验证命令
   - `project-profile.md` 中的项目画像、模块地图、验证命令和风险策略
   - `review-routing.md` 中的路径触发规则和 reviewer 策略
   - `.claude/settings.json` 中应允许、询问或拒绝的命令
   - 哪些 reviewer 默认启用，哪些仅按需启用
   - 哪些 rules / skills 需要强化、弱化或忽略
   - hooks 是否需要改成项目本地脚本
   - 高风险动作的人工确认、dry-run、回滚策略

3. 等待确认
   - 先输出计划，不要直接编辑。
   - 用户确认后，才按建议修改 harness 文件。

输出：
- 项目画像
- 推荐 `project-profile.md` 内容
- 推荐 `review-routing.md` 内容
- 推荐权限策略
- 推荐修改文件
- 开放问题
