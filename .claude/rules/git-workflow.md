# Git 增量约束

> CLAUDE.md §12 已定义代码修改原则。本 rule 只补充 git 特有约束。

- 同一分支上的多次提交应保持逻辑连贯，不要把无关修复混入功能分支。
- commit message 必须解释"为什么"而不只是"做了什么"。纯描述性 message（如 "update X"、"fix Y"）视为 medium。
- merge 前必须确认无 .env、密钥、生成产物或调试残留被暂存。