// 诗词方言 - 权限守卫组件

import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePermissionStore, useUserStore } from '@/store';
import { Result, Button, Spin } from 'antd';

interface PermissionGuardProps {
  children: React.ReactNode;
  permission?: string;
  permissions?: string[];
  requireAll?: boolean; // 是否需要拥有所有权限（默认false，只需拥有任一权限）
  role?: string;
  roles?: string[];
  requireAllRoles?: boolean;
  requireAuth?: boolean; // 是否需要登录
  fallback?: React.ReactNode;
  redirectTo?: string;
}

/**
 * 权限守卫组件
 * 用于控制页面或组件的访问权限
 *
 * @example
 * // 单个权限
 * <PermissionGuard permission="poem:view">
 *   <PoemList />
 * </PermissionGuard>
 *
 * @example
 * // 任一权限（默认）
 * <PermissionGuard permissions={['poem:edit', 'poem:delete']}>
 *   <EditButton />
 * </PermissionGuard>
 *
 * @example
 * // 所有权限
 * <PermissionGuard permissions={['poem:edit', 'poem:delete']} requireAll>
 *   <AdminPanel />
 * </PermissionGuard>
 *
 * @example
 * // 角色检查
 * <PermissionGuard role="admin">
 *   <AdminPage />
 * </PermissionGuard>
 */
const PermissionGuard: React.FC<PermissionGuardProps> = ({
  children,
  permission,
  permissions = [],
  requireAll = false,
  role,
  roles = [],
  requireAllRoles = false,
  requireAuth = false,
  fallback,
  redirectTo = '/profile',
}) => {
  const navigate = useNavigate();
  const { fetchPermissions, isLoading, permissions: storedPermissions, roles: storedRoles } = usePermissionStore();
  const { isAuthenticated: isUserAuthenticated } = useUserStore();

  // 组件挂载时获取权限
  useEffect(() => {
    if (isUserAuthenticated) {
      fetchPermissions();
    }
  }, [isUserAuthenticated, fetchPermissions]);

  // 等待权限加载完成
  if (isUserAuthenticated && isLoading && (storedPermissions?.length ?? 0) === 0 && (storedRoles?.length ?? 0) === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <Spin size="large" />
        <div style={{ marginTop: 16 }}>正在加载权限...</div>
      </div>
    );
  }

  // 检查认证状态
  if (requireAuth && !isUserAuthenticated) {
    if (fallback) return <>{fallback}</>;
    return (
      <Result
        status="403"
        title="未登录"
        subTitle="请先登录再访问此页面"
        extra={
          <Button type="primary" onClick={() => navigate(redirectTo)}>
            前往登录
          </Button>
        }
      />
    );
  }

  // 检查权限（菜单）
  if (permission || permissions.length > 0) {
    const permList = permission ? [permission] : permissions;

    let hasPermission = false;
    if (requireAll) {
      hasPermission = usePermissionStore.getState().hasAllMenus(permList);
    } else {
      hasPermission = usePermissionStore.getState().hasAnyMenu(permList);
    }

    if (!hasPermission) {
      if (fallback) return <>{fallback}</>;
      return (
        <Result
          status="403"
          title="权限不足"
          subTitle="您没有权限访问此功能"
        />
      );
    }
  }

  // 检查角色
  if (role || roles.length > 0) {
    const roleList = role ? [role] : roles;

    let hasRole = false;
    if (requireAllRoles) {
      hasRole = roleList.every((r) => usePermissionStore.getState().hasRole(r));
    } else {
      hasRole = usePermissionStore.getState().hasAnyRole(roleList);
    }

    if (!hasRole) {
      if (fallback) return <>{fallback}</>;
      return (
        <Result
          status="403"
          title="角色限制"
          subTitle="您的角色无法访问此功能"
        />
      );
    }
  }

  return <>{children}</>;
};

/**
 * 高阶组件形式的权限守卫
 */
export function withPermission<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: Omit<PermissionGuardProps, 'children'>
) {
  return function WithPermissionComponent(props: P) {
    return (
      <PermissionGuard {...options}>
        <WrappedComponent {...props} />
      </PermissionGuard>
    );
  };
}

/**
 * 路由权限守卫
 * 用于在路由层面控制访问
 */
export const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  requireAuth?: boolean;
  permission?: string;
  role?: string;
}> = ({ children, requireAuth, permission, role }) => {
  const navigate = useNavigate();
  const { hasMenu } = usePermissionStore();

  // 检查认证
  if (requireAuth && !useUserStore.getState().isAuthenticated) {
    return (
      <Result
        status="403"
        title="需要登录"
        subTitle="请先登录"
        extra={
          <Button type="primary" onClick={() => navigate('/profile')}>
            前往登录
          </Button>
        }
      />
    );
  }

  // 检查权限（菜单）
  if (permission && !hasMenu(permission)) {
    return (
      <Result
        status="403"
        title="权限不足"
        subTitle={`需要权限: ${permission}`}
      />
    );
  }

  // 检查角色
  if (role && !usePermissionStore.getState().hasRole(role)) {
    return (
      <Result
        status="403"
        title="角色限制"
        subTitle={`需要角色: ${role}`}
      />
    );
  }

  return <>{children}</>;
};

export default PermissionGuard;
