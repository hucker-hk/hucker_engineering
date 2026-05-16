---
description: Clean up dead code, orphaned files, and unused imports after major changes.
argument-hint: [optional scope or file pattern]
---

使用 `refactor-cleaner` 清理当前变更导致的死代码。

范围：
$ARGUMENTS

只清理当前变更直接导致的死代码、孤儿文件和未使用的 import，不主动清理预先存在的。

工作步骤：
1. 从变更 diff 中识别被删除或重命名的符号。
2. 全项目搜索这些符号的所有引用。
3. 对确认无引用的项，执行删除并运行验证。
4. 对不确定的项（动态引用、公共 API），标记为 follow-up，不删除。

输出：已删除的文件/符号及证据、标记为 follow-up 的不确定项、验证结果。