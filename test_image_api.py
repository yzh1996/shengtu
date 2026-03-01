#!/usr/bin/env python3
"""
图生图 API 测试脚本
用于测试第三方 Gemini 兼容 API 的图像生成功能
"""

import argparse
import base64
import json
import sys
from pathlib import Path
from typing import Tuple, Optional

import requests
from PIL import Image

import config


def load_image_as_base64(image_path: str) -> Tuple[str, str]:
    """
    加载图片并转换为 base64 编码

    Args:
        image_path: 图片文件路径

    Returns:
        (base64_data, mime_type): base64 编码的图片数据和 MIME 类型
    """
    try:
        # 验证文件存在
        path = Path(image_path)
        if not path.exists():
            raise FileNotFoundError(f"图片文件不存在: {image_path}")

        # 使用 Pillow 打开图片以验证格式
        img = Image.open(path)
        img_format = img.format.lower()

        # 确定 MIME 类型
        mime_types = {
            'jpeg': 'image/jpeg',
            'jpg': 'image/jpeg',
            'png': 'image/png',
            'webp': 'image/webp',
            'gif': 'image/gif'
        }
        mime_type = mime_types.get(img_format, 'image/jpeg')

        # 读取并编码图片
        with open(path, 'rb') as f:
            image_data = f.read()

        base64_data = base64.b64encode(image_data).decode('utf-8')

        print(f"✓ 图片加载成功: {image_path}")
        print(f"  格式: {img_format.upper()}, 大小: {len(image_data)} 字节")

        return base64_data, mime_type

    except Exception as e:
        print(f"✗ 图片加载失败: {e}")
        sys.exit(1)


def create_request_payload(text_prompt: str, image_base64: str, mime_type: str) -> dict:
    """
    创建 API 请求负载

    Args:
        text_prompt: 文本提示
        image_base64: base64 编码的图片
        mime_type: 图片 MIME 类型

    Returns:
        请求负载字典
    """
    payload = {
        "contents": [{
            "parts": [
                {"text": text_prompt},
                {
                    "inline_data": {
                        "mime_type": mime_type,
                        "data": image_base64
                    }
                }
            ]
        }]
    }
    return payload


def call_image_api(payload: dict) -> requests.Response:
    """
    调用图像生成 API

    Args:
        payload: 请求负载

    Returns:
        API 响应对象
    """
    headers = {
        "Authorization": f"Bearer {config.API_KEY}",
        "Content-Type": "application/json"
    }

    print(f"\n→ 发送请求到: {config.ENDPOINT}")
    print(f"  认证方式: Bearer Token")

    try:
        response = requests.post(
            config.ENDPOINT,
            headers=headers,
            json=payload,
            timeout=config.TIMEOUT
        )
        return response

    except requests.exceptions.Timeout:
        print(f"✗ 请求超时 (>{config.TIMEOUT}秒)")
        sys.exit(1)
    except requests.exceptions.ConnectionError as e:
        print(f"✗ 连接错误: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"✗ 请求失败: {e}")
        sys.exit(1)


def parse_response(response: requests.Response) -> None:
    """
    解析并显示 API 响应

    Args:
        response: API 响应对象
    """
    print(f"\n← API 响应状态: {response.status_code}")

    # 处理不同的状态码
    if response.status_code == 200:
        print("✓ 请求成功!")

        try:
            data = response.json()
            print("\n响应数据:")
            print(json.dumps(data, indent=2, ensure_ascii=False))

            # 尝试提取生成的内容
            if "candidates" in data:
                print("\n生成的内容:")
                for i, candidate in enumerate(data["candidates"]):
                    print(f"\n候选 {i+1}:")
                    if "content" in candidate:
                        content = candidate["content"]
                        if "parts" in content:
                            for part in content["parts"]:
                                if "text" in part:
                                    print(f"  文本: {part['text']}")
                                if "inline_data" in part:
                                    print(f"  图片数据: [base64 编码, {len(part['inline_data'].get('data', ''))} 字符]")

        except json.JSONDecodeError:
            print("✗ 响应不是有效的 JSON 格式")
            print(f"原始响应: {response.text[:500]}")

    elif response.status_code == 401:
        print("✗ 认证失败 (401 Unauthorized)")
        print("  可能原因:")
        print("  - API key 无效")
        print("  - 认证方式不正确")
        print(f"\n响应内容: {response.text}")

    elif response.status_code == 404:
        print("✗ 端点不存在 (404 Not Found)")
        print("  可能原因:")
        print("  - API 端点路径错误")
        print("  - 模型名称不正确")
        print(f"\n响应内容: {response.text}")

    elif response.status_code == 400:
        print("✗ 请求格式错误 (400 Bad Request)")
        print(f"\n响应内容: {response.text}")

    elif response.status_code >= 500:
        print(f"✗ 服务器错误 ({response.status_code})")
        print(f"\n响应内容: {response.text}")

    else:
        print(f"✗ 未知错误 ({response.status_code})")
        print(f"\n响应内容: {response.text}")


def main():
    """主函数"""
    parser = argparse.ArgumentParser(
        description="测试图生图 API",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
示例:
  python test_image_api.py --image photo.jpg --prompt "将这张照片转换为油画风格"
  python test_image_api.py -i cat.png -p "让猫咪戴上帽子"
        """
    )

    parser.add_argument(
        '-i', '--image',
        required=True,
        help='输入图片路径'
    )

    parser.add_argument(
        '-p', '--prompt',
        required=True,
        help='文本提示，描述想要的图片效果'
    )

    args = parser.parse_args()

    print("=" * 60)
    print("图生图 API 测试")
    print("=" * 60)

    # 1. 加载图片
    image_base64, mime_type = load_image_as_base64(args.image)

    # 2. 创建请求
    print(f"\n✓ 文本提示: {args.prompt}")
    payload = create_request_payload(args.prompt, image_base64, mime_type)

    # 3. 调用 API
    response = call_image_api(payload)

    # 4. 解析响应
    parse_response(response)

    print("\n" + "=" * 60)


if __name__ == "__main__":
    main()
