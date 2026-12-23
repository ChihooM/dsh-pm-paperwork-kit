# DSH PM Paperwork Kit

把 DeepSeek Harness（DSH）从“搜索 + 汇总”，变成一条能产出**有判断、有取舍、有证据、能上评审会**的硬件产品经理文档流水线。

适用文档：

- 产品提案
- MRD（市场需求文档）
- BRD（商业需求文档）
- 竞品分析报告

核心不是“多开几个聊天”，而是：

> **一条有闸门的流水线 + 一套产物/证据契约 + 一个可计算可追责的评分体系 + 一个结构化面板。**

---

## 一条命令部署（macOS）

前提：公司 Mac 已安装 DSH（建议 `0.2.2-rc.5`，至少 `0.2.1-rc.1`）和 `git`。

```bash
git clone https://github.com/ChihooM/dsh-pm-paperwork-kit.git ~/dsh-workspaces/pm-paperwork-kit && mkdir -p ~/dsh-workspaces/pm-paperwork-kit/runs
```

如果 `raw.githubusercontent.com` 可访问，也可以用 bootstrap（自动 clone/pull）：

```bash
curl -fsSL https://raw.githubusercontent.com/ChihooM/dsh-pm-paperwork-kit/main/scripts/bootstrap-macos.sh | bash
```

完成后在 DSH 里把 `~/dsh-workspaces/pm-paperwork-kit` 作为 workspace 打开。

如果已经克隆过，更新用：

```bash
cd ~/dsh-workspaces/pm-paperwork-kit && git pull --ff-only
```

---

## 安装全局插件（推荐）

仓库里带了 DSH 插件包 `plugin/`，用于**跨对话**配置 A/B 信息源、角色 skill、C 模板库、E 图表能力和知识库。

```bash
cd ~/dsh-workspaces/pm-paperwork-kit
dsh plugin --profile <PROFILE> add ./plugin
```

`<PROFILE>` 换成你启动 DSH 用的 profile（如 `web`、`default`、`desktop`）。命令依赖 `pnpm`；如果提示找不到 pnpm，先执行 `npm i -g pnpm`。重启 DSH 后：

- DSH 设置里会出现 **PM Paperwork**
- 或直接打开 `http://127.0.0.1:<port>/pm-paperwork/`
- 所有新对话都能用 `pm_config_get` / `pm_knowledge_search` 等工具

详见 `plugin/README.md`。

---

## 打开后怎么用

1. 在 DSH 里打开 `~/dsh-workspaces/pm-paperwork-kit` 作为 workspace。
2. 新建对话，粘贴 `prompts/05-launch-template.md` 的内容，填上项目名和文档类型。
3. D 会先产出 `runs/<project>/00_brief.md`，最多问你 3 个问题。
4. 确认后，D 按 P0–P8 调度 A/B/C/E，最终产出：
   - `60_proposal.html`
   - `61_exec_summary.md`
   - `62_scorecard.html`
   - `63_panel.html`
   - `50_diagrams/*.svg`

---

## 五个角色

| 角色 | DSH 名称 | 默认模型 | 职责 |
|---|---|---|---|
| D 总控 | `lead`（根代理） | Pro | 立项、拆解、信息隔离、质询、裁决、维护面板 |
| A 外部调研与评分 | `a-research` | Flash（评分/红队切 Pro） | 市场/技术/竞品/资本调研，建 rubric，基线打分，盲评，红队 |
| B 内部资料与提案 | `b-internal` | Flash（提案合成切 Pro） | 查 Confluence/运营/口碑/邮箱/官网，出内部事实卡和 3 个方案 |
| C 报告与视觉 | `c-report` | Pro | 套公司模板，写 HTML/Word/PPT，统一视觉，不写过程流水账 |
| E 信息图表 | `e-diagram` | Pro/模板 | 架构图、时序图、工作流图、2x2、路线图，输出 SVG |

DSH 当前版本支持同树 subagent 互相 `send_message`，不需要额外插件。详见 `docs/dsh-deployment.md`。

---

## 文件协议

每次项目在 `runs/<project>/` 下生成：

```text
00_brief.md
10_research/10_external_research.md
10_research/11_competitor_matrix.md
10_research/12_signals.md
20_internal/20_internal_facts.md
20_internal/21_brand_voice.md
20_internal/22_user_voice.md
30_model/30_rubric.json
30_model/31_baseline_scores.md
40_concepts/40_concepts.md
40_concepts/40b_self_score.md
40_concepts/41_score_A.md
40_concepts/42_final_concept.md
40_concepts/43_red_team.md
40_concepts/44_final_score.md
55_conclusion_pack.md
messages.jsonl
50_diagrams/*.svg
50_diagrams/51_diagram_notes.md
60_report/60_proposal.html
60_report/61_exec_summary.md
60_report/62_scorecard.html
60_report/63_panel.html
60_report/panel-data.js
80_lessons.md
```

证据编号：

- `[E01]` 外部证据
- `[I01]` 内部证据
- `[A01]` 假设
- `[U01]` 未知

---

## 支持的文档类型

| 类型 | profile | 决策问题 | 方案单元 |
|---|---|---|---|
| 产品提案 | `doc-types/product_proposal.md` | 做不做/怎么做 | 3 个产品概念：务实/差异/反共识 |
| MRD | `doc-types/mrd.md` | 为谁做/做什么/怎么验收 | 3 套需求组合/场景方案 |
| BRD | `doc-types/brd.md` | 投不投/怎么赚钱 | 3 个商业模式/投资方案 |
| 竞品分析 | `doc-types/competitive_analysis.md` | 我们在哪/怎么打 | 3 个竞争应对方案 |

同一套流水线，只换 profile。公司模板优先；profile 负责内容完整性。

---

## 依赖与可选增强

**核心流程不依赖任何 skill。** 需要的是：

- DSH 本地 `subagent` + `send_message` / `list_agents`
- 共享 workspace（文件读写）
- `web_search` / `web_fetch`（A）
- Confluence/运营/口碑/邮箱/官网的 connector 或导出文件（B）
- 浏览器打开 HTML 即可验收（C）

可选增强：

| 能力 | 推荐 skill / 工具 | 何时需要 |
|---|---|---|
| HTML/面板审美 | `finesse-ui` 或 `ui-design-system`（二选一） | 想把报告做得更精致 |
| 视觉/打印验收 | `bcdp-browser` | 截图、移动端、A4 打印检查 |
| Word/PPT 交付 | `office` + `office-docx` / `office-pptx` | 公司评审只收 Word/PPT |
| 社媒/平台数据 | `search-router` + `dataxapi-data` | A 要查抖音/小红书/YouTube 等 |
| 邮件投递 | `my-email-163` 或公司邮箱 connector | 需要发报告 |

注意：skill 是方法说明，不是数据连接器。没有 Confluence connector，B 不会自动看到公司文档；需要导出/上传。

A/B 的信息源范围在 `sources/a-sources.yaml` 和 `sources/b-sources.yaml` 中配置。配置文件只定义范围，不建立连接；实际连接取决于公司 DSH 的 web_search / MCP / connector。详见 `sources/README.md`。

---

## 目录地图

```text
.
├── AGENTS.md                 # 打开 workspace 后 DSH 自动读取的项目约定
├── START-HERE.md             # macOS 部署和第一次使用
├── docs/
│   ├── methodology.md        # 方法论：流水线、契约、评分、面板
│   ├── dsh-deployment.md     # DSH subagent 通信、验证、排障
│   ├── document-types.md     # 四类文档的差异说明
│   ├── template-benchmark.md # 对成熟模板的对照与缺口
│   ├── completeness-checklist.md # 交付完整性检查表
│   └── quality-bar.md        # 洞察/高度/创意/反汇总门槛
├── prompts/
│   ├── 00-orchestrator-d.md
│   ├── 01-external-research-a.md
│   ├── 02-internal-proposal-b.md
│   ├── 03-report-c.md
│   ├── 04-diagrams-e.md
│   ├── 05-launch-template.md
│   └── 06-single-chat-fallback.md
├── doc-types/
│   ├── product_proposal.md
│   ├── mrd.md
│   ├── brd.md
│   └── competitive_analysis.md
├── sources/
│   ├── a-sources.yaml        # A 外部信息源配置
│   ├── b-sources.yaml        # B 内部信息源配置
│   └── README.md
├── templates/
│   ├── panel-data.example.js
│   ├── panel.html
│   ├── scorecard-data.example.js
│   └── scorecard.html
├── plugin/
│   ├── package.json
│   ├── cordis.patch.yml
│   ├── index.js             # host tools + /pm-paperwork routes
│   ├── lib/client.js        # DSH 设置里的 PM Paperwork 入口
│   ├── public/index.html    # 可视化控制台
│   └── README.md
└── scripts/
    └── bootstrap-macos.sh
```

---

## 重要说明

- 本仓库只包含通用方法论、提示词、模板和示例数据，**不包含任何公司内部资料**。
- `runs/` 已加入 `.gitignore`，实际项目产物不要提交到公开仓库。
- 内部资料（Confluence、运营数据、邮箱、口碑平台）只在公司环境内使用；B 只输出结论和必要引用，不整段复制敏感原文。
- 默认 `maxDepth=1`；A/B/C/E 不要再各自开子代理。
- 不要把 `subagent_fork` 用于 A/B/C/E，它会继承上下文，破坏盲评隔离。
