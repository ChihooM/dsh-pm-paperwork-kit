# 明天上班：macOS + DSH 部署与第一次使用

## 0. 一条命令

```bash
git clone https://github.com/ChihooM/dsh-pm-paperwork-kit.git ~/dsh-workspaces/pm-paperwork-kit && mkdir -p ~/dsh-workspaces/pm-paperwork-kit/runs
```

完成后目录在：

```text
~/dsh-workspaces/pm-paperwork-kit
```

如果 `raw.githubusercontent.com` 可访问，也可以用 bootstrap：

```bash
curl -fsSL https://raw.githubusercontent.com/ChihooM/dsh-pm-paperwork-kit/main/scripts/bootstrap-macos.sh | bash
```

## 1. 在 DSH 里打开

打开 DSH，把这个目录作为 workspace：

```text
~/dsh-workspaces/pm-paperwork-kit
```

DSH 会读取根目录的 `AGENTS.md`，里面已经写好“收到产品提案/MRD/BRD/竞品分析请求时，按 `prompts/00-orchestrator-d.md` 工作”。

## 1.2 安装全局插件（推荐）

```bash
cd ~/dsh-workspaces/pm-paperwork-kit
dsh plugin --profile <PROFILE> add ./plugin
```

`<PROFILE>` 换成你启动 DSH 的 profile（`web` / `default` / `desktop`）。命令依赖 `pnpm`；如果提示找不到 pnpm，先执行 `npm i -g pnpm`。重启 DSH 后，设置里会出现 **PM Paperwork**，或直接打开 `http://127.0.0.1:<port>/pm-paperwork/`。

如果 `dsh` 不在 PATH，用桌面应用内置 CLI：

```bash
node "/Applications/DeepSeek Harness.app/Contents/Resources/app/dsh/node_modules/@deepseek-ai/dsh/lib/bin.js" \
  plugin --profile <PROFILE> add ./plugin
```

## 1.5 配置信息源

先改两个文件：

- A 外部信息源：`sources/a-sources.yaml`
- B 内部信息源：`sources/b-sources.yaml`

配置文件只定义范围。A 能不能查网页/平台，取决于 DSH 的 `web_search` / `web_fetch` / 平台 connector；B 能不能查 Confluence/运营/邮箱，取决于公司 DSH 的 MCP/connector。没有 connector 就把文档导出到 `inputs/`，B 读文件；没接的渠道 B 会写“未接入”。

## 2. 第一次跑：产品提案

新建对话，粘贴 `prompts/05-launch-template.md`，把内容填成类似：

```text
项目名：智能家居端侧 AI 中枢
文档类型：product_proposal
我的直觉：端侧 AI 让家庭中枢从“连接控制”升级为“本地理解与主动服务”
我想回答的决策：是否立项；如果做，差异化方向是什么
目标用户/场景：有 3 个以上品牌设备、注重隐私、家里有老人/孩子的家庭
约束：BOM 上限待定；必须兼容 Matter/Thread；不自建云账号体系
可提供的内部资料：Confluence 产品空间、历史提案、口碑平台导出、官网品牌规范
外部调研深度：L2（20-30 个独立信源）
交付格式：html + pdf
请按 P0 开始，先给我 00_brief.md 草稿和最多 3 个问题。
```

D 会先写 `runs/<project>/00_brief.md`，问你最多 3 个问题。确认后自动推进。

## 3. 确认 subagent 互发消息（5 分钟）

在 DSH 里新建一个空对话，粘贴：

```text
请启动两个本地 subagent：
- a-test：任务是把 prompts/05-launch-template.md 读一遍，然后调用 list_agents，找到 b-test，用 send_message 给 b-test 发“ping，收到请回复 a-test，并抄送 lead”。
- b-test：任务是收到 a-test 的消息后，用 send_message 回复 a-test “pong”，再给 lead 发“b-test done”。

两个都用本地 subagent，不要用外部一次性后端。你作为 lead 等两条消息。
```

如果 `a-test` 能调用 `send_message`，并且你收到 `b-test done`，说明链路成立。

## 4. 四个可选 skill（按需）

先看公司 DSH 里有没有这些 skill；没有可以跳过，核心流程不依赖它们。

```text
finesse-ui           # C 的 HTML / panel 视觉
bcdp-browser         # 截图、打印、移动端验收
office               # Office 渲染/转换
office-docx          # 公司要 Word 时
office-pptx          # 公司要 PPT 时
```

加载建议：

- 报告/面板视觉：`finesse-ui` 或 `ui-design-system` 二选一。
- 公司只收 Word/PPT：`office` + `office-docx` / `office-pptx` 是刚需。
- 只是 HTML：不需要 Office 系列。

## 5. 先跑产品提案，再复制到其他类型

建议顺序：

1. `product_proposal`：验证整条链路、评分台、panel、图表。
2. `competitive_analysis`：验证 A 的竞品矩阵和 E 的 2x2/雷达图。
3. `mrd`：验证 B 的需求组合和 C 的验收指标章节。
4. `brd`：验证财务假设、单经济、敏感性分析。

不要第一天四个类型全开。

## 6. 常见问题

**A/B 不能互发消息？**
先确认用的是本地 `subagent`，不是外部一次性后端；再让子代理执行 `list_agents`。如果看不到工具，检查公司 DSH 的 preset 是否用 `toolFilter` 隐藏了 `send_message` / `list_agents`。详见 `docs/dsh-deployment.md`。

**B 看不到 Confluence？**
B 的 prompt 不会凭空连上 Confluence。需要公司 DSH 里有对应 connector/MCP，或者把文档导出到 workspace。没有接的渠道，B 必须写“未接入”。

**C 生成的 HTML 在评审电脑上打不开？**
`prompts/03-report-c.md` 已经要求单文件、内联 CSS/SVG、无外部 CDN。打开后先检查打印预览（A4）和手机宽度。

**要不要装很多 skill？**
不要。核心流程是 prompt + DSH 原生工具 + 文件系统。视觉、Office、浏览器验收按需加载。

## 7. 更新

```bash
cd ~/dsh-workspaces/pm-paperwork-kit
git pull --ff-only
```

或者再执行一次 bootstrap 命令。
