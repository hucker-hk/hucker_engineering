---
description: Update documentation to reflect code changes.
argument-hint: [optional scope or doc type]
---

使用 `doc-updater` 更新与当前代码变更相关的文档。

范围：
$ARGUMENTS

只更新与当前变更直接相关的文档段落，不添加代码中不存在的特性描述。

工作步骤：
1. 从变更 diff 中识别涉及文档的行为变更。
2. 搜索项目中所有文档文件，找出需要同步更新的位置。
3. 对每个位置检查现有描述是否与代码行为一致。
4. 只修改与当前变更直接相关的段落。
5. 如果变更涉及公共 API 或配置，确保使用示例同步更新。

如果变更范围超出当前代码变更，停下来确认。

输出：更新的文件及段落、变更原因、是否需要用户确认超出范围的变更。