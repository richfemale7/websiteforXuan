#!/usr/bin/env bash
# ============================================================
# 扫描 images/ 重新生成 js/manifest.js
# 用法（在项目根目录）：bash generate-manifest.sh
# 新增/删除图片后运行一次即可，无需手写文件名。
# 兼容 macOS 自带 bash 3.2（不使用关联数组）。
# ============================================================
set -e
cd "$(dirname "$0")"

# 列出某目录下的图片文件名（自然排序 1,2,...,10），输出形如 "a.jpg","b.jpg"
list_dir() {
  find "$1" -maxdepth 1 -type f \
    \( -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.png' -o -iname '*.webp' -o -iname '*.gif' \) \
    2>/dev/null | sort -V | while IFS= read -r f; do printf '"%s",' "$(basename "$f")"; done | sed 's/,$//'
}

# 文件夹名 -> 短 key / 中文 / 英文（case 兼容 bash 3.2）
meta() { # $1=folder名  $2=which(key|zh|en)
  case "$1::$2" in
    01jp::key) echo "jp";;        01jp::zh) echo "日本";;     01jp::en) echo "Japan";;
    02england::key) echo "england";; 02england::zh) echo "英格兰";; 02england::en) echo "England";;
    03scotland::key) echo "scotland";; 03scotland::zh) echo "苏格兰";; 03scotland::en) echo "Scotland";;
    04europe::key) echo "europe";; 04europe::zh) echo "欧洲";;   04europe::en) echo "Europe";;
    05egypt::key) echo "egypt";;   05egypt::zh) echo "埃及";;   05egypt::en) echo "Egypt";;
    06yunnan::key) echo "yunnan";; 06yunnan::zh) echo "云南";;  06yunnan::en) echo "Yunnan";;
    *::key) echo "$1";; *) echo "$1";;
  esac
}

photo_lines=""
photo_order=""
for d in $(find images/photolibrary -mindepth 1 -maxdepth 1 -type d | sort -V); do
  name=$(basename "$d")
  k=$(meta "$name" key); zh=$(meta "$name" zh); en=$(meta "$name" en)
  files=$(list_dir "$d")
  photo_lines="${photo_lines}    ${k}: { zh: \"${zh}\", en: \"${en}\", folder: \"${name}\", files: [${files}] },
"
  photo_order="${photo_order}\"${k}\","
done
# 去掉 photolibrary 最后一行的尾逗号
photo_lines=$(printf '%s' "$photo_lines" | sed '$ s/},[[:space:]]*$/}/')
photo_order="${photo_order%,}"

OUT=js/manifest.js
{
  echo "/* ============================================================"
  echo "   manifest.js —— 图片清单（由 generate-manifest.sh 自动生成）"
  echo "   ⚠️ 不要手改。新增/删除图片后运行：bash generate-manifest.sh"
  echo "   ============================================================ */"
  echo "window.IMAGES = {"
  echo "  photolibrary: {"
  printf '%s\n' "$photo_lines"
  echo "  },"
  echo "  photoOrder: [${photo_order}],"
  echo "  mycreatives: [$(list_dir images/mycreatives)],"
  echo "  mylikes: [$(list_dir images/mylikes)],"
  echo "  likevideo: [$(list_dir images/likevideo)],"
  echo "  originalvideo: [$(list_dir images/originalvideo)]"
  echo "};"
} > "$OUT"

echo "✅ 已重新生成 $OUT"
