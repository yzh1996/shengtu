#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
后端启动脚本（跨平台）
使用 Uvicorn 启动 FastAPI 应用
"""

import os
import sys
import subprocess
import argparse

# 添加项目根目录到 path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import config

def main():
    # 解析命令行参数
    parser = argparse.ArgumentParser(description='启动后端服务')
    parser.add_argument('--port', type=int, default=config.BACKEND_PORT, help=f'后端端口号 (默认: {config.BACKEND_PORT})')
    parser.add_argument('--host', type=str, default=config.HOST, help=f'监听地址 (默认: {config.HOST})')
    parser.add_argument('--no-reload', action='store_true', help='禁用热重载')
    parser.add_argument('--free', action='store_true', help='免费模式（关闭计费）')
    args = parser.parse_args()

    print("=" * 60)
    print("  AI 图像生成 - 后端服务")
    print("=" * 60)
    print()

    # 设置计费模式
    if args.free:
        print("启动模式: 免费模式（计费已关闭）")
        os.environ['PAY'] = 'false'
    else:
        # 交互式选择计费模式
        print("选择启动模式:")
        print("1. 开启计费模式 (默认)")
        print("2. 关闭计费模式 (免费使用)")
        print()

        choice = input("请输入选项 (1 或 2，直接回车默认为 1): ").strip()

        if choice == "2":
            print("\n正在以免费模式启动...")
            os.environ['PAY'] = 'false'
        else:
            print("\n正在以计费模式启动...")
            os.environ['PAY'] = 'true'

    print()
    print(f"后端服务地址: http://localhost:{args.port}")
    print(f"API 文档: http://localhost:{args.port}/docs")
    print("按 Ctrl+C 停止服务器")
    print()
    print("=" * 60)
    print()

    # 构建启动命令
    cmd = [
        sys.executable, "-m", "uvicorn",
        "app_fastapi:app",
        "--host", args.host,
        "--port", str(args.port)
    ]

    # 添加热重载选项
    if not args.no_reload:
        cmd.append("--reload")

    # 启动 Uvicorn
    try:
        subprocess.run(cmd)
    except KeyboardInterrupt:
        print("\n\n服务器已停止")
    except Exception as e:
        print(f"\n错误: {e}")
        print("\n请确保已安装 FastAPI 和 Uvicorn:")
        print("pip install fastapi uvicorn python-multipart")

if __name__ == "__main__":
    main()
