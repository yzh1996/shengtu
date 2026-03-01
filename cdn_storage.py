#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
CDN 存储服务
支持阿里云 OSS、腾讯云 COS、七牛云
"""

import os
from datetime import datetime
import cdn_config


class CDNStorage:
    """CDN 存储基类"""

    def upload(self, file_data, filename):
        """上传文件"""
        raise NotImplementedError

    def get_url(self, filename):
        """获取文件 URL"""
        raise NotImplementedError


class LocalStorage(CDNStorage):
    """本地存储（默认）"""

    def __init__(self, output_folder):
        self.output_folder = output_folder

    def upload(self, file_data, filename):
        """保存到本地"""
        filepath = os.path.join(self.output_folder, filename)
        with open(filepath, 'wb') as f:
            f.write(file_data)
        return filename

    def get_url(self, filename):
        """返回本地 URL"""
        return f'/outputs/{filename}'


class AliyunOSSStorage(CDNStorage):
    """阿里云 OSS 存储"""

    def __init__(self):
        try:
            import oss2
            self.oss2 = oss2
            auth = oss2.Auth(
                cdn_config.OSS_ACCESS_KEY_ID,
                cdn_config.OSS_ACCESS_KEY_SECRET
            )
            self.bucket = oss2.Bucket(
                auth,
                cdn_config.OSS_ENDPOINT,
                cdn_config.OSS_BUCKET_NAME
            )
        except ImportError:
            raise Exception("请安装 oss2: pip install oss2")

    def upload(self, file_data, filename):
        """上传到 OSS"""
        # 添加日期前缀，方便管理
        date_prefix = datetime.now().strftime("%Y%m%d")
        object_name = f"images/{date_prefix}/{filename}"

        self.bucket.put_object(object_name, file_data)
        return object_name

    def get_url(self, filename):
        """返回 CDN URL"""
        return f"{cdn_config.OSS_CDN_DOMAIN}/{filename}"


class TencentCOSStorage(CDNStorage):
    """腾讯云 COS 存储"""

    def __init__(self):
        try:
            from qcloud_cos import CosConfig, CosS3Client
            config = CosConfig(
                Region=cdn_config.COS_REGION,
                SecretId=cdn_config.COS_SECRET_ID,
                SecretKey=cdn_config.COS_SECRET_KEY
            )
            self.client = CosS3Client(config)
            self.bucket = cdn_config.COS_BUCKET
        except ImportError:
            raise Exception("请安装 cos-python-sdk-v5: pip install cos-python-sdk-v5")

    def upload(self, file_data, filename):
        """上传到 COS"""
        date_prefix = datetime.now().strftime("%Y%m%d")
        object_name = f"images/{date_prefix}/{filename}"

        self.client.put_object(
            Bucket=self.bucket,
            Body=file_data,
            Key=object_name
        )
        return object_name

    def get_url(self, filename):
        """返回 CDN URL"""
        return f"{cdn_config.COS_CDN_DOMAIN}/{filename}"


class QiniuStorage(CDNStorage):
    """七牛云存储"""

    def __init__(self):
        try:
            from qiniu import Auth, put_data
            self.auth = Auth(
                cdn_config.QINIU_ACCESS_KEY,
                cdn_config.QINIU_SECRET_KEY
            )
            self.bucket_name = cdn_config.QINIU_BUCKET_NAME
            self.put_data = put_data
        except ImportError:
            raise Exception("请安装 qiniu: pip install qiniu")

    def upload(self, file_data, filename):
        """上传到七牛云"""
        date_prefix = datetime.now().strftime("%Y%m%d")
        object_name = f"images/{date_prefix}/{filename}"

        token = self.auth.upload_token(self.bucket_name, object_name)
        ret, info = self.put_data(token, object_name, file_data)

        if info.status_code != 200:
            raise Exception(f"上传失败: {info}")

        return object_name

    def get_url(self, filename):
        """返回 CDN URL"""
        return f"{cdn_config.QINIU_CDN_DOMAIN}/{filename}"


def get_storage(output_folder='outputs'):
    """
    获取存储实例

    根据配置返回对应的存储服务
    """
    if not cdn_config.CDN_ENABLED:
        return LocalStorage(output_folder)

    # 根据配置选择 CDN 服务
    # 优先级：阿里云 OSS > 腾讯云 COS > 七牛云
    if cdn_config.OSS_ACCESS_KEY_ID and cdn_config.OSS_ACCESS_KEY_ID != 'your_access_key_id':
        print("使用阿里云 OSS 存储")
        return AliyunOSSStorage()
    elif cdn_config.COS_SECRET_ID and cdn_config.COS_SECRET_ID != 'your_secret_id':
        print("使用腾讯云 COS 存储")
        return TencentCOSStorage()
    elif cdn_config.QINIU_ACCESS_KEY and cdn_config.QINIU_ACCESS_KEY != 'your_access_key':
        print("使用七牛云存储")
        return QiniuStorage()
    else:
        print("CDN 未配置，使用本地存储")
        return LocalStorage(output_folder)


# 使用示例
if __name__ == '__main__':
    # 测试本地存储
    storage = LocalStorage('outputs')
    filename = storage.upload(b'test data', 'test.txt')
    url = storage.get_url(filename)
    print(f"本地存储 URL: {url}")

    # 测试 OSS（需要配置）
    # storage = AliyunOSSStorage()
    # filename = storage.upload(b'test data', 'test.txt')
    # url = storage.get_url(filename)
    # print(f"OSS URL: {url}")
