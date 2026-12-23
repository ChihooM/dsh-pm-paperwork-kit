# 模板基准：我们缺了什么

本文件记录对公开成熟模板的对照结果，避免“自己觉得完整”。参考来源：

- Aha! MRD 模板：执行摘要、vision、target market、personas、competitor analysis、high-level capabilities、metrics strategy
  <https://www.aha.io/roadmapping/guide/templates/market-requirements-document>
- Asana BRD 模板：执行摘要、project objectives、project scope、business requirements、key stakeholders、project constraints、cost-benefit analysis；每条需求带 ID、优先级、验证方式、负责人、变更历史
  <https://asana.com/resources/business-requirements-document-template>
- Penno Hardware Requirements Specification：executive summary、scope、functional/non-functional、hardware architecture、BOM、interfaces、validation/testing、acceptance criteria、risks、assumptions/constraints、appendix、action items
  <https://penno.io/templates/hardware-requirements-specification-hrs>
- Visure Hardware Requirements Specification：interfaces、design constraints、environmental/compliance、verification/validation、traceability matrix、versioning
  <https://visuresolutions.com/plm-guide/write-hardware-requirements-specification/>
- Competitor Analysis Report Template：exec summary、scope、market overview、profiles、product/pricing、marketing/channels、customer sentiment、SWOT、weighted scorecard、opportunities/threats、recommendations（owner/due/metric）、sources/confidence
  <https://marketintelligencetools.com/templates/competitor-analysis-report/>
- Slideworks Business Case：exec summary、background、problem、solution/vision、option analysis（含 do nothing）、recommended solution、implementation plan、risks、governance、next steps
  <https://slideworks.io/resources/how-to-write-a-solid-business-case-examples-and-template>
- Visme Product Proposal：exec summary、problem/solution、features、differentiators、demo、market opportunity、financial projections、pricing、timeline、team/investors、next steps
  <https://visme.co/blog/product-proposal/>
- Fictiv Stage-Gate：Proto / EVT / DVT / PVT、verification、manufacturing ramp
  <https://www.fictiv.com/articles/stage-gate-product-development-process-models>

---

## 1. 通用缺口

| 成熟模板常见项 | 原 kit | 补法 |
|---|---|---|
| 文档控制：owner、version、status、approvers、distribution、change log | 缺 | 每个 profile 增加 `document_control`；C 在封面/页脚体现 |
| 执行摘要 + 请求的决策 + next steps | 有摘要，缺明确的“下一步/请求” | 一页纸最后一段固定写“请求的决策 + 下一步” |
| 备选方案 + “不做/现状”基线 | 有基线评分，但章节不显式 | 增加“备选方案与不做的代价” |
| 利益相关者 / RACI / 治理 | 缺 | BRD/产品提案增加 stakeholders、governance |
| 假设、约束、依赖、开放问题、术语表 | 只有假设 | 增加 `assumptions`、`constraints`、`dependencies`、`open_issues`、`glossary` |
| 附录：来源、置信度、追溯矩阵 | 有来源，缺置信度/追溯 | 增加 `sources` 置信度和 `traceability_matrix` |
| 变更记录/决策日志 | 缺 | 增加 `decision_log`、`change_log` |

## 2. 产品提案缺口

成熟模板常见：

- problem/solution、features、differentiators、demo/prototype
- market opportunity、financial projections、pricing
- development timeline、team/investors、next steps

我们补：

- `备选方案与不做的代价`
- `产品演示/原型证据`（有就放，没有就写“待验证”）
- `团队与资源请求`
- `下一步与请求的决策`
- 硬件附录：架构、BOM、接口、环境/合规、验证计划

## 3. MRD 缺口

成熟模板常见：

- vision、target market、market size、market share、segments、channels
- personas、competitor analysis、high-level capabilities、metrics strategy
- 需求带优先级、验收方式、追溯

我们补：

- `市场定义与规模`
- `目标细分/购买标准/渠道`
- `需求追溯矩阵`
- `验收方法`
- `Metrics strategy`
- `假设/开放问题`

## 4. BRD 缺口

成熟模板常见：

- project objectives、scope、stakeholders、constraints、cost-benefit
- option analysis（含 do nothing）、recommended solution、implementation plan、risks、governance、next steps
- 每条业务需求带 ID、优先级、验证方式、负责人、变更历史

我们补：

- `范围与不做`
- `选项分析`
- `利益相关者与治理`
- `实施计划与资源请求`
- `财务情景/敏感性`
- `业务需求清单`（ID/优先级/验证/负责人）
- `风险与缓解`

## 5. 竞品分析缺口

成熟模板常见：

- scope、market overview、profiles、product/pricing、marketing/channels
- customer sentiment、SWOT、weighted scorecard
- opportunities/threats、recommendations（owner/due/metric）、sources/confidence

我们补：

- `市场概览与细分`
- `营销与渠道`
- `客户声音/赢单输单`
- `SWOT`
- `加权评分`
- `行动建议表`（action/owner/due/metric）
- `监测机制`
- `来源置信度`

## 6. 硬件专项缺口

来自 HRS / stage-gate 模板：

- 硬件架构
- BOM
- 接口与协议
- 环境/合规（温度、湿度、振动、EMC、FCC/CE/RoHS 等）
- 验证与测试
- 验收标准
- 需求追溯矩阵
- Proto / EVT / DVT / PVT
- DFM/DFT、可靠性、认证、供应链、售后/保修
- 版本控制与变更记录

我们补：

- 每个 profile 增加 `hardware_checks`
- MRD 增加 `traceability_matrix`
- 产品提案增加 `验证计划` 和 `硬件附录`
- BRD 增加 `供应链/认证/制造` 风险项

## 7. 结论

原 kit 的强项是：决策问题、盲评、评分、红队、证据编号。  
弱项是：**文档控制、选项分析、利益相关者/治理、硬件专项、来源置信度、行动表**。

这些不是“多写几页”，而是成熟模板里用来防止“看起来完整、实际不能决策”的结构件。
