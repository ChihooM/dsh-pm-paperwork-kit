window.PM_PANEL = {
  project: "智能家居端侧 AI 中枢",
  phase: "P5",
  updated: "2026-12-25T10:30:00+08:00",
  decision: "是否立项；如果做，差异化方向是什么",
  user_decisions: [
    { at: "2026-12-25 09:20", question: "立项问题是否准确", choice: "确认，补充 BOM 上限待定" },
    { at: "2026-12-25 10:10", question: "评分权重", choice: "用户价值 20 / 差异化 15 / 端侧体验 15" }
  ],
  agents: [
    {
      id: "A",
      name: "外部调研与评分",
      model: "Flash / Pro",
      status: "done",
      role: "四层扫描、竞品矩阵、rubric、基线、盲评、红队",
      capabilities: ["多源检索", "竞品矩阵", "信号扫描", "评分模型", "盲评", "红队"],
      channels: ["网页", "新闻", "融资", "专利", "评论", "标准组织"],
      steps: [
        { phase: "P1", action: "四层扫描", sources: 26, top_findings: ["头部厂商从连接转向本地 AI", "Matter/Thread 成为兼容底座", "初创公司在隐私与离线场景下注"], outputs: ["10_external_research.md", "11_competitor_matrix.md", "12_signals.md"] },
        { phase: "P3", action: "建 rubric + 基线打分", sources: 8, top_findings: ["基线最高分来自现有网关+云服务组合", "端侧体验与成本存在明显取舍"], outputs: ["30_rubric.json", "31_baseline_scores.md"] },
        { phase: "P5", action: "盲评 + 红队", sources: 3, top_findings: ["方案 B 的差异化最强，但成本风险高", "需要验证本地语音唤醒的误唤醒率"], outputs: ["41_score_A.md", "43_red_team.md"] }
      ],
      artifacts: ["30_rubric.json", "31_baseline_scores.md", "41_score_A.md", "43_red_team.md"],
      scores: { baselineTop: "现状/不做 3.1", concepts: { C1: 3.8, C2: 4.3, C3: 3.5 } }
    },
    {
      id: "B",
      name: "内部资料与提案",
      model: "Flash / Pro",
      status: "done",
      role: "渠道盘点、内部事实卡、品牌调性、客户声音、3 个方案、收敛",
      capabilities: ["Confluence 检索", "运营数据", "口碑/评论", "品牌调性", "提案合成"],
      channels: ["Confluence", "运营平台", "口碑平台", "工作邮箱", "公司官网", "历史提案"],
      steps: [
        { phase: "P2", action: "内部事实卡", sources: 14, top_findings: ["品牌关键词：可靠、克制、家庭", "客服高频问题：配网失败、跨品牌联动", "老用户更在意离线可用"], outputs: ["20_internal_facts.md", "21_brand_voice.md", "22_user_voice.md"] },
        { phase: "P4", action: "3 个方案", sources: 0, top_findings: ["务实案：现有网关加本地语音", "差异案：家庭本地 AI 中枢", "反共识案：不做主机，做边缘 AI 模组"], outputs: ["40_concepts.md", "40b_self_score.md"] },
        { phase: "P5", action: "回应红队并收敛", sources: 0, top_findings: ["保留差异案，补充成本与隐私验证", "卖点收敛为：离线可用、跨品牌、家庭记忆"], outputs: ["42_final_concept.md"] }
      ],
      artifacts: ["20_internal_facts.md", "21_brand_voice.md", "22_user_voice.md", "40_concepts.md", "42_final_concept.md"],
      scores: { self: { C1: 3.6, C2: 4.2, C3: 3.4 } }
    },
    {
      id: "C",
      name: "报告与视觉",
      model: "Pro",
      status: "working",
      role: "套模板、信息架构、HTML/Word/PPT、视觉统一、一页纸摘要",
      capabilities: ["信息架构", "公司模板", "HTML/CSS", "Word/PPT", "视觉规范"],
      channels: ["公司模板", "历史提案", "品牌规范", "图表"],
      steps: [
        { phase: "P7", action: "套模板与排版", sources: 2, top_findings: ["使用公司产品提案模板 v3", "一页纸决策摘要放最前"], outputs: ["60_proposal.html", "61_exec_summary.md"] }
      ],
      artifacts: ["60_proposal.html", "61_exec_summary.md", "62_scorecard.html", "63_panel.html"],
      scores: {}
    },
    {
      id: "E",
      name: "信息图表",
      model: "Pro / 模板",
      status: "done",
      role: "架构图、时序图、工作流、2x2、路线图",
      capabilities: ["架构图", "时序图", "工作流", "2x2", "路线图", "SVG"],
      channels: ["最终方案", "结论包", "品牌 tokens"],
      steps: [
        { phase: "P6", action: "出图", sources: 0, top_findings: ["架构图突出端侧推理路径与隐私边界", "2x2 轴：端侧智能 × 生态开放"], outputs: ["50_diagrams/*.svg", "51_diagram_notes.md"] }
      ],
      artifacts: ["50_diagrams/*.svg", "51_diagram_notes.md"],
      scores: {}
    }
  ],
  handoffs: [
    { from: "A", to: "B", artifact: "30_rubric.json", at: "2026-12-25 10:00" },
    { from: "B", to: "A", artifact: "40_concepts.md", at: "2026-12-25 10:20" },
    { from: "A", to: "B", artifact: "41_score_A.md + 43_red_team.md", at: "2026-12-25 10:35" },
    { from: "B", to: "E", artifact: "42_final_concept.md", at: "2026-12-25 10:50" },
    { from: "E", to: "C", artifact: "50_diagrams/*.svg", at: "2026-12-25 11:10" }
  ],
  messages: [
    { at: "2026-12-25 09:25", from: "lead", to: "a-research", type: "task", content: "P1 外部调研，L2，按 a-sources.yaml。", artifact: "00_brief.md" },
    { at: "2026-12-25 09:26", from: "lead", to: "b-internal", type: "task", content: "P2 内部盘点，先读 b-sources.yaml。", artifact: "00_brief.md" },
    { at: "2026-12-25 10:00", from: "b-internal", to: "a-research", type: "question", content: "这个品类里有没有端侧 NPU 的竞品？", artifact: "11_competitor_matrix.md" },
    { at: "2026-12-25 10:05", from: "a-research", to: "b-internal", type: "answer", content: "有 3 家，证据见 [E07][E11][E15]；其中 2 家是初创。", artifact: "10_external_research.md" },
    { at: "2026-12-25 10:20", from: "a-research", to: "lead", type: "handoff", content: "rubric 与基线打分完成。", artifact: "30_rubric.json" },
    { at: "2026-12-25 10:35", from: "a-research", to: "b-internal", type: "handoff", content: "盲评与红队完成，请回应。", artifact: "41_score_A.md" }
  ],
  files: [
    "00_brief.md",
    "10_research/10_external_research.md",
    "30_model/30_rubric.json",
    "40_concepts/42_final_concept.md",
    "55_conclusion_pack.md",
    "60_report/60_proposal.html"
  ]
};
