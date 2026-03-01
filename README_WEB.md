# AI 图像生成 Web 应用

基于 Flask 和 Gemini API 的图像生成 Web 应用，支持文生图和图生图功能。

## 功能特性

### 1. 文生图（Text to Image）
- 输入文本描述
- AI 自动生成对应图像
- 显示 Token 使用情况
- 支持下载生成的图像

### 2. 图生图（Image to Image）
- 上传原始图片
- 输入修改描述
- AI 基于原图生成新图像
- 支持拖拽上传
- 显示 Token 使用情况
- 支持下载生成的图像

## 快速开始

### 1. 安装依赖

```bash
pip install -r requirements.txt
```

### 2. 配置 API Key

确保 `config.py` 中的 API Key 已正确配置：

```python
API_KEY = "your-api-key-here"
BASE_URL = "http://zx2.52youxi.cc:3000"
MODEL_NAME = "gemini-3.1-flash-image-preview"
```

### 3. 启动应用

```bash
python app.py
```

应用将在 `http://localhost:5000` 启动。

### 4. 访问应用

在浏览器中打开：`http://localhost:5000`

## 项目结构

```
.
├── app.py                  # Flask 应用主文件
├── config.py              # 配置文件
├── requirements.txt       # Python 依赖
├── templates/
│   └── index.html        # 前端页面
├── static/
│   ├── css/
│   │   └── style.css     # 样式文件
│   └── js/
│       └── app.js        # 前端 JavaScript
├── uploads/              # 上传的图片（自动创建）
└── outputs/              # 生成的图片（自动创建）
```

## API 端点

### POST /api/text-to-image
文生图接口

**请求体：**
```json
{
  "prompt": "一只可爱的猫咪在花园里玩耍"
}
```

**响应：**
```json
{
  "success": true,
  "filename": "generated_20260228_123456.png",
  "url": "/outputs/generated_20260228_123456.png",
  "usage": {
    "prompt_tokens": 17,
    "generated_tokens": 1368,
    "total_tokens": 1385
  }
}
```

### POST /api/image-to-image
图生图接口

**请求体：** multipart/form-data
- `image`: 图片文件
- `prompt`: 文本描述

**响应：**
```json
{
  "success": true,
  "filename": "generated_20260228_123456.png",
  "url": "/outputs/generated_20260228_123456.png",
  "usage": {
    "prompt_tokens": 273,
    "generated_tokens": 1377,
    "total_tokens": 1650
  }
}
```

## 使用示例

### 文生图示例

1. 切换到"文生图"标签
2. 输入提示词，例如：
   - "一只可爱的猫咪在花园里玩耍，油画风格"
   - "未来城市的夜景，赛博朋克风格"
   - "一碗热气腾腾的拉面，特写镜头"
3. 点击"生成图像"按钮
4. 等待生成完成（约 3-5 秒）
5. 查看生成的图像和 Token 使用情况
6. 点击"下载图像"保存到本地

### 图生图示例

1. 切换到"图生图"标签
2. 上传一张图片（点击或拖拽）
3. 输入修改描述，例如：
   - "让这只猫戴上一顶厨师帽，背景改成厨房"
   - "将照片转换为油画风格"
   - "改成夜晚场景，添加星空"
4. 点击"生成图像"按钮
5. 等待生成完成（约 5-8 秒）
6. 查看生成的图像和 Token 使用情况
7. 点击"下载图像"保存到本地

## 配置说明

### 文件大小限制

默认最大上传文件大小为 16MB，可在 `app.py` 中修改：

```python
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB
```

### 支持的图片格式

- PNG
- JPG/JPEG
- WEBP
- GIF

### 超时设置

默认请求超时为 30 秒，可在 `config.py` 中修改：

```python
TIMEOUT = 30  # 秒
```

## 注意事项

1. **API Key 安全**：不要将 API Key 提交到公共代码仓库
2. **文件清理**：生成的图片会保存在 `outputs/` 目录，建议定期清理
3. **并发限制**：当前为同步实现，高并发场景建议使用异步或队列
4. **网络稳定性**：生成图片需要稳定的网络连接

## 故障排查

### 问题：无法启动应用

**解决方案：**
```bash
# 检查依赖是否安装
pip list | grep Flask

# 重新安装依赖
pip install -r requirements.txt
```

### 问题：生成失败，返回 401 错误

**解决方案：**
- 检查 `config.py` 中的 API Key 是否正确
- 确认 API Key 未过期

### 问题：生成失败，返回 503 错误

**解决方案：**
- 服务暂时不可用，稍后重试
- 检查网络连接
- 联系 API 提供商确认服务状态

### 问题：上传图片后无反应

**解决方案：**
- 检查图片格式是否支持
- 确认图片大小不超过 16MB
- 查看浏览器控制台是否有错误信息

## 性能优化建议

### 1. 添加连接池（提升 20-30% 性能）

在 `app.py` 中添加：

```python
from requests.adapters import HTTPAdapter

session = requests.Session()
adapter = HTTPAdapter(pool_connections=10, pool_maxsize=20)
session.mount('http://', adapter)
session.mount('https://', adapter)

# 在请求中使用 session 替代 requests
response = session.post(...)
```

### 2. 添加缓存

使用 Redis 缓存相同提示词的结果：

```python
import redis
cache = redis.Redis(host='localhost', port=6379)
```

### 3. 异步处理

使用 Celery 进行异步任务处理，提升用户体验。

## 技术栈

- **后端**：Flask 3.0+
- **前端**：原生 HTML/CSS/JavaScript
- **图像处理**：Pillow
- **HTTP 请求**：requests
- **API**：Gemini 3.1 Flash Image Preview

## 许可证

MIT License

## 联系方式

如有问题或建议，请提交 Issue。
