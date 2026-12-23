# Templates

## Panel

1. 复制示例数据：

```bash
cp panel-data.example.js panel-data.js
```

2. 用浏览器打开 `panel.html`。

D 在真实项目里会把 `panel-data.js` 写到 `runs/<project>/60_report/panel-data.js`；`63_panel.html` 与它放在同一目录即可。

`panel-data.js` 的 `messages` 数组来自 `runs/<project>/messages.jsonl`，由 agent 在每次 `send_message` 后显式追加。panel 展示的是结构化消息流，不是 DSH 原始聊天抓包。

## Scorecard

1. 复制示例数据：

```bash
cp scorecard-data.example.js scorecard-data.js
```

2. 用浏览器打开 `scorecard.html`。

C 在真实项目里会根据 `30_rubric.json` 和 `41_score_A.md` 生成 `scorecard-data.js`。

## 说明

- 两个页面都是单文件 HTML + 一个 JS 数据文件，无外部依赖。
- 用 `file://` 直接打开即可；不需要本地服务器。
- `panel-data.example.js` / `scorecard-data.example.js` 是示例，不是公司数据。
