---
description: Run UI/interaction review on current changes when the project has user-visible surfaces.
---

优先读取：
- `project-profile.md`（Module Map 中 UI 相关入口）
- `review-routing.md`（Path Hints 中用户可见表面路径）

使用 `ui-reviewer` 审查当前 diff。

重点：
- UI / CLI / 文档站 / 游戏界面 / 用户可见流程是否清晰
- 交互状态是否完整：loading、error、empty、success、cancel、retry
- 组件、命令输出或交互片段是否过度封装
- 样式、文案、可访问性、响应式或终端输出是否符合项目约定
- 动画、视觉反馈或交互复杂度是否必要

如果 `review-routing.md` 中存在更具体的项目路径规则，以该文件为准。

输出：结论、按严重程度排列的发现、建议修复方案。所有发现必须遵循 `review-output-format` skill 格式。
