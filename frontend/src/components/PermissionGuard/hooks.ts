// 诗词方言 - 权限hooks

import { useCallback, useEffect } from 'react';
import { usePermissionStore, useUserStore } from '@/store';

/**
 * 获取用户权限的hook
 */
export function usePermissions() {
  const { permissions, isLoading, fetchPermissions, hasPermission, hasAnyPermission, hasAllPermissions, clearPermissions } = usePermissionStore();
  const { isAuthenticated } = useUserStore();

  useEffect(() => {
    if (isAuthenticated) {
      fetchPermissions();
    } else {
      clearPermissions();
    }
  }, [isAuthenticated, fetchPermissions, clearPermissions]);

  return {
    permissions,
    isLoading,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    refresh: fetchPermissions,
  };
}

/**
 * 检查是否有特定权限的hook
 */
export function usePermissionCheck(permission: string) {
  const { hasPermission } = usePermissionStore();
  return useCallback(() => hasPermission(permission), [hasPermission, permission]);
}

/**
 * 权限守卫hook
 * 返回当前用户是否拥有指定权限
 */
export function useHasPermission(permission: string): boolean {
  const { hasPermission } = usePermissionStore();
  return hasPermission(permission);
}

/**
 * 角色检查hook
 */
export function useHasRole(role: string): boolean {
  const { hasRole } = usePermissionStore();
  return hasRole(role);
}

/**
 * 检查是否有任一权限
 */
export function useHasAnyPermission(permissions: string[]): boolean {
  const { hasAnyPermission } = usePermissionStore();
  return hasAnyPermission(permissions);
}

/**
 * 检查是否有所有权限
 */
export function useHasAllPermissions(permissions: string[]): boolean {
  const { hasAllPermissions } = usePermissionStore();
  return hasAllPermissions(permissions);
}

/**
 * 检查是否为管理员
 */
export function useIsAdmin(): boolean {
  return useHasRole('super_admin') || useHasRole('admin');
}

/**
 * 检查是否为超级管理员
 */
export function useIsSuperAdmin(): boolean {
  return useHasRole('super_admin');
}
