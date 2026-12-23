window.PM_SCORECARD = {
  project: "智能家居端侧 AI 中枢",
  updated: "2026-12-25T10:30:00+08:00",
  note: "示例数据，仅用于演示权重滑块与排名；真实项目请用 A 的 30_rubric.json 和 41_score_A.md 替换。",
  dimensions: [
    { id: "d1", name: "用户价值与场景强度", weight: 20, note: "高频、高痛、愿付费、无替代" },
    { id: "d2", name: "差异化与不可替代", weight: 15, note: "竞品 12 个月内难复制，有公司独有资产" },
    { id: "d3", name: "端侧 AI 体验优势", weight: 15, note: "隐私、时延、离线至少两项显著优于云方案" },
    { id: "d4", name: "技术与供应链可行性", weight: 15, note: "现有平台可复用，18 个月可量产" },
    { id: "d5", name: "成本与毛利", weight: 10, note: "BOM 增量可控，毛利达品类线" },
    { id: "d6", name: "生态与协议兼容", weight: 10, note: "Matter/Thread/主流平台即插即用" },
    { id: "d7", name: "品牌与渠道契合", weight: 5, note: "强化品牌心智，现有渠道能卖" },
    { id: "d8", name: "商业潜力与规模", weight: 5, note: "可扩展品类/服务收入" },
    { id: "d9", name: "合规/隐私/安全", weight: 5, note: "本地处理、可审计、符合法规" }
  ],
  items: [
    {
      id: "baseline",
      name: "现状 / 不做",
      kind: "baseline",
      note: "基线：现有网关 + 云服务组合",
      scores: { d1: 3, d2: 2, d3: 2, d4: 4, d5: 4, d6: 3, d7: 3, d8: 2, d9: 4 }
    },
    {
      id: "c1",
      name: "方案 A：本地语音中枢",
      kind: "concept",
      note: "务实案：现有网关加本地语音",
      scores: { d1: 4, d2: 3, d3: 4, d4: 3, d5: 3, d6: 4, d7: 4, d8: 3, d9: 4 }
    },
    {
      id: "c2",
      name: "方案 B：家庭 AI 安全管家",
      kind: "concept",
      note: "差异案：端侧理解 + 隐私看家 + 家庭记忆",
      scores: { d1: 5, d2: 4, d3: 5, d4: 3, d5: 2, d6: 3, d7: 4, d8: 4, d9: 4 }
    },
    {
      id: "c3",
      name: "方案 C：边缘 AI 模组",
      kind: "concept",
      note: "反共识案：不做主机，做可嵌入的边缘 AI 模组",
      scores: { d1: 3, d2: 4, d3: 4, d4: 4, d5: 4, d6: 5, d7: 2, d8: 4, d9: 4 }
    }
  ]
};
