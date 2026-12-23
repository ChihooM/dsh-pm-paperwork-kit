# DSH PM Paperwork Plugin

全局控制中心：在一个地方配置 **A 外部信息源、B 内部信息源、各角色 skill、C 模板库、E 图表能力、知识库**，并对所有新对话生效。

## 它解决什么

- 不是每个对话重新贴一遍来源清单。
- 配置和知识库存在 `~/.dsh/pm-paperwork/`，新开对话仍然可用。
- 所有角色通过工具读取同一份配置：`pm_config_get`、`pm_catalog_get`、`pm_knowledge_search`、`pm_knowledge_add`。
- 可视化页面：DSH Web 的设置里出现 **PM Paperwork**，或直接打开 `http://<dsh-host>/pm-paperwork/`。

## 安装（macOS）

先克隆 kit，再安装插件包到正在使用的 DSH profile：

```bash
git clone https://github.com/ChihooM/dsh-pm-paperwork-kit.git ~/dsh-workspaces/pm-paperwork-kit
cd ~/dsh-workspaces/pm-paperwork-kit
dsh plugin --profile <PROFILE> add ./plugin
```

`<PROFILE>` 换成你平时启动 DSH 用的 profile（例如 `web`、`default`、`desktop`）。命令依赖 `pnpm`；如果提示找不到 pnpm，先执行 `npm i -g pnpm` 或 `corepack enable`。

不确定时：

```bash
ls ~/.dsh/profiles
```

安装后重启 DSH。如果使用 Web GUI，启动后打开：

```text
http://127.0.0.1:<port>/pm-paperwork/
```

或在 DSH 设置里打开 **PM Paperwork**。

如果 `dsh` 不在 PATH，可用桌面应用内置 CLI：

```bash
node "/Applications/DeepSeek Harness.app/Contents/Resources/app/dsh/node_modules/@deepseek-ai/dsh/lib/bin.js" \
  plugin --profile <PROFILE> add ./plugin
```

## 数据存在哪

默认：

```text
~/.dsh/pm-paperwork/
  config.json       # A/B 源、skills、模板、图表能力
  knowledge.jsonl   # 知识库，一行一条 JSON
  templates/        # 上传的模板文件
```

可用插件配置 `dataDir` 改路径。配置文件是全局的，不随对话变化。

## 模型工具

| 工具 | 用途 |
|---|---|
| `pm_config_get` | 读全局配置；可只读 `aSources` / `bSources` / `skills` / `templates` / `eDiagrams` |
| `pm_config_set` | 用 JSON patch 合并配置；数组会替换 |
| `pm_catalog_get` | 查看当前可用 skills、已加载插件、模板文件 |
| `pm_knowledge_search` | 按关键词搜知识库 |
| `pm_knowledge_add` | 新增/更新知识条目 |
| `pm_knowledge_delete` | 按 id 删除知识条目 |
| `pm_panel_url` | 返回控制台 URL |

## 角色使用约定

- **D**：P0 调 `pm_config_get`，把全局配置写进 `00_brief.md` 的约束；P7 前调 `pm_knowledge_search` 找历史经验。
- **A**：调 `pm_config_get({section:"aSources"})`，按启用的源、时间窗、最低信源数执行。
- **B**：调 `pm_config_get({section:"bSources"})`，按启用的渠道执行；没接的写“未接入”。
- **C**：调 `pm_config_get({section:"templates"})`，按文档类型选模板；调 `pm_knowledge_search` 找品牌/历史决策。
- **E**：调 `pm_config_get({section:"eDiagrams"})`，选择启用图表能力。

建议在角色 prompt 开头加：

```text
先调用 pm_config_get 读取全局配置；如果 pm_* 工具不存在，说明插件未加载，按 sources/*.yaml 的本地配置执行。
```

## 开发/调试

```bash
# 从源码仓库用 patch overlay 启动（不安装到 profile）
dsh web --patch ./plugin/cordis.patch.yml
```

或者把 `plugin/` 目录链接进 profile：

```bash
dsh plugin --profile <PROFILE> add ./plugin
dsh --profile <PROFILE>
```

查看配置：

```bash
cat ~/.dsh/pm-paperwork/config.json
```

知识库：

```bash
tail -n 5 ~/.dsh/pm-paperwork/knowledge.jsonl
```
