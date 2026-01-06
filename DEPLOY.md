# 诗词方言 - 部署文档

## 项目简介

诗词方言是一个展示唐诗与方言文化结合的 Web 应用，支持：
- 多方言版本诗词展示与播放
- 诗词卡片生成与分享
- 方言地图可视化
- 用户认证与收藏功能

## 技术栈

### 前端
- React 18 + TypeScript
- Ant Design 5.x
- Zustand 状态管理
- ECharts 可视化
- Vite 构建

### 后端
- Python 3.11 + FastAPI
- MySQL 8.0
- SQLAlchemy ORM

## 目录结构

```
方言唐诗/
├── frontend/           # React 前端项目
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
├── backend/            # FastAPI 后端项目
│   ├── app/
│   ├── requirements.txt
│   └── main.py
├── DEPLOY.md           # 本部署文档
└── README.md
```

---

## 一、本地开发部署

### 1.1 前端启动

```bash
# 进入前端目录
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

访问 http://localhost:5173

### 1.2 后端启动

```bash
# 进入后端目录
cd backend

# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 启动服务
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

访问 http://localhost:8000/docs 查看 API 文档

---

## 二、生产环境部署

### 2.1 前端构建

```bash
cd frontend

# 构建生产版本
npm run build

# 构建产物位于 dist/ 目录
```

### 2.2 Nginx 配置示例

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/shicitangshi/dist;
    index index.html;

    # 前端路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 代理
    location /api/ {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # 静态资源缓存
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

---

## 三、Docker 部署（推荐）

### 3.1 前端 Dockerfile

```dockerfile
# frontend/Dockerfile
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 3.2 后端 Dockerfile

```dockerfile
# backend/Dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 3.3 Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=mysql+pymysql://user:pass@db:3306/shicitangshi
    depends_on:
      - db
    volumes:
      - ./uploads:/app/uploads

  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: your_password
      MYSQL_DATABASE: shicitangshi
    volumes:
      - mysql_data:/var/lib/mysql
    ports:
      - "3306:3306"

volumes:
  mysql_data:
```

部署命令：
```bash
docker-compose up -d --build
```

---

## 四、云服务器部署

### 4.1 服务器要求

- CPU: 2 核及以上
- 内存: 4GB 及以上
- 带宽: 1Mbps 及以上
- 磁盘: 20GB 及以上

### 4.2 部署步骤（以阿里云/腾讯云为例）

```bash
# 1. 安装 Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# 2. 安装 Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 3. 上传项目
scp -r /local/path/to/project user@server:/path/

# 4. 启动服务
cd /path/to/project
docker-compose up -d --build

# 5. 检查状态
docker-compose ps
docker-compose logs -f
```

### 4.3 配置域名与 SSL

```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx

# 获取 SSL 证书
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

---

## 五、环境变量配置

### 5.1 前端环境变量

创建 `frontend/.env.production`：

```env
VITE_API_BASE_URL=https://your-domain.com/api/v1
VITE_APP_TITLE=诗词方言
```

### 5.2 后端环境变量

创建 `backend/.env`：

```env
# 数据库
DATABASE_URL=mysql+pymysql://user:password@localhost:3306/shicitangshi

# JWT 密钥
JWT_SECRET_KEY=your-secret-key-change-this
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# 阿里云 OSS（可选）
OSS_ACCESS_KEY_ID=your-key
OSS_ACCESS_KEY_SECRET=your-secret
OSS_BUCKET=your-bucket

# 其他配置
LOG_LEVEL=INFO
```

---

## 六、数据库初始化

```bash
# 进入后端容器或虚拟环境
docker exec -it shicitangshi-backend-1 /bin/bash

# 或者本地
source venv/bin/activate
cd backend

# 创建表
python -c "from app.database import Base, engine; Base.metadata.create_all(bind=engine)"

# 初始化数据（可选）
python init_data.py
```

---

## 七、监控与维护

### 7.1 查看日志

```bash
# Docker 日志
docker-compose logs -f backend
docker-compose logs -f frontend

# Nginx 日志
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

### 7.2 更新部署

```bash
# 拉取最新代码
git pull

# 重新构建并启动
docker-compose up -d --build

# 清理旧镜像
docker image prune -f
```

### 7.3 备份数据库

```bash
# Docker 环境
docker exec shicitangshi-db-1 mysqldump -u root -p shicitangshi > backup.sql

# 定时备份（crontab）
0 2 * * * docker exec shicitangshi-db-1 mysqldump -u root -p your_password shicitangshi | gzip > /backup/shicitangshi_$(date +\%Y\%m\%d).sql.gz
```

---

## 八、常见问题

### Q: 前端构建失败
```bash
# 检查 Node 版本
node -v  # 需要 >= 18

# 清除缓存重新安装
rm -rf node_modules package-lock.json
npm install
```

### Q: 后端连接数据库失败
```bash
# 检查数据库连接
mysql -h localhost -u user -p

# 检查环境变量
cat backend/.env
```

### Q: API 返回 404
```bash
# 检查 Nginx 代理配置
curl -I http://localhost/api/v1/poems

# 检查后端日志
docker-compose logs backend
```

---

## 九、性能优化建议

1. **开启 Gzip 压缩**
2. **配置 CDN 加速静态资源**
3. **使用 Redis 缓存热点数据**
4. **数据库查询优化（添加索引）**
5. **图片资源压缩与懒加载**

---

## 十、联系与支持

如有问题，请提交 Issue 或联系：
- 项目地址: https://github.com/your-username/shicitangshi
