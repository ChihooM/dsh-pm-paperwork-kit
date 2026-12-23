# Sources

两个配置文件，分别控制 A 和 B 的信息源范围。

## A：外部信息源

编辑 `a-sources.yaml`：

- `include`：允许检索的源类型和域名
- `exclude`：排除内容
- `min_sources` / `min_startup_or_adjacent_signals`：最低信源要求
- `time_window_months`：时间窗
- `source_quality`：A/B/C 级来源

A 在 P1/P3 先读这个文件，再开始检索。实际能取到哪些数据，取决于 DSH 的 `web_search` / `web_fetch` / 平台 connector。

## B：内部信息源

编辑 `b-sources.yaml`：

- `channels`：Confluence、运营、口碑、邮箱、官网、历史提案、模板、品牌
- `type: connector`：DSH 里已接的 MCP/connector
- `type: export`：用户导出到 `inputs/` 的文件
- `sensitivity`：哪些字段要脱敏

B 在 P2 先读这个文件，再开始检索。没有接上的渠道，B 必须写“未接入”，不能假装。

## 重要区别

- **配置文件只定义范围**，不建立连接。
- Confluence/运营/邮箱能不能读，取决于公司 DSH 的 connector。
- 没有 connector 时，把文档导出到 `inputs/`，B 读文件。
- 公开仓库里不要放公司内部资料；`inputs/` 和 `runs/` 都应保持本地。
