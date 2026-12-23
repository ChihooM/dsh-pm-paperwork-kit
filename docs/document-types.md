# 四类文档如何共用一条流水线

核心：**流程骨架不变，只换 `doc-types/<doc_type>.md`。**

不变的：

- D/A/B/C/E 五个角色
- P0–P8 流水线
- 先建 rubric、再提案、盲评、红队、收敛
- 证据编号、文件协议、panel 数据协议

变的：

| 字段 | 含义 |
|---|---|
| `decision` | 这份文档支撑什么决策 |
| `core_question` | 一句话核心问题 |
| `solution_unit` | B 在 P4 生成什么“3 个方案” |
| `rubric_focus` | A 的评分重点和起始权重 |
| `required_sections` | C 的章节 |
| `required_diagrams` | E 的图表 |
| `required_appendices` | C 的附录 |
| `hardware_checks` | 硬件专项检查 |
| `deliverable` | HTML/DOCX/PPTX/PDF |
| `evidence_standard` | 证据标准 |
| `hard_gates` | 硬门槛 |

## 通用结构件（四类都适用）

- 文档控制：owner、version、status、approvers、distribution、change log
- 执行摘要 + 请求的决策 + next steps
- 备选方案 + “不做/现状”基线
- 利益相关者 / RACI / 治理（BRD、产品提案必须）
- 假设、约束、依赖、开放问题、术语表
- 来源置信度 A/B/C
- 需求/决策追溯矩阵
- 附录与行动表

这些不是“多写几页”，而是防止“看起来完整、实际不能决策”的结构件。

---

## 产品提案

- 决策：是否立项；如果做，差异化方向是什么。
- B 的方案：3 个产品概念（务实/差异/反共识）。
- A 的评分：用户价值、差异化、端侧体验、可行性与供应链、成本毛利、生态兼容、品牌渠道、商业潜力、合规隐私。
- C 的章节：决策摘要、机会与洞察、备选方案与不做的代价、竞争与定位、产品方案、硬件与系统方案、可行性与成本、验证计划、商业与路线图、团队与资源、风险与验证、下一步与请求的决策。
- 附录：sources、assumptions、open_issues、glossary、traceability_matrix。
- 硬件检查：架构、BOM、接口与协议、环境与合规、验证与测试、认证、供应链、Proto/EVT/DVT/PVT。
- 图表：系统架构图、竞争定位 2x2、路线图。
- 交付：HTML/PDF/DOCX。

## MRD

- 决策：为谁做、做什么、优先级、怎么验收。
- B 的方案：3 套需求组合/场景方案，不是 3 个产品概念。
- A 的评分：用户价值、需求覆盖、差异化、可测试性、可行性、合规。
- C 的章节：执行摘要与产品愿景、市场定义与规模、目标细分与购买标准、场景/JTBD、需求池、优先级、功能规格、非功能需求、验收指标、发布标准、渠道与 GTM 约束。
- 附录：sources、assumptions、open_issues、glossary、traceability_matrix。
- 硬件检查：架构、BOM、接口与协议、环境与合规、验证与测试、认证、供应链。
- 图表：用户工作流、用例图、需求优先级矩阵、需求-场景映射。
- 交付：DOCX/Confluence/HTML。
- 硬门槛：Must 需求无验收指标、关键场景无用户证据、合规需求缺失、需求无法追溯到用户问题。

## BRD

- 决策：投不投；怎么赚钱；要多少资源。
- B 的方案：3 个商业模式/投资方案（硬件毛利/订阅服务/生态平台/B2B2C 等）。
- A 的评分：市场吸引力、商业模式、财务回报、战略契合、渠道、风险。
- C 的章节：执行摘要、背景与问题、范围与不做、市场机会、目标客户与价值主张、商业模式、定价、GTM 与渠道、成本与单经济、财务预测与情景、选项分析、实施计划与资源、风险与缓解、利益相关者与治理、下一步。
- 附录：sources、assumptions、open_issues、glossary、financial_model、decision_log。
- 硬件检查：BOM、供应链、认证、制造良率、售后/保修。
- 图表：TAM/SAM/SOM、收入模型、单经济瀑布、路线图。
- 交付：PPTX/DOCX/PDF。
- 硬门槛：回收期/NPV 不达标、关键假设无依据、渠道/供应链不可行、没有“不做”基线。

## 竞品分析

- 决策：我们在什么位置，怎么打。
- B 的方案：3 个竞争应对方案（进攻/防守/细分）。
- A 的评分：竞争威胁、差异化空间、能力差距、价格/生态、行动可行性。
- C 的章节：执行摘要、范围与方法、市场概览与细分、竞争格局、竞品档案、产品与价格对比、营销与渠道、客户声音与赢单输单、SWOT、加权评分、机会威胁与空白位、行动建议、监测机制。
- 附录：sources、assumptions、open_issues、glossary、source_confidence、monitoring_plan。
- 图表：2x2 定位、能力雷达、价格带、功能矩阵。
- 交付：HTML/DOCX/PPTX。
- 硬门槛：竞品清单缺初创/跨界/不做、数据过期、只列功能不比架构/成本、行动无 owner/date/metric。

---

## 使用原则

1. **公司模板优先**：公司模板决定结构、字体、页眉页脚；profile 决定内容完整性。
2. **P0 先选类型**：D 把 doc_type 写入 `00_brief.md`，所有角色读同一个 profile。
3. **P4 不硬套产品概念**：MRD 用需求组合，BRD 用商业模式，竞品分析用竞争应对。
4. **C 的交付格式按 `deliverable`**：HTML 是视觉母版，DOCX/PPTX 是交付格式。
5. **E 的图表按 `required_diagrams`**：竞品分析不画架构图，MRD 不画 2x2。
6. **附录不是可选项**：source 置信度、假设、开放问题、追溯矩阵必须能查。
