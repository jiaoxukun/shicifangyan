#!/bin/bash
# ========== 清理脚本 ==========
# 剔除非必要文件，保留核心代码

set -e

echo "===== 清理诗词方言项目 ====="
echo ""

# 需要删除的目录/文件
DELETE_LIST=(
    "frontend/dist"
    "frontend/node_modules"
    "frontend/playwright-report"
    "frontend/test-results"
    "backend/uploads"
    "backend/static"
    "backend/migrations"
    "backend/__pycache__"
    "backend/poem.pyc"
    "backend/main.pyc"
    "backend/rbac.pyc"
    "backend/recitation.pyc"
    "tang_poetry_dialect_output"
    "*.sqlite"
    "*.db"
    ".DS_Store"
    "Thumbs.db"
)

DELETE_FILES=(
    "frontend/package-lock.json"
    "backend/.env"
    "backend/shicitangshi.db"
)

# 删除临时文件
echo "1. 删除临时文件..."
for item in "${DELETE_LIST[@]}"; do
    if [ -e "$item" ]; then
        rm -rf "$item"
        echo "  ✓ 已删除: $item"
    fi
done

# 删除单独文件
for file in "${DELETE_FILES[@]}"; do
    if [ -f "$file" ]; then
        rm -f "$file"
        echo "  ✓ 已删除: $file"
    fi
done

echo ""
echo "2. 清理完成！"
echo ""
echo "项目大小:"
du -sh . 2>/dev/null || echo "计算中..."
