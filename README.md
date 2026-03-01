# AI 图像生成 Web 应用 - 完整使用指南

## 🎉 已完成功能

### ✅ 核心功能
1. **文生图** - 输入文本生成图像
2. **图生图** - 上传图片 + 文本生成新图像
3. **批量生成** - 2张以上异步批量处理

### ✅ 计费系统
1. 用户注册/登录（手机号）
2. 每日免费额度（1张/天）
3. 推荐奖励（10张/人）
4. 张数套餐（10/50/100/1000张）
5. 月度套餐（100/200/1000张/月）
6. 单次收费（¥0.38/张）

### ✅ 管理后台
1. 数据统计（收入、用户、生成量）
2. 用户管理（查看、搜索、调整额度）
3. 交易记录
4. 生成记录
5. 收入趋势图表

### ✅ 异步处理
1. **单张图片** - 同步处理，实时显示结果
2. **批量生成** - 异步处理，显示预计耗时，完成后通知

---

## 🚀 快速开始

### 1. 安装依赖

```bash
pip install -r requirements.txt
```

### 2. 启动应用

#### 方法 1：使用启动脚本（推荐）
```bash
start.bat
```

选择模式：
- **选项 1**：开启计费模式（需要登录）
- **选项 2**：关闭计费模式（免费使用）

#### 方法 2：命令行启动
```bash
# 开启计费模式
python app.py

# 关闭计费模式
set PAY=false
python app.py
```

### 3. 访问应用

- **用户端**：http://localhost:8080
- **管理后台**：http://localhost:8080/admin
  - 默认账号：`admin`
  - 默认密码：`admin123`

---

## 📖 功能详解

### 一、单张图片生成（同步）

**特点：**
- 实时处理，立即返回结果
- 适合单张快速生成
- 生成时间：3-8秒

**使用方法：**
1. 切换到"文生图"或"图生图"标签
2. 输入提示词（或上传图片）
3. 点击"生成图像"
4. 等待生成完成
5. 查看结果并下载

**示例提示词：**
- 文生图：`一只可爱的猫咪在花园里玩耍，油画风格`
- 图生图：`让这只猫戴上厨师帽，背景改成厨房`

---

### 二、批量生成（异步）

**特点：**
- 2张以上自动启用异步处理
- 显示预计耗时
- 后台处理，不阻塞界面
- 完成后弹窗通知

**使用方法：**

#### 前端调用示例：
```javascript
// 批量生成
async function batchGenerate() {
    const prompts = [
        "一只猫",
        "一只狗",
        "一只兔子"
    ];

    // 1. 提交批量任务
    const response = await fetch('/api/batch-generate', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({prompts})
    });

    const data = await response.json();

    // 2. 显示预计耗时
    alert(`正在生成 ${data.count} 张图片，预计需要 ${data.estimated_time} 秒`);

    // 3. 轮询查询进度
    const taskId = data.task_id;
    const interval = setInterval(async () => {
        const statusResponse = await fetch(`/api/task/${taskId}`);
        const status = await statusResponse.json();

        console.log(`进度：${status.completed}/${status.total}`);

        if (status.status === 'completed') {
            clearInterval(interval);
            // 4. 显示完成通知
            alert('生成完成！');
            console.log('结果：', status.results);
        }
    }, 2000);
}
```

#### API 端点：

**提交批量任务：**
```
POST /api/batch-generate
Content-Type: application/json

{
  "prompts": ["提示词1", "提示词2", "提示词3"]
}

响应：
{
  "success": true,
  "task_id": "uuid",
  "count": 3,
  "estimated_time": 18,
  "status": "processing"
}
```

**查询任务状态：**
```
GET /api/task/{task_id}

响应（进行中）：
{
  "task_id": "uuid",
  "status": "processing",
  "progress": 66,
  "total": 3,
  "completed": 2
}

响应（已完成）：
{
  "task_id": "uuid",
  "status": "completed",
  "progress": 100,
  "total": 3,
  "completed": 3,
  "results": [
    {"prompt": "...", "filename": "...", "url": "/outputs/..."},
    ...
  ],
  "user": {...}  // 更新后的用户信息
}
```

---

### 三、管理后台

#### 访问方式
```
URL: http://localhost:8080/admin
账号: admin
密码: admin123
```

#### 功能模块

**1. 数据统计**
- 今日收入 / 总收入
- 今日新增用户 / 总用户数
- 今日生成图片数 / 活跃用户数
- 最近7天收入趋势图

**2. 用户管理**
- 用户列表（分页）
- 搜索用户（手机号）
- 查看用户详情
- 调整用户额度

**3. 交易记录**
- 所有交易记录
- 充值、消费、奖励等
- 分页浏览

**4. 生成记录**
- 所有图片生成记录
- 查看提示词和 Token 使用
- 分页浏览

#### 管理员操作

**调整用户额度：**
1. 进入"用户管理"
2. 找到目标用户
3. 点击"调整额度"
4. 输入增加/减少的额度（负数为减少）
5. 输入调整原因
6. 确认

---

## 💰 计费说明

### 额度优先级

1. **每日免费额度**（优先使用）
   - 每天首次生成免费
   - 每日重置

2. **月卡额度**（次优先）
   - 购买月卡后优先使用月卡额度
   - 当月有效，不累计

3. **普通额度**（最后使用）
   - 充值购买的额度
   - 永久有效

### 套餐价格

**张数套餐：**
| 额度 | 价格 | 单价 |
|------|------|------|
| 10张 | ¥3 | ¥0.30/张 |
| 50张 | ¥12.5 | ¥0.25/张 |
| 100张 | ¥20 | ¥0.20/张 |
| 1000张 | ¥150 | ¥0.15/张 |

**月度套餐：**
| 套餐 | 额度 | 价格 | 单价 |
|------|------|------|------|
| 基础月卡 | 100张/月 | ¥18.8 | ¥0.188/张 |
| 标准月卡 | 200张/月 | ¥30 | ¥0.15/张 |
| 高级月卡 | 1000张/月 | ¥100 | ¥0.10/张 |

**单次收费：**
- 未充值用户：¥0.38/张

### 推荐奖励

- 分享推荐码给新用户
- 新用户注册成功后
- 推荐人获得 **10张** 免费额度

---

## 🔧 配置说明

### 计费模式开关

**环境变量：**
```bash
# 开启计费（默认）
set PAY=true

# 关闭计费
set PAY=false
```

**代码中：**
```python
# app.py
PAYMENT_ENABLED = os.environ.get('PAY', 'true').lower() != 'false'
```

### 管理员账号

**修改管理员密码：**
```python
# admin_routes.py
ADMIN_USERNAME = 'admin'
ADMIN_PASSWORD = 'your_new_password'  # 修改这里
```

### API 配置

**修改 API 端点：**
```python
# config.py
API_KEY = "your_api_key"
BASE_URL = "http://your-api-server.com"
MODEL_NAME = "gemini-3.1-flash-image-preview"
TIMEOUT = 30
```

---

## 📊 数据库结构

**自动创建 `database.db`，包含以下表：**

1. **users** - 用户信息
   - id, phone, password_hash, credits
   - referral_code, referred_by
   - daily_free_used, last_free_date

2. **monthly_subscriptions** - 月卡订阅
   - user_id, package_type
   - credits_total, credits_used
   - start_date, end_date, is_active

3. **transactions** - 交易记录
   - user_id, type, amount, credits
   - description, created_at

4. **generation_history** - 生成历史
   - user_id, type, prompt, filename
   - tokens_used, created_at

---

## 🎯 使用场景

### 场景 1：个人用户快速生成

1. 访问网站
2. 注册账号（获得每日免费额度）
3. 输入提示词
4. 生成图片
5. 下载使用

### 场景 2：批量生成海报

1. 准备多个提示词
2. 调用批量生成 API
3. 系统显示预计耗时
4. 后台异步处理
5. 完成后弹窗通知
6. 批量下载结果

### 场景 3：推广获取额度

1. 进入"我的"页面
2. 复制推荐码
3. 分享给朋友
4. 朋友注册成功
5. 自动获得 10 张额度

### 场景 4：管理员运营

1. 登录管理后台
2. 查看今日数据
3. 分析收入趋势
4. 处理用户问题（调整额度）
5. 查看热门提示词

---

## ⚠️ 注意事项

### 安全性

1. **生产环境必须修改：**
   - 管理员密码
   - Session 密钥
   - 使用 HTTPS

2. **建议添加：**
   - 验证码（防止恶意注册）
   - 请求频率限制
   - SQL 注入防护

### 性能优化

1. **数据库：**
   - 生产环境使用 PostgreSQL/MySQL
   - 添加索引优化查询

2. **图片存储：**
   - 使用 CDN 加速（见 TODO.md）
   - 定期清理旧图片

3. **并发处理：**
   - 当前使用线程池（最多5个并发）
   - 高并发场景建议使用 Celery + Redis

### 数据备份

```bash
# 备份数据库
cp database.db database_backup_$(date +%Y%m%d).db

# 备份图片
tar -czf outputs_backup_$(date +%Y%m%d).tar.gz outputs/
```

---

## 📝 API 文档

### 用户相关

**注册：** `POST /api/register`
**登录：** `POST /api/login`
**登出：** `POST /api/logout`
**用户信息：** `GET /api/user/info`

### 充值相关

**购买张数套餐：** `POST /api/purchase/credits`
**购买月卡：** `POST /api/purchase/monthly`

### 生成相关

**文生图：** `POST /api/text-to-image`
**图生图：** `POST /api/image-to-image`
**批量生成：** `POST /api/batch-generate`
**查询任务：** `GET /api/task/{task_id}`

### 管理后台

**统计数据：** `GET /admin/api/stats`
**用户列表：** `GET /admin/api/users`
**用户详情：** `GET /admin/api/users/{user_id}`
**调整额度：** `POST /admin/api/users/{user_id}/credits`
**交易记录：** `GET /admin/api/transactions`
**生成记录：** `GET /admin/api/generations`

---

## 🐛 故障排查

### 问题 1：无法启动

**解决方案：**
```bash
# 检查依赖
pip list | grep Flask

# 重新安装
pip install -r requirements.txt
```

### 问题 2：生成失败（503）

**解决方案：**
- 检查 API Key 是否正确
- 检查网络连接
- 稍后重试

### 问题 3：管理后台无法登录

**解决方案：**
- 检查用户名密码（默认 admin/admin123）
- 清除浏览器 Cookie
- 检查 session 配置

---

## 📚 更多资源

- **未完成优化清单：** 查看 `TODO.md`
- **CDN 配置：** 查看 `cdn_config.py` 和 `cdn_storage.py`
- **异步任务：** 查看 `async_tasks.py`
- **管理后台：** 查看 `admin_routes.py`

---

## 📞 技术支持

如有问题，请查看：
1. 本文档的故障排查部分
2. TODO.md 中的已知问题
3. 代码注释

---

**祝使用愉快！🎨✨**
