# ========== Makefile ==========

# 启用 Docker BuildKit
export DOCKER_BUILDKIT=1

# 颜色定义
GREEN = \033[0;32m
YELLOW = \033[1;33m
NC = \033[0m

.PHONY: help up build down logs clean restart

help:
	@echo "$(GREEN)诗词方言 Docker 管理脚本$(NC)"
	@echo ""
	@echo "使用方法: make <命令>"
	@echo ""
	@echo "$(YELLOW)可用命令:$(NC)"
	@echo "  up        - 启动所有服务（首次构建）"
	@echo "  build     - 仅构建镜像（使用缓存）"
	@echo "  rebuild   - 强制重新构建镜像（不使用缓存）"
	@echo "  down      - 停止并删除所有容器"
	@echo "  logs      - 查看日志"
	@echo "  clean     - 清理所有资源（镜像、卷、网络）"
	@echo "  restart   - 重启所有服务"
	@echo "  backend   - 仅启动后端"
	@echo "  frontend  - 仅启动前端"
	@echo "  db        - 仅启动数据库"

up:
	@echo "$(GREEN)启动服务...$(NC)"
	docker-compose up -d --build

build:
	@echo "$(GREEN)构建镜像...$(NC)"
	docker-compose build

rebuild:
	@echo "$(GREEN)强制重新构建...$(NC)"
	docker-compose build --no-cache

down:
	@echo "$(GREEN)停止服务...$(NC)"
	docker-compose down

logs:
	@echo "$(GREEN)查看日志 (Ctrl+C 退出)$(NC)"
	docker-compose logs -f

clean:
	@echo "$(YELLOW)清理所有 Docker 资源...$(NC)"
	docker-compose down -v --rmi all
	docker system prune -af

restart:
	@echo "$(GREEN)重启服务...$(NC)"
	docker-compose restart

backend:
	@echo "$(GREEN)启动后端...$(NC)"
	docker-compose up -d backend

frontend:
	@echo "$(GREEN)启动前端...$(NC)"
	docker-compose up -d frontend

db:
	@echo "$(GREEN)启动数据库...$(NC)"
	docker-compose up -d db

# 预热镜像缓存（加速首次构建）
warm-cache:
	@echo "$(GREEN)预热镜像缓存...$(NC)"
	docker pull node:20-alpine
	docker pull python:3.11-slim
	docker pull nginx:alpine
	docker pull mysql:8.0
