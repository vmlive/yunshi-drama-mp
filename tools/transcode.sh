#!/usr/bin/env bash
# ============================================================================
# 漫剧素材转码脚本：将 ts / 其他格式统一转为 mp4 (H.264 + AAC)
# 依赖：ffmpeg（https://ffmpeg.org/download.html）
# 用法：
#   bash tools/transcode.sh /path/to/source_dir /path/to/output_dir
# 说明：
#   - 输出文件名与源文件同名（扩展名改为 .mp4）
#   - 竖屏漫剧建议保持原分辨率；如需统一 720x1280，见下方 SCALE 变量
#   - 转码后请把 mp4 上传到云存储对应目录，并在 episodes 集合填入 fileID
# ============================================================================
set -euo pipefail

SRC_DIR="${1:-}"
OUT_DIR="${2:-}"

if [[ -z "$SRC_DIR" || -z "$OUT_DIR" ]]; then
  echo "用法: bash transcode.sh <源目录> <输出目录>"
  exit 1
fi

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "错误：未找到 ffmpeg，请先安装并加入 PATH"
  exit 1
fi

mkdir -p "$OUT_DIR"

# 如需强制统一竖屏分辨率，取消下一行注释（保持比例并补齐黑边）
# SCALE="-vf scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2"
SCALE=""

count=0
shopt -s nullglob
for f in "$SRC_DIR"/*.ts "$SRC_DIR"/*.TS "$SRC_DIR"/*.mkv "$SRC_DIR"/*.avi "$SRC_DIR"/*.mov "$SRC_DIR"/*.flv; do
  base="$(basename "$f")"
  name="${base%.*}"
  echo "转码: $base -> $name.mp4"
  # -c:v libx264 视频 H.264；-c:a aac 音频 AAC；-movflags +faststart 便于边下边播
  ffmpeg -y -i "$f" \
    ${SCALE:+$SCALE} \
    -c:v libx264 -preset medium -crf 23 \
    -c:a aac -b:a 128k \
    -movflags +faststart \
    "$OUT_DIR/$name.mp4"
  count=$((count + 1))
done

echo "完成：共转码 $count 个文件到 $OUT_DIR"
