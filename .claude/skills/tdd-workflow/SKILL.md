---
name: tdd-workflow
description: Test-driven development workflow integrated with harness planning and review cycles. Use when implementing features or bugfixes with a test-first approach.
---

# TDD Workflow

## Red-Green-Refactor 循环

```
1. 编写一个失败的测试（Red）
2. 写最少代码让测试通过（Green）
3. 重构代码，保持测试通过（Refactor）
4. 重复
```

## 规则

- 每次只写一个测试
- 测试必须能失败（先写测试再写实现）
- 实现代码不能超过让测试通过所需
- 重构时不能添加新功能
- 所有公共 API 必须有对应测试

## Harness 集成

TDD 在 harness 闭环中的位置：

- **规划阶段**（`/new-feature`）：计划文件中的"测试计划"部分应列出 TDD 循环的优先测试场景，按风险从高到低排序。`product-planner` 输出的验收标准可直接转化为第一批 Red 测试。
- **实现阶段**（`/build-feature`）：`feature-builder` 应按计划中的测试优先级顺序实现，先写测试再写代码。每个 Red-Green-Refactor 循环完成后，运行 `project-profile.md` 中定义的验证命令确认没有回归。
- **验证阶段**：`test-runner` 运行全范围测试时，TDD 产出的测试应覆盖计划中所有验收标准。如果验收标准未被任何测试覆盖，`test-runner` 应报告为 high。
- **bugfix 场景**：先写一个复现 bug 的失败测试（Red），再修复让测试通过（Green），不重构（避免引入无关变更）。复现测试提交后，该 bug 不会再以相同方式回归。

## 与 project-profile.md 的关系

- 测试命令从 `project-profile.md` 的 Verification Commands 表中读取。
- 如果项目没有列出测试命令，TDD 无法运行验证——此时应先通过 `/adapt-project` 配置测试框架和命令。