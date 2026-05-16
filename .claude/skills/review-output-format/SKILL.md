---
name: review-output-format
description: Standard format for code review findings across all agents.
---

# Review Output Format

所有 review agent 必须按此格式返回发现：

## 单个发现

```
严重程度: blocker | high | medium | low
区域: <架构 / UI / 安全 / 数据 / 性能 / 其他>
文件: <file path>
证据: <代码片段或引用>
为什么重要: <一句话解释影响>
建议修复: <具体怎么做>
```

## 审查总结

```
## 审查摘要
- Blocker：数量
- High：数量
- Medium：数量
- Low：数量

## 结论
approve | approve-with-notes | request-changes

## 合并前必须修复
（列出 blocker 和 high）

## 建议修复
（列出 medium）

## 已检查的文件
（列出文件名）
```
