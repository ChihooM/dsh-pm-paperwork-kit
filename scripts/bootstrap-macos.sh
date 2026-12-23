#!/usr/bin/env bash
set -euo pipefail

REPO_URL="${REPO_URL:-https://github.com/ChihooM/dsh-pm-paperwork-kit.git}"
KIT_DIR="${KIT_DIR:-$HOME/dsh-workspaces/pm-paperwork-kit}"

say() {
  printf "\033[1;36m%s\033[0m\n" "$*"
}

warn() {
  printf "\033[1;33m%s\033[0m\n" "$*" >&2
}

if ! command -v git >/dev/null 2>&1; then
  warn "未找到 git。请先安装 Xcode Command Line Tools：xcode-select --install"
  exit 1
fi

say "DSH PM Paperwork Kit"
say "目标目录：$KIT_DIR"

mkdir -p "$(dirname "$KIT_DIR")"

if [ -d "$KIT_DIR/.git" ]; then
  say "检测到已有仓库，执行 git pull --ff-only ..."
  git -C "$KIT_DIR" pull --ff-only
else
  say "克隆仓库 ..."
  git clone "$REPO_URL" "$KIT_DIR"
fi

mkdir -p "$KIT_DIR/runs"

say "完成。"
printf "\n"
say "下一步："
printf "  1) 安装全局插件（跨对话配置）：\n"
printf "     cd %s && dsh plugin --profile <PROFILE> add ./plugin\n" "$KIT_DIR"
printf "  2) 重启 DSH，打开 workspace：\n"
printf "     %s\n" "$KIT_DIR"
printf "  3) 新建对话，粘贴 prompts/05-launch-template.md 的内容。\n"
printf "  4) 先跑 product_proposal，确认 A/B/C/E 和 panel 正常。\n"
printf "\n"

if [ -d "/Applications/DeepSeek Harness.app" ]; then
  say "检测到 DeepSeek Harness.app。可以在 DSH 里直接打开上面的目录。"
else
  warn "未在 /Applications 下检测到 DeepSeek Harness.app；如果你装在别处，忽略这条提示。"
fi

printf "可选：预览 starter panel（把示例数据复制为 panel-data.js 后打开）\n"
printf "  cd %s/templates\n" "$KIT_DIR"
printf "  cp panel-data.example.js panel-data.js\n"
printf "  open panel.html\n"
