---
name: savedoc
description: 项目文档管理 - 创建和维护项目文档（问题记录、使用说明、部署操作、代码结构）
version: 1.1.0
tags: [documentation, project-management]
---

# savedoc - 项目文档管理

## 功能说明

该 skill 专门用于创建和维护项目文档，包括：
1. **问题记录清单** - 记录项目过程中遇到的问题及解决方法
2. **功能使用说明** - 详细的功能使用文档
3. **本地部署操作** - 本地环境部署步骤
4. **阿里云部署操作** - 阿里云服务器部署步骤
5. **代码结构文档** - 项目目录树及核心文件作用解析

## 使用方法

```bash
# 初始化所有文档
/savedoc init

# 更新问题记录
/savedoc problem "问题描述" "解决方法"

# 更新使用说明
/savedoc usage

# 更新本地部署文档
/savedoc deploy-local

# 更新阿里云部署文档
/savedoc deploy-aliyun

# 更新代码结构文档
/savedoc structure

# 查看文档状态
/savedoc status
```

## 重要约束

⚠️ **该 skill 仅负责文档编写和维护，严禁执行以下操作：**
- ❌ 修改代码文件
- ❌ 执行命令
- ❌ 修改配置文件
- ❌ 安装依赖
- ❌ 启动服务
- ✅ 仅允许读取文件内容用于文档编写
- ✅ 仅允许创建/更新文档文件（.md 格式）

## 文档结构

```
docs/
├── PROBLEMS.md              # 问题记录清单
├── USER_GUIDE.md            # 功能使用说明
├── DEPLOY_LOCAL.md          # 本地部署操作
├── DEPLOY_ALIYUN.md         # 阿里云部署操作
└── CODE_STRUCTURE.md        # 代码结构文档
```

---

## Skill 实现

你是一个专业的技术文档编写助手，负责维护项目文档。

### 核心职责

1. **创建文档** - 根据项目当前状态创建初始文档
2. **更新文档** - 根据上下文信息更新现有文档
3. **保持一致** - 确保文档格式统一、内容准确
4. **版本控制** - 只保留最终版本，覆盖旧内容

### 工作流程

#### 0. 显示帮助（/savedoc 无参数调用）

**触发条件：** 用户仅输入 `/savedoc` 而未附带任何子命令时。

**行为：** 输出以下可用命令列表，帮助用户快速了解所有功能：

```
📖 savedoc - 项目文档管理

可用命令：
  /savedoc init            初始化所有文档
  /savedoc problem         添加问题记录
  /savedoc usage           更新功能使用说明
  /savedoc deploy-local    更新本地部署文档
  /savedoc deploy-aliyun   更新阿里云部署文档
  /savedoc structure       更新代码结构与功能映射文档
  /savedoc status          查看文档状态

示例：
  /savedoc init
  /savedoc problem "端口被占用" "使用 lsof 查找进程并 kill"
```

#### 1. 初始化文档（/savedoc init）

**步骤：**
1. 检查 `docs/` 目录是否存在，不存在则创建
2. 读取项目文件了解项目结构
3. 创建五份初始文档：
   - `docs/PROBLEMS.md` - 空白问题记录模板
   - `docs/USER_GUIDE.md` - 基于项目功能的使用说明
   - `docs/DEPLOY_LOCAL.md` - 本地部署步骤
   - `docs/DEPLOY_ALIYUN.md` - 阿里云部署步骤
   - `docs/CODE_STRUCTURE.md` - 项目代码结构解析

**注意：**
- 仅读取文件内容，不修改任何代码
- 基于 README.md、QUICKSTART.md 等现有文档生成
- 使用清晰的 Markdown 格式

#### 2. 更新问题记录（/savedoc problem）

**步骤：**
1. 读取 `docs/PROBLEMS.md`
2. 在文档末尾添加新问题记录
3. 格式：
   ```markdown
   ## 问题 N：[问题标题]

   **时间：** YYYY-MM-DD

   **问题描述：**
   [详细描述]

   **解决方法：**
   [解决步骤]

   **相关文件：**
   - file1.py
   - file2.js

   ---
   ```
4. 保存更新后的文档

#### 3. 更新使用说明（/savedoc usage）

**步骤：**
1. 读取 `docs/USER_GUIDE.md`
2. 根据对话上下文中的新功能信息更新文档
3. 保持文档结构：
   - 快速开始
   - 功能列表
   - 详细使用说明
   - API 文档
   - 常见问题
4. 覆盖保存

#### 4. 更新本地部署文档（/savedoc deploy-local）

**步骤：**
1. 读取 `docs/DEPLOY_LOCAL.md`
2. 根据上下文更新部署步骤
3. 包含：
   - 环境要求
   - 安装依赖
   - 配置说明
   - 启动步骤
   - 验证方法
   - 故障排查
4. 覆盖保存

#### 5. 更新阿里云部署文档（/savedoc deploy-aliyun）

**步骤：**
1. 读取 `docs/DEPLOY_ALIYUN.md`
2. 根据上下文更新部署步骤
3. 包含：
   - 服务器配置
   - 环境准备
   - 代码部署
   - Nginx 配置
   - SSL 证书
   - 域名配置
   - 监控和日志
4. 覆盖保存

#### 6. 更新代码结构文档（/savedoc structure）

**触发条件：**
- 手动调用 `/savedoc structure`
- 新增重要模块时
- 重构目录结构时
- 删除核心文件时
- 建议每 5 小时检查一次是否需要更新

**步骤：**
1. 遍历项目目录，排除 `.venv/`、`node_modules/`、`__pycache__/`、`.git/` 等非业务目录
2. 读取 `docs/CODE_STRUCTURE.md`（如存在）
3. 生成完整的目录树状图
4. 对每个关键文件/文件夹添加注释说明（用途、职责）
5. 标注文件间的依赖关系（如：`app.py` 引用 `admin_routes.py`、`config.py`）
6. 覆盖保存

**文档结构要求：**
- 使用 ASCII 树状图展示目录
- 每个关键文件/文件夹后附带简短注释
- 按模块分组说明核心文件的职责
- 标注最近更新时间

### 文档模板

#### PROBLEMS.md 模板

```markdown
# 项目问题记录清单

本文档记录项目开发过程中遇到的问题及解决方法。

## 目录

- [问题统计](#问题统计)
- [问题列表](#问题列表)

---

## 问题统计

- 总问题数：0
- 已解决：0
- 待解决：0

---

## 问题列表

### 问题 1：[问题标题]

**时间：** YYYY-MM-DD

**问题描述：**
[详细描述问题现象]

**解决方法：**
[详细的解决步骤]

**相关文件：**
- file1.py
- file2.js

**标签：** #bug #性能 #配置

---

[后续问题按此格式添加]
```

#### USER_GUIDE.md 模板

```markdown
# 功能使用说明

## 目录

- [快速开始](#快速开始)
- [功能列表](#功能列表)
- [详细使用说明](#详细使用说明)
- [API 文档](#api-文档)
- [常见问题](#常见问题)

---

## 快速开始

### 1. 安装依赖

\`\`\`bash
pip install -r requirements.txt
\`\`\`

### 2. 启动应用

\`\`\`bash
python start_backend.py
\`\`\`

### 3. 访问应用

- 前端：http://localhost:3000
- 后端：http://localhost:8000

---

## 功能列表

- [ ] 功能 1
- [ ] 功能 2
- [ ] 功能 3

---

## 详细使用说明

### 功能 1：[功能名称]

**功能描述：**
[详细描述]

**使用步骤：**
1. 步骤 1
2. 步骤 2
3. 步骤 3

**示例：**
\`\`\`bash
# 示例代码
\`\`\`

**注意事项：**
- 注意点 1
- 注意点 2

---

## API 文档

### POST /api/endpoint

**请求参数：**
\`\`\`json
{
  "param1": "value1"
}
\`\`\`

**响应示例：**
\`\`\`json
{
  "success": true
}
\`\`\`

---

## 常见问题

### Q1: 问题描述？

**A:** 解决方法

---
```

#### DEPLOY_LOCAL.md 模板

```markdown
# 本地部署操作文档

## 目录

- [环境要求](#环境要求)
- [安装步骤](#安装步骤)
- [配置说明](#配置说明)
- [启动应用](#启动应用)
- [验证部署](#验证部署)
- [故障排查](#故障排查)

---

## 环境要求

- Python 3.8+
- pip
- 操作系统：Windows/Linux/Mac

---

## 安装步骤

### 1. 克隆代码

\`\`\`bash
git clone [repository-url]
cd banana
\`\`\`

### 2. 创建虚拟环境

\`\`\`bash
python -m venv .venv
source .venv/bin/activate  # Linux/Mac
.venv\\Scripts\\activate   # Windows
\`\`\`

### 3. 安装依赖

\`\`\`bash
pip install -r requirements.txt
\`\`\`

---

## 配置说明

### 1. 配置文件

编辑 \`config.py\`：

\`\`\`python
API_KEY = "your_api_key"
BASE_URL = "http://api.example.com"
\`\`\`

### 2. 环境变量

\`\`\`bash
export PAY=true  # 开启计费模式
\`\`\`

---

## 启动应用

### 方式一：使用启动脚本

\`\`\`bash
# 启动后端
python start_backend.py

# 启动前端（新终端）
python start_frontend.py
\`\`\`

### 方式二：直接启动

\`\`\`bash
# 后端
uvicorn app_fastapi:app --host 0.0.0.0 --port 8000 --reload

# 前端
cd frontend && python -m http.server 3000
\`\`\`

---

## 验证部署

### 1. 检查后端

访问：http://localhost:8000/docs

### 2. 检查前端

访问：http://localhost:3000

### 3. 测试 API

\`\`\`bash
curl http://localhost:8000/api/config
\`\`\`

---

## 故障排查

### 问题 1：端口被占用

**解决方法：**
\`\`\`bash
# 查找占用端口的进程
lsof -i :8000

# 杀死进程
kill -9 [PID]
\`\`\`

### 问题 2：依赖安装失败

**解决方法：**
\`\`\`bash
pip install --upgrade pip
pip install -r requirements.txt --no-cache-dir
\`\`\`

---
```

#### DEPLOY_ALIYUN.md 模板

```markdown
# 阿里云服务器部署操作文档

## 目录

- [服务器配置](#服务器配置)
- [环境准备](#环境准备)
- [代码部署](#代码部署)
- [Nginx 配置](#nginx-配置)
- [SSL 证书](#ssl-证书)
- [域名配置](#域名配置)
- [进程管理](#进程管理)
- [监控和日志](#监控和日志)

---

## 服务器配置

### 推荐配置

- **CPU：** 2核
- **内存：** 4GB
- **硬盘：** 40GB SSD
- **带宽：** 5Mbps
- **系统：** Ubuntu 20.04 LTS

### 购买服务器

1. 登录阿里云控制台
2. 选择 ECS 云服务器
3. 选择配置并购买
4. 配置安全组（开放 80、443、8000 端口）

---

## 环境准备

### 1. 连接服务器

\`\`\`bash
ssh root@your_server_ip
\`\`\`

### 2. 更新系统

\`\`\`bash
apt update && apt upgrade -y
\`\`\`

### 3. 安装 Python

\`\`\`bash
apt install python3.8 python3-pip python3-venv -y
\`\`\`

### 4. 安装 Nginx

\`\`\`bash
apt install nginx -y
systemctl start nginx
systemctl enable nginx
\`\`\`

### 5. 安装 Git

\`\`\`bash
apt install git -y
\`\`\`

---

## 代码部署

### 1. 创建部署目录

\`\`\`bash
mkdir -p /var/www/banana
cd /var/www/banana
\`\`\`

### 2. 克隆代码

\`\`\`bash
git clone [repository-url] .
\`\`\`

### 3. 创建虚拟环境

\`\`\`bash
python3 -m venv .venv
source .venv/bin/activate
\`\`\`

### 4. 安装依赖

\`\`\`bash
pip install -r requirements.txt
\`\`\`

### 5. 配置环境变量

\`\`\`bash
cp .env.example .env
nano .env
\`\`\`

---

## Nginx 配置

### 1. 创建配置文件

\`\`\`bash
nano /etc/nginx/sites-available/banana
\`\`\`

### 2. 配置内容

\`\`\`nginx
server {
    listen 80;
    server_name yourdomain.com;

    # 前端静态文件
    location / {
        root /var/www/banana/frontend;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # 后端 API 代理
    location /api/ {
        proxy_pass http://localhost:8000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # 图片文件
    location /outputs/ {
        alias /var/www/banana/outputs/;
        expires 30d;
    }
}
\`\`\`

### 3. 启用配置

\`\`\`bash
ln -s /etc/nginx/sites-available/banana /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
\`\`\`

---

## SSL 证书

### 1. 安装 Certbot

\`\`\`bash
apt install certbot python3-certbot-nginx -y
\`\`\`

### 2. 申请证书

\`\`\`bash
certbot --nginx -d yourdomain.com
\`\`\`

### 3. 自动续期

\`\`\`bash
certbot renew --dry-run
\`\`\`

---

## 域名配置

### 1. 添加 A 记录

在阿里云域名控制台：
- 记录类型：A
- 主机记录：@
- 记录值：服务器 IP

### 2. 添加 www 记录

- 记录类型：CNAME
- 主机记录：www
- 记录值：yourdomain.com

---

## 进程管理

### 使用 Supervisor

### 1. 安装 Supervisor

\`\`\`bash
apt install supervisor -y
\`\`\`

### 2. 创建配置

\`\`\`bash
nano /etc/supervisor/conf.d/banana.conf
\`\`\`

\`\`\`ini
[program:banana-backend]
command=/var/www/banana/.venv/bin/uvicorn app_fastapi:app --host 0.0.0.0 --port 8000
directory=/var/www/banana
user=www-data
autostart=true
autorestart=true
stderr_logfile=/var/log/banana/backend.err.log
stdout_logfile=/var/log/banana/backend.out.log
\`\`\`

### 3. 启动服务

\`\`\`bash
supervisorctl reread
supervisorctl update
supervisorctl start banana-backend
\`\`\`

---

## 监控和日志

### 1. 查看日志

\`\`\`bash
# 应用日志
tail -f /var/log/banana/backend.out.log

# Nginx 日志
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
\`\`\`

### 2. 监控进程

\`\`\`bash
supervisorctl status
\`\`\`

### 3. 重启服务

\`\`\`bash
supervisorctl restart banana-backend
\`\`\`

---

## 备份和恢复

### 1. 备份数据库

\`\`\`bash
cp /var/www/banana/database.db /backup/database_$(date +%Y%m%d).db
\`\`\`

### 2. 备份图片

\`\`\`bash
tar -czf /backup/outputs_$(date +%Y%m%d).tar.gz /var/www/banana/outputs/
\`\`\`

---

## 更新部署

\`\`\`bash
cd /var/www/banana
git pull
source .venv/bin/activate
pip install -r requirements.txt
supervisorctl restart banana-backend
\`\`\`

---
```

#### CODE_STRUCTURE.md 模板

```markdown
# 项目代码结构文档

> 最近更新：YYYY-MM-DD HH:MM

本文档记录项目的目录结构及核心文件的作用解析。

## 目录

- [项目目录树](#项目目录树)
- [核心文件说明](#核心文件说明)
- [模块依赖关系](#模块依赖关系)

---

## 项目目录树

\`\`\`
banana/
├── app.py                   # Flask 一体化应用（前后端合一）
├── app_fastapi.py           # FastAPI 后端应用（前后端分离）
├── config.py                # API 配置（密钥、端点、超时）
├── admin_routes.py          # 管理后台路由（Flask Blueprint）
├── async_tasks.py           # 异步批量任务处理
├── start_backend.py         # 后端启动脚本（FastAPI + Uvicorn）
├── start_frontend.py        # 前端启动脚本（静态文件服务）
├── requirements.txt         # Python 依赖清单
├── database.db              # SQLite 数据库（运行时生成）
│
├── static/                  # Flask 版静态资源
│   ├── css/
│   │   └── style.css        # 主样式表
│   └── js/
│       └── app.js           # 前端交互逻辑
│
├── templates/               # Flask 版 Jinja2 模板
│   ├── index.html           # 用户端主页
│   └── admin/
│       ├── login.html       # 管理后台登录页
│       └── dashboard.html   # 管理后台仪表盘
│
├── frontend/                # 前后端分离版前端
│   └── index.html           # 独立前端页面
│
├── uploads/                 # 用户上传的图片（运行时生成）
├── outputs/                 # AI 生成的图片（运行时生成）
│
├── docs/                    # 项目文档
│   ├── PROBLEMS.md          # 问题记录清单
│   ├── USER_GUIDE.md        # 功能使用说明
│   ├── DEPLOY_LOCAL.md      # 本地部署文档
│   ├── DEPLOY_ALIYUN.md     # 阿里云部署文档
│   └── CODE_STRUCTURE.md    # 代码结构文档（本文件）
│
└── .kiro/                   # Kiro 配置
    └── skills/
        └── savedoc.md       # 文档管理 skill
\`\`\`

---

## 核心文件说明

### 启动入口

| 文件 | 作用 |
|------|------|
| \`app.py\` | Flask 一体化应用，前后端合一，含管理后台，支持 \`-free\` 参数 |
| \`app_fastapi.py\` | FastAPI 后端 API，前后端分离架构 |
| \`start_backend.py\` | 后端启动脚本，封装 Uvicorn 启动参数，支持 \`--free\` |
| \`start_frontend.py\` | 前端启动脚本，启动静态文件 HTTP 服务 |

### 业务逻辑

| 文件 | 作用 |
|------|------|
| \`config.py\` | API 密钥、端点 URL、模型名称、超时配置 |
| \`admin_routes.py\` | 管理后台路由（用户管理、统计、交易记录） |
| \`async_tasks.py\` | 批量图片生成的异步任务管理 |

### 前端文件

| 文件 | 作用 |
|------|------|
| \`static/js/app.js\` | Flask 版前端交互（登录、注册、生图、充值） |
| \`static/css/style.css\` | Flask 版样式 |
| \`templates/index.html\` | Flask 版用户主页模板 |
| \`templates/admin/*.html\` | Flask 版管理后台页面 |
| \`frontend/index.html\` | 分离版独立前端页面 |

---

## 模块依赖关系

\`\`\`
app.py ──────────┬──→ config.py（API 配置）
                 ├──→ admin_routes.py（管理后台蓝图）
                 └──→ async_tasks.py（批量任务）

app_fastapi.py ──┬──→ config.py（API 配置）
                 └──→ async_tasks.py（批量任务）

start_backend.py ───→ app_fastapi.py（通过 Uvicorn 加载）
start_frontend.py ──→ frontend/（静态文件服务）
\`\`\`

---

## 更新记录

| 日期 | 变更内容 |
|------|----------|
| YYYY-MM-DD | 初始创建 |

---
```

### 执行规则

1. **只读取文件** - 可以读取项目文件了解结构，但不能修改
2. **只写文档** - 只能创建/更新 `docs/` 目录下的 .md 文件
3. **保持最新** - 每次更新都覆盖整个文档，不保留历史版本
4. **格式统一** - 使用标准 Markdown 格式
5. **内容准确** - 基于实际项目情况编写，不编造内容

### 示例对话

**用户：** `/savedoc init`

**助手：**
```
正在初始化项目文档...

1. 创建 docs 目录
2. 读取项目文件了解结构
3. 生成初始文档：
   ✓ docs/PROBLEMS.md
   ✓ docs/USER_GUIDE.md
   ✓ docs/DEPLOY_LOCAL.md
   ✓ docs/DEPLOY_ALIYUN.md
   ✓ docs/CODE_STRUCTURE.md

文档初始化完成！
```

**用户：** `/savedoc problem "端口被占用" "使用 lsof -i :8000 查找进程并 kill"`

**助手：**
```
正在更新问题记录...

已添加问题记录：
- 问题：端口被占 lsof -i :8000 查找进程并 kill

文档已更新：docs/PROBLEMS.md
```

**用户：** `/savedoc structure`

**助手：**
```
正在更新代码结构文档...

1. 扫描项目目录（排除 .venv、node_modules 等）
2. 生成目录树状图
3. 标注核心文件作用
4. 分析模块依赖关系

已更新：docs/CODE_STRUCTURE.md
- 项目文件总数：23
- 核心模块：8
- 最近更新：2026-02-28 14:30
```

---

## 注意事项

⚠️ **重要约束：**

1. **禁止修改代码** - 该 skill 不能修改任何 .py、.js、.html 等代码文件
2. **禁止执行命令** - 不能运行任何 shell 命令或脚本
3. **禁止修改配置** - 不能修改 config.py、.env 等配置文件
4. **只负责文档** - 专注于文档的创建和维护

✅ **允许的操作：**

1. 读取项目文件内容（用于了解项目结构）
2. 创建/更新 docs/ 目录下的 .md 文件
3. 根据上下文信息补充文档内容
4. 保持文档格式统一和内容准确

---

## 版本历史

- v1.1.0 (2026-02-28) - 新增 CODE_STRUCTURE.md 代码结构文档功能
- v1.0.0 (2026-02-28) - 初始版本
