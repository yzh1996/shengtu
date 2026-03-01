# 项目代码结构文档

> 最近更新：2026-02-28 15:35

本文档记录项目的目录结构及核心文件的作用解析。

## 目录

- [项目目录树](#项目目录树)
- [核心文件说明](#核心文件说明)
- [模块依赖关系](#模块依赖关系)
- [更新记录](#更新记录)

---

## 项目目录树

```
banana/
├── app.py                          # Flask 一体化应用（前后端合一，含管理后台）
├── app_fastapi.py                  # FastAPI 后端应用（前后端分离架构）
├── config.py                       # API 配置（密钥、端点、超时设置）
├── admin_routes.py                 # 管理后台路由（Flask Blueprint）
├── async_tasks.py                  # 异步批量任务处理模块
├── cdn_config.py                   # CDN 配置（阿里云 OSS）
├── cdn_storage.py                  # CDN 存储操作封装
├── start_backend.py                # 后端启动脚本（FastAPI + Uvicorn）
├── start_frontend.py               # 前端启动脚本（静态文件服务）
├── requirements.txt                # Python 依赖清单
├── database.db                     # SQLite 数据库（运行时生成）
│
├── static/                         # Flask 版静态资源
│   ├── css/
│   │   └── style.css               # 主样式表
│   └── js/
│       └── app.js                  # 前端交互逻辑（登录、注册、生图、充值）
│
├── templates/                      # Flask 版 Jinja2 模板
│   ├── index.html                  # 用户端主页
│   └── admin/
│       ├── login.html              # 管理后台登录页
│       └── dashboard.html          # 管理后台仪表盘
│
├── frontend/                       # 前后端分离版前端
│   ├── index.html                  # 独立前端页面（调用 FastAPI）
│   ├── admin/                      # 管理后台前端（待实现）
│   └── static/                     # 前端静态资源（待实现）
│       ├── css/
│       └── js/
│
├── uploads/                        # 用户上传的图片（运行时生成）
│   └── *.jpg                       # 图生图的输入图片
│
├── outputs/                        # AI 生成的图片（运行时生成）
│   └── generated_*.png             # 生成的图片文件
│
├── docs/                           # 项目文档
│   ├── PROBLEMS.md                 # 问题记录清单
│   ├── USER_GUIDE.md               # 功能使用说明
│   ├── DEPLOY_LOCAL.md             # 本地部署文档
│   ├── DEPLOY_ALIYUN.md            # 阿里云部署文档
│   └── CODE_STRUCTURE.md           # 代码结构文档（本文件）
│
├── .kiro/                          # Kiro AI 配置
│   └── skills/
│       └── savedoc.md              # 文档管理 skill 定义
│
├── test_*.py                       # 测试脚本（API 测试、认证测试）
├── debug_*.py                      # 调试脚本
├── *.png, *.jpg                    # 测试用图片文件
├── README.md                       # 项目说明
├── QUICKSTART.md                   # 快速开始指南
├── DEPLOY.md                       # 部署说明
├── TODO.md                         # 待办事项
└── start.bat                       # Windows 启动脚本
```

---

## 核心文件说明

### 启动入口

| 文件 | 作用 | 支持参数 |
|------|------|----------|
| `app.py` | Flask 一体化应用，前后端合一，含管理后台 | `-free`（免费模式） |
| `app_fastapi.py` | FastAPI 后端 API，前后端分离架构 | 通过环境变量 `PAY` 控制 |
| `start_backend.py` | 后端启动脚本，封装 Uvicorn 启动参数 | `--free`、`--port`、`--host`、`--no-reload` |
| `start_frontend.py` | 前端启动脚本，启动静态文件 HTTP 服务 | `--port`、`--backend-port` |

### 业务逻辑

| 文件 | 作用 |
|------|------|
| `config.py` | API 密钥、端点 URL、模型名称、超时配置 |
| `admin_routes.py` | 管理后台路由（用户管理、统计数据、交易记录、生成历史） |
| `async_tasks.py` | 批量图片生成的异步任务管理（多线程处理） |
| `cdn_config.py` | 阿里云 OSS CDN 配置 |
| `cdn_storage.py` | CDN 存储操作封装（上传、下载、删除） |

### 前端文件

| 文件 | 作用 |
|------|------|
| `static/js/app.js` | Flask 版前端交互（登录、注册、生图、充值、用户信息） |
| `static/css/style.css` | Flask 版样式表 |
| `templates/index.html` | Flask 版用户主页模板（支持计费模式切换） |
| `templates/admin/login.html` | Flask 版管理后台登录页 |
| `templates/admin/dashboard.html` | Flask 版管理后台仪表盘 |
| `frontend/index.html` | 分离版独立前端页面（调用 FastAPI 后端） |

### 测试与调试

| 文件 | 作用 |
|------|------|
| `test_text_to_image.py` | 文生图 API 测试 |
| `test_image_to_image.py` | 图生图 API 测试 |
| `test_image_api.py` | 图像 API 综合测试 |
| `test_auth_methods.py` | 认证方法测试 |
| `test_image_auth.py` | 图像认证测试 |
| `debug_image_request.py` | 图像请求调试脚本 |

---

## 模块依赖关系

### Flask 一体化架构（app.py）

```
app.py ──────────┬──→ config.py（API 配置）
                 ├──→ admin_routes.py（管理后台蓝图）
                 ├──→ async_tasks.py（批量任务）
                 └──→ templates/（Jinja2 模板）
                      └──→ static/（CSS/JS 资源）
```

### FastAPI 分离架构（app_fastapi.py）

```
app_fastapi.py ──┬──→ config.py（API 配置）
                 └──→ async_tasks.py（批量任务）

start_backend.py ───→ app_fastapi.py（通过 Uvicorn 加载）

start_frontend.py ──→ frontend/（静态文件服务）
                      └──→ index.html（调用后端 API）
```

### 管理后台

```
admin_routes.py ──┬──→ database.db（SQLite 数据库）
                  └──→ templates/admin/（管理页面模板）
```

### CDN 存储

```
cdn_storage.py ───→ cdn_config.py（OSS 配置）
```

---

## 架构说明

### 两种部署模式

**模式 1：一体化部署（app.py）**
- 前后端集成在一个 Flask 应用中
- 包含完整的管理后台
- 适合快速开发和小规模部署
- 启动：`python app.py` 或 `python app.py -free`
- 访问：`http://127.0.0.1:8080`
- 管理后台：`http://127.0.0.1:8080/admin/login`

**模式 2：前后端分离（app_fastapi.py + frontend/）**
- 后端提供 RESTful API（FastAPI）
- 前端独立静态页面
- 支持 CORS 跨域
- 适合生产环境和团队协作
- 启动后端：`python start_backend.py --free --port 8080`
- 启动前端：`python start_frontend.py --port 3000`
- API 文档：`http://localhost:8080/docs`

### 计费模式控制

**Flask 版（app.py）：**
- 命令行参数：`python app.py -free`
- 环境变量：`PAY=false`

**FastAPI 版（app_fastapi.py）：**
- 启动脚本：`python start_backend.py --free`
- 环境变量：`PAY=false`

免费模式下：
- 无需注册登录
- 无需充值
- 所有功能免费使用
- 前端自动隐藏登录/充值界面

---

## 数据库结构

SQLite 数据库 `database.db` 包含以下表：

| 表名 | 用途 |
|------|------|
| `users` | 用户信息（手机号、密码、额度、推荐码） |
| `monthly_subscriptions` | 月卡订阅记录 |
| `transactions` | 交易记录（充值、消费、推荐奖励） |
| `generation_history` | 图片生成历史记录 |

---

## 更新记录

| 日期 | 变更内容 |
|------|----------|
| 2026-02-28 | 初始创建，记录项目完整结构 |
| 2026-02-28 | 添加 `-free` 免费模式支持 |
| 2026-02-28 | 修复 app_fastapi.py 重复代码问题 |
| 2026-02-28 | 创建 savedoc skill 用于文档管理 |

---

## 待完善功能

根据 `TODO.md` 和代码分析，以下功能待实现：

1. **FastAPI 版管理后台** - 目前只有 Flask 版有管理后台
2. **前端分离版管理界面** - `frontend/admin/` 目录为空
3. **支付接口集成** - 当前为模拟支付
4. **CDN 图片存储** - cdn_storage.py 已实现但未启用
5. **批量生成优化** - async_tasks.py 可进一步优化

---
