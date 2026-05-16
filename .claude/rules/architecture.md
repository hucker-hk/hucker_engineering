# 架构增量约束

> CLAUDE.md §3 已定义核心架构原则。本 rule 只补充需更强强调的约束。

- 依赖方向必须从入口→模块→adapter/数据层。反向依赖视为 blocker。
- 共享层（shared/core/common）中的每个项必须在审查时证明至少两个真实调用方，否则标记为 high。
- 模块间的数据传递必须通过 DTO、事件或 public interface，禁止直接传递内部实现对象。
- 新增 adapter/gateway/client 必须在 `project-profile.md` 的 Module Map 中登记，否则视为遗漏。