#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
诗词方言 - 朗诵功能模块
支持真人朗诵上传和AI语音合成(Qwen3 TTS)
"""

import os
import uuid
import shutil
from datetime import datetime
from typing import Optional, List, Dict, Any
from dataclasses import dataclass
from enum import Enum

from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, ForeignKey, JSON
from sqlalchemy.orm import relationship
from pydantic import BaseModel, Field

# ========== 配置 ==========
AUDIO_STORAGE_PATH = os.getenv("AUDIO_STORAGE_PATH", "./uploads/recitations")
MAX_AUDIO_SIZE = 50 * 1024 * 1024  # 50MB
ALLOWED_AUDIO_TYPES = {".mp3", ".wav", ".m4a", ".ogg", ".flac", ".aac"}

# ========== Qwen3 TTS 配置 ==========
DASHSCOPE_API_KEY = os.getenv("DASHSCOPE_API_KEY", "")

# ========== MiniMax TTS 配置 ==========
MINIMAX_API_KEY = os.getenv("MINIMAX_API_KEY", "")
MINIMAX_GROUP_ID = os.getenv("MINIMAX_GROUP_ID", "")


class RecitationType(str, Enum):
    """朗诵类型"""
    HUMAN = "human"      # 真人朗诵
    AI = "ai"            # AI合成


class VoiceGender(str, Enum):
    """音色性别"""
    MALE = "male"
    FEMALE = "female"


# ========== 可用音色列表 ==========
# Qwen3 TTS Flash (qwen3-tts-flash-2025-11-27) 支持的方言音色
AVAILABLE_VOICES = {
    # 方言音色 (qwen3-tts-flash 模型支持)
    "Li": {"name": "南京话", "gender": VoiceGender.MALE, "type": "方言", "description": "南京方言"},
    "Marcus": {"name": "陕西话", "gender": VoiceGender.MALE, "type": "方言", "description": "陕西方言"},
    "Roy": {"name": "闽南语", "gender": VoiceGender.MALE, "type": "方言", "description": "闽南方言"},
    "Peter": {"name": "天津话", "gender": VoiceGender.MALE, "type": "方言", "description": "天津方言"},
    "Eric": {"name": "四川话", "gender": VoiceGender.MALE, "type": "方言", "description": "四川方言"},
    "Rocky": {"name": "广东话", "gender": VoiceGender.MALE, "type": "方言", "description": "粤语"},
    "Dylan": {"name": "北京话", "gender": VoiceGender.MALE, "type": "方言", "description": "北京方言"},
}


# ========== MiniMax TTS 音色列表 ==========
MINIMAX_VOICES = {
    "minimax_cantonese_child": {
        "name": "童音粤语",
        "gender": VoiceGender.FEMALE,
        "type": "方言",
        "description": "MiniMax童音粤语音色"
    },
    "minimax_cantonese_female": {
        "name": "粤语女声",
        "gender": VoiceGender.FEMALE,
        "type": "方言",
        "description": "MiniMax粤语女声"
    },
    "minimax_cantonese_male": {
        "name": "粤语男声",
        "gender": VoiceGender.MALE,
        "type": "方言",
        "description": "MiniMax粤语男声"
    },
    "minimax_sichuan_female": {
        "name": "四川话女声",
        "gender": VoiceGender.FEMALE,
        "type": "方言",
        "description": "MiniMax四川话女声"
    },
    "minimax_hokkien_female": {
        "name": "闽南语女声",
        "gender": VoiceGender.FEMALE,
        "type": "方言",
        "description": "MiniMax闽南语女声"
    },
}


# ========== Pydantic Models ==========

class RecitationCreate(BaseModel):
    """创建朗诵请求"""
    poem_id: int = Field(..., description="诗作ID")
    poem_title: str = Field(..., description="诗作标题")
    poem_content: str = Field(..., description="诗作内容")
    recitation_type: RecitationType = Field(..., description="朗诵类型")
    dialect_code: Optional[str] = Field(None, description="方言代码")
    voice_name: Optional[str] = Field(None, description="AI音色名称")
    description: Optional[str] = Field(None, max_length=200, description="描述")


class RecitationResponse(BaseModel):
    """朗诵响应"""
    id: int
    poem_id: int
    poem_title: str
    recitation_type: str
    audio_url: Optional[str]
    audio_path: Optional[str]
    dialect_code: Optional[str]
    voice_name: Optional[str]
    voice_info: Optional[Dict[str, str]]
    description: Optional[str]
    user_id: int
    username: Optional[str]
    like_count: int
    is_liked: bool
    created_at: datetime

    class Config:
        from_attributes = True


class TTSRequest(BaseModel):
    """TTS语音合成请求"""
    text: str = Field(..., min_length=1, max_length=5000, description="要合成的文本")
    voice: str = Field(default="Li", description="音色名称")
    speed: float = Field(default=1.0, ge=0.5, le=2.0, description="语速")


class TTSResponse(BaseModel):
    """TTS响应"""
    success: bool
    audio_url: Optional[str] = None
    duration: Optional[float] = None
    message: str


class VoiceListResponse(BaseModel):
    """音色列表响应"""
    voices: List[Dict[str, Any]]


# ========== 朗诵服务类 ==========

class RecitationService:
    """朗诵服务"""

    def __init__(self, audio_path: str = AUDIO_STORAGE_PATH):
        self.audio_path = audio_path
        self._ensure_storage_exists()

    def _ensure_storage_exists(self):
        """确保存储目录存在"""
        os.makedirs(self.audio_path, exist_ok=True)
        os.makedirs(os.path.join(self.audio_path, "temp"), exist_ok=True)

    def generate_filename(self, poem_id: int, user_id: int, suffix: str = ".wav") -> str:
        """生成唯一的音频文件名"""
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        unique_id = str(uuid.uuid4())[:8]
        return f"poem_{poem_id}_user_{user_id}_{timestamp}_{unique_id}{suffix}"

    def save_uploaded_audio(self, file_content: bytes, poem_id: int, user_id: int) -> str:
        """保存上传的音频文件"""
        filename = self.generate_filename(poem_id, user_id, ".wav")
        filepath = os.path.join(self.audio_path, filename)

        with open(filepath, "wb") as f:
            f.write(file_content)

        return filepath

    def get_audio_url(self, filepath: str, base_url: str = "http://localhost:8000") -> str:
        """获取音频的URL"""
        filename = os.path.basename(filepath)
        return f"{base_url}/static/recitations/{filename}"

    def delete_audio_file(self, filepath: str) -> bool:
        """删除音频文件"""
        try:
            if os.path.exists(filepath):
                os.remove(filepath)
                return True
            return False
        except Exception:
            return False


# ========== Qwen3 TTS 服务 ==========

class Qwen3TTSService:
    """Qwen3 TTS语音合成服务"""

    def __init__(self, api_key: str = DASHSCOPE_API_KEY):
        self.api_key = api_key
        self.base_url = "http://localhost:8000"

    def synthesize(self, text: str, voice: str = "Li",
                   output_path: Optional[str] = None) -> Dict[str, Any]:
        """
        合成语音

        参数:
            text: 要合成的文本
            voice: 音色名称
            output_path: 输出文件路径

        返回:
            Dict包含 success, audio_url, duration, message
        """
        if not self.api_key:
            return {
                "success": False,
                "audio_url": None,
                "duration": None,
                "message": "DASHSCOPE_API_KEY 未配置"
            }

        try:
            # 设置API Key
            os.environ["DASHSCOPE_API_KEY"] = self.api_key

            # 导入dashscope
            from dashscope import MultiModalConversation
            from http import HTTPStatus

            # 调用Qwen3 TTS API
            response = MultiModalConversation.call(
                model='qwen3-tts-flash-2025-11-27',
                text=text,
                voice=voice,
                language_type="Chinese"
            )

            if response.status_code == HTTPStatus.OK:
                audio_url = response.output.audio.url

                # 下载音频文件
                import requests
                audio_response = requests.get(audio_url)
                audio_response.raise_for_status()

                # 计算时长（估算）
                duration = len(audio_response.content) / 16000  # 粗略估算

                # 保存文件
                if output_path:
                    with open(output_path, "wb") as f:
                        f.write(audio_response.content)

                    file_url = f"{self.base_url}/static/recitations/{os.path.basename(output_path)}"
                else:
                    file_url = None

                return {
                    "success": True,
                    "audio_url": file_url or audio_url,
                    "duration": duration,
                    "message": "语音合成成功"
                }
            else:
                return {
                    "success": False,
                    "audio_url": None,
                    "duration": None,
                    "message": f"语音合成失败: {response.message}"
                }

        except ImportError:
            return {
                "success": False,
                "audio_url": None,
                "duration": None,
                "message": "dashscope库未安装，请运行: pip install dashscope"
            }
        except Exception as e:
            return {
                "success": False,
                "audio_url": None,
                "duration": None,
                "message": f"语音合成错误: {str(e)}"
            }

    def get_available_voices(self) -> List[Dict[str, Any]]:
        """获取可用音色列表"""
        return [
            {
                "id": voice_id,
                "name": info["name"],
                "gender": info["gender"],
                "type": info["type"],
                "description": info["description"]
            }
            for voice_id, info in AVAILABLE_VOICES.items()
        ]


# ========== MiniMax TTS 服务 ==========

class MiniMaxTTSService:
    """MiniMax TTS语音合成服务 - 支持童音粤语等方言"""

    def __init__(self, api_key: str = MINIMAX_API_KEY, group_id: str = MINIMAX_GROUP_ID):
        self.api_key = api_key
        self.group_id = group_id
        self.base_url = "https://api.minimax.chat/v1"

    def synthesize(self, text: str, voice: str = "minimax_cantonese_child",
                   output_path: Optional[str] = None) -> Dict[str, Any]:
        """
        使用MiniMax API合成语音

        参数:
            text: 要合成的文本
            voice: 音色名称 (如 minimax_cantonese_child)
            output_path: 输出文件路径

        返回:
            Dict包含 success, audio_url, duration, message
        """
        if not self.api_key or not self.group_id:
            return {
                "success": False,
                "audio_url": None,
                "duration": None,
                "message": "MiniMax API密钥未配置 (MINIMAX_API_KEY, MINIMAX_GROUP_ID)"
            }

        try:
            import requests

            # MiniMax TTS API 端点
            url = f"{self.base_url}/audio/prompt"

            # 请求头
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json"
            }

            # 音色映射到MiniMax模型参数
            voice_model_map = {
                "minimax_cantonese_child": {
                    "model_name": "speech-01",
                    "voice_id": "child_cantonese",
                    "language": "yue"
                },
                "minimax_cantonese_female": {
                    "model_name": "speech-01",
                    "voice_id": "female_cantonese",
                    "language": "yue"
                },
                "minimax_cantonese_male": {
                    "model_name": "speech-01",
                    "voice_id": "male_cantonese",
                    "language": "yue"
                },
                "minimax_sichuan_female": {
                    "model_name": "speech-01",
                    "voice_id": "female_sichuan",
                    "language": "sichuan"
                },
                "minimax_hokkien_female": {
                    "model_name": "speech-01",
                    "voice_id": "female_hokkien",
                    "language": "hokkien"
                },
            }

            if voice not in voice_model_map:
                return {
                    "success": False,
                    "audio_url": None,
                    "duration": None,
                    "message": f"不支持的音色: {voice}"
                }

            voice_config = voice_model_map[voice]

            # 构建请求体
            payload = {
                "model_name": voice_config["model_name"],
                "input": text,
                "voice_id": voice_config["voice_id"],
                "language": voice_config["language"],
                "output_type": "audio",
                "format": "mp3"
            }

            # 调用MiniMax API
            response = requests.post(url, json=payload, headers=headers, timeout=60)

            if response.status_code == 200:
                data = response.json()

                if data.get("base_resp", {}).get("status_code") == 0:
                    # 获取音频URL
                    audio_url = data.get("audio", {}).get("audio_url")

                    if audio_url:
                        # 下载音频文件
                        audio_response = requests.get(audio_url, timeout=60)
                        audio_response.raise_for_status()

                        # 计算时长（估算）
                        duration = len(audio_response.content) / 16000

                        # 保存文件
                        if output_path:
                            with open(output_path, "wb") as f:
                                f.write(audio_response.content)

                            file_url = f"http://localhost:8000/static/recitations/{os.path.basename(output_path)}"
                        else:
                            file_url = audio_url

                        return {
                            "success": True,
                            "audio_url": file_url,
                            "duration": duration,
                            "message": "语音合成成功"
                        }
                    else:
                        return {
                            "success": False,
                            "audio_url": None,
                            "duration": None,
                            "message": "MiniMax返回数据中未包含音频URL"
                        }
                else:
                    error_msg = data.get("base_resp", {}).get("status_msg", "未知错误")
                    return {
                        "success": False,
                        "audio_url": None,
                        "duration": None,
                        "message": f"MiniMax API错误: {error_msg}"
                    }
            else:
                return {
                    "success": False,
                    "audio_url": None,
                    "duration": None,
                    "message": f"HTTP错误: {response.status_code}"
                }

        except requests.exceptions.Timeout:
            return {
                "success": False,
                "audio_url": None,
                "duration": None,
                "message": "请求超时，请稍后重试"
            }
        except Exception as e:
            return {
                "success": False,
                "audio_url": None,
                "duration": None,
                "message": f"语音合成错误: {str(e)}"
            }

    def get_available_voices(self) -> List[Dict[str, Any]]:
        """获取MiniMax可用音色列表"""
        return [
            {
                "id": voice_id,
                "name": info["name"],
                "gender": info["gender"],
                "type": info["type"],
                "description": info["description"]
            }
            for voice_id, info in MINIMAX_VOICES.items()
        ]


# ========== 评论模型 ==========
# 注意：RecitationComment 模型已在 main.py 中定义
# 这里不再重复定义，避免 Base 未定义的问题
# 如果需要评论功能，请使用 main.py 中的 RecitationComment 类

# class RecitationComment(Base):
#     """朗诵评论表"""
#     __tablename__ = "poem_recitation_comments"
#
#     id = Column(Integer, primary_key=True, index=True)
#     recitation_id = Column(Integer, ForeignKey("poem_recitations.id", ondelete="CASCADE"), nullable=False, index=True)
#     user_id = Column(Integer, nullable=False, index=True)
#     username = Column(String(100), nullable=False)
#     content = Column(Text, nullable=False)
#     created_at = Column(DateTime, default=datetime.utcnow)
#     updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
#
#     # 关系
#     recitation = relationship("Recitation", back_populates="comments")


# ========== 全局服务实例 ==========
recitation_service = RecitationService()
tts_service = Qwen3TTSService()
minimax_tts_service = MiniMaxTTSService()
