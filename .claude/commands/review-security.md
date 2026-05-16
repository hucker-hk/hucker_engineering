---
description: Run security review on current changes.
---

优先读取：
- `project-profile.md`（Risk Policy）
- `review-routing.md`（Path Hints 和 Change-Type Hints）

使用 `security-reviewer` 审查当前 diff。

重点：
- 鉴权和权限控制
- 用户数据、隐私和敏感业务数据
- 支付、计费、额度、资产和生产状态
- 注入风险：SQL、XSS、命令注入、路径穿越、模板注入等
- API key、token、cookie、session、私钥和 credentials
- 外部调用、文件系统、系统命令和上传边界
- deploy、publish、migration、生产修改等高风险动作

如果 `review-routing.md` 中存在更具体的项目路径规则，以该文件为准。

输出：结论、按严重程度排列的发现、建议修复方案。所有发现必须遵循 `review-output-format` skill 格式。
