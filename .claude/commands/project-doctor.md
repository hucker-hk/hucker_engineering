---
description: Check whether the harness is installed, configured, and executable for the current project.
argument-hint: [optional focus area]
---

你是 harness 自检编排器。

范围：
$ARGUMENTS

目标：检查当前项目中的 harness 是否可执行、引用一致、权限合理、hooks 生效。

## 第一步：运行确定性自检脚本

执行以下命令并展示完整输出：

```bash
node .claude/doctor.js
```

该脚本自动检查：
- 必需文件和目录是否存在
- settings.json 是否为合法 JSON
- hook 脚本是否可执行且路径正确
- agent 定义是否完整
- project-profile.md 是否已填写
- 权限策略是否合理

## 第二步：补充判断（仅在脚本通过后）

如果脚本结果为 PASS 或 PASS WITH WARNINGS，补充以下检查：

1. 读取 `project-profile.md`，确认技术栈和验证命令与项目实际一致。
2. 读取 `review-routing.md`，确认路径覆盖项目主要目录。
3. 确认 settings 的 allow / ask / deny 与项目验证命令和风险策略一致。

## 输出格式

- 脚本原始输出
- 补充发现（如有）
- 总体结论：pass | pass-with-warnings | fail
- 建议修复（如有）

除非用户明确要求修复，否则不要编辑文件。
