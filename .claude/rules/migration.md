# Clone & Migration 约束

> README.md "Clone & Migration" 节已定义迁移流程。本 rule 补充需更强强调的约束。

- clone 或迁移 repo 后，必须先执行 `git status` 确认文件完整性，再运行 `node .claude/doctor.js` 确定性自检。不能先依赖 `/project-doctor` 斜杠命令，因为斜杠命令本身依赖 `.claude/commands/` 文件的完整性。
- 如果 doctor.js 报告文件缺失或 git 未追踪，必须先修复这些基础问题，再尝试使用其他斜杠命令。
- harness 自检斜杠命令为 `/project-doctor`（不是 `/doctor`）。`/doctor` 是 Claude Code 内置命令，检查 Claude 自身配置而非 harness。输入 `/doctor` 会得到错误的检查结果。
- `.claude/settings.local.json` 不得被追踪到 git，否则跨机器共享会产生权限冲突。