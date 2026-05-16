# 安全增量约束

> CLAUDE.md §8 已定义安全底线。本 rule 只补充需更强强调的约束。

- 外部输入拼接进 SQL、shell 命令、HTML、文件路径的任何情况，默认视为 blocker，除非使用参数化查询、args 数组、转义或白名单校验。
- token/session/credential 的存储必须加密或使用托管服务。明文存储视为 blocker。
- 日志输出必须在审查时逐行检查是否含 token、key、session ID、用户隐私。发现即视为 high。
- 文件上传必须校验类型和大小，路径必须白名单校验。未校验视为 blocker。