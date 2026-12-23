# 方法论：从“资料汇总”到“可决策的 paperwork”

## 1. 为什么 DS 容易变成搜索汇总

不是模型不会想，而是任务被定义成了“回答这个行业怎么样”，而不是“回答一个要下注的问题”。没有下面四样东西，模型会自然选择安全的中位数答案：

1. **决策问题**：没有“做不做/怎么做/凭什么赢”，调研就没有收敛方向。
2. **对抗**：没有反方、kill criteria、pre-mortem，第一版方案会被当成最终方案。
3. **取舍**：没有评分模型和基线，洞察无法变成判断。
4. **交付物**：没有固定文件和验收标准，输出就会退化成聊天。

配套阅读：`docs/template-benchmark.md`（成熟模板缺口）、`docs/completeness-checklist.md`（交付完整性）与 `docs/quality-bar.md`（洞察/高度/创意门槛）。

这套流水线用四个机制逼出思考：

- 先写 1 个决策问题 + 3 个可证伪假设 + 3 个 kill criteria。
- A 先建评分模型并给市面基线打分，再盲评 B 的方案。
- A 做红队，B 必须回应或修改，D 裁决。
- C 只接收结论包，不接收过程流水账。

---

## 2. 五个角色

| 角色 | DSH 名称 | 默认模型 | 核心职责 | 不做什么 |
|---|---|---|---|---|
| D 总控 | `lead` | Pro | 立项、拆解、信息隔离、质询、裁决、对用户沟通、维护面板 | 不替 A 编来源，不替 B 编内部事实，不替 C 写正文 |
| A 外部调研与评分 | `a-research` | Flash，评分/红队切 Pro | 四层扫描、竞品矩阵、信号、rubric、基线、盲评、红队 | 不为具体方案定制标准，不引用未公开内部信息 |
| B 内部资料与提案 | `b-internal` | Flash，提案合成切 Pro | 渠道盘点、内部事实卡、品牌调性、客户声音、3 个方案、收敛 | 不编内部文档，不整段复制敏感原文 |
| C 报告与视觉 | `c-report` | Pro | 套模板、信息架构、HTML/Word/PPT、统一视觉、一页纸摘要 | 不读原始聊天，不写过程记录，不写小字备注 |
| E 信息图表 | `e-diagram` | Pro/模板 | 架构图、时序图、工作流图、2x2、路线图、SVG | 不装饰，不堆图标，每张图只回答一个问题 |

模型路由原则：

- 检索、抽取、归纳：Flash 性价比高。
- 评分、红队、提案合成、成稿、裁决：Pro 更稳。
- 如果只能全 Flash：优先把 Pro 用在 **C > D > B 提案 > A 评分 > A 调研 > B 检索 > E**。

---

## 3. 流水线 P0–P8

| 阶段 | 主角色 | 输入 | 产物 | 过闸标准 |
|---|---|---|---|---|
| P0 立项 | D | 用户想法 + doc-type | `00_brief.md` | 决策问题一句话；3 个可证伪假设；3 个 kill criteria；约束清楚 |
| P1 外部调研 | A | `00_brief.md` | `10_external_research.md`、`11_competitor_matrix.md`、`12_signals.md` | L2 至少 20 个独立信源；四层覆盖；≥5 条 so-what；≥5 个未知 |
| P2 内部盘点 | B | `00_brief.md` + 内部渠道 | `20_internal_facts.md`、`21_brand_voice.md`、`22_user_voice.md` | 渠道清单完整；品牌调性有正反例；Top5 痛点带原话与频次 |
| P3 评分模型 | A | 10/11/20 | `30_rubric.json`、`31_baseline_scores.md` | 6–8 维；权重合计 100；1–5 锚点；基线 6–8 个；有硬门槛 |
| P4 提案 | B | brief + 内部资料；先不看 A 调研与 rubric | `40_concepts.md`、`40b_self_score.md` | 3 个方案差异明显；每个含硬件/成本/生态/风险/证据 |
| P5 盲评与红队 | A→B→A | 40/30/31/20 | `41_score_A.md`、`43_red_team.md`、`42_final_concept.md`、`44_final_score.md`、`55_conclusion_pack.md` | 分歧项解释；红队有 kill criteria 和最便宜验证；终选有 3 个可验证卖点 |
| P6 图表 | E | 42/55/架构 | `50_diagrams/*.svg`、`51_diagram_notes.md` | ≥3 张图；无重叠/裁切；每张有“回答的问题”和来源注 |
| P7 成稿 | C | 55 + 模板 + 21 + 图表 + 证据 | `60_proposal.html`、`61_exec_summary.md`、`62_scorecard.html`、`63_panel.html` | 无占位/断链；一页纸能独立看懂；每节标题是结论；打印 A4 正常；来源齐全 |
| P8 复盘 | D | 全部 | `80_lessons.md` + 更新资产库 | 更新 rubric/竞品/品牌/模板库 |

### 并行

P1 和 P2 可以并行：

- A 只读 `00_brief.md` 和外部信源。
- B 只读 `00_brief.md` 和内部渠道。
- 两者互不依赖，D 可以在同一条消息里启动 `a-research` 和 `b-internal`。

P3 之后必须串行：A 需要 B 的内部事实来校准可行性，B 需要 A 的 rubric 做自评，A 再盲评 B 的方案。

---

## 4. 文档类型配置（Document Type Profile）

一套流水线覆盖四类文档，靠的是 `doc-types/<doc_type>.md`。每个 profile 定义：

- `decision`：这份文档要支撑什么决策
- `core_question`：一句话核心问题
- `solution_unit`：B 在 P4 生成什么“3 个方案”
- `rubric_focus`：A 的评分重点和起始权重
- `required_sections`：C 的章节
- `required_diagrams`：E 的图表
- `deliverable`：HTML/DOCX/PPTX/PDF
- `evidence_standard`：证据标准
- `hard_gates`：硬门槛

| 文档 | 决策 | 方案单元 | 评分重点 |
|---|---|---|---|
| 产品提案 | 做不做/怎么做 | 3 个产品概念 | 用户价值、差异化、端侧体验、可行性、成本、生态、合规 |
| MRD | 为谁做/做什么/怎么验收 | 3 套需求组合/场景方案 | 用户价值、需求覆盖、优先级、可测试性、可行性、合规 |
| BRD | 投不投/怎么赚钱 | 3 个商业模式/投资方案 | 市场、商业模式、财务回报、战略契合、渠道、风险 |
| 竞品分析 | 我们在哪/怎么打 | 3 个竞争应对方案 | 威胁、差异化空间、能力差距、价格/生态、行动可行性 |

原则：**公司模板优先于 profile**。公司模板决定结构、字体、页眉页脚；profile 决定内容完整性和评审重点。

---

## 5. 文件契约

```text
runs/<project>/
  00_brief.md
  10_research/
    10_external_research.md
    11_competitor_matrix.md
    12_signals.md
    13_source_confidence.md
  20_internal/
    20_internal_facts.md
    21_brand_voice.md
    22_user_voice.md
  30_model/
    30_rubric.json
    31_baseline_scores.md
  40_concepts/
    40_concepts.md
    40b_self_score.md
    41_score_A.md
    42_final_concept.md
    43_red_team.md
    44_final_score.md
  55_conclusion_pack.md
  messages.jsonl
  50_diagrams/
    *.svg
    51_diagram_notes.md
  60_report/
    60_proposal.html
    61_exec_summary.md
    62_scorecard.html
    63_panel.html
    panel-data.js
  80_lessons.md
```

`55_conclusion_pack.md` 是 C 的唯一事实源，包含：

- 决策问题与建议
- 5 条核心洞察
- 推荐方案与 3 个卖点
- 评分与排名（含基线）
- 关键取舍/放弃的方案
- 成本/路线图/风险
- 证据索引
- 假设与未知
- 图表清单

C 不读原始聊天记录；需要细节时回查带编号的原始文件，但不写过程。

---

## 6. 证据标准

编号：

- `[E01]` 外部证据
- `[I01]` 内部证据
- `[A01]` 假设
- `[U01]` 未知

规则：

- 事实/推断/猜测分开。
- 关键数字带来源和日期。
- 找不到就写“未找到公开证据”，不许编。
- 新闻稿不是事实；官方发布、财报、标准组织、产品页、真实评论、专利、招聘、展会、开发者文档更可靠。
- 外部与内部冲突：内部数据为事实基线，外部为参照；D 在 `55_conclusion_pack` 写“冲突与取舍”。
- 竞品矩阵必须区分“端侧/云”，不能只列功能；同一个功能背后的架构、成本、生态完全不同。

---

## 7. 评分模型

`30_rubric.json` 至少包含：

```json
{
  "version": "1.0",
  "dimensions": [
    {
      "id": "D1",
      "name": "用户价值与场景强度",
      "weight": 20,
      "anchors": { "1": "...", "3": "...", "5": "..." },
      "evidence_required": true,
      "hard_gate": false
    }
  ],
  "hard_gates": ["BOM 超上限", "隐私/合规红线"],
  "baseline": [],
  "concepts": []
}
```

要求：

- 6–8 个维度，权重合计 100。
- 每维 1–5 分锚点，写清“5 分意味着什么”。
- 先给 6–8 个市面产品/“不做”打分，标出及格线/优秀线。
- 每个分数带证据、置信度、“为什么不是更高”、“什么会改变分数”。
- 用户可在 `62_scorecard.html` 调权重，系统实时重算排名并标出翻转点。
- 不给单一总分幻觉；加权分 + 敏感度一起看。

---

## 8. 盲评与红队

顺序不能乱：

1. A 先建 rubric，并给市面基线打分。
2. B 只看 brief + 内部资料，写 3 个方案（先不看 A 的调研与 rubric）。
3. B 读 rubric，写自评（`40b_self_score.md`）。
4. A 盲评 B 的方案（不读 B 的自评）。
5. A 对 Top2 做红队：
   - 最强反方
   - pre-mortem：上线 18 个月失败，为什么？
   - kill criteria
   - 最便宜的验证实验
   - 需要补的证据
6. B 逐项回应：接受/反驳（带证据）/修改。
7. B 收敛为 1 个推荐 + 2 个备选，含 MoSCoW 和 3 个卖点。
8. A 复评；D 写 `55_conclusion_pack`。

卖点格式：

- 痛点
- 我们的能力
- 竞品为什么做不到/做得差
- 证据
- 一句话传播语
- 验证指标

---

## 9. 报告与视觉

C 的规则：

- BLUF：每节标题是结论句，不是“市场分析”这种标签。
- 说人话：短句、主动语态、具体数字；每段一个判断；删空词。
- 禁止：过程记录、小字备注、AI 生成、对话痕迹、占位符、Lorem、未完成句。
- 证据：正文角标 `[E01]`，文末集中列；推断标“推断”，假设标“假设”。
- 每节至少一个视觉锚点：图、表、要点卡。
- 单文件 HTML，内联 CSS/SVG，无外部 CDN/字体/图片。
- 设计 tokens：主色≤2 + 中性色；字号阶 12/14/16/20/28/40；8px 间距；圆角 8–12；阴影克制。
- A4 打印：`@media print`，页边距 16mm；避免大面积深色块。
- 可访问性：对比度≥4.5；图有 alt/图注；不靠颜色单独传意。

交付格式：

- `html`：单文件 HTML，视觉母版。
- `docx`：`office-docx` + 公司模板。
- `pptx`：`office-pptx` + 公司模板。
- `pdf`：HTML 打印或 office 转换。

---

## 10. 面板与评分台

`panel-data.js`：

```js
window.PM_PANEL = {
  project: "智能家居端侧 AI 中枢",
  phase: "P5",
  updated: "2026-12-25T10:30:00+08:00",
  decision: "是否立项；差异化方向选哪个",
  user_decisions: [
    { at: "...", question: "立项问题是否准确", choice: "确认" }
  ],
  agents: [
    {
      id: "A",
      name: "外部调研与评分",
      model: "Flash/Pro",
      status: "done",
      capabilities: ["多源检索", "竞品矩阵", "评分模型", "盲评", "红队"],
      channels: ["网页", "新闻", "融资", "专利", "评论", "标准组织"],
      steps: [
        {
          phase: "P1",
          action: "四层扫描",
          sources: 26,
          top_findings: ["...", "..."],
          outputs: ["10_external_research.md"]
        }
      ],
      artifacts: ["30_rubric.json", "31_baseline_scores.md", "41_score_A.md"],
      scores: { baselineTop: "...", concepts: { C1: 3.8, C2: 4.3, C3: 3.5 } }
    }
  ],
  messages: [
    { at: "...", from: "lead", to: "a-research", type: "task", content: "...", artifact: "00_brief.md" }
  ],
  handoffs: [],
  timeline: []
};
```

`63_panel.html` 展示：

- 项目与阶段进度
- A/B/C/E/D 能力矩阵
- 各角色渠道与步骤
- A 的调研方向/信源/结论/rubric/基线排名
- B 的渠道/命中文件/品牌调性/痛点/3 个概念与评分
- C 的模板/历史文档/章节/图表/自检
- 交接时间线
- 用户决策记录

`62_scorecard.html`：

- 读入 `window.PM_SCORECARD`
- 权重滑块，归一化到 100
- 实时重算加权分和排名
- 标出“权重翻转点”
- 原生 JS，无依赖

`templates/panel.html` 和 `templates/scorecard.html` 是可直接复制的 starter。

---

## 11. 全局插件（跨对话）

`plugin/` 是 DSH 插件包，提供：

- 全局配置：`~/.dsh/pm-paperwork/config.json`
- 知识库：`~/.dsh/pm-paperwork/knowledge.jsonl`
- 模板目录：`~/.dsh/pm-paperwork/templates/`
- 工具：`pm_config_get` / `pm_config_set` / `pm_catalog_get` / `pm_knowledge_search` / `pm_knowledge_add` / `pm_knowledge_delete` / `pm_panel_url`
- 控制台：`http://127.0.0.1:<port>/pm-paperwork/`
- DSH 设置里的 **PM Paperwork** 入口（Web 模式）

角色使用：

- D：P0 读 `pm_config_get`；P5 前 `pm_knowledge_search`；P8 `pm_knowledge_add`。
- A：读 `aSources`；B：读 `bSources`；C：读 `templates` + `skills`；E：读 `eDiagrams`。
- 没装插件时，回退到 `sources/*.yaml` 和本地文件。

## 12. DSH 通信

当前 DSH `0.2.2-rc.5`：

- `send_message`：同一棵 subagent 树内任意其他 agent，包括兄弟、父级、后代。
- `list_agents`：根叫 `lead`，子代理是完整路径。
- `wait_agent`：等待当前调用者下一步收件箱。
- `interrupt_agent`：通常只允许祖先中断后代；兄弟不能互相中断。
- 本地 `subagent` / `subagent_fork` 可继续；外部 ACP/Codex/Claude Code/DSH SDK 一次性。
- `send_message` 只返回 `messageId`，不返回回复；对方需要显式回消息。
- 默认 `maxDepth=1`；A/B/C/E 不要再各自开子代理。

推荐拓扑：

```text
lead
 ├─ a-research
 ├─ b-internal
 ├─ c-report
 └─ e-diagram
```

规则：

- D 是唯一决策者。
- A/B 可以点对点澄清事实；不改结论、不换范围。
- C 只读 `55_conclusion_pack.md`；缺引用可以问 A/B 一次。
- 重要消息同时写入 `panel_*.json` 或 `55_conclusion_pack.md`。
- 不用 `subagent_fork`；它继承上下文，破坏盲评。
- DSH 不会自动把原始消息写进 panel。每次 `send_message` 后，发送方把 `{at, from, to, type, content, artifact}` 追加到 `messages.jsonl`；D 汇总到 `panel-data.js` 的 `messages`。panel 展示的是结构化日志，不是原始聊天抓包。

---

## 13. Skill 依赖

核心流程不依赖任何 skill：

- DSH 原生 `subagent` + `send_message` / `list_agents`
- 共享 workspace
- `web_search` / `web_fetch`
- 内部 connector 或导出文件
- 浏览器打开 HTML

可选：

| 能力 | 推荐 | 何时需要 |
|---|---|---|
| HTML/面板审美 | `finesse-ui` 或 `ui-design-system` | 想更精致 |
| 视觉/打印验收 | `bcdp-browser` | 截图、移动端、A4 |
| Word/PPT | `office` + `office-docx` / `office-pptx` | 公司只收 Word/PPT |
| 平台数据 | `search-router` + `dataxapi-data` | A 要查社媒 |
| 邮件 | `my-email-163` 或公司邮箱 | 需要投递 |

skill 是方法说明，不是数据连接器。没有 Confluence connector，B 不会自动看到公司文档。

---

## 14. 常见反模式

- 让 A 先看 B 的方案再建 rubric → 为答案找标准。
- 让 B 先看 A 的调研 → 被头部玩家带偏。
- 没有基线，直接给方案打分 → 自嗨。
- 评分没有证据 → 伪精确。
- C 读原始聊天记录 → 写成流水账。
- HTML 依赖 CDN → 评审电脑打不开。
- 面板只在最后生成 → 过程不可见。
- A/B 自由聊天 → 结论失控。
- 用 `subagent_fork` 跑 A/B → 破坏盲评。
- 把公司内部资料提交到公开仓库 → 泄密。

---

## 15. 质量闸门

最终检查：

- 决策问题清楚。
- 每个关键结论有证据编号。
- 评分有基线。
- 3 个卖点都能回答“为什么是我们”。
- 红队有 kill criteria。
- 报告一页纸能独立看懂。
- 无过程记录、无小字备注。
- 图表无重叠。
- HTML 无外链、打印正常。
- 面板能看出 A/B/C/E 各自做了什么。
