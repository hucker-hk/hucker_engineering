# 测试规则

> CLAUDE.md §15（LLM 行为准则：用可验证目标驱动任务）已定义测试驱动原则。本 rule 只补充测试执行的确定性约束。

- 先运行最小范围的验证，再跑更广的检查。
- 如果 `project-profile.md` 定义了类型检查命令，声称完成前必须通过。
- 如果 `project-profile.md` 定义了 lint 命令，声称完成前必须通过。
- 如果 `project-profile.md` 定义了测试命令，相关的单元/集成测试必须通过。
- 如果项目没有定义对应命令，必须明确说明“未配置该类验证”，不能伪造通过结果。
- 使用 `test-runner` agent 执行测试和分析失败。
- 使用 `build-error-resolver` agent 修复构建或测试失败。
