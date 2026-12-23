# DSH 部署与 subagent 通信

以当前 DSH `0.2.2-rc.5` 为准。至少需要 `0.2.1-rc.1`（subagent 控制工具在那一版有调整）。

---

## 1. macOS 部署

### 一条命令

```bash
git clone https://github.com/ChihooM/dsh-pm-paperwork-kit.git ~/dsh-workspaces/pm-paperwork-kit && mkdir -p ~/dsh-workspaces/pm-paperwork-kit/runs
```

默认安装到：

```text
~/dsh-workspaces/pm-paperwork-kit
```

如果 `raw.githubusercontent.com` 可访问，也可以用 bootstrap：

```bash
curl -fsSL https://raw.githubusercontent.com/ChihooM/dsh-pm-paperwork-kit/main/scripts/bootstrap-macos.sh | bash
```

### 手动部署

```bash
mkdir -p ~/dsh-workspaces
git clone https://github.com/ChihooM/dsh-pm-paperwork-kit.git ~/dsh-workspaces/pm-paperwork-kit
cd ~/dsh-workspaces/pm-paperwork-kit
mkdir -p runs
```

### 在 DSH 里打开

把 `~/dsh-workspaces/pm-paperwork-kit` 作为 workspace 打开。

DSH 会读取根目录的 `AGENTS.md`。收到“写产品提案/MRD/BRD/竞品分析”请求时，按 `prompts/00-orchestrator-d.md` 工作。

## 2.2 安装全局插件

```bash
cd ~/dsh-workspaces/pm-paperwork-kit
dsh plugin --profile <PROFILE> add ./plugin
```

`<PROFILE>` 换成你启动 DSH 用的 profile。命令依赖 `pnpm`；如果提示找不到 pnpm，先执行 `npm i -g pnpm`。重启后：

- 设置里出现 **PM Paperwork**
- 或直接打开 `http://127.0.0.1:<port>/pm-paperwork/`
- 新对话可使用 `pm_config_get` / `pm_knowledge_search` / `pm_knowledge_add` 等工具

如果 `dsh` 不在 PATH：

```bash
node "/Applications/DeepSeek Harness.app/Contents/Resources/app/dsh/node_modules/@deepseek-ai/dsh/lib/bin.js" \
  plugin --profile <PROFILE> add ./plugin
```

## 2.5 配置信息源

- A 外部信息源：`sources/a-sources.yaml`
- B 内部信息源：`sources/b-sources.yaml`

配置文件只定义范围，不建立连接。实际取数取决于 DSH 的 web_search / web_fetch / MCP / connector。没有 connector 时，把文件导出到 `inputs/`，B 读文件；没接的渠道 B 会写“未接入”。

---

## 2. DSH 原生能力

当前版本内置 `dsh-tool-subagent-control`，提供：

- `send_message`：给同一棵 subagent 树里的另一个 agent 发消息。
- `list_agents`：列出整棵树，根叫 `lead`，子代理是完整路径。
- `wait_agent`：等待当前调用者下一步收件箱。
- `interrupt_agent`：通常只允许祖先中断后代（可能被 preset 关闭）。

关键事实：

- `send_message` 可以给同一棵树里的任意其他 agent 发消息，**包括兄弟、父级、后代**；不要求直接父子关系。
- 工作中的目标在下一步收到；不活跃目标会开始或恢复一个轮次。
- 发送方只拿到 `messageId`，**不会自动拿到回复**；对方需要显式回一条 `send_message`。
- 本地 `subagent` / `subagent_fork` 可继续，支持后续消息；外部 ACP/Codex/Claude Code/DSH SDK 一次性，不能收后续消息。
- `interrupt_agent` 与 `send_message` 不同：同级不能互相中断。
- 默认 `maxDepth=1`；直接子代理够用。

---

## 3. 为什么你会觉得“不能互发”

常见原因：

1. 用了外部一次性子代理（Codex/Claude Code/ACP/DSH SDK）。
2. 公司自定义 preset 用 `toolFilter` 把 `send_message` / `list_agents` 从子代理工具里裁掉。
3. 试的是 `interrupt_agent`，不是 `send_message`。
4. DSH 版本低于 `0.2.1-rc.1`。

---

## 4. 5 分钟验证

在 DSH 新建空对话，粘贴：

```text
请启动两个本地 subagent：

- a-test：先调用 list_agents，找到 b-test；然后用 send_message 给 b-test 发“ping，收到请回复 a-test，并抄送 lead”；等回复。
- b-test：收到 a-test 的消息后，用 send_message 回复 a-test “pong”；再给 lead 发“b-test done”；结束。

两个都用本地 subagent，不要用外部一次性后端。你作为 lead 等结果。
```

判定：

- `a-test` 能调用 `send_message` → 工具可见。
- `b-test` 能收到并回复 → 同树消息链路成立。
- 你能收到 `b-test done` → 根代理收件箱正常。

如果失败：

- 看子代理的 tool list 是否有 `send_message` / `list_agents`。
- 看 preset 是否用了 `toolFilter`。
- 看是否用了外部后端。
- 看 DSH 版本。

---

## 5. 推荐拓扑

```text
lead
 ├─ a-research   外部调研与评分
 ├─ b-internal   内部资料与提案
 ├─ c-report     报告与视觉
 └─ e-diagram    图表
```

启动方式（概念示例）：

```text
subagent(
  name: "a-research",
  description: "外部调研与评分",
  prompt: "你是 A。先读 prompts/01-external-research-a.md、runs/<project>/00_brief.md、doc-types/<doc_type>.md。"
)

subagent(
  name: "b-internal",
  description: "内部资料与提案",
  prompt: "你是 B。先读 prompts/02-internal-proposal-b.md、runs/<project>/00_brief.md、doc-types/<doc_type>.md。"
)
```

注意：

- 名字必须小写、数字、连字符；`lead` 保留给根。
- 不要用 `subagent_fork` 给 A/B/C/E；fork 继承当前上下文，破坏盲评。
- P1 和 P2 可以并行；P3 之后串行。
- 不需要 `workflow` 或 `ralph`；五个固定角色用 `subagent` + `send_message` 足够。
- 不需要 Team 模式；`dsh-tool-agent-team` 是可选的共享任务板，默认关闭。

---

## 6. 消息礼仪

- D 是唯一决策者；改范围、换方案、定权重、最终选择必须回 D。
- A/B 点对点只用于事实澄清；不改结论、不换范围。
- C 只读 `55_conclusion_pack.md`；缺引用可以问 A/B 一次。
- E 只接 C/D 的内容；不自己猜架构。
- 每个 peer 对话最多 2 轮；超过 2 轮说明需要 D 裁决。
- 重要消息同时写入 `panel_*.json` 或 `55_conclusion_pack.md`，不能只留在聊天里。

---

## 7. 可选 skill

| skill | 用途 | 何时需要 |
|---|---|---|
| `finesse-ui` | C 的报告/面板视觉 | 想更精致 |
| `ui-design-system` | 产品界面/设计系统 | 做产品 UI 时；与 `finesse-ui` 二选一 |
| `bcdp-browser` | 截图、打印、移动端验收 | 交付前 QA |
| `office` | Office 渲染/转换 | 需要 Word/PPT/PDF 转换 |
| `office-docx` | Word | 公司只收 Word |
| `office-pptx` | PPT | 公司只收 PPT |
| `search-router` | 搜索路由 | A 要统一走网页/平台数据 |
| `dataxapi-data` | 社媒/平台数据 | A 要查抖音/小红书/YouTube 等 |
| `my-email-163` | 个人邮箱投递 | 仅个人邮箱；公司场景优先公司 connector |

核心流程不依赖任何 skill。skill 是方法说明，不是数据连接器。

---

## 8. 排障

### A/B 看不到 `send_message`

- 检查 DSH 版本。
- 检查子代理 preset 的 `toolFilter`。
- 先让子代理执行 `list_agents`；如果连 `list_agents` 都没有，控制工具没挂载到该作用域。
- 桌面/Web 标准 preset 默认带；headless 或自定义组合要检查 `dsh-tool-subagent-control`。

### B 看不到 Confluence

- 需要公司 DSH 里的 Confluence connector/MCP。
- 没有 connector 就导出到 workspace，B 读文件。
- 没接的渠道，B 必须写“未接入”，不能假装。

### C 的 HTML 打不开

- 检查是否引用了外部 CDN/字体/图片。
- 用单文件 HTML，内联 CSS/SVG。
- 用浏览器打印预览检查 A4。

### Office 转换失败

- 确认 `office`、`office-docx` / `office-pptx` 已加载。
- 确认环境有对应 Python 库/渲染工具。
- 先产出 HTML 视觉母版，再做 Word/PPT 重排；不要期待像素级转换。

---

## 9. 更新

```bash
cd ~/dsh-workspaces/pm-paperwork-kit
git pull --ff-only
```

或者再执行一次 bootstrap 命令。
