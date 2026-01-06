#!/bin/bash
# ========== 一键部署脚本 ==========
# 用法: bash deploy.sh [production]

set -e

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo_step() {
    echo -e "\n${GREEN}==> ${NC}$1"
}

echo_warn() {
    echo -e "${YELLOW}WARNING: ${NC}$1"
}

# 检查 Docker
if ! command -v docker &> /dev/null; then
    echo_warn "Docker 未安装，正在安装..."
    curl -fsSL https://get.docker.com | sh
    sudo usermod -aG docker $USER
fi

if ! command -v docker-compose &> /dev/null; then
    echo_warn "Docker Compose 未安装，正在安装..."
    sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
fi

# 获取环境参数
ENV=${1:-dev}
DOMAIN=${2:-localhost}

echo_step "开始部署诗词方言 (环境: $ENV)"

# 1. 拉取最新代码
echo_step "拉取最新代码..."
git pull origin main

# 2. 构建并启动
if [ "$ENV" = "production" ]; then
    echo_step "生产环境部署..."

    # 复制环境文件（如果不存在）
    if [ ! -f backend/.env ]; then
        echo_wart "backend/.env 不存在，请先配置！"
        exit 1
    fi

    # 构建镜像
    docker-compose -f docker-compose.prod.yml build

    # 启动服务
    docker-compose -f docker-compose.prod.yml up -d

    echo -e "${GREEN}生产环境部署完成！${NC}"
    echo "访问地址: https://$DOMAIN"

else
    echo_step "开发环境部署..."

    # 启动 MySQL 和后端
    docker-compose up -d db backend

    echo -e "${GREEN}开发环境部署完成！${NC}"
    echo "后端API: http://localhost:8000/docs"
fi

# 3. 显示状态
echo_step "服务状态:"
docker-compose ps

echo_step "部署完成！"
