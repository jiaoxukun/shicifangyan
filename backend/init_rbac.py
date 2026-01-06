#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
初始化RBAC系统 - 创建超级管理员用户和菜单
"""

import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

import bcrypt
from main import SessionLocal, User, engine, Base
from rbac import Role, SystemRole

def init_rbac():
    """初始化RBAC系统"""

    # 首先创建所有数据库表
    print("创建数据库表...")
    Base.metadata.create_all(bind=engine)
    print("数据库表创建完成")

    db = SessionLocal()

    try:
        # 1. 初始化菜单
        print("初始化菜单...")
        from rbac import RBACService
        rbac = RBACService(db)
        rbac.initialize_menus()
        print("菜单初始化完成")

        # 2. 初始化角色
        print("初始化角色...")
        rbac.initialize_roles()
        print("角色初始化完成")

        # 3. 创建超级管理员用户（如果不存在）
        print("创建超级管理员用户...")
        admin_email = "admin@poetry-app.com"
        existing_admin = db.query(User).filter(User.username == "超级管理员").first()

        if not existing_admin:
            admin_user = User(
                username="超级管理员",
                email=admin_email,
                hashed_password="$2b$12$DUWKHjJ9VnxWJ1mgpe.QxuF44gVodY28egJ7U9c9W8GV6S49kN1gO",  # password: admin123
                nickname="超级管理员"
            )
            db.add(admin_user)
            db.flush()
            existing_admin = admin_user

        # 更新邮箱（如果不同）
        if existing_admin.email != admin_email:
            existing_admin.email = admin_email
            db.commit()

        # 分配超级管理员角色
        super_admin_role = db.query(Role).filter(Role.name == SystemRole.SUPER_ADMIN.value).first()
        if super_admin_role:
            from sqlalchemy import text
            result = db.execute(
                text("SELECT COUNT(*) FROM user_roles WHERE user_id = :user_id AND role_id = :role_id"),
                {"user_id": existing_admin.id, "role_id": super_admin_role.id}
            ).scalar()
            if result == 0:
                from rbac import user_roles
                stmt = user_roles.insert().values(user_id=existing_admin.id, role_id=super_admin_role.id)
                db.execute(stmt)
                db.commit()
                print(f"用户 {admin_email} 已分配超级管理员角色")
            else:
                print(f"超级管理员用户已存在: {admin_email}")

        print("\n" + "="*50)
        print("RBAC初始化完成!")
        print("="*50)
        print("\n超级管理员账户:")
        print("  邮箱: admin@poetry-app.com")
        print("  密码: admin123")
        print("\n可以使用此账户登录管理后台进行权限管理")

    except Exception as e:
        db.rollback()
        print(f"初始化失败: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    init_rbac()
