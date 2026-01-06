#!/bin/bash
# 启动后端服务脚本
cd "$(dirname "$0")"

# 设置 Python 路径以找到 fastapi
export PYTHONPATH="/Users/jiaoxukun/Library/Python/3.9/lib/python/site-packages:$PYTHONPATH"

# 使用系统 Python3 (3.9版本)
PYTHON_BIN="/usr/bin/python3"

if [ ! -f "$PYTHON_BIN" ]; then
    PYTHON_BIN=$(which python3)
fi

echo "Starting backend with $PYTHON_BIN..."
nohup $PYTHON_BIN main.py > logs/backend.log 2>&1 &

echo "Backend started with PID: $!"
echo "API documentation: http://localhost:8000/docs"
