#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
诗词方言 - 基于角色的访问控制 (RBAC)

提供细粒度的权限管理，支持角色、权限和用户角色的管理。
支持三级结构：用户 -> 角色 -> 菜单
"""

from fastapi import HTTPException, status, Depends
from typing import List, Optional, Set
from pydantic import BaseModel, Field
from enum import Enum
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Table, Text, create_engine
from sqlalchemy.orm import relationship, Session, declarative_base
from datetime import datetime
import re

# 创建Base（这将用于所有RBAC模型）
Base = declarative_base()

# ========== RBAC 配置 ==========

# 系统角色定义
class SystemRole(str, Enum):
    SUPER_ADMIN = "super_admin"      # 超级管理员 - 拥有所有权限
    OPERATOR = "operator"            # 运维用户 - 负责系统运维管理
    USER = "user"                    # 普通用户 - 基本使用权限
    GUEST = "guest"                  # 来访用户 - 只读权限


# ========== 数据库模型 ==========

# 菜单关联表（角色-菜单多对多）
role_menus = Table(
    'role_menus',
    Base.metadata,
    Column('role_id', Integer, ForeignKey('roles.id', ondelete='CASCADE'), primary_key=True),
    Column('menu_id', Integer, ForeignKey('menus.id', ondelete='CASCADE'), primary_key=True)
)

# 用户角色关联表
user_roles = Table(
    'user_roles',
    Base.metadata,
    Column('user_id', Integer, ForeignKey('users.id', ondelete='CASCADE'), primary_key=True),
    Column('role_id', Integer, ForeignKey('roles.id', ondelete='CASCADE'), primary_key=True),
    Column('created_at', DateTime, default=datetime.utcnow)
)


class Menu(Base):
    """菜单模型 - 用于前端导航和权限控制"""
    __tablename__ = "menus"

    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(100), unique=True, nullable=False, index=True)  # 菜单唯一标识，如 "/admin"
    name = Column(String(100), nullable=False)  # 显示名称，如 "权限管控"
    path = Column(String(200), nullable=True)  # 路由路径，如 "/admin"
    parent_id = Column(Integer, ForeignKey('menus.id', ondelete='CASCADE'), nullable=True)  # 父菜单ID
    icon = Column(String(100), nullable=True)  # 图标
    order = Column(Integer, default=0)  # 排序
    is_visible = Column(Boolean, default=True)  # 是否在菜单中显示
    is_active = Column(Boolean, default=True)  # 是否启用
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关系
    parent = relationship("Menu", remote_side=[id], backref="children")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "key": self.key,
            "name": self.name,
            "path": self.path,
            "parent_id": self.parent_id,
            "icon": self.icon,
            "order": self.order,
            "is_visible": self.is_visible,
            "is_active": self.is_active,
            "children": [child.to_dict() for child in self.children] if self.children else [],
        }


class Role(Base):
    """角色模型 - 关联用户和菜单"""
    __tablename__ = "roles"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, nullable=False, index=True)
    display_name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    is_system = Column(Boolean, default=False)  # 是否系统内置角色
    is_active = Column(Boolean, default=True)
    priority = Column(Integer, default=0)  # 角色优先级，数值越大权限越高
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关系
    menus = relationship("Menu", secondary=role_menus, backref="roles")

    def has_menu(self, menu_key: str) -> bool:
        """检查角色是否拥有指定菜单"""
        menu_keys = {m.key for m in self.menus}
        return menu_key in menu_keys or "*" in menu_keys

    def get_menu_keys(self) -> Set[str]:
        """获取所有菜单key"""
        return {m.key for m in self.menus}


# ========== Pydantic Models ==========

class MenuCreate(BaseModel):
    """创建菜单请求"""
    key: str = Field(..., description="菜单唯一标识")
    name: str = Field(..., description="显示名称")
    path: Optional[str] = Field(None, description="路由路径")
    parent_id: Optional[int] = Field(None, description="父菜单ID")
    icon: Optional[str] = Field(None, description="图标")
    order: int = Field(0, description="排序")
    is_visible: bool = Field(True, description="是否显示")


class MenuUpdate(BaseModel):
    """更新菜单请求"""
    name: Optional[str] = None
    path: Optional[str] = None
    parent_id: Optional[int] = None
    icon: Optional[str] = None
    order: Optional[int] = None
    is_visible: Optional[bool] = None
    is_active: Optional[bool] = None


class MenuResponse(BaseModel):
    """菜单响应"""
    id: int
    key: str
    name: str
    path: Optional[str]
    parent_id: Optional[int]
    icon: Optional[str]
    order: int
    is_visible: bool
    is_active: bool
    children: List[dict] = []

    class Config:
        from_attributes = True


class RoleCreate(BaseModel):
    """创建角色请求"""
    name: str = Field(..., min_length=2, max_length=50, description="角色名称")
    display_name: str = Field(..., min_length=1, max_length=100, description="显示名称")
    description: Optional[str] = Field(None, description="角色描述")
    menu_ids: Optional[List[int]] = Field(None, description="菜单ID列表")


class RoleUpdate(BaseModel):
    """更新角色请求"""
    display_name: Optional[str] = Field(None, max_length=100, description="显示名称")
    description: Optional[str] = Field(None, description="角色描述")
    is_active: Optional[bool] = Field(None, description="是否激活")
    menu_ids: Optional[List[int]] = Field(None, description="菜单ID列表")


class RoleResponse(BaseModel):
    """角色响应"""
    id: int
    name: str
    display_name: str
    description: Optional[str]
    is_system: bool
    is_active: bool
    priority: int
    menus: List[dict]
    created_at: datetime

    class Config:
        from_attributes = True


class AssignRoleRequest(BaseModel):
    """分配角色请求"""
    user_id: int
    role_ids: List[int]


# ========== 默认菜单配置 ==========

DEFAULT_MENUS = [
    # 一级菜单
    {"key": "home", "name": "首页", "path": "/", "icon": "HomeOutlined", "order": 1, "is_visible": True},
    {"key": "poems", "name": "诗词典藏", "path": "/poems", "icon": "BookOutlined", "order": 2, "is_visible": True},
    {"key": "poetry-map", "name": "诗词地图", "path": "/poetry-map", "icon": "EnvironmentOutlined", "order": 3, "is_visible": True},
    {"key": "research", "name": "数据分析", "path": "/research", "icon": "BarChartOutlined", "order": 6, "is_visible": True},
    {"key": "admin", "name": "权限管控", "path": "/admin", "icon": "SafetyCertificateOutlined", "order": 7, "is_visible": True},
    {"key": "about", "name": "关于我们", "path": "/about", "icon": "InfoCircleOutlined", "order": 8, "is_visible": True},
    # 用户相关菜单
    {"key": "profile", "name": "个人中心", "path": "/profile", "icon": "UserOutlined", "order": 100, "is_visible": False},
    {"key": "favorites", "name": "我的收藏", "path": "/favorites", "icon": "HeartOutlined", "order": 101, "is_visible": False},
    {"key": "my-cards", "name": "我的卡片", "path": "/my-cards", "icon": "CreditCardOutlined", "order": 102, "is_visible": False},
    # 诗歌详情页（不显示在菜单）
    {"key": "poem-detail", "name": "诗词详情", "path": "/poems/:id", "icon": "FileTextOutlined", "order": 200, "is_visible": False},
]

# 默认角色菜单配置
DEFAULT_ROLE_MENUS = {
    SystemRole.SUPER_ADMIN.value: ["*"],  # 所有菜单
    SystemRole.OPERATOR.value: [
        "home", "poems", "poetry-map",
        "research", "admin", "about", "profile", "favorites", "my-cards", "poem-detail"
    ],
    SystemRole.USER.value: [
        "home", "poems", "poetry-map",
        "research", "profile", "favorites", "my-cards", "poem-detail"
    ],
    SystemRole.GUEST.value: ["home", "poems", "poetry-map", "about", "poem-detail"],
}


# ========== RBAC 服务类 ==========

class RBACService:
    """RBAC服务类"""

    def __init__(self, db: Session):
        self.db = db

    # ========== 菜单管理 ==========

    def initialize_menus(self):
        """初始化系统菜单"""
        for menu_data in DEFAULT_MENUS:
            existing = self.db.query(Menu).filter(Menu.key == menu_data["key"]).first()
            if not existing:
                parent_key = menu_data.pop("parent", None)
                parent_id = None
                if parent_key:
                    parent = self.db.query(Menu).filter(Menu.key == parent_key).first()
                    parent_id = parent.id if parent else None

                menu = Menu(**menu_data, parent_id=parent_id)
                self.db.add(menu)
            else:
                # 更新已存在的菜单
                if menu_data.get("name"):
                    existing.name = menu_data["name"]
                if menu_data.get("path") is not None:
                    existing.path = menu_data["path"]
                if menu_data.get("icon") is not None:
                    existing.icon = menu_data["icon"]
                if menu_data.get("order") is not None:
                    existing.order = menu_data["order"]
                if menu_data.get("is_visible") is not None:
                    existing.is_visible = menu_data["is_visible"]

        self.db.commit()

    def get_all_menus(self) -> List[Menu]:
        """获取所有菜单"""
        return self.db.query(Menu).filter(Menu.is_active == True).order_by(Menu.order).all()

    def get_menu_tree(self) -> List[dict]:
        """获取菜单树形结构"""
        all_menus = self.get_all_menus()
        # 构建树形结构
        menu_dict = {m.id: m for m in all_menus}
        roots = []

        for menu in all_menus:
            if menu.parent_id is None:
                roots.append(menu)

        result = []
        for menu in roots:
            result.append(self._build_menu_tree(menu, menu_dict))

        return result

    def _build_menu_tree(self, menu: Menu, menu_dict: dict) -> dict:
        """递归构建菜单树"""
        data = menu.to_dict()
        children = []
        for m in menu_dict.values():
            if m.parent_id == menu.id:
                children.append(self._build_menu_tree(m, menu_dict))
        data["children"] = children
        return data

    def get_menu_by_id(self, menu_id: int) -> Optional[Menu]:
        """根据ID获取菜单"""
        return self.db.query(Menu).filter(Menu.id == menu_id).first()

    def create_menu(self, menu_data: MenuCreate) -> Menu:
        """创建菜单"""
        existing = self.db.query(Menu).filter(Menu.key == menu_data.key).first()
        if existing:
            raise HTTPException(status_code=400, detail="菜单标识已存在")

        menu = Menu(
            key=menu_data.key,
            name=menu_data.name,
            path=menu_data.path,
            parent_id=menu_data.parent_id,
            icon=menu_data.icon,
            order=menu_data.order,
            is_visible=menu_data.is_visible
        )
        self.db.add(menu)
        self.db.commit()
        self.db.refresh(menu)
        return menu

    def update_menu(self, menu_id: int, menu_data: MenuUpdate) -> Menu:
        """更新菜单"""
        menu = self.get_menu_by_id(menu_id)
        if not menu:
            raise HTTPException(status_code=404, detail="菜单不存在")

        if menu_data.name is not None:
            menu.name = menu_data.name
        if menu_data.path is not None:
            menu.path = menu_data.path
        if menu_data.parent_id is not None:
            menu.parent_id = menu_data.parent_id
        if menu_data.icon is not None:
            menu.icon = menu_data.icon
        if menu_data.order is not None:
            menu.order = menu_data.order
        if menu_data.is_visible is not None:
            menu.is_visible = menu_data.is_visible
        if menu_data.is_active is not None:
            menu.is_active = menu_data.is_active

        self.db.commit()
        self.db.refresh(menu)
        return menu

    def delete_menu(self, menu_id: int):
        """删除菜单"""
        menu = self.get_menu_by_id(menu_id)
        if not menu:
            raise HTTPException(status_code=404, detail="菜单不存在")

        # 检查是否有子菜单
        child_count = self.db.query(Menu).filter(Menu.parent_id == menu_id).count()
        if child_count > 0:
            raise HTTPException(status_code=400, detail="请先删除子菜单")

        self.db.delete(menu)
        self.db.commit()

    # ========== 角色管理 ==========

    def initialize_roles(self):
        """初始化系统角色"""
        for role_name in SystemRole:
            existing = self.db.query(Role).filter(Role.name == role_name.value).first()
            if not existing:
                role = Role(
                    name=role_name.value,
                    display_name=self._get_role_display_name(role_name.value),
                    description=self._get_role_description(role_name.value),
                    is_system=True,
                    priority=self._get_role_priority(role_name.value)
                )
                self.db.add(role)
                self.db.flush()
            else:
                role = existing

            # 分配默认菜单（无论角色是否已存在，都重新分配）
            menu_keys = DEFAULT_ROLE_MENUS.get(role_name.value, [])
            if "*" in menu_keys:
                # 超级管理员拥有所有菜单
                all_menus = self.get_all_menus()
                role.menus = all_menus
            else:
                # 清空现有菜单并重新分配
                role.menus = []
                for menu_key in menu_keys:
                    menu = self.db.query(Menu).filter(Menu.key == menu_key).first()
                    if menu:
                        role.menus.append(menu)

        self.db.commit()

    def _get_role_display_name(self, role: str) -> str:
        """获取角色显示名称"""
        names = {
            "super_admin": "超级管理员",
            "operator": "运维用户",
            "user": "普通用户",
            "guest": "来访用户",
        }
        return names.get(role, role)

    def _get_role_description(self, role: str) -> str:
        """获取角色描述"""
        descriptions = {
            "super_admin": "拥有系统的所有权限，可以管理系统的一切",
            "operator": "负责系统日常运维，可访问大部分功能",
            "user": "普通注册用户，可以使用基本功能",
            "guest": "未注册的访客，只能查看公开内容",
        }
        return descriptions.get(role, role)

    def _get_role_priority(self, role: str) -> int:
        """获取角色优先级"""
        priorities = {
            "super_admin": 100,
            "operator": 80,
            "user": 40,
            "guest": 20,
        }
        return priorities.get(role, 0)

    def get_all_roles(self) -> List[Role]:
        """获取所有角色"""
        return self.db.query(Role).filter(Role.is_active == True).all()

    def get_role_by_id(self, role_id: int) -> Optional[Role]:
        """根据ID获取角色"""
        return self.db.query(Role).filter(Role.id == role_id, Role.is_active == True).first()

    def get_role_by_name(self, name: str) -> Optional[Role]:
        """根据名称获取角色"""
        return self.db.query(Role).filter(Role.name == name, Role.is_active == True).first()

    def create_role(self, role_data: RoleCreate) -> Role:
        """创建新角色"""
        existing = self.get_role_by_name(role_data.name)
        if existing:
            raise HTTPException(status_code=400, detail="角色名称已存在")

        role = Role(
            name=role_data.name,
            display_name=role_data.display_name,
            description=role_data.description,
            is_system=False
        )

        # 分配菜单
        if role_data.menu_ids:
            menus = self.db.query(Menu).filter(Menu.id.in_(role_data.menu_ids)).all()
            role.menus.extend(menus)

        self.db.add(role)
        self.db.commit()
        self.db.refresh(role)
        return role

    def update_role(self, role_id: int, role_data: RoleUpdate) -> Role:
        """更新角色"""
        role = self.get_role_by_id(role_id)
        if not role:
            raise HTTPException(status_code=404, detail="角色不存在")

        if role_data.display_name is not None:
            role.display_name = role_data.display_name
        if role_data.description is not None:
            role.description = role_data.description
        if role_data.is_active is not None:
            role.is_active = role_data.is_active

        # 更新菜单
        if role_data.menu_ids is not None:
            role.menus = []
            menus = self.db.query(Menu).filter(Menu.id.in_(role_data.menu_ids)).all()
            role.menus.extend(menus)

        self.db.commit()
        self.db.refresh(role)
        return role

    def delete_role(self, role_id: int):
        """删除角色"""
        role = self.get_role_by_id(role_id)
        if not role:
            raise HTTPException(status_code=404, detail="角色不存在")

        if role.is_system:
            raise HTTPException(status_code=400, detail="不能删除系统角色")

        role.is_active = False
        self.db.commit()

    # ========== 用户角色管理 ==========

    def assign_roles_to_user(self, user_id: int, role_ids: List[int]):
        """为用户分配角色"""
        from main import User

        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="用户不存在")

        roles = self.db.query(Role).filter(Role.id.in_(role_ids), Role.is_active == True).all()
        user.roles = roles
        self.db.commit()

    def get_user_roles(self, user_id: int) -> List[Role]:
        """获取用户的角色"""
        from main import User

        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            return []
        return user.roles

    def get_user_menus(self, user_id: int) -> Set[str]:
        """获取用户可访问的菜单key集合"""
        roles = self.get_user_roles(user_id)
        menu_keys = set()
        for role in roles:
            for menu in role.menus:
                menu_keys.add(menu.key)
        return menu_keys

    def user_has_menu(self, user_id: int, menu_key: str) -> bool:
        """检查用户是否有访问指定菜单的权限"""
        # 超级管理员拥有所有权限
        roles = self.get_user_roles(user_id)
        for role in roles:
            if role.name == SystemRole.SUPER_ADMIN.value:
                return True
            if role.has_menu(menu_key):
                return True
        return False


# ========== 依赖注入 ==========

def get_rbac_service(db: Session = Depends(lambda: None)) -> RBACService:
    """获取RBAC服务实例"""
    return RBACService(db)


# ========== 权限验证装饰器 ==========

def require_menu(menu_key: str):
    """需要指定菜单权限"""
    async def menu_checker(current_user = Depends(lambda: None), db: Session = Depends(lambda: None)):
        if current_user is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="需要登录"
            )

        rbac = RBACService(db)
        user_roles = rbac.get_user_roles(current_user.id)
        role_names = {r.name for r in user_roles}

        # 超级管理员直接放行
        if SystemRole.SUPER_ADMIN.value in role_names:
            return

        # 检查菜单权限
        has_permission = False
        for role in user_roles:
            if role.has_menu(menu_key):
                has_permission = True
                break

        if not has_permission:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="权限不足"
            )

    return menu_checker


def require_role(role_name: str):
    """需要指定角色"""
    async def role_checker(current_user = Depends(lambda: None), db: Session = Depends(lambda: None)):
        if current_user is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="需要登录"
            )

        rbac = RBACService(db)
        user_roles = rbac.get_user_roles(current_user.id)
        role_names = {r.name for r in user_roles}

        # 超级管理员可以访问任何需要角色的资源
        if SystemRole.SUPER_ADMIN.value in role_names:
            return

        if role_name not in role_names:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"需要角色: {role_name}"
            )

    return role_checker
