#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
诗词方言 - 后端 API 服务

FastAPI + SQLAlchemy + MySQL
"""

from fastapi import FastAPI, HTTPException, Depends, status, Request, UploadFile, File, Form, Query, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.staticfiles import StaticFiles
from starlette.routing import Route
from pydantic import BaseModel, EmailStr, Field, validator
from typing import List, Optional, Union
from datetime import datetime, timedelta
from jose import jwt, JWTError
import bcrypt
from sqlalchemy import create_engine, text, Column, Integer, String, Text, DateTime, Boolean, ForeignKey, JSON
from sqlalchemy.orm import sessionmaker, Session, relationship
import re
import os
from dotenv import load_dotenv

# 加载 .env 文件
load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

from functools import lru_cache
import uuid
import shutil

# ========== 配置 ==========
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "mysql+pymysql://root:@localhost:3306/shicitangshi"
)
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your-secret-key-change-in-production-2024")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7天

# ========== 数据库 ==========
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "mysql+pymysql://root:@localhost:3306/shicitangshi"
)

print(f"[DEBUG] DATABASE_URL = {DATABASE_URL}")

# 测试数据库连接
DATABASE_AVAILABLE = False
print("[DEBUG] 开始测试数据库连接...")
try:
    engine = create_engine(DATABASE_URL, echo=False, pool_pre_ping=True)
    # 显式测试连接
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    DATABASE_AVAILABLE = True
    print(f"✓ MySQL数据库连接成功: {DATABASE_URL}")
    print(f"[DEBUG] DATABASE_AVAILABLE = {DATABASE_AVAILABLE}")
except Exception as e:
    print(f"✗ MySQL数据库连接失败: {e}")
    print("将回退到SQLite数据库...")
    engine = create_engine("sqlite:///./shicitangshi.db", echo=False)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    print(f"[DEBUG] DATABASE_AVAILABLE = {DATABASE_AVAILABLE}")

# 导入RBAC模型（在Base定义之后，从rbac.py获取Base）
from rbac import (
    Base, Role, Menu, role_menus, user_roles,
    SystemRole, RBACService,
    RoleCreate, RoleUpdate, RoleResponse, AssignRoleRequest,
    MenuCreate, MenuUpdate,
    require_role
)

# ========== 密码加密 ==========
# 使用直接 bcrypt 库，避免 passlib 兼容性问题
def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(
        plain_password.encode('utf-8'),
        hashed_password.encode('utf-8')
    )

def get_password_hash(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

# ========== Pydantic Models ==========
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict

class TokenData(BaseModel):
    user_id: Optional[int] = None
    email: Optional[str] = None

class UserCreate(BaseModel):
    username: str = Field(..., min_length=2, max_length=50, description="用户名")
    email: EmailStr = Field(..., description="邮箱地址")
    password: str = Field(..., min_length=6, max_length=100, description="密码")
    confirm_password: str = Field(..., description="确认密码")

    @validator('username')
    def validate_username(cls, v):
        if not re.match(r'^[\u4e00-\u9fa5a-zA-Z0-9_]+$', v):
            raise ValueError('用户名只能包含中文、英文字母、数字和下划线')
        return v

    @validator('password')
    def validate_password(cls, v):
        if not re.match(r'^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$', v):
            raise ValueError('密码必须包含大小写字母和数字，且长度不少于6位')
        return v

    @validator('confirm_password')
    def passwords_match(cls, v, values):
        if 'password' in values and v != values['password']:
            raise ValueError('两次密码不一致')
        return v

class UserLogin(BaseModel):
    email: EmailStr = Field(..., description="邮箱地址")
    password: str = Field(..., description="密码")

class UserUpdate(BaseModel):
    nickname: Optional[str] = Field(None, max_length=50)
    bio: Optional[str] = Field(None, max_length=500)
    region: Optional[str] = Field(None, max_length=100)
    native_dialect: Optional[str] = Field(None, max_length=50)
    avatar_url: Optional[str] = None

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    nickname: Optional[str]
    bio: Optional[str]
    region: Optional[str]
    native_dialect: Optional[str]
    avatar_url: Optional[str]
    created_at: datetime
    last_login: Optional[datetime]
    is_active: bool

    class Config:
        from_attributes = True

class PasswordChange(BaseModel):
    old_password: str
    new_password: str = Field(..., min_length=6, max_length=100)

class EmailVerify(BaseModel):
    email: EmailStr
    code: str = Field(..., min_length=4, max_length=6)

# ========== 数据库模型 ==========
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    nickname = Column(String(50), nullable=True)
    bio = Column(Text, nullable=True)
    region = Column(String(100), nullable=True)
    native_dialect = Column(String(50), nullable=True)
    avatar_url = Column(String(500), nullable=True)
    is_active = Column(Boolean, default=True)
    is_superuser = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login = Column(DateTime, nullable=True)

    # 关系
    cards = relationship("GeneratedCard", back_populates="user")
    favorites = relationship("Favorite", back_populates="user")
    roles = relationship("Role", secondary=user_roles, backref="users")

    def verify_password(self, plain_password: str) -> bool:
        return verify_password(plain_password, self.hashed_password)

    def get_password_hash(self, password: str) -> str:
        return get_password_hash(password)

    def get_role_names(self) -> List[str]:
        """获取用户角色名称列表"""
        return [role.name for role in self.roles]

    def has_permission(self, permission: str) -> bool:
        """检查用户是否拥有指定权限"""
        for role in self.roles:
            if role.name == SystemRole.SUPER_ADMIN.value:
                return True
            for perm in role.permissions:
                if perm.name == permission:
                    return True
        return False

    def has_role(self, role_name: str) -> bool:
        """检查用户是否拥有指定角色"""
        return role_name in [role.name for role in self.roles]

class GeneratedCard(Base):
    __tablename__ = "generated_cards"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    poem_id = Column(Integer, nullable=False)
    dialect_code = Column(String(50), nullable=False)
    style = Column(String(50), nullable=False)
    template_data = Column(JSON, nullable=True)  # 模板数据
    image_url = Column(String(500), nullable=True)
    audio_url = Column(String(500), nullable=True)
    is_ai_audio = Column(Boolean, default=False)
    share_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="cards")

class Favorite(Base):
    __tablename__ = "favorites"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    poem_id = Column(Integer, nullable=False)
    dialect_code = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="favorites")


class Recitation(Base):
    """朗诵音频表"""
    __tablename__ = "recitations"

    id = Column(Integer, primary_key=True, index=True)
    poem_id = Column(Integer, nullable=False, index=True)
    poem_title = Column(String(200), nullable=False)
    recitation_type = Column(String(20), nullable=False)  # 'human' 或 'ai'
    audio_url = Column(String(500), nullable=True)
    audio_path = Column(String(500), nullable=True)
    dialect_code = Column(String(50), nullable=True)
    voice_name = Column(String(50), nullable=True)  # AI音色名称
    voice_info = Column(JSON, nullable=True)  # 音色详细信息
    description = Column(String(200), nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    like_count = Column(Integer, default=0)
    is_public = Column(Boolean, default=True)
    # 系统音频字段
    is_system_audio = Column(Boolean, default=False, comment="是否系统音频(升级后为True)")
    promoted_from_reader = Column(Boolean, default=False, comment="是否由读者音频升级")
    quality_score = Column(Integer, default=0, comment="质量评分(用于优秀作品筛选,0-100)")
    approved_by = Column(Integer, ForeignKey("users.id"), nullable=True, comment="审核人ID")
    approved_at = Column(DateTime, nullable=True, comment="审核时间")
    duration = Column(Integer, nullable=True)  # 音频时长(秒)
    file_size = Column(Integer, nullable=True)  # 文件大小(字节)
    # 方言位置（读者朗诵时填写）
    dialect_province = Column(String(50), nullable=True, comment="方言所属省份")
    dialect_city = Column(String(50), nullable=True, comment="方言所属城市")
    dialect_address = Column(String(200), nullable=True, comment="方言具体地址")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", foreign_keys=[user_id])
    approver = relationship("User", foreign_keys=[approved_by])


class RecitationLike(Base):
    """朗诵点赞表"""
    __tablename__ = "recitation_likes"

    id = Column(Integer, primary_key=True, index=True)
    recitation_id = Column(Integer, ForeignKey("recitations.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # 复合唯一索引
    __table_args__ = (
        {"mysql_engine": "InnoDB"},
    )


class RecitationComment(Base):
    """朗诵评论表"""
    __tablename__ = "poem_recitation_comments"

    id = Column(Integer, primary_key=True, index=True)
    recitation_id = Column(Integer, ForeignKey("recitations.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(Integer, nullable=False, index=True)
    username = Column(String(100), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


# ========== 方言属性数据库模型 ==========

class DialectGroup(Base):
    """方言大类表"""
    __tablename__ = "dialect_groups"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, nullable=False, index=True)  # 方言大类代码
    name = Column(String(50), nullable=False)  # 方言大类名称
    color = Column(String(20), default="#667eea")  # 展示颜色
    region = Column(String(200), nullable=True)  # 分布区域描述
    description = Column(Text, nullable=True)  # 详细描述
    population_ratio = Column(String(20), nullable=True)  # 人口占比
    sort_order = Column(Integer, default=0)  # 排序
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关系
    dialects = relationship("Dialect", back_populates="group", cascade="all, delete-orphan")


class Dialect(Base):
    """方言小类/具体方言表"""
    __tablename__ = "dialects"

    id = Column(Integer, primary_key=True, index=True)
    group_id = Column(Integer, ForeignKey("dialect_groups.id"), nullable=False, index=True)
    code = Column(String(50), nullable=False, index=True)  # 方言代码
    name = Column(String(50), nullable=False)  # 方言名称
    sub_name = Column(String(100), nullable=True)  # 子名称/别名
    color = Column(String(20), default="#4CAF50")  # 展示颜色
    province = Column(String(50), nullable=True)  # 主要省份
    city = Column(String(100), nullable=True)  # 主要城市（逗号分隔）
    features = Column(Text, nullable=True)  # 发音特点
    vocabulary_sample = Column(Text, nullable=True)  # 词汇示例（JSON数组）
    pronunciation_tips = Column(Text, nullable=True)  # 发音技巧
    example_sentence = Column(Text, nullable=True)  # 示例句子
    audio_demo_url = Column(String(500), nullable=True)  # 示范音频URL
    sort_order = Column(Integer, default=0)  # 排序
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关系
    group = relationship("DialectGroup", back_populates="dialects")

    __table_args__ = (
        {"mysql_engine": "InnoDB"},
    )


class Poet(Base):
    """诗人表"""
    __tablename__ = "poets"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), nullable=False, index=True)
    alias = Column(String(100), nullable=True)  # 字/号/别名
    dynasty = Column(String(20), nullable=False, index=True)  # 朝代
    region = Column(String(100), nullable=True)  # 籍贯
    bio = Column(Text, nullable=True)  # 简介
    style = Column(String(200), nullable=True)  # 诗风
    poem_count = Column(Integer, default=0)  # 作品数量
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关系
    poems = relationship("Poem", back_populates="author_rel", foreign_keys="Poem.author_id")


class Poem(Base):
    """诗词表"""
    __tablename__ = "poems"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False, index=True)
    author_id = Column(Integer, ForeignKey("poets.id"), nullable=False, index=True)
    author_name = Column(String(50), nullable=True)  # 冗余存储作者名，方便查询
    dynasty = Column(String(20), nullable=False, index=True)  # 朝代
    genre = Column(String(50), nullable=False, index=True)  # 题材
    content = Column(Text, nullable=False)  # 正文
    background = Column(Text, nullable=True)  # 创作背景
    appreciation = Column(Text, nullable=True)  # 鉴赏
    tags = Column(JSON, nullable=True)  # 标签列表
    audio_url = Column(String(500), nullable=True)  # 朗诵音频URL
    view_count = Column(Integer, default=0)  # 浏览次数
    is_featured = Column(Boolean, default=False)  # 是否精选
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    # 写作地点（省市必填）
    province = Column(String(50), nullable=True, index=True)
    city = Column(String(50), nullable=True)
    location_detail = Column(String(200), nullable=True)

    # 关系
    author_rel = relationship("Poet", back_populates="poems")

# ========== FastAPI App ==========
app = FastAPI(
    title="诗词方言 API",
    description="连接千年诗韵与地方乡音",
    version="1.0.0",
)

# CORS 配置
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ========== 依赖注入 ==========
def get_db():
    if not DATABASE_AVAILABLE:
        yield None
        return
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="无效的认证凭据",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id_str = payload.get("sub")
        if user_id_str is None:
            raise credentials_exception
        user_id = int(user_id_str)  # 转换为整数
        token_data = TokenData(user_id=user_id)
    except JWTError:
        raise credentials_exception

    if not DATABASE_AVAILABLE:
        # 返回模拟用户用于测试
        return {"id": 1, "username": "test_user", "email": "test@example.com", "is_active": True}

    user = db.query(User).filter(User.id == token_data.user_id).first()
    if user is None:
        raise credentials_exception
    return user

async def get_current_user_optional(
    token: Optional[str] = Query(None, description="认证令牌（可选）"),
    db: Session = Depends(get_db)
):
    """
    可选认证 - 如果提供了有效token则返回用户，否则返回None
    用于不需要强制登录但支持登录用户获取更多信息的公开接口
    """
    if token is None:
        return None

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id_str = payload.get("sub")
        if user_id_str is None:
            return None
        user_id = int(user_id_str)
    except (JWTError, ValueError, TypeError):
        return None

    if not DATABASE_AVAILABLE:
        return {"id": 1, "username": "test_user", "email": "test@example.com", "is_active": True}

    user = db.query(User).filter(User.id == user_id).first()
    return user

async def get_current_active_user(current_user = Depends(get_current_user)):
    if not isinstance(current_user, dict) and not current_user.is_active:
        raise HTTPException(status_code=400, detail="用户已被禁用")
    return current_user

async def require_superadmin(current_user = Depends(get_current_active_user)):
    """超级管理员权限验证"""
    # 检查 is_superuser 字段
    is_superuser = current_user.get("is_superuser") if isinstance(current_user, dict) else current_user.is_superuser
    if is_superuser:
        return current_user

    # 检查 RBAC 超级管理员角色
    db = SessionLocal()
    try:
        user_id = current_user.id if isinstance(current_user, dict) else current_user.id
        # 直接查询 user_roles 关联表
        from rbac import Role, user_roles as user_roles_table, SystemRole
        result = db.execute(
            user_roles_table.select().where(user_roles_table.c.user_id == user_id)
        ).fetchall()
        role_ids = [row.role_id for row in result]

        if not role_ids:
            raise HTTPException(status_code=403, detail="需要超级管理员权限")

        roles = db.query(Role).filter(Role.id.in_(role_ids), Role.is_active == True).all()
        role_names = {r.name for r in roles}

        if SystemRole.SUPER_ADMIN.value in role_names:
            return current_user

        raise HTTPException(status_code=403, detail="需要超级管理员权限")
    finally:
        db.close()

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# ========== API 端点 ==========

@app.get("/")
async def root():
    return {"message": "诗词方言 API 服务", "version": "1.0.0", "database": "connected" if DATABASE_AVAILABLE else "memory"}

@app.get("/api/v1/dialects")
async def get_dialects():
    """获取方言列表（按大类分组）"""
    if not DATABASE_AVAILABLE:
        # 内存模式下的默认数据（按大类分组）
        dialects = [
            {
                "group_name": "官话方言",
                "dialects": [
                    {"code": "mandarin", "name": "普通话", "region": "全国", "color": "#4CAF50"},
                    {"code": "beijing", "name": "北京话", "region": "北京", "color": "#4CAF50"},
                    {"code": "northeast", "name": "东北话", "region": "辽宁/吉林/黑龙江", "color": "#795548"},
                    {"code": "sichuan", "name": "四川话", "region": "四川/重庆", "color": "#E91E63"},
                    {"code": "shandong", "name": "山东话", "region": "山东", "color": "#607D8B"},
                    {"code": "tianjin", "name": "天津话", "region": "天津", "color": "#3F51B5"},
                ]
            },
            {
                "group_name": "粤语",
                "dialects": [
                    {"code": "cantonese", "name": "粤语", "region": "广东/广西", "color": "#FF9800"},
                    {"code": "guangzhou", "name": "广州话", "region": "广州", "color": "#FF9800"},
                    {"code": "hongkong", "name": "香港话", "region": "香港", "color": "#FF5722"},
                ]
            },
            {
                "group_name": "闽南语",
                "dialects": [
                    {"code": "minnan", "name": "闽南语", "region": "福建/台湾", "color": "#9C27B0"},
                    {"code": "xiamen", "name": "厦门话", "region": "厦门", "color": "#9C27B0"},
                    {"code": "taiwan", "name": "台湾话", "region": "台湾", "color": "#673AB7"},
                ]
            },
            {
                "group_name": "吴语",
                "dialects": [
                    {"code": "wu", "name": "吴语", "region": "江浙沪", "color": "#2196F3"},
                    {"code": "shanghai", "name": "上海话", "region": "上海", "color": "#00BCD4"},
                    {"code": "hangzhou", "name": "杭州话", "region": "杭州", "color": "#26C6DA"},
                ]
            },
        ]
        return {"code": 0, "data": dialects}

    db = SessionLocal()
    try:
        # 获取所有大类
        groups = db.query(DialectGroup).filter(DialectGroup.is_active == True).order_by(DialectGroup.sort_order).all()

        data = []
        for g in groups:
            # 获取该大类下的所有方言
            dialects = db.query(Dialect).filter(
                Dialect.group_id == g.id,
                Dialect.is_active == True
            ).order_by(Dialect.sort_order).all()

            dialect_list = []
            for d in dialects:
                dialect_list.append({
                    "code": d.code,
                    "name": d.name,
                    "region": d.province or "",
                    "color": d.color or g.color or "#8B0000"
                })

            if dialect_list:
                data.append({
                    "group_name": g.name,
                    "group_code": g.code,
                    "group_color": g.color,
                    "dialects": dialect_list
                })

        return {"code": 0, "data": data}
    finally:
        db.close()


@app.get("/api/v1/dialects/flat")
async def get_dialects_flat():
    """获取扁平化的方言列表（下拉选择用）"""
    if not DATABASE_AVAILABLE:
        dialects = [
            {"code": "mandarin", "name": "普通话"},
            {"code": "cantonese", "name": "粤语"},
            {"code": "wu", "name": "吴语"},
            {"code": "minnan", "name": "闽南语"},
            {"code": "sichuan", "name": "四川话"},
            {"code": "dongbei", "name": "东北话"},
            {"code": "shanghai", "name": "上海话"},
            {"code": "shandong", "name": "山东话"},
            {"code": "tianjin", "name": "天津话"},
        ]
        return {"code": 0, "data": dialects}

    db = SessionLocal()
    try:
        dialects = db.query(Dialect).filter(
            Dialect.group_id.isnot(None),
            Dialect.is_active == True
        ).order_by(Dialect.sort_order).all()

        data = [{"code": d.code, "name": d.name} for d in dialects]
        return {"code": 0, "data": data}
    finally:
        db.close()

# ========== 认证端点 ==========
@app.post("/api/v1/auth/register", response_model=Token)
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """用户注册"""
    if not DATABASE_AVAILABLE:
        # 内存模式下的模拟注册
        access_token = create_access_token(data={"sub": 1})
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": 1,
                "username": user_data.username,
                "email": user_data.email,
                "nickname": user_data.username
            }
        }

    # 检查用户名是否已存在
    existing_user = db.query(User).filter(User.username == user_data.username).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="用户名已被注册")

    # 检查邮箱是否已存在
    existing_email = db.query(User).filter(User.email == user_data.email).first()
    if existing_email:
        raise HTTPException(status_code=400, detail="邮箱已被注册")

    # 创建新用户
    user = User(
        username=user_data.username,
        email=user_data.email,
        hashed_password=get_password_hash(user_data.password),
        nickname=user_data.username,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # 生成token (sub 必须是字符串)
    access_token = create_access_token(data={"sub": str(user.id)})

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "nickname": user.nickname
        }
    }

@app.post("/api/v1/auth/login", response_model=Token)
async def login(credentials: UserLogin, db: Session = Depends(get_db)):
    """用户登录"""
    if not DATABASE_AVAILABLE:
        # 内存模式下的模拟登录
        access_token = create_access_token(data={"sub": 1})
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": 1,
                "username": "demo_user",
                "email": credentials.email,
                "nickname": "测试用户"
            }
        }

    # 查找用户
    user = db.query(User).filter(User.email == credentials.email).first()
    if not user:
        raise HTTPException(status_code=400, detail="邮箱或密码错误")

    # 验证密码
    if not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="邮箱或密码错误")

    if not user.is_active:
        raise HTTPException(status_code=400, detail="账户已被禁用")

    # 更新最后登录时间
    user.last_login = datetime.utcnow()
    db.commit()

    # 生成token (sub 必须是字符串)
    access_token = create_access_token(data={"sub": str(user.id)})

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "nickname": user.nickname
        }
    }

@app.post("/api/v1/auth/logout")
async def logout():
    """退出登录"""
    return {"code": 0, "message": "退出成功"}

@app.get("/api/v1/users/me", response_model=UserResponse)
async def get_current_user_info(current_user = Depends(get_current_active_user)):
    """获取当前用户信息"""
    if isinstance(current_user, dict):
        return {**current_user, "created_at": datetime.utcnow(), "last_login": datetime.utcnow(), "is_active": True}
    return current_user

@app.put("/api/v1/users/me", response_model=UserResponse)
async def update_user(user_data: UserUpdate, db: Session = Depends(get_db), current_user = Depends(get_current_active_user)):
    """更新用户信息"""
    if isinstance(current_user, dict):
        return {**current_user, **user_data.dict()}

    for field, value in user_data.dict(exclude_unset=True).items():
        setattr(current_user, field, value)

    db.commit()
    db.refresh(current_user)
    return current_user

@app.post("/api/v1/users/me/password")
async def change_password(password_data: PasswordChange, db: Session = Depends(get_db), current_user = Depends(get_current_active_user)):
    """修改密码"""
    if isinstance(current_user, dict):
        return {"code": 0, "message": "密码修改成功"}

    if not verify_password(password_data.old_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="原密码错误")

    current_user.hashed_password = get_password_hash(password_data.new_password)
    db.commit()
    return {"code": 0, "message": "密码修改成功"}

# ========== 诗作端点 ==========

@app.get("/api/v1/poets")
async def get_poets(dynasty: Optional[str] = None):
    """获取诗人列表"""
    from poem import POETS_DATA
    poets = POETS_DATA
    if dynasty:
        poets = [p for p in poets if p["dynasty"] == dynasty]
    # 统计每位诗人的作品数量
    from poem import POEMS_DATA
    poem_authors = set(p["author"] for p in POEMS_DATA)
    result = []
    for p in poets:
        if p["name"] in poem_authors:
            count = sum(1 for poem in POEMS_DATA if poem["author"] == p["name"])
            result.append({
                **p,
                "poem_count": count
            })
    return {"code": 0, "data": result}


@app.get("/api/v1/poets/{poet_id}")
async def get_poet(poet_id: int):
    """获取诗人详情"""
    from poem import POETS_DATA, POEMS_DATA
    if poet_id <= 0 or poet_id > len(POETS_DATA):
        raise HTTPException(status_code=404, detail="诗人不存在")
    poet = POETS_DATA[poet_id - 1]
    poems = [p for p in POEMS_DATA if p["author"] == poet["name"]]
    return {
        "code": 0, "data": {
            **poet,
            "poem_count": len(poems),
            "poems": poems
        }
    }


@app.get("/api/v1/poems/genres")
async def get_genres():
    """获取题材列表"""
    from poem import POEMS_DATA
    genres = list(set(p["genre"] for p in POEMS_DATA))
    return {"code": 0, "data": genres}


@app.get("/api/v1/poems/dynasties")
async def get_dynasties():
    """获取朝代列表"""
    from poem import POEMS_DATA
    dynasties = list(set(p["dynasty"] for p in POEMS_DATA))
    return {"code": 0, "data": dynasties}


@app.get("/api/v1/locations/poems")
async def get_poem_locations():
    """获取诗词写作地点统计（按省份-城市-地点聚合）"""
    from sqlalchemy import text

    try:
        db = SessionLocal()
        try:
            # 按省份聚合统计
            province_query = """
            SELECT province, city, location_detail, COUNT(*) as poem_count
            FROM poems
            WHERE province IS NOT NULL AND province != ''
            GROUP BY province, city, location_detail
            ORDER BY province, city, poem_count DESC
            """
            results = db.execute(text(province_query)).fetchall()

            # 构建层级数据
            provinces = {}
            for row in results:
                province, city, location_detail, poem_count = row
                if province not in provinces:
                    provinces[province] = {
                        "name": province,
                        "poemCount": 0,
                        "audioCount": 0,
                        "cities": {}
                    }

                # 统计音频数量（估算：根据省份诗词数量）
                # 实际项目中应该关联 recitations 表
                provinces[province]["poemCount"] += poem_count
                provinces[province]["audioCount"] += poem_count * 3  # 估算每首诗有3个音频

                if city not in provinces[province]["cities"]:
                    provinces[province]["cities"][city] = {
                        "name": city,
                        "poemCount": 0,
                        "audioCount": 0,
                        "locations": []
                    }

                provinces[province]["cities"][city]["poemCount"] += poem_count
                provinces[province]["cities"][city]["audioCount"] += poem_count * 3

                if location_detail:
                    provinces[province]["cities"][city]["locations"].append({
                        "name": location_detail,
                        "poemCount": poem_count,
                        "audioCount": poem_count * 3
                    })

            # 转换为列表格式
            data = []
            for province_name, province_data in sorted(provinces.items()):
                cities = []
                for city_name, city_data in sorted(province_data["cities"].items()):
                    cities.append({
                        "name": city_name,
                        "poemCount": city_data["poemCount"],
                        "audioCount": city_data["audioCount"],
                        "locations": city_data["locations"]
                    })
                data.append({
                    "name": province_name,
                    "poemCount": province_data["poemCount"],
                    "audioCount": province_data["audioCount"],
                    "cities": cities
                })

            return {"code": 0, "data": data}
        finally:
            db.close()
    except Exception as e:
        print(f"[ERROR] 获取地点统计失败: {e}")
        return {"code": 0, "data": []}


@app.get("/api/v1/poems")
async def get_poems(
    page: int = 1,
    size: int = 20,
    dynasty: Optional[str] = None,
    genre: Optional[str] = None,
    author: Optional[str] = None,
    keyword: Optional[str] = None,
    province: Optional[str] = None,
    city: Optional[str] = None,
    location: Optional[str] = None
):
    """获取诗作列表（支持筛选）- 从MySQL数据库获取"""
    # 从MySQL数据库查询
    from sqlalchemy import text

    try:
        db = SessionLocal()
        try:
            # 构建查询 - 使用正确的列名
            query = "SELECT id, title, author_name, dynasty, genre, content, tags, audio_url, is_featured, view_count, province, city, location_detail FROM poems WHERE 1=1"
            count_query = "SELECT COUNT(*) as total FROM poems WHERE 1=1"

            params = {}

            if dynasty:
                query += " AND dynasty = :dynasty"
                count_query += " AND dynasty = :dynasty"
                params['dynasty'] = dynasty

            if genre:
                query += " AND genre = :genre"
                count_query += " AND genre = :genre"
                params['genre'] = genre

            if author:
                query += " AND author_name LIKE :author"
                count_query += " AND author_name LIKE :author"
                params['author'] = f'%{author}%'

            if keyword:
                query += " AND (title LIKE :keyword OR content LIKE :keyword)"
                count_query += " AND (title LIKE :keyword OR content LIKE :keyword)"
                params['keyword'] = f'%{keyword}%'

            if province:
                query += " AND province = :province"
                count_query += " AND province = :province"
                params['province'] = province

            if city:
                query += " AND city = :city"
                count_query += " AND city = :city"
                params['city'] = city

            if location:
                query += " AND location_detail = :location"
                count_query += " AND location_detail = :location"
                params['location'] = location

            # 查询总数
            count_result = db.execute(text(count_query), params).fetchone()
            total = count_result[0] if count_result else 0

            # 添加分页
            query += " LIMIT :offset, :limit"
            params['offset'] = (page - 1) * size
            params['limit'] = size

            # 执行查询
            result = db.execute(text(query), params)
            poems = result.fetchall()

            # 构建返回数据
            poem_list = []
            import json
            for p in poems:
                tags = p.tags if isinstance(p.tags, list) else json.loads(p.tags) if p.tags else []

                # 查询该诗作有哪些方言音频
                audio_types = []
                audio_result = db.execute(
                    text("SELECT DISTINCT dialect_code, dialect_code FROM recitations WHERE poem_id = :poem_id AND is_public = 1"),
                    {"poem_id": p.id}
                ).fetchall()
                for ar in audio_result:
                    audio_types.append({
                        "code": ar[0],
                        "name": ar[1]
                    })

                poem_list.append({
                    "id": p.id,
                    "title": p.title,
                    "author": p.author_name,
                    "dynasty": p.dynasty,
                    "genre": p.genre,
                    "content": p.content[:100] + "..." if len(p.content) > 100 else p.content,
                    "tags": tags,
                    "audio_types": audio_types,
                    "has_audio": len(audio_types) > 0,
                    "is_featured": bool(p.is_featured) if p.is_featured is not None else False,
                    "location": {
                        "province": p.province,
                        "city": p.city,
                        "detail": p.location_detail
                    } if p.province or p.city else None
                })

            return {"code": 0, "data": {"total": total, "page": page, "size": size, "list": poem_list}}
        finally:
            db.close()
    except Exception as e:
        # 如果数据库查询失败，回退到静态数据
        print(f"[WARNING] 数据库查询失败，回退到静态数据: {e}")
        from poem import POEMS_DATA
        poems = POEMS_DATA

        # 筛选
        if dynasty:
            poems = [p for p in poems if p["dynasty"] == dynasty]
        if genre:
            poems = [p for p in poems if p["genre"] == genre]
        if author:
            poems = [p for p in poems if author in p["author"]]
        if keyword:
            kw = keyword.lower()
            poems = [p for p in poems if kw in p["title"].lower() or kw in p["content"].lower()]

        total = len(poems)
        start = (page - 1) * size
        end = start + size
        paginated = poems[start:end]

        result = []
        for p in paginated:
            result.append({
                "id": paginated.index(p) + 1 + start,
                "title": p["title"],
                "author": p["author"],
                "dynasty": p["dynasty"],
                "genre": p["genre"],
                "content": p["content"][:100] + "..." if len(p["content"]) > 100 else p["content"],
                "tags": p.get("tags", []),
                "is_featured": True
            })

        return {"code": 0, "data": {"total": total, "page": page, "size": size, "list": result}}


@app.get("/api/v1/poems/featured")
async def get_featured_poems(size: int = 10):
    """获取精选诗作"""
    from poem import POEMS_DATA
    # 返回前size首精选诗作
    featured = POEMS_DATA[:size]
    result = []
    for i, p in enumerate(featured):
        result.append({
            "id": i + 1,
            "title": p["title"],
            "author": p["author"],
            "dynasty": p["dynasty"],
            "genre": p["genre"],
            "content": p["content"][:100] + "..." if len(p["content"]) > 100 else p["content"],
            "tags": p.get("tags", []),
            "is_featured": True
        })
    return {"code": 0, "data": result}


# 按标题查询诗词
@app.get("/api/v1/poems/title/{title}")
async def get_poem_by_title(title: str):
    """按标题获取诗作详情 - 支持中文标题"""
    from sqlalchemy import text
    import json
    from urllib.parse import unquote

    try:
        db = SessionLocal()
        try:
            # URL解码标题
            decoded_title = unquote(title)
            result = db.execute(text("SELECT id, title, author_name, dynasty, genre, content, tags, audio_url, background, appreciation, is_featured, view_count, province, city, location_detail FROM poems WHERE title = :title"), {"title": decoded_title}).fetchone()

            if not result:
                raise HTTPException(status_code=404, detail="诗作不存在")

            tags = result.tags if isinstance(result.tags, list) else json.loads(result.tags) if result.tags else []

            return {
                "code": 0, "data": {
                    "id": result.id,
                    "title": result.title,
                    "author": result.author_name,
                    "dynasty": result.dynasty,
                    "genre": result.genre,
                    "content": result.content,
                    "background": result.background or "",
                    "appreciation": result.appreciation or "",
                    "tags": tags,
                    "audio_url": result.audio_url,
                    "is_featured": bool(result.is_featured) if result.is_featured else False,
                    "view_count": result.view_count or 0,
                    "location": {
                        "province": result.province,
                        "city": result.city,
                        "detail": result.location_detail
                    } if result.province or result.city else None
                }
            }
        finally:
            db.close()
    except HTTPException:
        raise
    except Exception as e:
        print(f"[WARNING] 数据库查询失败: {e}")
        raise HTTPException(status_code=404, detail="诗作不存在")

# 注意：/api/v1/poems/{poem_id} 路由由下面的动态路由处理
@app.get("/api/v1/poems/{poem_id}")
async def get_poem_detail(poem_id: str, request: Request):
    """获取诗作详情 - 支持数字ID或标题查询"""
    from sqlalchemy import text
    import json
    from urllib.parse import unquote

    try:
        db = SessionLocal()
        try:
            # poem_id 可能包含 URL 编码的字符
            poem_id = poem_id.split('/')[-1] if '/' in poem_id else poem_id

            # 判断是ID还是标题
            if poem_id.isdigit():
                result = db.execute(text("SELECT id, title, author_name, dynasty, genre, content, tags, audio_url, background, appreciation, is_featured, view_count, province, city, location_detail FROM poems WHERE id = :id"), {"id": int(poem_id)}).fetchone()
            else:
                title = unquote(poem_id)
                result = db.execute(text("SELECT id, title, author_name, dynasty, genre, content, tags, audio_url, background, appreciation, is_featured, view_count, province, city, location_detail FROM poems WHERE title = :title"), {"title": title}).fetchone()

            if not result:
                raise HTTPException(status_code=404, detail="诗作不存在")

            tags = result.tags if isinstance(result.tags, list) else json.loads(result.tags) if result.tags else []

            return {
                "code": 0, "data": {
                    "id": result.id,
                    "title": result.title,
                    "author": result.author_name,
                    "dynasty": result.dynasty,
                    "genre": result.genre,
                    "content": result.content,
                    "background": result.background or "",
                    "appreciation": result.appreciation or "",
                    "tags": tags,
                    "audio_url": result.audio_url,
                    "is_featured": bool(result.is_featured) if result.is_featured else False,
                    "view_count": result.view_count or 0,
                    "location": {
                        "province": result.province,
                        "city": result.city,
                        "detail": result.location_detail
                    } if result.province or result.city else None
                }
            }
        finally:
            db.close()
    except HTTPException:
        raise
    except Exception as e:
        print(f"[WARNING] 数据库查询失败: {e}")
        raise HTTPException(status_code=404, detail="诗作不存在")

@app.get("/api/v1/poems/{poem_id}/dialects")
async def get_poem_dialects(poem_id: int):
    """获取诗作的方言版本"""
    return {
        "code": 0, "data": [
            {"id": 1, "poem_id": poem_id, "dialect_code": "mandarin", "dialect_name": "普通话",
             "transcription": "床前明月光，疑是地上霜。举头望明月，低头思故乡。", "audio_url": None, "is_official": True},
            {"id": 2, "poem_id": poem_id, "dialect_code": "cantonese", "dialect_name": "粤语",
             "transcription": "床前明月呢，疑係地上霜...", "audio_url": None, "is_official": True}
        ]
    }

@app.get("/api/v1/poems/{poem_id}/recitations")
async def get_poem_recitations(poem_id: int, group_by_dialect: bool = True,
                                current_user = Depends(get_current_user_optional)):
    """获取诗作的朗诵音频列表（支持按方言分组，包含点赞信息）"""
    db = SessionLocal()
    try:
        # 安全获取user_id，处理current_user为None的情况
        user_id = None
        if current_user is not None:
            if isinstance(current_user, dict):
                user_id = current_user.get("id")
            else:
                user_id = getattr(current_user, 'id', None)

        # 查询recitations表获取音频信息
        recitations = db.execute(
            text("""
                SELECT r.id, r.poem_id, r.dialect_code,
                       r.audio_url, r.created_at, r.recitation_type,
                       r.voice_name, r.voice_info, r.duration,
                       r.like_count, r.user_id, r.is_system_audio,
                       r.file_size, r.description
                FROM recitations r
                WHERE r.poem_id = :poem_id AND r.is_public = 1
                ORDER BY r.dialect_code, r.recitation_type, r.created_at DESC
            """),
            {"poem_id": poem_id}
        ).fetchall()

        if not recitations:
            return {"code": 0, "data": {"recitations": [], "grouped": {}, "audio_types": []}}

        # 获取用户点赞的朗诵ID列表
        liked_recitation_ids = set()
        if user_id:
            liked_records = db.query(RecitationLike).filter(
                RecitationLike.user_id == user_id,
                RecitationLike.recitation_id.in_([r[0] for r in recitations])
            ).all()
            liked_recitation_ids = {r.recitation_id for r in liked_records}

        import json
        all_recitations = []
        for r in recitations:
            rec_id = r[0]
            voice_info = r[7]
            if isinstance(voice_info, str):
                voice_info = json.loads(voice_info)
            all_recitations.append({
                "id": rec_id,
                "poem_id": r[1],
                "dialect": r[2],
                "dialect_name": r[2],  # 使用dialect_code作为名称
                "audio_url": r[3],
                "created_at": r[4].isoformat() if r[4] else None,
                "recitation_type": r[5] or "human",
                "voice_name": r[6],
                "voice_info": voice_info,
                "duration": r[8],
                "like_count": r[9] or 0,
                "is_liked": rec_id in liked_recitation_ids,
                "user_id": r[10],
                "username": "",  # recitations表没有username字段
                "is_system_audio": bool(r[11]) if r[11] else False,
                "file_size": r[12],
                "description": r[13]
            })

        # 按方言分组
        grouped = {}
        audio_types = []
        for rec in all_recitations:
            dialect = rec["dialect"]
            if dialect not in grouped:
                grouped[dialect] = {
                    "dialect": dialect,
                    "dialect_name": rec["dialect_name"],
                    "recordings": []
                }
                audio_types.append(dialect)
            grouped[dialect]["recordings"].append({
                "id": rec["id"],
                "dialect": rec["dialect"],
                "type": rec["recitation_type"],
                "voice_name": rec["voice_name"],
                "audio_url": rec["audio_url"],
                "duration": rec["duration"],
                "is_system_audio": rec.get("is_system_audio", False),
                "like_count": rec["like_count"],
                "is_liked": rec["is_liked"],
                "user_id": rec["user_id"],
                "username": rec.get("username", ""),
                "dialect_name": rec.get("dialect_name", ""),
                "created_at": rec["created_at"]
            })

        result = {
            "recitations": all_recitations,
            "grouped": grouped,
            "audio_types": audio_types
        }

        return {"code": 0, "data": result}
    except Exception as e:
        print(f"获取朗诵列表失败: {e}")
        return {"code": 0, "data": {"recitations": [], "grouped": {}, "audio_types": []}}
    finally:
        db.close()

# ========== 收藏端点 ==========
@app.get("/api/v1/favorites")
async def get_favorites(current_user = Depends(get_current_user)):
    """获取收藏列表"""
    db = SessionLocal()
    try:
        favorites = db.query(Favorite).filter(
            Favorite.user_id == current_user.id
        ).order_by(Favorite.created_at.desc()).all()

        result = []
        for f in favorites:
            poem = db.query(Poem).filter(Poem.id == f.poem_id).first()
            result.append({
                "id": f.id,
                "poem_id": f.poem_id,
                "dialect_code": f.dialect_code,
                "created_at": f.created_at.isoformat() if f.created_at else None,
                "poem": {
                    "id": poem.id,
                    "title": poem.title,
                    "author": poem.author_name,
                    "dynasty": poem.dynasty,
                    "content": poem.content,
                } if poem else None
            })

        return {"code": 0, "data": {"list": result, "total": len(result)}}
    finally:
        db.close()

@app.post("/api/v1/favorites")
async def add_favorite(request: Request, current_user = Depends(get_current_user)):
    """添加收藏"""
    data = await request.json()
    poem_id = data.get("poem_id")
    dialect_code = data.get("dialect_code", "")

    if not poem_id:
        return {"code": 400, "message": "poem_id不能为空"}

    db = SessionLocal()
    try:
        # 检查是否已收藏
        existing = db.query(Favorite).filter(
            Favorite.user_id == current_user.id,
            Favorite.poem_id == poem_id,
            Favorite.dialect_code == dialect_code
        ).first()

        if existing:
            return {"code": 400, "message": "已收藏该诗词"}

        # 检查诗词是否存在
        poem = db.query(Poem).filter(Poem.id == poem_id).first()
        if not poem:
            return {"code": 404, "message": "诗词不存在"}

        favorite = Favorite(
            user_id=current_user.id,
            poem_id=poem_id,
            dialect_code=dialect_code
        )
        db.add(favorite)
        db.commit()

        return {"code": 0, "message": "收藏成功", "data": {"id": favorite.id}}
    finally:
        db.close()

@app.delete("/api/v1/favorites/{id}")
async def remove_favorite(id: int, current_user = Depends(get_current_user)):
    """取消收藏"""
    db = SessionLocal()
    try:
        favorite = db.query(Favorite).filter(
            Favorite.id == id,
            Favorite.user_id == current_user.id
        ).first()

        if not favorite:
            return {"code": 404, "message": "收藏记录不存在"}

        db.delete(favorite)
        db.commit()

        return {"code": 0, "message": "已取消收藏"}
    finally:
        db.close()

@app.delete("/api/v1/favorites/by_poem/{poem_id}")
async def remove_favorite_by_poem(poem_id: int, dialect_code: str = "", current_user = Depends(get_current_user)):
    """根据诗词ID取消收藏"""
    db = SessionLocal()
    try:
        favorite = db.query(Favorite).filter(
            Favorite.poem_id == poem_id,
            Favorite.user_id == current_user.id,
            Favorite.dialect_code == dialect_code
        ).first()

        if not favorite:
            return {"code": 404, "message": "收藏记录不存在"}

        db.delete(favorite)
        db.commit()

        return {"code": 0, "message": "已取消收藏"}
    finally:
        db.close()

# ========== RBAC 管理端点 ==========
@app.get("/api/v1/rbac/roles", response_model=List[dict])
async def get_roles(current_user = Depends(get_current_user)):
    """获取所有角色列表"""
    db = SessionLocal()
    try:
        roles = db.query(Role).filter(Role.is_active == True).all()
        return [{
            "id": r.id,
            "name": r.name,
            "display_name": r.display_name,
            "description": r.description,
            "is_system": r.is_system,
            "menus": [{"id": m.id, "key": m.key, "name": m.name, "path": m.path} for m in r.menus]
        } for r in roles]
    finally:
        db.close()

@app.post("/api/v1/rbac/roles", response_model=dict)
async def create_role(role_data: dict, current_user = Depends(get_current_user)):
    """创建新角色"""
    db = SessionLocal()
    try:
        # 检查角色名是否已存在
        existing = db.query(Role).filter(Role.name == role_data.get("name")).first()
        if existing:
            raise HTTPException(status_code=400, detail="角色名称已存在")

        role = Role(
            name=role_data.get("name"),
            display_name=role_data.get("name"),
            description=role_data.get("description", ""),
            is_system=False
        )
        db.add(role)
        db.flush()

        # 分配菜单
        menu_ids = role_data.get("menu_ids", [])
        if menu_ids:
            menus = db.query(Menu).filter(Menu.id.in_(menu_ids)).all()
            role.menus.extend(menus)

        db.commit()
        db.refresh(role)
        return {"code": 0, "message": "角色创建成功", "data": {"id": role.id, "name": role.name}}
    finally:
        db.close()

@app.get("/api/v1/rbac/roles/{role_id}", response_model=dict)
async def get_role_detail(role_id: int, current_user = Depends(get_current_user)):
    """获取角色详情及菜单"""
    db = SessionLocal()
    try:
        role = db.query(Role).filter(Role.id == role_id, Role.is_active == True).first()
        if not role:
            raise HTTPException(status_code=404, detail="角色不存在")
        return {
            "code": 0, "data": {
                "id": role.id,
                "name": role.name,
                "display_name": role.display_name,
                "description": role.description,
                "is_system": role.is_system,
                "menus": [{"id": m.id, "key": m.key, "name": m.name, "path": m.path} for m in role.menus]
            }
        }
    finally:
        db.close()

@app.put("/api/v1/rbac/roles/{role_id}", response_model=dict)
async def update_role(role_id: int, role_data: dict, current_user = Depends(get_current_user)):
    """更新角色信息"""
    db = SessionLocal()
    try:
        role = db.query(Role).filter(Role.id == role_id, Role.is_active == True).first()
        if not role:
            raise HTTPException(status_code=404, detail="角色不存在")

        if role_data.get("display_name") is not None:
            role.display_name = role_data.get("display_name")

        if role_data.get("description") is not None:
            role.description = role_data.get("description")

        # 更新菜单 - 使用 role_menus 关联表直接操作
        menu_ids = role_data.get("menu_ids")
        if menu_ids is not None:
            # 先删除旧的关联
            db.execute(role_menus.delete().where(role_menus.c.role_id == role_id))
            # 添加新的关联
            for menu_id in menu_ids:
                db.execute(role_menus.insert().values(role_id=role_id, menu_id=menu_id))

        db.commit()
        # 刷新角色以获取最新关联
        db.refresh(role)
        return {"code": 0, "message": "角色更新成功"}
    finally:
        db.close()

@app.delete("/api/v1/rbac/roles/{role_id}", response_model=dict)
async def delete_role(role_id: int, current_user = Depends(get_current_user)):
    """删除角色"""
    db = SessionLocal()
    try:
        role = db.query(Role).filter(Role.id == role_id, Role.is_active == True).first()
        if not role:
            raise HTTPException(status_code=404, detail="角色不存在")

        if role.is_system:
            raise HTTPException(status_code=400, detail="不能删除系统角色")

        role.is_active = False
        db.commit()
        return {"code": 0, "message": "角色删除成功"}
    finally:
        db.close()

@app.get("/api/v1/rbac/menus", response_model=List[dict])
async def get_all_menus():
    """获取所有菜单列表"""
    db = SessionLocal()
    try:
        menus = db.query(Menu).filter(Menu.is_active == True).order_by(Menu.order).all()
        return [{
            "id": m.id,
            "key": m.key,
            "name": m.name,
            "path": m.path,
            "icon": m.icon,
            "order": m.order,
            "is_visible": m.is_visible,
            "is_active": m.is_active,
            "parent_id": m.parent_id,
        } for m in menus]
    finally:
        db.close()

@app.get("/api/v1/rbac/users/{user_id}/roles", response_model=dict)
async def get_user_roles(user_id: int, current_user = Depends(get_current_user)):
    """获取用户角色"""
    from rbac import Role
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            return {"code": 0, "data": []}
        return {"code": 0, "data": [{"id": r.id, "name": r.name, "description": r.description} for r in user.roles]}
    finally:
        db.close()

@app.post("/api/v1/rbac/users/{user_id}/roles", response_model=dict)
async def assign_user_role(user_id: int, request: dict, current_user = Depends(require_superadmin)):
    """为用户分配角色"""
    from rbac import Role
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="用户不存在")

        role_ids = request.get("role_ids", [])
        if not role_ids:
            raise HTTPException(status_code=400, detail="请选择要分配的角色")

        roles = db.query(Role).filter(Role.id.in_(role_ids), Role.is_active == True).all()
        user.roles = roles
        db.commit()
        return {"code": 0, "message": "角色分配成功"}
    finally:
        db.close()

@app.delete("/api/v1/rbac/users/{user_id}/roles/{role_id}", response_model=dict)
async def remove_user_role(user_id: int, role_id: int, current_user = Depends(require_superadmin)):
    """移除用户角色"""
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="用户不存在")

        role = db.query(Role).filter(Role.id == role_id).first()
        if not role:
            raise HTTPException(status_code=404, detail="角色不存在")

        if role not in user.roles:
            raise HTTPException(status_code=400, detail="用户没有此角色")

        user.roles.remove(role)
        db.commit()
        return {"code": 0, "message": "角色移除成功"}
    finally:
        db.close()

@app.get("/api/v1/rbac/users", response_model=dict)
async def get_all_users(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    keyword: str = Query(None),
    current_user = Depends(get_current_user)
):
    """获取用户列表（分页）"""
    db = SessionLocal()
    try:
        query = db.query(User)

        if keyword:
            query = query.filter(
                (User.username.contains(keyword)) |
                (User.email.contains(keyword)) |
                (User.nickname.contains(keyword))
            )

        total = query.count()
        users = query.order_by(User.created_at.desc()).offset((page - 1) * size).limit(size).all()

        # 获取每个用户的角色
        user_list = []
        for u in users:
            user_roles = [{"id": r.id, "name": r.name, "display_name": r.display_name} for r in u.roles]
            user_list.append({
                "id": u.id,
                "username": u.username,
                "email": u.email,
                "nickname": u.nickname,
                "is_active": u.is_active,
                "created_at": u.created_at,
                "roles": user_roles,
                "role_count": len(user_roles)
            })

        return {
            "code": 0,
            "data": {
                "list": user_list,
                "total": total,
                "page": page,
                "size": size
            }
        }
    finally:
        db.close()

@app.post("/api/v1/rbac/menus", response_model=dict)
async def create_menu(
    request: dict,
    current_user = Depends(get_current_user)
):
    """创建菜单"""
    from rbac import Menu
    db = SessionLocal()
    try:
        key = request.get("key")
        name = request.get("name")
        path = request.get("path")
        icon = request.get("icon")
        order = request.get("order", 0)
        parent_id = request.get("parent_id")

        if not key or not name:
            raise HTTPException(status_code=400, detail="菜单标识和名称不能为空")

        # 检查是否已存在
        existing = db.query(Menu).filter(Menu.key == key).first()
        if existing:
            raise HTTPException(status_code=400, detail="菜单标识已存在")

        menu = Menu(
            key=key,
            name=name,
            path=path,
            icon=icon,
            order=order,
            parent_id=parent_id,
            is_visible=True,
            is_active=True
        )
        db.add(menu)
        db.commit()
        db.refresh(menu)

        return {"code": 0, "data": menu.to_dict(), "message": "菜单创建成功"}
    finally:
        db.close()

@app.put("/api/v1/rbac/menus/{menu_id}", response_model=dict)
async def update_menu(
    menu_id: int,
    request: dict,
    current_user = Depends(get_current_user)
):
    """更新菜单"""
    from rbac import Menu
    db = SessionLocal()
    try:
        menu = db.query(Menu).filter(Menu.id == menu_id).first()
        if not menu:
            raise HTTPException(status_code=404, detail="菜单不存在")

        if request.get("name"):
            menu.name = request.get("name")
        if request.get("path") is not None:
            menu.path = request.get("path")
        if request.get("icon") is not None:
            menu.icon = request.get("icon")
        if request.get("order") is not None:
            menu.order = request.get("order")
        if request.get("parent_id") is not None:
            menu.parent_id = request.get("parent_id")
        if request.get("is_visible") is not None:
            menu.is_visible = request.get("is_visible")
        if request.get("is_active") is not None:
            menu.is_active = request.get("is_active")

        db.commit()
        db.refresh(menu)

        return {"code": 0, "data": menu.to_dict(), "message": "菜单更新成功"}
    finally:
        db.close()

@app.delete("/api/v1/rbac/menus/{menu_id}", response_model=dict)
async def delete_menu(menu_id: int, current_user = Depends(get_current_user)):
    """删除菜单"""
    from rbac import Menu
    db = SessionLocal()
    try:
        menu = db.query(Menu).filter(Menu.id == menu_id).first()
        if not menu:
            raise HTTPException(status_code=404, detail="菜单不存在")

        # 检查是否有子菜单
        child_count = db.query(Menu).filter(Menu.parent_id == menu_id).count()
        if child_count > 0:
            raise HTTPException(status_code=400, detail="请先删除子菜单")

        db.delete(menu)
        db.commit()
        return {"code": 0, "message": "菜单删除成功"}
    finally:
        db.close()

@app.get("/api/v1/rbac/my-permissions", response_model=dict)
async def get_my_permissions(current_user = Depends(get_current_user)):
    """获取当前用户的菜单权限和角色列表"""
    from rbac import Role
    db = SessionLocal()
    try:
        menu_keys = set()
        roles = set()
        for role in current_user.roles:
            roles.add(role.name)
            for menu in role.menus:
                menu_keys.add(menu.key)
        # 超级管理员添加通配符
        if "super_admin" in roles:
            menu_keys.add("*")
        return {"code": 0, "data": {"menu_keys": list(menu_keys), "roles": list(roles)}}
    finally:
        db.close()


# ========== 菜单管理 API ==========

@app.get("/api/v1/rbac/menus", response_model=dict)
async def get_menus(current_user = Depends(get_current_user)):
    """获取所有菜单（树形结构）"""
    db = SessionLocal()
    try:
        rbac = RBACService(db)
        menus = rbac.get_menu_tree()
        return {"code": 0, "data": menus}
    finally:
        db.close()


@app.get("/api/v1/rbac/menus/flat", response_model=dict)
async def get_menus_flat(current_user = Depends(get_current_user)):
    """获取所有菜单（扁平列表）"""
    db = SessionLocal()
    try:
        rbac = RBACService(db)
        menus = rbac.get_all_menus()
        return {"code": 0, "data": [m.to_dict() for m in menus]}
    finally:
        db.close()


@app.post("/api/v1/rbac/menus", response_model=dict)
async def create_menu(
    request: dict,
    current_user = Depends(get_current_user)
):
    """创建菜单"""
    from rbac import MenuCreate
    db = SessionLocal()
    try:
        rbac = RBACService(db)
        menu_data = MenuCreate(**request)
        menu = rbac.create_menu(menu_data)
        return {"code": 0, "data": menu.to_dict(), "message": "创建成功"}
    except HTTPException as e:
        return {"code": 1, "message": e.detail}
    finally:
        db.close()


@app.put("/api/v1/rbac/menus/{menu_id}", response_model=dict)
async def update_menu(
    menu_id: int,
    request: dict,
    current_user = Depends(get_current_user)
):
    """更新菜单"""
    from rbac import MenuUpdate
    db = SessionLocal()
    try:
        rbac = RBACService(db)
        menu_data = MenuUpdate(**request)
        menu = rbac.update_menu(menu_id, menu_data)
        return {"code": 0, "data": menu.to_dict(), "message": "更新成功"}
    except HTTPException as e:
        return {"code": 1, "message": e.detail}
    finally:
        db.close()


@app.delete("/api/v1/rbac/menus/{menu_id}", response_model=dict)
async def delete_menu(menu_id: int, current_user = Depends(get_current_user)):
    """删除菜单"""
    db = SessionLocal()
    try:
        rbac = RBACService(db)
        rbac.delete_menu(menu_id)
        return {"code": 0, "message": "删除成功"}
    except HTTPException as e:
        return {"code": 1, "message": e.detail}
    finally:
        db.close()

# ========== 研究工具端点 ==========
@app.get("/api/v1/research/stats")
async def get_stats():
    """获取统计数据"""
    try:
        db = SessionLocal()
        try:
            # 查询真实数据
            poem_count = db.execute(text("SELECT COUNT(*) FROM poems")).fetchone()[0]
            poems_with_audio = db.execute(text("SELECT COUNT(*) FROM poems WHERE audio_url IS NOT NULL AND audio_url != ''")).fetchone()[0]
            recitation_count = db.execute(text("SELECT COUNT(*) FROM recitations")).fetchone()[0]
            poems_with_recitations = db.execute(text("SELECT COUNT(DISTINCT poem_id) FROM recitations")).fetchone()[0]

            return {
                "code": 0, "data": {
                    "poem_count": poem_count,
                    "poems_with_audio": poems_with_audio,
                    "poems_with_recitations": poems_with_recitations,
                    "recitation_count": recitation_count,
                    "dialect_count": 10,
                }
            }
        finally:
            db.close()
    except Exception as e:
        print(f"获取统计失败: {e}")
        return {
            "code": 0, "data": {
                "poem_count": 825, "dialect_count": 10, "recitation_count": 0, "user_count": 0
            }
        }

# ========== 朗诵端点 ==========

# 音频存储路径
AUDIO_STORAGE_PATH = "./uploads/recitations"
os.makedirs(AUDIO_STORAGE_PATH, exist_ok=True)
os.makedirs(os.path.join(AUDIO_STORAGE_PATH, "temp"), exist_ok=True)

# 挂载静态文件服务
app.mount("/static/recitations", StaticFiles(directory=AUDIO_STORAGE_PATH), name="recitations")
# 同时挂载 /uploads/recitations 路径（兼容数据库中的路径）
app.mount("/uploads/recitations", StaticFiles(directory=AUDIO_STORAGE_PATH), name="uploads_recitations")


@app.get("/api/v1/recitations/voices")
async def get_available_voices():
    """获取可用音色列表（Qwen3 + MiniMax）"""
    from recitation import AVAILABLE_VOICES, MINIMAX_VOICES
    voices = [
        {
            "id": voice_id,
            "name": info["name"],
            "gender": info["gender"],
            "type": info["type"],
            "description": info["description"],
            "provider": "qwen3"
        }
        for voice_id, info in AVAILABLE_VOICES.items()
    ]
    # 添加MiniMax音色
    voices.extend([
        {
            "id": voice_id,
            "name": info["name"],
            "gender": info["gender"],
            "type": info["type"],
            "description": info["description"],
            "provider": "minimax"
        }
        for voice_id, info in MINIMAX_VOICES.items()
    ])
    return {"code": 0, "data": voices}


@app.post("/api/v1/recitations/tts")
async def generate_tts(
    text: str = Form(..., min_length=1, max_length=5000, description="要合成的文本"),
    voice: str = Form(default="Li", description="音色名称"),
    current_user = Depends(get_current_active_user)
):
    """AI语音合成(Qwen3 TTS + MiniMax TTS)"""
    from recitation import tts_service, minimax_tts_service, AVAILABLE_VOICES, MINIMAX_VOICES
    import traceback

    # 判断使用哪个TTS服务
    if voice in MINIMAX_VOICES:
        # 使用MiniMax TTS
        tts = minimax_tts_service
        voice_info = MINIMAX_VOICES.get(voice)
    elif voice in AVAILABLE_VOICES:
        # 使用Qwen3 TTS
        tts = tts_service
        voice_info = AVAILABLE_VOICES.get(voice)
    else:
        raise HTTPException(status_code=400, detail="无效的音色名称")

    # 生成文件名
    temp_filename = f"tts_{current_user.id}_{uuid.uuid4().hex[:8]}.wav"
    temp_path = os.path.join(AUDIO_STORAGE_PATH, temp_filename)
    mp3_filename = f"tts_{current_user.id}_{uuid.uuid4().hex[:8]}.mp3"
    output_path = os.path.join(AUDIO_STORAGE_PATH, mp3_filename)

    try:
        # 调用TTS
        print(f"[TTS] 开始生成语音: voice={voice}, text_len={len(text)}, output={temp_path}")
        result = tts_service.synthesize(text, voice, temp_path)
        print(f"[TTS] 生成结果: {result}")

        if result["success"]:
            # 转换为 MP3
            ffmpeg_path = shutil.which("ffmpeg")
            if ffmpeg_path:
                subprocess.run([
                    ffmpeg_path, "-y",
                    "-i", temp_path,
                    "-codec:a", "libmp3lame",
                    "-q:a", "2",
                    output_path
                ], check=True, capture_output=True)
                os.remove(temp_path)
            else:
                # 没有 ffmpeg 时重命名
                output_path = temp_path
                mp3_filename = temp_filename

            audio_url = f"http://localhost:8000/static/recitations/{mp3_filename}"

            # 保存朗诵记录
            db = SessionLocal()
            try:
                recitation = Recitation(
                    poem_id=0,  # TTS可能不关联特定诗作
                    poem_title="AI语音合成",
                    recitation_type="ai",
                    audio_url=audio_url,
                    audio_path=output_path,
                    voice_name=voice,
                    voice_info=voice_info,
                    user_id=current_user.id if isinstance(current_user, dict) else current_user.id,
                    duration=int(result.get("duration", 0)) if result.get("duration") else None,
                    file_size=os.path.getsize(output_path) if os.path.exists(output_path) else None,
                )
                db.add(recitation)
                db.commit()
                db.refresh(recitation)
                recitation_id = recitation.id
                print(f"[TTS] 保存朗诵记录成功: id={recitation_id}")
            except Exception as db_err:
                print(f"[TTS] 数据库错误: {db_err}")
                db.rollback()
                raise
            finally:
                db.close()

            return {
                "code": 0,
                "data": {
                    "audio_url": audio_url,
                    "duration": result["duration"],
                    "recitation_id": recitation_id,
                    "voice": voice,
                    "voice_info": voice_info
                },
                "message": result["message"]
            }
        else:
            print(f"[TTS] 合成失败: {result['message']}")
            raise HTTPException(status_code=500, detail=result["message"])

    except HTTPException:
        raise
    except Exception as e:
        print(f"[TTS] 未知错误: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"语音合成错误: {str(e)}")


@app.get("/api/v1/recitations/poem/{poem_id}")
async def get_poem_recitations(
    poem_id: int,
    recitation_type: Optional[str] = None,
    current_user = Depends(get_current_user)
):
    """获取诗作的朗诵列表"""
    db = SessionLocal()
    try:
        query = db.query(Recitation).filter(
            Recitation.poem_id == poem_id,
            Recitation.is_public == True
        )

        if recitation_type:
            query = query.filter(Recitation.recitation_type == recitation_type)

        recitations = query.order_by(Recitation.created_at.desc()).all()

        # 获取当前用户的点赞状态
        user_id = current_user.get("id") if isinstance(current_user, dict) else current_user.id

        result = []
        for r in recitations:
            # 检查是否已点赞
            is_liked = False
            if user_id:
                like = db.query(RecitationLike).filter(
                    RecitationLike.recitation_id == r.id,
                    RecitationLike.user_id == user_id
                ).first()
                is_liked = like is not None

            result.append({
                "id": r.id,
                "poem_id": r.poem_id,
                "poem_title": r.poem_title,
                "recitation_type": r.recitation_type,
                "audio_url": r.audio_url,
                "dialect_code": r.dialect_code,
                "voice_name": r.voice_name,
                "voice_info": r.voice_info,
                "description": r.description,
                "user_id": r.user_id,
                "username": r.user.username if r.user else None,
                "like_count": r.like_count,
                "is_liked": is_liked,
                "duration": r.duration,
                "created_at": r.created_at.isoformat() if r.created_at else None
            })

        return {"code": 0, "data": result}
    finally:
        db.close()


@app.post("/api/v1/recitations/upload")
async def upload_recitation(
    poem_id: int = Form(..., description="诗作ID"),
    poem_title: str = Form(..., description="诗作标题"),
    recitation_type: str = Form(..., description="朗诵类型: human 或 ai"),
    dialect_code: Optional[str] = Form(None, description="方言代码"),
    voice_name: Optional[str] = Form(None, description="AI音色名称"),
    description: Optional[str] = Form(None, description="描述"),
    dialect_province: Optional[str] = Form(None, description="方言所属省份"),
    dialect_city: Optional[str] = Form(None, description="方言所属城市"),
    dialect_address: Optional[str] = Form(None, description="方言具体地址"),
    audio: UploadFile = File(..., description="音频文件"),
    current_user = Depends(get_current_active_user)
):
    """上传朗诵音频"""
    # Recitation 在 main.py 中定义，AVAILABLE_VOICES 在 recitation.py 中
    from recitation import AVAILABLE_VOICES

    # 验证朗诵类型
    if recitation_type not in ["human", "ai"]:
        raise HTTPException(status_code=400, detail="无效的朗诵类型")

    # 读者朗诵时验证方言位置
    if recitation_type == "human":
        if not dialect_province or not dialect_city:
            raise HTTPException(status_code=400, detail="请填写方言所属省份和城市")

    # 验证文件类型 - 浏览器录音支持 webm，上传后转换为 mp3
    ext = os.path.splitext(audio.filename)[1].lower()
    allowed_input_exts = [".mp3", ".wav", ".m4a", ".ogg", ".webm", ".aac"]
    if ext not in allowed_input_exts:
        raise HTTPException(status_code=400, detail="不支持的音频格式，请上传 MP3、WAV、M4A、OGG 或 WEBM 格式")

    # 生成临时文件和最终文件名
    temp_ext = ext if ext != ".webm" else ".webm"
    temp_filename = f"temp_{uuid.uuid4().hex[:8]}{temp_ext}"
    temp_filepath = os.path.join(AUDIO_STORAGE_PATH, "temp", temp_filename)
    mp3_filename = f"rec_{poem_id}_{current_user.id}_{uuid.uuid4().hex[:8]}.mp3"
    mp3_filepath = os.path.join(AUDIO_STORAGE_PATH, mp3_filename)

    # 确保 temp 目录存在
    os.makedirs(os.path.dirname(temp_filepath), exist_ok=True)

    # 保存临时文件
    with open(temp_filepath, "wb") as f:
        shutil.copyfileobj(audio.file, f)

    # 转换为 MP3
    try:
        import subprocess
        ffmpeg_path = shutil.which("ffmpeg")
        if ffmpeg_path:
            # 使用 ffmpeg 转换为 mp3
            subprocess.run([
                ffmpeg_path, "-y",
                "-i", temp_filepath,
                "-codec:a", "libmp3lame",
                "-q:a", "2",
                mp3_filepath
            ], check=True, capture_output=True)
            # 删除临时文件
            os.remove(temp_filepath)
        else:
            # 如果没有 ffmpeg，直接使用原文件（重命名为 mp3 扩展名）
            # 注意：这可能不是真正的 MP3 格式
            mp3_filepath = temp_filepath
            if ext != ".mp3":
                mp3_filepath = mp3_filepath.replace(temp_ext, ".mp3")
                os.rename(temp_filepath, mp3_filepath)
    except subprocess.CalledProcessError as e:
        # 转换失败，清理临时文件
        if os.path.exists(temp_filepath):
            os.remove(temp_filepath)
        raise HTTPException(status_code=500, detail="音频转换失败")

    audio_url = f"http://localhost:8000/static/recitations/{os.path.basename(mp3_filepath)}"
    file_size = os.path.getsize(mp3_filepath)

    # 保存记录
    db = SessionLocal()
    try:
        recitation = Recitation(
            poem_id=poem_id,
            poem_title=poem_title,
            recitation_type=recitation_type,
            audio_url=audio_url,
            audio_path=mp3_filepath,
            dialect_code=dialect_code,
            voice_name=voice_name,
            voice_info=AVAILABLE_VOICES.get(voice_name) if voice_name else None,
            description=description,
            user_id=current_user.id if isinstance(current_user, dict) else current_user.id,
            file_size=file_size,
            dialect_province=dialect_province,
            dialect_city=dialect_city,
            dialect_address=dialect_address,
            is_public=True
        )
        db.add(recitation)
        db.commit()
        db.refresh(recitation)

        return {
            "code": 0,
            "data": {
                "id": recitation.id,
                "audio_url": audio_url,
                "file_size": file_size,
                "message": "上传成功"
            }
        }
    finally:
        db.close()


# ========== 卡片端点 ==========

# 卡片图片存储路径
CARD_STORAGE_PATH = "./uploads/cards"
os.makedirs(CARD_STORAGE_PATH, exist_ok=True)

# 挂载静态文件服务
app.mount("/static/cards", StaticFiles(directory=CARD_STORAGE_PATH), name="cards")
app.mount("/uploads/cards", StaticFiles(directory=CARD_STORAGE_PATH), name="uploads_cards")


@app.post("/api/v1/cards/upload")
async def upload_card(
    request: Request,
    poem_id: int = Form(..., description="诗歌ID"),
    poem_title: str = Form(..., description="诗歌标题"),
    dialect_code: str = Form(..., description="方言编码"),
    dialect_name: str = Form(..., description="方言名称"),
    style: str = Form(..., description="卡片风格"),
    voice_name: str = Form(None, description="朗读人"),
    province: str = Form(None, description="省份"),
    city: str = Form(None, description="城市"),
    blessing_text: str = Form(None, description="祝福语"),
    template_data: str = Form(None, description="模板数据JSON"),
    image: UploadFile = File(..., description="卡片图片"),
    current_user = Depends(get_current_user)
):
    """上传生成的卡片"""
    # 获取当前用户ID
    user_id = current_user.id if isinstance(current_user, dict) else current_user.id

    try:
        # 生成唯一文件名
        timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        unique_id = str(uuid.uuid4())[:8]
        ext = os.path.splitext(image.filename)[1] if image.filename else ".png"
        filename = f"card_{poem_id}_{user_id}_{timestamp}_{unique_id}{ext}"
        filepath = os.path.join(CARD_STORAGE_PATH, filename)

        # 保存图片
        with open(filepath, "wb") as f:
            content = await image.read()
            f.write(content)

        # 构建图片URL
        image_url = f"http://localhost:8000/static/cards/{filename}"

        # 解析模板数据
        parsed_template_data = None
        if template_data:
            import json
            try:
                parsed_template_data = json.loads(template_data)
            except:
                pass

        # 保存到数据库
        db = SessionLocal()
        try:
            card = GeneratedCard(
                user_id=user_id,
                poem_id=poem_id,
                dialect_code=dialect_code,
                style=style,
                image_url=image_url,
                template_data=parsed_template_data or {
                    "poem_title": poem_title,
                    "dialect_name": dialect_name,
                    "voice_name": voice_name,
                    "province": province,
                    "city": city,
                    "blessing_text": blessing_text,
                },
                audio_url=None,
                is_ai_audio=False,
                share_count=0
            )
            db.add(card)
            db.commit()
            db.refresh(card)

            return {
                "code": 0,
                "data": {
                    "id": card.id,
                    "image_url": image_url,
                    "message": "卡片保存成功"
                }
            }
        finally:
            db.close()

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"保存卡片失败: {str(e)}")


@app.get("/api/v1/cards/my")
async def get_my_cards(
    page: int = Query(1, description="页码"),
    size: int = Query(20, description="每页数量"),
    current_user = Depends(get_current_user)
):
    """获取当前用户的卡片列表"""
    user_id = current_user.id if isinstance(current_user, dict) else current_user.id

    db = SessionLocal()
    try:
        # 获取总数
        total = db.query(GeneratedCard).filter(GeneratedCard.user_id == user_id).count()

        # 获取卡片列表，关联查询 poems 表获取标题
        cards = db.query(
            GeneratedCard,
            Poem.title.label("poem_title"),
            Poem.author_name.label("poem_author"),
            Poem.dynasty.label("poem_dynasty"),
            Poem.genre.label("poem_genre")
        )\
            .outerjoin(Poem, GeneratedCard.poem_id == Poem.id)\
            .filter(GeneratedCard.user_id == user_id)\
            .order_by(GeneratedCard.created_at.desc())\
            .offset((page - 1) * size)\
            .limit(size)\
            .all()

        return {
            "code": 0,
            "data": {
                "list": [
                    {
                        "id": card.GeneratedCard.id,
                        "poem_id": card.GeneratedCard.poem_id,
                        "poem_title": card.poem_title or card.GeneratedCard.template_data.get("poemTitle") if card.GeneratedCard.template_data else "诗词卡片",
                        "poem_author": card.poem_author,
                        "poem_dynasty": card.poem_dynasty,
                        "poem_genre": card.poem_genre,
                        "dialect_code": card.GeneratedCard.dialect_code,
                        "style": card.GeneratedCard.style,
                        "image_url": card.GeneratedCard.image_url,
                        "audio_url": card.GeneratedCard.audio_url,
                        "is_ai_audio": card.GeneratedCard.is_ai_audio,
                        "share_count": card.GeneratedCard.share_count,
                        "created_at": card.GeneratedCard.created_at.isoformat() if card.GeneratedCard.created_at else None,
                        "template_data": card.GeneratedCard.template_data,
                    }
                    for card in cards
                ],
                "total": total,
                "page": page,
                "size": size
            }
        }
    finally:
        db.close()


@app.delete("/api/v1/cards/{card_id}")
async def delete_card(
    card_id: int,
    current_user = Depends(get_current_user)
):
    """删除卡片"""
    user_id = current_user.id if isinstance(current_user, dict) else current_user.id

    db = SessionLocal()
    try:
        card = db.query(GeneratedCard).filter(
            GeneratedCard.id == card_id,
            GeneratedCard.user_id == user_id
        ).first()

        if not card:
            return {"code": -1, "message": "卡片不存在或无权删除"}

        # 删除图片文件
        if card.image_url:
            filename = os.path.basename(card.image_url)
            filepath = os.path.join(CARD_STORAGE_PATH, filename)
            if os.path.exists(filepath):
                os.remove(filepath)

        # 删除数据库记录
        db.delete(card)
        db.commit()

        return {"code": 0, "message": "删除成功"}
    finally:
        db.close()


@app.post("/api/v1/recitations/{recitation_id}/like")
async def like_recitation(
    recitation_id: int,
    current_user = Depends(get_current_user)
):
    """点赞/取消点赞朗诵"""
    db = SessionLocal()
    try:
        user_id = current_user.get("id") if isinstance(current_user, dict) else current_user.id

        # 检查是否已点赞
        existing_like = db.query(RecitationLike).filter(
            RecitationLike.recitation_id == recitation_id,
            RecitationLike.user_id == user_id
        ).first()

        recitation = db.query(Recitation).filter(Recitation.id == recitation_id).first()
        if not recitation:
            raise HTTPException(status_code=404, detail="朗诵不存在")

        if existing_like:
            # 取消点赞
            db.delete(existing_like)
            recitation.like_count = max(0, recitation.like_count - 1)
            liked = False
        else:
            # 添加点赞
            new_like = RecitationLike(
                recitation_id=recitation_id,
                user_id=user_id
            )
            db.add(new_like)
            recitation.like_count += 1
            liked = True

        db.commit()

        return {
            "code": 0,
            "data": {
                "liked": liked,
                "like_count": recitation.like_count
            },
            "message": "操作成功"
        }
    finally:
        db.close()


# ========== 评论端点 ==========
@app.post("/api/v1/recitations/{recitation_id}/comments")
async def add_comment(
    recitation_id: int,
    content: str = Body(..., min_length=1, max_length=500),
    current_user = Depends(get_current_user)
):
    """添加评论"""
    db = SessionLocal()
    try:
        # 检查朗诵是否存在
        recitation = db.query(Recitation).filter(Recitation.id == recitation_id).first()
        if not recitation:
            raise HTTPException(status_code=404, detail="朗诵不存在")

        user_id = current_user.get("id") if isinstance(current_user, dict) else current_user.id
        username = current_user.get("username", "匿名用户") if isinstance(current_user, dict) else getattr(current_user, 'username', '匿名用户')

        # 添加评论
        from datetime import datetime
        comment = RecitationComment(
            recitation_id=recitation_id,
            user_id=user_id,
            username=username,
            content=content,
            created_at=datetime.utcnow()
        )
        db.add(comment)
        db.commit()

        return {
            "code": 0,
            "data": {
                "id": comment.id,
                "recitation_id": recitation_id,
                "user_id": user_id,
                "username": username,
                "content": content,
                "created_at": comment.created_at.isoformat()
            },
            "message": "评论成功"
        }
    except Exception as e:
        db.rollback()
        print(f"添加评论失败: {e}")
        raise HTTPException(status_code=500, detail="评论失败")
    finally:
        db.close()


@app.get("/api/v1/recitations/{recitation_id}/comments")
async def get_comments(recitation_id: int, page: int = 1, size: int = 20):
    """获取评论列表"""
    db = SessionLocal()
    try:
        # 检查朗诵是否存在
        recitation = db.query(Recitation).filter(Recitation.id == recitation_id).first()
        if not recitation:
            raise HTTPException(status_code=404, detail="朗诵不存在")

        # 获取评论总数
        total = db.query(RecitationComment).filter(
            RecitationComment.recitation_id == recitation_id
        ).count()

        # 获取评论列表
        comments = db.query(RecitationComment).filter(
            RecitationComment.recitation_id == recitation_id
        ).order_by(
            RecitationComment.created_at.desc()
        ).offset((page - 1) * size).limit(size).all()

        return {
            "code": 0,
            "data": {
                "list": [
                    {
                        "id": c.id,
                        "recitation_id": c.recitation_id,
                        "user_id": c.user_id,
                        "username": c.username,
                        "content": c.content,
                        "created_at": c.created_at.isoformat() if c.created_at else None
                    }
                    for c in comments
                ],
                "total": total,
                "page": page,
                "size": size
            }
        }
    except Exception as e:
        print(f"获取评论列表失败: {e}")
        return {"code": 0, "data": {"list": [], "total": 0, "page": page, "size": size}}
    finally:
        db.close()


@app.delete("/api/v1/recitations/{recitation_id}/comments/{comment_id}")
async def delete_comment(
    recitation_id: int,
    comment_id: int,
    current_user = Depends(get_current_user)
):
    """删除评论"""
    db = SessionLocal()
    try:
        user_id = current_user.get("id") if isinstance(current_user, dict) else current_user.id
        is_admin = current_user.get("is_superuser", False) if isinstance(current_user, dict) else getattr(current_user, 'is_superuser', False)

        comment = db.query(RecitationComment).filter(
            RecitationComment.id == comment_id,
            RecitationComment.recitation_id == recitation_id
        ).first()

        if not comment:
            raise HTTPException(status_code=404, detail="评论不存在")

        if comment.user_id != user_id and not is_admin:
            raise HTTPException(status_code=403, detail="无权删除此评论")

        db.delete(comment)
        db.commit()

        return {"code": 0, "message": "删除成功"}
    except Exception as e:
        db.rollback()
        print(f"删除评论失败: {e}")
        raise
    finally:
        db.close()


@app.delete("/api/v1/recitations/{recitation_id}")
async def delete_recitation(
    recitation_id: int,
    current_user = Depends(get_current_active_user)
):
    """删除朗诵"""
    db = SessionLocal()
    try:
        recitation = db.query(Recitation).filter(Recitation.id == recitation_id).first()
        if not recitation:
            raise HTTPException(status_code=404, detail="朗诵不存在")

        # 检查权限
        user_id = current_user.get("id") if isinstance(current_user, dict) else current_user.id
        is_admin = current_user.get("is_superuser", False) if isinstance(current_user, dict) else getattr(current_user, 'is_superuser', False)

        if recitation.user_id != user_id and not is_admin:
            raise HTTPException(status_code=403, detail="无权删除此朗诵")

        # 删除文件
        if recitation.audio_path and os.path.exists(recitation.audio_path):
            os.remove(recitation.audio_path)

        # 删除记录
        db.delete(recitation)
        db.commit()

        return {"code": 0, "message": "删除成功"}
    finally:
        db.close()


# ========== 朗诵管理端点 - 系统音频升级管理 ==========

@app.post("/api/v1/admin/recitations/{recitation_id}/promote")
async def promote_recitation_to_system(
    recitation_id: int,
    quality_score: int = Query(..., ge=0, le=100, description="质量评分 0-100"),
    current_user = Depends(require_superadmin)
):
    """将读者朗诵升级为系统音频（超级管理员专用）"""
    db = SessionLocal()
    try:
        # 查找朗诵
        recitation = db.query(Recitation).filter(Recitation.id == recitation_id).first()
        if not recitation:
            raise HTTPException(status_code=404, detail="朗诵不存在")

        # 检查是否已经是系统音频
        if recitation.is_system_audio:
            return {"code": 1, "message": "该朗诵已经是系统音频"}

        # 更新为系统音频
        recitation.is_system_audio = True
        recitation.promoted_from_reader = True
        recitation.quality_score = quality_score
        recitation.approved_by = current_user.get("id") if isinstance(current_user, dict) else current_user.id
        recitation.approved_at = datetime.utcnow()

        db.commit()

        return {
            "code": 0,
            "message": "朗诵已成功升级为系统音频",
            "data": {
                "id": recitation.id,
                "is_system_audio": recitation.is_system_audio,
                "promoted_from_reader": recitation.promoted_from_reader,
                "quality_score": recitation.quality_score,
                "approved_by": recitation.approved_by,
                "approved_at": recitation.approved_at.isoformat() if recitation.approved_at else None
            }
        }
    except Exception as e:
        db.rollback()
        print(f"升级朗诵失败: {e}")
        raise HTTPException(status_code=500, detail=f"升级失败: {str(e)}")
    finally:
        db.close()


@app.post("/api/v1/admin/recitations/{recitation_id}/demote")
async def demote_recitation_from_system(
    recitation_id: int,
    current_user = Depends(require_superadmin)
):
    """将系统音频降级为读者音频（超级管理员专用）"""
    db = SessionLocal()
    try:
        recitation = db.query(Recitation).filter(Recitation.id == recitation_id).first()
        if not recitation:
            raise HTTPException(status_code=404, detail="朗诵不存在")

        if not recitation.is_system_audio:
            return {"code": 1, "message": "该朗诵不是系统音频"}

        # 降级为读者音频
        recitation.is_system_audio = False
        # quality_score 保留但不再作为系统音频

        db.commit()

        return {
            "code": 0,
            "message": "朗诵已降级为读者音频",
            "data": {
                "id": recitation.id,
                "is_system_audio": recitation.is_system_audio
            }
        }
    except Exception as e:
        db.rollback()
        print(f"降级朗诵失败: {e}")
        raise HTTPException(status_code=500, detail=f"降级失败: {str(e)}")
    finally:
        db.close()


@app.put("/api/v1/admin/recitations/{recitation_id}/quality")
async def update_recitation_quality(
    recitation_id: int,
    quality_score: int = Query(..., ge=0, le=100, description="质量评分 0-100"),
    current_user = Depends(require_superadmin)
):
    """更新朗诵质量评分（超级管理员专用）"""
    db = SessionLocal()
    try:
        recitation = db.query(Recitation).filter(Recitation.id == recitation_id).first()
        if not recitation:
            raise HTTPException(status_code=404, detail="朗诵不存在")

        recitation.quality_score = quality_score
        db.commit()

        return {
            "code": 0,
            "message": "质量评分已更新",
            "data": {
                "id": recitation.id,
                "quality_score": recitation.quality_score
            }
        }
    except Exception as e:
        db.rollback()
        print(f"更新质量评分失败: {e}")
        raise HTTPException(status_code=500, detail=f"更新失败: {str(e)}")
    finally:
        db.close()


@app.get("/api/v1/admin/recitations/pending")
async def get_pending_recitations(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    current_user = Depends(require_superadmin)
):
    """获取待审核的读者朗诵列表"""
    db = SessionLocal()
    try:
        # 查询未审核的读者音频
        query = db.query(Recitation).filter(
            Recitation.is_system_audio == False,
            Recitation.is_public == True
        )

        total = query.count()
        recitations = query.order_by(Recitation.created_at.desc()).offset((page - 1) * size).limit(size).all()

        return {
            "code": 0,
            "data": {
                "list": [
                    {
                        "id": r.id,
                        "poem_id": r.poem_id,
                        "poem_title": r.poem_title,
                        "recitation_type": r.recitation_type,
                        "dialect_code": r.dialect_code,
                        "voice_name": r.voice_name,
                        "username": r.user.username if r.user else None,
                        "like_count": r.like_count,
                        "quality_score": r.quality_score,
                        "created_at": r.created_at.isoformat() if r.created_at else None
                    }
                    for r in recitations
                ],
                "total": total,
                "page": page,
                "size": size
            }
        }
    except Exception as e:
        print(f"获取待审核列表失败: {e}")
        return {"code": 0, "data": {"list": [], "total": 0, "page": page, "size": size}}
    finally:
        db.close()


@app.get("/api/v1/admin/recitations/system-audio")
async def get_system_audio_list(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    current_user = Depends(require_superadmin)
):
    """获取系统音频列表"""
    db = SessionLocal()
    try:
        query = db.query(Recitation).filter(Recitation.is_system_audio == True)

        total = query.count()
        recitations = query.order_by(Recitation.quality_score.desc(), Recitation.created_at.desc()).offset((page - 1) * size).limit(size).all()

        return {
            "code": 0,
            "data": {
                "list": [
                    {
                        "id": r.id,
                        "poem_id": r.poem_id,
                        "poem_title": r.poem_title,
                        "recitation_type": r.recitation_type,
                        "dialect_code": r.dialect_code,
                        "voice_name": r.voice_name,
                        "username": r.user.username if r.user else None,
                        "like_count": r.like_count,
                        "quality_score": r.quality_score,
                        "promoted_from_reader": r.promoted_from_reader,
                        "approved_by": r.approver.username if r.approver else None,
                        "approved_at": r.approved_at.isoformat() if r.approved_at else None,
                        "created_at": r.created_at.isoformat() if r.created_at else None
                    }
                    for r in recitations
                ],
                "total": total,
                "page": page,
                "size": size
            }
        }
    except Exception as e:
        print(f"获取系统音频列表失败: {e}")
        return {"code": 0, "data": {"list": [], "total": 0, "page": page, "size": size}}
    finally:
        db.close()


# ========== 公开方言 API ==========

@app.get("/api/v1/dialect-groups")
async def get_dialect_groups_public():
    """获取所有方言大类（公开接口）"""
    if not DATABASE_AVAILABLE:
        return {"code": 0, "data": []}

    db = SessionLocal()
    try:
        groups = db.query(DialectGroup).filter(
            DialectGroup.is_active == True
        ).order_by(DialectGroup.sort_order).all()

        # 获取每个大类下的方言
        result = []
        for g in groups:
            dialects = db.query(Dialect).filter(
                Dialect.group_id == g.id
            ).order_by(Dialect.sort_order).all()

            result.append({
                "id": g.id,
                "code": g.code,
                "name": g.name,
                "color": g.color,
                "region": g.region,
                "description": g.description,
                "population_ratio": g.population_ratio,
                "dialects": [{
                    "code": d.code,
                    "name": d.name,
                    "sub_name": d.sub_name,
                    "province": d.province,
                    "city": d.city,
                    "color": d.color,
                } for d in dialects]
            })

        return {"code": 0, "data": result}
    finally:
        db.close()


# ========== 数据管理 API - 方言属性管理 ==========

@app.get("/api/v1/admin/dialect-groups")
async def get_dialect_groups(current_user = Depends(get_current_user)):
    """获取所有方言大类"""
    db = SessionLocal()
    try:
        groups = db.query(DialectGroup).filter(
            DialectGroup.is_active == True
        ).order_by(DialectGroup.sort_order).all()
        return {
            "code": 0,
            "data": [{
                "id": g.id,
                "code": g.code,
                "name": g.name,
                "color": g.color,
                "region": g.region,
                "description": g.description,
                "population_ratio": g.population_ratio,
                "sort_order": g.sort_order,
                "dialect_count": len(g.dialects)
            } for g in groups]
        }
    finally:
        db.close()


@app.post("/api/v1/admin/dialect-groups")
async def create_dialect_group(request: dict, current_user = Depends(get_current_user)):
    """创建方言大类"""
    db = SessionLocal()
    try:
        # 检查代码是否已存在
        existing = db.query(DialectGroup).filter(DialectGroup.code == request.get("code")).first()
        if existing:
            raise HTTPException(status_code=400, detail="方言大类代码已存在")

        group = DialectGroup(
            code=request.get("code"),
            name=request.get("name"),
            color=request.get("color", "#667eea"),
            region=request.get("region"),
            description=request.get("description"),
            population_ratio=request.get("population_ratio"),
            sort_order=request.get("sort_order", 0)
        )
        db.add(group)
        db.commit()
        db.refresh(group)

        return {"code": 0, "data": {"id": group.id, "code": group.code, "name": group.name}, "message": "创建成功"}
    finally:
        db.close()


@app.put("/api/v1/admin/dialect-groups/{group_id}")
async def update_dialect_group(group_id: int, request: dict, current_user = Depends(get_current_user)):
    """更新方言大类"""
    db = SessionLocal()
    try:
        group = db.query(DialectGroup).filter(DialectGroup.id == group_id).first()
        if not group:
            raise HTTPException(status_code=404, detail="方言大类不存在")

        if request.get("name"):
            group.name = request.get("name")
        if request.get("color"):
            group.color = request.get("color")
        if request.get("region") is not None:
            group.region = request.get("region")
        if request.get("description") is not None:
            group.description = request.get("description")
        if request.get("population_ratio") is not None:
            group.population_ratio = request.get("population_ratio")
        if request.get("sort_order") is not None:
            group.sort_order = request.get("sort_order")

        db.commit()
        db.refresh(group)

        return {"code": 0, "data": {"id": group.id, "code": group.code, "name": group.name}, "message": "更新成功"}
    finally:
        db.close()


@app.delete("/api/v1/admin/dialect-groups/{group_id}")
async def delete_dialect_group(group_id: int, current_user = Depends(get_current_user)):
    """删除方言大类（级联删除子方言）"""
    db = SessionLocal()
    try:
        group = db.query(DialectGroup).filter(DialectGroup.id == group_id).first()
        if not group:
            raise HTTPException(status_code=404, detail="方言大类不存在")

        db.delete(group)
        db.commit()

        return {"code": 0, "message": "删除成功"}
    finally:
        db.close()


@app.get("/api/v1/admin/dialects")
async def get_dialects(
    group_id: int = Query(None),
    keyword: str = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    current_user = Depends(get_current_user)
):
    """获取方言列表（支持筛选和分页）"""
    db = SessionLocal()
    try:
        query = db.query(Dialect).filter(Dialect.is_active == True)

        if group_id:
            query = query.filter(Dialect.group_id == group_id)

        if keyword:
            query = query.filter(
                (Dialect.name.contains(keyword)) |
                (Dialect.code.contains(keyword))
            )

        total = query.count()
        dialects = query.order_by(Dialect.sort_order, Dialect.id).offset(
            (page - 1) * size
        ).limit(size).all()

        return {
            "code": 0,
            "data": {
                "list": [{
                    "id": d.id,
                    "group_id": d.group_id,
                    "group_name": d.group.name if d.group else None,
                    "code": d.code,
                    "name": d.name,
                    "sub_name": d.sub_name,
                    "color": d.color,
                    "province": d.province,
                    "city": d.city,
                    "features": d.features,
                    "sort_order": d.sort_order
                } for d in dialects],
                "total": total,
                "page": page,
                "size": size
            }
        }
    finally:
        db.close()


@app.get("/api/v1/admin/dialects/{dialect_id}")
async def get_dialect(dialect_id: int, current_user = Depends(get_current_user)):
    """获取方言详情"""
    db = SessionLocal()
    try:
        dialect = db.query(Dialect).filter(Dialect.id == dialect_id, Dialect.is_active == True).first()
        if not dialect:
            raise HTTPException(status_code=404, detail="方言不存在")

        import json
        vocabulary = []
        if dialect.vocabulary_sample:
            try:
                vocabulary = json.loads(dialect.vocabulary_sample)
            except:
                pass

        return {
            "code": 0,
            "data": {
                "id": dialect.id,
                "group_id": dialect.group_id,
                "group_name": dialect.group.name if dialect.group else None,
                "code": dialect.code,
                "name": dialect.name,
                "sub_name": dialect.sub_name,
                "color": dialect.color,
                "province": dialect.province,
                "city": dialect.city,
                "features": dialect.features,
                "vocabulary_sample": vocabulary,
                "pronunciation_tips": dialect.pronunciation_tips,
                "example_sentence": dialect.example_sentence,
                "audio_demo_url": dialect.audio_demo_url,
                "sort_order": dialect.sort_order
            }
        }
    finally:
        db.close()


@app.post("/api/v1/admin/dialects")
async def create_dialect(request: dict, current_user = Depends(get_current_user)):
    """创建方言"""
    db = SessionLocal()
    try:
        import json

        dialect = Dialect(
            group_id=request.get("group_id"),
            code=request.get("code"),
            name=request.get("name"),
            sub_name=request.get("sub_name"),
            color=request.get("color", "#4CAF50"),
            province=request.get("province"),
            city=request.get("city"),
            features=request.get("features"),
            vocabulary_sample=json.dumps(request.get("vocabulary_sample", [])) if request.get("vocabulary_sample") else None,
            pronunciation_tips=request.get("pronunciation_tips"),
            example_sentence=request.get("example_sentence"),
            audio_demo_url=request.get("audio_demo_url"),
            sort_order=request.get("sort_order", 0)
        )
        db.add(dialect)
        db.commit()
        db.refresh(dialect)

        return {"code": 0, "data": {"id": dialect.id, "code": dialect.code, "name": dialect.name}, "message": "创建成功"}
    finally:
        db.close()


@app.put("/api/v1/admin/dialects/{dialect_id}")
async def update_dialect(dialect_id: int, request: dict, current_user = Depends(get_current_user)):
    """更新方言"""
    db = SessionLocal()
    try:
        import json

        dialect = db.query(Dialect).filter(Dialect.id == dialect_id).first()
        if not dialect:
            raise HTTPException(status_code=404, detail="方言不存在")

        if request.get("group_id") is not None:
            dialect.group_id = request.get("group_id")
        if request.get("code"):
            dialect.code = request.get("code")
        if request.get("name"):
            dialect.name = request.get("name")
        if request.get("sub_name") is not None:
            dialect.sub_name = request.get("sub_name")
        if request.get("color"):
            dialect.color = request.get("color")
        if request.get("province") is not None:
            dialect.province = request.get("province")
        if request.get("city") is not None:
            dialect.city = request.get("city")
        if request.get("features") is not None:
            dialect.features = request.get("features")
        if request.get("vocabulary_sample") is not None:
            dialect.vocabulary_sample = json.dumps(request.get("vocabulary_sample"))
        if request.get("pronunciation_tips") is not None:
            dialect.pronunciation_tips = request.get("pronunciation_tips")
        if request.get("example_sentence") is not None:
            dialect.example_sentence = request.get("example_sentence")
        if request.get("audio_demo_url") is not None:
            dialect.audio_demo_url = request.get("audio_demo_url")
        if request.get("sort_order") is not None:
            dialect.sort_order = request.get("sort_order")

        db.commit()
        db.refresh(dialect)

        return {"code": 0, "data": {"id": dialect.id, "code": dialect.code, "name": dialect.name}, "message": "更新成功"}
    finally:
        db.close()


@app.delete("/api/v1/admin/dialects/{dialect_id}")
async def delete_dialect(dialect_id: int, current_user = Depends(get_current_user)):
    """删除方言"""
    db = SessionLocal()
    try:
        dialect = db.query(Dialect).filter(Dialect.id == dialect_id).first()
        if not dialect:
            raise HTTPException(status_code=404, detail="方言不存在")

        db.delete(dialect)
        db.commit()

        return {"code": 0, "message": "删除成功"}
    finally:
        db.close()


@app.get("/api/v1/admin/data/stats")
async def get_data_stats(current_user = Depends(get_current_user)):
    """获取数据管理统计信息"""
    db = SessionLocal()
    try:
        # 基础统计
        poem_count = db.execute(text("SELECT COUNT(*) FROM poems")).fetchone()[0]
        poet_count = db.execute(text("SELECT COUNT(*) FROM poets")).fetchone()[0]
        recitation_count = db.execute(text("SELECT COUNT(*) FROM recitations")).fetchone()[0]
        user_count = db.execute(text("SELECT COUNT(*) FROM users")).fetchone()[0]
        dialect_group_count = db.query(DialectGroup).filter(DialectGroup.is_active == True).count()
        dialect_count = db.query(Dialect).filter(Dialect.is_active == True).count()

        # 音频诗词个数（有音频URL的诗词）
        poems_with_audio = db.execute(text("SELECT COUNT(*) FROM poems WHERE audio_url IS NOT NULL AND audio_url != ''")).fetchone()[0]

        # 朗诵诗词个数（有朗诵的诗词，去重）
        recited_poems = db.execute(text("SELECT COUNT(DISTINCT poem_id) FROM recitations WHERE is_public = 1")).fetchone()[0]

        # 活跃用户数（30天内登录过的）
        from datetime import datetime, timedelta
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        active_users = db.query(User).filter(User.last_login >= thirty_days_ago).count()

        # 用户分布（按方言统计）
        user_distribution = db.execute(text("""
            SELECT native_dialect, COUNT(*) as count
            FROM users
            WHERE native_dialect IS NOT NULL AND native_dialect != ''
            GROUP BY native_dialect
            ORDER BY count DESC
        """)).fetchall()
        user_distribution_data = [{"dialect": row[0] or "未知", "count": row[1]} for row in user_distribution]

        # 用户分布（按地区统计）
        region_distribution = db.execute(text("""
            SELECT region, COUNT(*) as count
            FROM users
            WHERE region IS NOT NULL AND region != ''
            GROUP BY region
            ORDER BY count DESC
        """)).fetchall()
        region_distribution_data = [{"region": row[0] or "未知", "count": row[1]} for row in region_distribution]

        return {
            "code": 0,
            "data": {
                "poems": poem_count,
                "poets": poet_count,
                "recitations": recitation_count,
                "users": user_count,
                "dialect_groups": dialect_group_count,
                "dialects": dialect_count,
                "poems_with_audio": poems_with_audio,
                "recited_poems": recited_poems,
                "active_users": active_users,
                "user_distribution": {
                    "by_dialect": user_distribution_data,
                    "by_region": region_distribution_data
                }
            }
        }
    finally:
        db.close()


# ========== 报表查询API ==========

# 表名中文映射
TABLE_NAME_CN = {
    "poems": "诗词表",
    "poets": "诗人表",
    "recitations": "朗诵音频表",
    "dialects": "方言小类表",
    "dialect_groups": "方言大类表",
    "favorites": "收藏表",
    "generated_cards": "生成卡片表",
    "poem_recitation_comments": "朗诵评论表",
    "recitation_likes": "朗诵点赞表",
}

# 字段名中文映射（按表分组）
COLUMN_NAME_CN = {
    "users": {
        "id": "用户ID",
        "username": "用户名",
        "email": "邮箱",
        "hashed_password": "密码哈希",
        "nickname": "昵称",
        "bio": "个人简介",
        "region": "地区",
        "native_dialect": "母语方言",
        "avatar_url": "头像URL",
        "is_active": "是否激活",
        "is_superuser": "是否超级管理员",
        "created_at": "创建时间",
        "last_login": "最后登录",
    },
    "poems": {
        "id": "诗词ID",
        "title": "标题",
        "author_id": "作者ID",
        "author_name": "作者名称",
        "dynasty": "朝代",
        "genre": "题材",
        "content": "正文",
        "background": "创作背景",
        "appreciation": "鉴赏",
        "tags": "标签",
        "audio_url": "音频URL",
        "province": "省份",
        "city": "城市",
        "location_detail": "具体地点",
        "view_count": "浏览次数",
        "is_featured": "是否精选",
        "created_at": "创建时间",
        "updated_at": "更新时间",
    },
    "poets": {
        "id": "诗人ID",
        "name": "姓名",
        "alias": "别名/字号",
        "dynasty": "朝代",
        "region": "籍贯",
        "bio": "简介",
        "style": "诗风",
        "poem_count": "作品数量",
        "created_at": "创建时间",
        "updated_at": "更新时间",
    },
    "recitations": {
        "id": "朗诵ID",
        "poem_id": "诗词ID",
        "poem_title": "诗词标题",
        "recitation_type": "朗诵类型",
        "audio_url": "音频URL",
        "audio_path": "音频路径",
        "dialect_code": "方言代码",
        "voice_name": "音色名称",
        "voice_info": "音色信息",
        "description": "描述",
        "user_id": "用户ID",
        "like_count": "点赞数",
        "is_public": "是否公开",
        "is_system_audio": "是否系统音频",
        "promoted_from_reader": "是否从读者音频升级",
        "quality_score": "质量评分",
        "approved_by": "审核人ID",
        "approved_at": "审核时间",
        "duration": "音频时长",
        "file_size": "文件大小",
        "created_at": "创建时间",
        "updated_at": "更新时间",
    },
    "dialects": {
        "id": "方言ID",
        "group_id": "大类ID",
        "code": "方言代码",
        "name": "方言名称",
        "sub_name": "子名称/别名",
        "color": "展示颜色",
        "province": "主要省份",
        "city": "主要城市",
        "features": "发音特点",
        "vocabulary_sample": "词汇示例",
        "pronunciation_tips": "发音技巧",
        "example_sentence": "示例句子",
        "audio_demo_url": "示范音频URL",
        "sort_order": "排序",
        "is_active": "是否激活",
        "created_at": "创建时间",
        "updated_at": "更新时间",
    },
    "dialect_groups": {
        "id": "大类ID",
        "code": "大类代码",
        "name": "大类名称",
        "color": "展示颜色",
        "region": "分布区域",
        "description": "详细描述",
        "population_ratio": "人口占比",
        "sort_order": "排序",
        "is_active": "是否激活",
        "created_at": "创建时间",
        "updated_at": "更新时间",
    },
    "favorites": {
        "id": "收藏ID",
        "user_id": "用户ID",
        "poem_id": "诗词ID",
        "dialect_code": "方言代码",
        "created_at": "创建时间",
    },
    "generated_cards": {
        "id": "卡片ID",
        "user_id": "用户ID",
        "poem_id": "诗词ID",
        "dialect_code": "方言代码",
        "style": "风格",
        "template_data": "模板数据",
        "image_url": "图片URL",
        "audio_url": "音频URL",
        "is_ai_audio": "是否AI音频",
        "share_count": "分享次数",
        "created_at": "创建时间",
    },
    "poem_recitation_comments": {
        "id": "评论ID",
        "recitation_id": "朗诵ID",
        "user_id": "用户ID",
        "username": "用户名",
        "content": "评论内容",
        "created_at": "创建时间",
        "updated_at": "更新时间",
    },
    "recitation_likes": {
        "id": "点赞ID",
        "recitation_id": "朗诵ID",
        "user_id": "用户ID",
        "created_at": "创建时间",
    },
}


@app.get("/api/v1/admin/reports/tables")
async def get_report_tables(current_user = Depends(get_current_user)):
    """获取所有数据表列表"""
    db = SessionLocal()
    try:
        # 获取所有表名
        result = db.execute(text("""
            SELECT TABLE_NAME, TABLE_COMMENT
            FROM information_schema.TABLES
            WHERE TABLE_SCHEMA = 'shicitangshi'
            ORDER BY TABLE_NAME
        """)).fetchall()

        tables = []
        for row in result:
            table_name = row[0]
            # 获取表的列信息
            columns = db.execute(text(f"""
                SELECT COLUMN_NAME, COLUMN_TYPE, COLUMN_COMMENT, IS_NULLABLE, COLUMN_DEFAULT
                FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = 'shicitangshi' AND TABLE_NAME = '{table_name}'
                ORDER BY ORDINAL_POSITION
            """)).fetchall()

            # 获取该表的字段中文名映射
            column_cn_map = COLUMN_NAME_CN.get(table_name, {})

            tables.append({
                "name": table_name,
                "name_cn": TABLE_NAME_CN.get(table_name, row[1] or table_name),
                "comment": row[1] or "",
                "columns": [
                    {
                        "name": col[0],
                        "name_cn": column_cn_map.get(col[0], col[2] or col[0]),
                        "type": col[1],
                        "comment": col[2] or "",
                        "nullable": col[3] == "YES",
                        "default": col[4]
                    }
                    for col in columns
                ],
                "row_count": db.execute(text(f"SELECT COUNT(*) FROM `{table_name}`")).fetchone()[0]
            })

        return {"code": 0, "data": tables}
    except Exception as e:
        return {"code": -1, "message": str(e)}
    finally:
        db.close()


@app.get("/api/v1/admin/reports/query")
async def query_report_data(
    table: str = Query(..., description="数据表名"),
    where: str = Query("", description="WHERE条件"),
    order_by: str = Query("id", description="排序字段"),
    order_dir: str = Query("DESC", description="排序方向"),
    page: int = Query(1, description="页码"),
    size: int = Query(20, description="每页数量"),
    current_user = Depends(get_current_user)
):
    """查询指定表的数据"""
    db = SessionLocal()
    try:
        # 验证表名（防止SQL注入）
        # 排除角色、用户、菜单等系统表
        system_tables = ['users', 'roles', 'menus', 'permissions', 'user_roles', 'role_menus', 'role_permissions']
        if table in system_tables:
            return {"code": -1, "message": f"系统表 {table} 不允许查询"}
        allowed_tables = ['poems', 'poets', 'recitations', 'dialects', 'dialect_groups', 'favorites', 'generated_cards', 'poem_recitation_comments', 'recitation_likes']
        if table not in allowed_tables:
            return {"code": -1, "message": f"表名 {table} 不允许查询"}

        # 构建查询
        where_clause = f" WHERE {where}" if where else ""
        offset = (page - 1) * size

        # 获取总数
        count_sql = f"SELECT COUNT(*) FROM `{table}`{where_clause}"
        total = db.execute(text(count_sql)).fetchone()[0]

        # 获取数据
        order_dir = "DESC" if order_dir.upper() == "DESC" else "ASC"
        data_sql = f"SELECT * FROM `{table}`{where_clause} ORDER BY `{order_by}` {order_dir} LIMIT {size} OFFSET {offset}"
        result = db.execute(text(data_sql))
        columns = result.keys()
        rows = [dict(zip(columns, row)) for row in result.fetchall()]

        # 获取字段中文名映射
        column_cn_map = COLUMN_NAME_CN.get(table, {})

        # 构建带中文名的列信息
        columns_info = [{"name": col, "name_cn": column_cn_map.get(col, col)} for col in columns]

        return {
            "code": 0,
            "data": {
                "list": rows,
                "total": total,
                "page": page,
                "size": size,
                "columns": columns_info
            }
        }
    except Exception as e:
        return {"code": -1, "message": str(e)}
    finally:
        db.close()


# ========== 初始化数据库 ==========
if DATABASE_AVAILABLE:
    @app.on_event("startup")
    async def startup_event():
        try:
            Base.metadata.create_all(bind=engine)
            print("数据库表创建成功")
            # 初始化RBAC菜单和角色
            db = SessionLocal()
            try:
                rbac = RBACService(db)
                rbac.initialize_menus()  # 初始化菜单
                rbac.initialize_roles()  # 初始化角色
                print("RBAC菜单和角色初始化完成")

                # 初始化方言数据
                from init_dialects import init_dialects
                init_dialects()
            finally:
                db.close()
        except Exception as e:
            print(f"数据库初始化警告: {e}")

# ========== 启动 ==========
if __name__ == "__main__":
    import uvicorn
    SERVER_HOST = os.getenv("SERVER_HOST", "0.0.0.0")
    SERVER_PORT = int(os.getenv("SERVER_PORT", "8000"))
    uvicorn.run(app, host=SERVER_HOST, port=SERVER_PORT)
