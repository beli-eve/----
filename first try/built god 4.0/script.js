/**
 * 造神计划 V4.0 - 前端 JavaScript 核心逻辑
 * 技术栈：原生 JavaScript + Fetch API
 * 核心功能：任务打卡、历史记录展示、数据统计
 */

// =============================================================================
// 【核心概念1】什么是 Fetch API？
// =============================================================================
// Fetch API 是现代浏览器内置的网络请求接口，用于向服务器发送 HTTP 请求。
// 它是 XMLHttpRequest 的升级版，基于 Promise，语法更简洁。
// 
// 基本语法：
// fetch(url, options)
//   .then(response => response.json())  // 解析响应为 JSON
//   .then(data => console.log(data))     // 处理数据
//   .catch(error => console.error(error)) // 处理错误
//
// 工作流程：
// 1. 浏览器向指定的 URL 发送 HTTP 请求
// 2. 服务器接收请求并处理
// 3. 服务器返回响应（Response）
// 4. 浏览器解析响应数据并更新页面
// =============================================================================

// =============================================================================
// 全局配置
// =============================================================================
const CONFIG = {
    // 后端 API 基础地址
    // 127.0.0.1 是本地回环地址，表示"本机"
    // 8000 是 FastAPI 默认端口号
    BASE_URL: 'http://127.0.0.1:8000',
    
    // API 端点
    ENDPOINTS: {
        PUNCH: '/punch',      // 打卡接口
        HISTORY: '/history'   // 历史记录接口
    }
};

// =============================================================================
// 任务列表数据
// =============================================================================
const TASKS = [
    { id: 'meditation', name: '冥想', icon: '🧘' },
    { id: 'fitness', name: '健身', icon: '💪' },
    { id: 'linear_algebra', name: '线代突击', icon: '📐' },
    { id: 'coding', name: '代码实战', icon: '💻' }
];

// 存储当前任务状态
let taskStatus = {};

// =============================================================================
// 页面初始化
// =============================================================================
// DOMContentLoaded 事件：当 HTML 文档加载完成后触发
// 确保在操作 DOM 元素之前，页面已经渲染完毕
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 造神计划 V4.0 系统启动...');
    
    // 初始化任务状态（默认全部未完成）
    TASKS.forEach(task => {
        taskStatus[task.name] = false;
    });
    
    // 渲染任务列表
    renderTasks();
    
    // 加载历史记录
    loadHistory();
    
    // 启动时钟
    startClock();
    
    // 创建背景粒子
    createParticles();
});

// =============================================================================
// 【核心概念2】渲染任务列表
// =============================================================================
// 使用 DOM 操作动态生成 HTML 元素
// 这是前后端分离的核心：后端只提供数据，前端负责渲染
function renderTasks() {
    const taskGrid = document.getElementById('taskGrid');
    
    // 清空现有内容
    taskGrid.innerHTML = '';
    
    // 遍历任务数组，生成任务卡片
    TASKS.forEach((task, index) => {
        // 创建任务元素
        const taskElement = document.createElement('div');
        taskElement.className = 'task-item';
        taskElement.dataset.taskName = task.name;
        
        // 设置点击事件：切换完成状态
        taskElement.onclick = function() {
            toggleTask(task.name);
        };
        
        // 设置 HTML 内容
        taskElement.innerHTML = `
            <div class="task-name">${task.icon} ${task.name}</div>
            <div class="task-status">${taskStatus[task.name] ? '✅ 已攻克' : '⬜ 待执行'}</div>
        `;
        
        // 如果已完成，添加 completed 类
        if (taskStatus[task.name]) {
            taskElement.classList.add('completed');
        }
        
        // 添加到网格
        taskGrid.appendChild(taskElement);
    });
}

// =============================================================================
// 切换任务完成状态
// =============================================================================
function toggleTask(taskName) {
    // 切换布尔值状态
    taskStatus[taskName] = !taskStatus[taskName];
    
    // 重新渲染任务列表
    renderTasks();
    
    console.log(`任务状态更新：${taskName} = ${taskStatus[taskName]}`);
}

// =============================================================================
// 【核心概念3】执行打卡 - POST 请求
// =============================================================================
// 这是前后端通信的核心：前端收集用户数据，通过 HTTP POST 请求发送给后端
// 
// POST 请求的特点：
// 1. 用于向服务器提交数据（创建资源）
// 2. 数据放在请求体（body）中发送
// 3. 相对安全，数据不会暴露在 URL 中
// =============================================================================
async function executePunch() {
    console.log('🎯 正在执行打卡...');
    
    // 构建请求数据
    // 将任务状态对象转换为后端需要的格式
    const punchData = {
        tasks: taskStatus
    };
    
    try {
        // -------------------------------------------------------------------------
        // fetch() 发送 POST 请求详解：
        // -------------------------------------------------------------------------
        // 第一个参数：请求的 URL 地址
        // 第二个参数：配置对象（options）
        //   - method: HTTP 方法（GET/POST/PUT/DELETE）
        //   - headers: 请求头，告诉服务器我们发送的数据格式
        //   - body: 请求体，实际发送的数据（必须转换为 JSON 字符串）
        // -------------------------------------------------------------------------
        const response = await fetch(`${CONFIG.BASE_URL}${CONFIG.ENDPOINTS.PUNCH}`, {
            method: 'POST',  // HTTP 方法：POST 用于创建数据
            
            headers: {
                // Content-Type 告诉后端，我们发送的是 JSON 格式数据
                'Content-Type': 'application/json',
                // Accept 告诉后端，我们希望接收 JSON 格式的响应
                'Accept': 'application/json'
            },
            
            // JSON.stringify() 将 JavaScript 对象转换为 JSON 字符串
            // 因为 HTTP 协议只能传输文本，不能传输对象
            body: JSON.stringify(punchData)
        });
        
        // -------------------------------------------------------------------------
        // 处理响应：
        // -------------------------------------------------------------------------
        // response.ok 表示请求是否成功（状态码 200-299）
        // 如果请求失败，抛出错误
        // -------------------------------------------------------------------------
        if (!response.ok) {
            throw new Error(`HTTP 错误！状态码: ${response.status}`);
        }
        
        // response.json() 将响应体解析为 JavaScript 对象
        // 这是一个异步操作，因为需要等待数据下载完成
        const data = await response.json();
        
        console.log('✅ 打卡成功！服务器响应:', data);
        
        // 显示成功提示
        showToast('🎉 打卡成功！战报已存档');
        
        // 重置任务状态
        resetTasks();
        
        // 重新加载历史记录（刷新页面数据）
        await loadHistory();
        
    } catch (error) {
        console.error('❌ 打卡失败:', error);
        showToast('❌ 打卡失败，请检查服务器连接');
    }
}

// =============================================================================
// 【核心概念4】加载历史记录 - GET 请求
// =============================================================================
// GET 请求的特点：
// 1. 用于从服务器获取数据
// 2. 参数可以放在 URL 中（如 ?key=value）
// 3. 幂等性：多次请求结果相同，不会修改服务器数据
// =============================================================================
async function loadHistory() {
    console.log('📚 正在加载历史记录...');
    
    const historyList = document.getElementById('historyList');
    
    // 显示加载状态
    historyList.innerHTML = '<div class="loading-text">正在连接服务器...</div>';
    
    try {
        // -------------------------------------------------------------------------
        // fetch() 发送 GET 请求详解：
        // -------------------------------------------------------------------------
        // GET 请求通常不需要配置对象，因为：
        // 1. 不需要发送请求体（body）
        // 2. 默认方法就是 GET
        // 3. 默认接收 JSON 响应
        // -------------------------------------------------------------------------
        const response = await fetch(`${CONFIG.BASE_URL}${CONFIG.ENDPOINTS.HISTORY}`);
        
        if (!response.ok) {
            throw new Error(`HTTP 错误！状态码: ${response.status}`);
        }
        
        // 解析响应数据
        const historyData = await response.json();
        
        console.log('📊 历史记录:', historyData);
        
        // 渲染历史记录
        renderHistory(historyData);
        
        // 更新统计数据
        updateStats(historyData);
        
    } catch (error) {
        console.error('❌ 加载历史记录失败:', error);
        historyList.innerHTML = `
            <div class="empty-state">
                <p>无法连接到服务器</p>
                <p style="font-size: 12px; margin-top: 10px;">请确保后端服务已启动 (uvicorn server:app --reload)</p>
            </div>
        `;
    }
}

// =============================================================================
// 渲染历史记录列表
// =============================================================================
function renderHistory(historyData) {
    const historyList = document.getElementById('historyList');
    
    // 清空列表
    historyList.innerHTML = '';
    
    // 检查是否有数据
    if (!historyData || historyData.length === 0) {
        historyList.innerHTML = '<div class="empty-state">暂无历史记录，开始今天的打卡吧！</div>';
        return;
    }
    
    // 遍历历史数据，生成 HTML
    historyData.forEach((record, index) => {
        // 创建历史记录元素
        const item = document.createElement('div');
        item.className = 'history-item';
        
        // 设置动画延迟，实现依次出现的效果
        item.style.animationDelay = `${index * 0.1}s`;
        
        // 计算成功率显示
        const successRate = record.success_rate !== undefined 
            ? (record.success_rate * 100).toFixed(0) 
            : '0';
        
        // 设置 HTML 内容
        item.innerHTML = `
            <div class="history-info">
                <div class="history-time">📅 ${record.date || '未知日期'} | ⏰ ${record.timestamp || ''}</div>
                <div style="margin-top: 5px; color: var(--text-dim); font-size: 12px;">
                    完成任务: ${record.completed_count || 0}/${record.total_tasks || 0}
                </div>
            </div>
            <div class="history-status">
                <span class="status-badge ${parseInt(successRate) >= 75 ? 'success' : 'partial'}">
                    ${successRate}%
                </span>
            </div>
        `;
        
        // 添加到列表
        historyList.appendChild(item);
    });
}

// =============================================================================
// 更新统计数据
// =============================================================================
function updateStats(historyData) {
    if (!historyData || historyData.length === 0) {
        return;
    }
    
    // 总天数
    const totalDays = historyData.length;
    
    // 总任务数
    const totalTasks = historyData.reduce((sum, record) => {
        return sum + (record.total_tasks || 0);
    }, 0);
    
    // 总完成数
    const totalCompleted = historyData.reduce((sum, record) => {
        return sum + (record.completed_count || 0);
    }, 0);
    
    // 总体成功率
    const overallRate = totalTasks > 0 
        ? ((totalCompleted / totalTasks) * 100).toFixed(1) 
        : '0';
    
    // 更新 DOM
    document.getElementById('totalDays').textContent = totalDays;
    document.getElementById('totalTasks').textContent = totalTasks;
    document.getElementById('successRate').textContent = overallRate + '%';
}

// =============================================================================
// 重置任务状态
// =============================================================================
function resetTasks() {
    // 将所有任务状态重置为 false
    Object.keys(taskStatus).forEach(key => {
        taskStatus[key] = false;
    });
    
    // 重新渲染
    renderTasks();
}

// =============================================================================
// 显示提示弹窗（Toast）
// =============================================================================
function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    // 设置消息内容
    toastMessage.textContent = message;
    
    // 显示弹窗
    toast.classList.add('show');
    
    // 3秒后自动隐藏
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// =============================================================================
// 启动实时时钟
// =============================================================================
function startClock() {
    const timeElement = document.getElementById('currentTime');
    
    function updateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('zh-CN', {
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        timeElement.textContent = timeString;
    }
    
    // 立即执行一次
    updateTime();
    
    // 每秒更新
    setInterval(updateTime, 1000);
}

// =============================================================================
// 创建背景粒子效果
// =============================================================================
function createParticles() {
    const container = document.getElementById('particles');
    const particleCount = 20;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: absolute;
            width: 2px;
            height: 2px;
            background: ${Math.random() > 0.5 ? 'var(--accent-green)' : 'var(--accent-blue)'};
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            opacity: ${Math.random() * 0.5 + 0.2};
            animation: float ${Math.random() * 10 + 10}s infinite linear;
            animation-delay: ${Math.random() * 5}s;
        `;
        container.appendChild(particle);
    }
}

// =============================================================================
// 【核心概念5】前后端通信流程总结
// =============================================================================
// 
// 完整的通信流程：
// 
// ┌─────────────────┐          HTTP 请求           ┌─────────────────┐
// │   浏览器前端    │ ─────────────────────────────> │   FastAPI 后端  │
// │                 │   POST /punch                │                 │
// │                 │   { tasks: {...} }           │                 │
// └────────┬────────┘                              └────────┬────────┘
//          │                                               │
//          │ 1. 用户点击按钮，收集任务状态                    │ 1. 接收请求，解析 JSON
//          │ 2. 构建请求数据（JavaScript 对象）               │ 2. 验证数据格式
//          │ 3. 使用 fetch() 发送 POST 请求                   │ 3. 计算成功率
//          │ 4. 等待服务器响应                               │ 4. 保存到 JSON 文件
//          │                                               │ 5. 构建响应数据
//          │           HTTP 响应                           │
//          │ <───────────────────────────────────────────── │
//          │   { timestamp, success_rate, tasks }         │
//          │                                               │
//          │ 5. 解析响应数据（response.json()）              │
//          │ 6. 更新页面显示（DOM 操作）                     │
//          │ 7. 显示提示信息                                │
//          ▼                                               ▼
// 
// 关键技术点：
// 1. fetch()：现代浏览器的网络请求 API
// 2. Promise：异步操作的链式处理（.then().catch()）
// 3. async/await：Promise 的语法糖，让异步代码看起来像同步代码
// 4. JSON：前后端通用的数据交换格式
// =============================================================================
