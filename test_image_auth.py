#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
测试图生图的不同认证方式
"""

import requests
import base64
import json
import sys
import os
from PIL import Image

if sys.platform == 'win32':
    os.system('chcp 65001 > nul')
    sys.stdout.reconfigure(encoding='utf-8')

import config


def load_small_test_image():
    """加载一个小的测试图片"""
    # 使用现有的图片
    with open("cat.png", 'rb') as f:
        image_data = f.read()

    # 压缩图片以减小大小
    img = Image.open("cat.png")
    img.thumbnail((512, 512))  # 缩小到 512x512

    import io
    buffer = io.BytesIO()
    img.save(buffer, format='PNG')
    image_data = buffer.getvalue()

    base64_data = base64.b64encode(image_data).decode('utf-8')
    print(f"测试图片大小: {len(image_data)} 字节, base64: {len(base64_data)} 字符")
    return base64_data


def test_with_x_goog_api_key(image_base64):
    """测试 x-goog-api-key 认证"""
    print("\n" + "="*60)
    print("测试 1: x-goog-api-key 认证")
    print("="*60)

    headers = {
        "x-goog-api-key": config.API_KEY,
        "Content-Type": "application/json"
    }

    payload = {
        "contents": [{
            "parts": [
                {"text": "Add a hat to this cat"},
                {
                    "inline_data": {
                        "mime_type": "image/png",
                        "data": image_base64
                    }
                }
            ]
        }]
    }

    try:
        response = requests.post(config.ENDPOINT, headers=headers, json=payload, timeout=30)
        print(f"状态码: {response.status_code}")
        print(f"响应: {response.text[:500]}")
    except Exception as e:
        print(f"错误: {e}")


def test_with_bearer_token(image_base64):
    """测试 Bearer Token 认证"""
    print("\n" + "="*60)
    print("测试 2: Bearer Token 认证")
    print("="*60)

    headers = {
        "Authorization": f"Bearer {config.API_KEY}",
        "Content-Type": "application/json"
    }

    payload = {
        "contents": [{
            "parts": [
                {"text": "Add a hat to this cat"},
                {
                    "inline_data": {
                        "mime_type": "image/png",
                        "data": image_base64
                    }
                }
            ]
        }]
    }

    try:
        response = requests.post(config.ENDPOINT, headers=headers, json=payload, timeout=30)
        print(f"状态码: {response.status_code}")
        print(f"响应: {response.text[:500]}")
    except Exception as e:
        print(f"错误: {e}")


def test_with_query_param(image_base64):
    """测试 URL 参数认证"""
    print("\n" + "="*60)
    print("测试 3: URL 参数认证")
    print("="*60)

    headers = {
        "Content-Type": "application/json"
    }

    payload = {
        "contents": [{
            "parts": [
                {"text": "Add a hat to this cat"},
                {
                    "inline_data": {
                        "mime_type": "image/png",
                        "data": image_base64
                    }
                }
            ]
        }]
    }

    url = f"{config.ENDPOINT}?key={config.API_KEY}"

    try:
        response = requests.post(url, headers=headers, json=payload, timeout=30)
        print(f"状态码: {response.status_code}")
        print(f"响应: {response.text[:500]}")
    except Exception as e:
        print(f"错误: {e}")


def main():
    print("开始测试图生图的不同认证方式...")

    # 加载测试图片
    image_base64 = load_small_test_image()

    # 测试不同认证方式
    test_with_x_goog_api_key(image_base64)
    test_with_bearer_token(image_base64)
    test_with_query_param(image_base64)

    print("\n" + "="*60)
    print("测试完成")
    print("="*60)


if __name__ == "__main__":
    main()
