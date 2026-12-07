#!/bin/sh
# 키트의 스킬을 Claude Code(~/.claude/skills)와 Codex(~/.agents/skills)에 링크한다.
# 같은 이름의 링크가 있으면 다시 걸고, 링크가 아닌 폴더가 있으면 건드리지 않는다.
set -eu

kit=$(cd "$(dirname "$0")" && pwd)

for target in "$HOME/.claude/skills" "$HOME/.agents/skills"; do
  mkdir -p "$target"
  for skill in "$kit"/skills/*/; do
    name=$(basename "$skill")
    dest="$target/$name"
    if [ -e "$dest" ] && [ ! -L "$dest" ]; then
      echo "건너뜀: $dest (링크가 아닌 폴더가 있다)"
      continue
    fi
    ln -sfn "${skill%/}" "$dest"
    echo "링크: $dest -> ${skill%/}"
  done
done
