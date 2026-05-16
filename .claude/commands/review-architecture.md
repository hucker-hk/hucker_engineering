---
description: Quickly run architecture review
---

优先读取：
- `project-profile.md`（Reviewer Strategy 和 Module Map）
- `review-routing.md`（Path Hints 和 Change-Type Hints）

使用 `architecture-guardian` 审查当前 diff。

重点：
- 模块隔离和边界
- 层职责
- 耦合和依赖方向
- 命名和文件位置一致性

如果 `review-routing.md` 中存在更具体的项目路径规则，以该文件为准。

输出：结论、按严重程度排列的发现、建议修复方案。所有发现必须遵循 `review-output-format` skill 格式。
