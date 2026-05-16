---
name: ui-patterns
description: User-visible surface patterns for UI, CLI output, docs pages, dashboards, game interfaces, and interaction flows. Use when building or reviewing user-facing surfaces. Cross-reference game-patterns for game-specific logic (game loop, scoring, asset loading).
---

# UI / Interaction Patterns

## 默认结构

用户可见表面通常需要清晰呈现：

```text
上下文 / 标题
核心信息
输入 / 操作
反馈 / 结果
错误 / 空状态
确认 / 撤销（高风险操作）
历史 / 日志（如适用）
```

## 设计原则

- 一个交互单元只做一件事。
- 复杂界面拆分为状态管理和展示单元，但不要过度封装。
- 三处以上真实复用再提取通用组件或输出 helper。
- 每个用户可见流程必须处理 loading、error、empty、success。
- CLI 输出要稳定、可复制、可脚本化；必要时提供 JSON 或结构化输出。
- 文档站和报表要优先可扫描、可定位、可验证。

## 状态管理

- 页面级、命令级或流程级状态使用项目默认方案。
- 不要在展示层写复杂业务逻辑。
- 全局状态只放真正全局共享的数据。

## 可用性

- 必须适配目标设备、窗口尺寸或终端宽度。
- 文本必须可读，错误信息必须能指导下一步。
- 关键操作必须有视觉、文本或命令行反馈。
- 动画或渐进展示不应阻塞核心操作。

## 与 game-patterns 的交叉

游戏界面（HUD、菜单、暂停界面）是用户可见表面，适用本 skill 的所有规则。但游戏逻辑（循环、状态管理、分数持久化、资产加载）属于 `game-patterns` skill 的范围。

当审查游戏项目时，UI 交互层按本 skill 检查，游戏核心逻辑按 `game-patterns` 检查。
