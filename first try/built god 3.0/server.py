# =============================================================================
# 造神计划 V3.0 - 后端 API 服务器
# 技术栈：FastAPI + Uvicorn
# 核心功能：提供打卡和历史记录的 RESTful API
# =============================================================================

# -----------------------------------------------------------------------------
# 【安装依赖】
# 打开终端执行以下命令：
# pip install fastapi uvicorn python-multipart
# -----------------------------------------------------------------------------
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, List, Optional
import json
import os

# -----------------------------------------------------------------------------
# 【核心概念1】什么是 FastAPI？
# -----------------------------------------------------------------------------
# FastAPI 是一个现代、快速（高性能）的 Web 框架，用于构建 API。
# 特点：
# 1. 极快的性能（接近 NodeJS 和 Go）
# 2. 自动生成交互式 API 文档
# 3. 强类型支持，配合 Pydantic 进行数据验证
# 4. 支持异步请求处理

# 创建 FastAPI 应用实例
app = FastAPI(
    title="造神计划 V3.0 API",
    description="每日习惯打卡系统后端接口",
    version="3.0.0"
)
app = FastAPI()

# 必须放在 app = FastAPI() 之后，路由定义之前
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],      # 允许所有来源
    allow_credentials=True,
    allow_methods=["*"],      # 允许所有方法（GET, POST等）
    allow_headers=["*"],      # 允许所有请求头
)

# -----------------------------------------------------------------------------
# 【核心概念2】什么是 CORS？为什么需要它？
# -----------------------------------------------------------------------------
# CORS = Cross-Origin Resource Sharing（跨域资源共享）
# 浏览器有一个安全策略：禁止从一个域名向另一个域名发送请求。
# 微信小程序运行在微信的域名下，而后端服务器运行在本地，属于不同域名。
# 所以需要配置 CORS，允许小程序的请求访问后端 API。

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 允许所有来源（生产环境应限制具体域名）
    allow_credentials=True,
    allow_methods=["*"],  # 允许所有 HTTP 方法（GET, POST, PUT, DELETE）
    allow_headers=["*"],  # 允许所有请求头
)

# -----------------------------------------------------------------------------
# 【核心概念3】数据模型（Pydantic）
# -----------------------------------------------------------------------------
# Pydantic 是一个数据验证库，用于定义请求和响应的数据结构。
# 它可以自动验证前端传来的数据格式是否正确。

# 打卡请求数据模型
class PunchRequest(BaseModel):
    """
    前端发送的打卡请求数据结构
    """
    # 任务完成状态字典：键=任务名，值=是否完成（布尔值）
    tasks: Dict[str, bool]

# 单条打卡记录模型
class PunchRecord(BaseModel):
    """
    单条打卡记录的数据结构
    """
    timestamp: str  # 打卡时间戳（格式：YYYY-MM-DD HH:MM:SS）
    date: str       # 日期（格式：YYYY-MM-DD）
    success_rate: float  # 成功率（0.0 ~ 1.0）
    completed_count: int  # 完成任务数
    total_tasks: int      # 总任务数
    tasks: Dict[str, bool]  # 详细任务记录

# -----------------------------------------------------------------------------
# 【核心概念4】文件存储与数据持久化
# -----------------------------------------------------------------------------
# 这里仍然使用 JSON 文件存储数据（适合小型项目）
# 大型项目会使用数据库（如 MySQL、PostgreSQL）

DATA_FILE = "god_data.json"

def load_data() -> List[dict]:
    """
    从 JSON 文件加载历史数据
    """
    if os.path.exists(DATA_FILE):
        try:
            with open(DATA_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except json.JSONDecodeError:
            return []
    return []

def save_data(data: List[dict]):
    """
    将数据保存到 JSON 文件
    """
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

# -----------------------------------------------------------------------------
# 【核心概念5】API 端点（Endpoint）
# -----------------------------------------------------------------------------
# API 端点是后端提供的服务接口，前端通过 HTTP 请求访问。
# 常用的 HTTP 方法：
# - GET：获取数据（如查看历史记录）
# - POST：创建数据（如提交打卡）
# - PUT：更新数据
# - DELETE：删除数据

@app.post("/punch", response_model=PunchRecord, summary="提交打卡记录")
async def punch(punch_request: PunchRequest):
    """
    接收前端传来的打卡数据，保存到 JSON 文件
    
    请求示例（POST /punch）：
    {
        "tasks": {
            "冥想": true,
            "健身": true,
            "线代突击": false,
            "代码实战": true
        }
    }
    
    响应示例：
    {
        "timestamp": "2026-05-03 15:30:00",
        "date": "2026-05-03",
        "success_rate": 0.75,
        "completed_count": 3,
        "total_tasks": 4,
        "tasks": {
            "冥想": true,
            "健身": true,
            "线代突击": false,
            "代码实战": true
        }
    }
    """
    # 1. 获取当前时间
    now = datetime.now()
    timestamp = now.strftime("%Y-%m-%d %H:%M:%S")
    date = now.strftime("%Y-%m-%d")
    
    # 2. 计算完成数和成功率
    tasks = punch_request.tasks
    completed_count = sum(tasks.values())
    total_tasks = len(tasks)
    
    if total_tasks == 0:
        raise HTTPException(status_code=400, detail="任务列表不能为空")
    
    success_rate = completed_count / total_tasks
    
    # 3. 构建记录对象
    record = {
        "timestamp": timestamp,
        "date": date,
        "success_rate": round(success_rate, 2),
        "completed_count": completed_count,
        "total_tasks": total_tasks,
        "tasks": tasks
    }
    
    # 4. 读取历史数据并追加新记录
    history = load_data()
    history.append(record)
    save_data(history)
    
    # 5. 返回创建的记录
    return record

@app.get("/history", response_model=List[PunchRecord], summary="获取历史记录")
async def get_history():
    """
    读取 JSON 文件，返回所有历史打卡记录
    
    请求示例（GET /history）：
    GET http://localhost:8000/history
    
    响应示例：
    [
        {
            "timestamp": "2026-05-03 15:30:00",
            "date": "2026-05-03",
            "success_rate": 0.75,
            "completed_count": 3,
            "total_tasks": 4,
            "tasks": {...}
        },
        ...
    ]
    """
    history = load_data()
    # 按时间倒序返回（最新的在前）
    return sorted(history, key=lambda x: x["timestamp"], reverse=True)

@app.get("/", summary="健康检查")
async def health_check():
    """
    检查服务器是否正常运行
    """
    return {"status": "ok", "message": "造神计划 V3.0 后端服务器运行正常！"}

# -----------------------------------------------------------------------------
# 【启动方式】
# -----------------------------------------------------------------------------
# 开发模式运行：
# uvicorn server:app --reload --host 0.0.0.0 --port 8000
# 
# 参数说明：
# --reload：代码修改后自动重启（开发时使用）
# --host 0.0.0.0：允许外部访问（手机可以访问电脑的 IP）
# --port 8000：监听端口号
# 
# 访问地址：
# - API 文档：http://localhost:8000/docs
# - 健康检查：http://localhost:8000/
# - 打卡接口：POST http://localhost:8000/punch
# - 历史接口：GET http://localhost:8000/history
# -----------------------------------------------------------------------------

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "server:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
