---
name: game-patterns
description: Common patterns for small game development — game loop, state management, asset loading, scoring. Cross-reference ui-patterns for game UI and interaction surfaces.
---

# Game Patterns

## 游戏循环

- 游戏逻辑与渲染分离
- 更新循环使用固定时间步长
- 帧率下降时必须有降级策略

## 状态管理

- 游戏状态（进行中/暂停/结束）必须清晰
- 状态切换通过明确的事件驱动
- 不允许状态跳跃或不一致

## 资产加载

- 所有资源必须异步加载
- 必须有加载进度指示
- 加载失败必须有重试和降级

## 分数和数据持久化

- 用户分数和游戏数据必须持久化
- 写入必须原子化，不能部分写入
- 防作弊：关键数据必须服务端校验

## 关卡/难度

- 关卡配置与代码分离（JSON / 配置文件）
- 难度曲线必须可配置
- 新增关卡不需要修改核心逻辑

## 与 ui-patterns 的交叉

游戏 UI（HUD、菜单、暂停界面、分数显示）属于用户可见表面，应遵循 `ui-patterns` skill 的规则：
- 游戏界面的每个交互单元只做一件事
- 必须处理 loading、error、empty、success 状态（如加载界面、网络错误提示、空存档状态）
- 高风险操作（删除存档、重置进度）必须有确认和撤销路径

当同时涉及游戏逻辑和游戏 UI 时，先按本 skill 设计游戏逻辑，再按 `ui-patterns` 设计交互表面。
