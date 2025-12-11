'use client';

import Link from 'next/link';
import { ReactNode } from 'react';
import { useUserStore, type UserRole } from '@/entities/session/model/useUserStore';
import { Button } from '@/shared/ui/Button/Button';

type AuthGateProps = {
  children: ReactNode;
  fallback?: ReactNode;
  allowedRoles?: UserRole[];
};

export const AuthGate = ({ children, fallback, allowedRoles }: AuthGateProps) => {
  const { isAuth, user } = useUserStore();

  const isAllowed =
    isAuth &&
    (!allowedRoles || (user?.role && allowedRoles.includes(user.role as UserRole)));

  if (!isAllowed) {
    if (isAuth && allowedRoles?.length) {
      return (
        <div style={{ maxWidth: 520, margin: '4rem auto', textAlign: 'center' }}>
          <h2 style={{ marginBottom: '1rem' }}>Недостаточно прав</h2>
          <p style={{ color: '#666', marginBottom: '1.5rem' }}>
            Для доступа к этой секции требуется роль: {allowedRoles.join(', ')}.
          </p>
          <Link href="/">
            <Button variant="outline">На главную</Button>
          </Link>
        </div>
      );
    }

    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <div style={{ maxWidth: 520, margin: '4rem auto', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '1rem' }}>Нужна авторизация</h2>
        <p style={{ color: '#666', marginBottom: '1.5rem' }}>
          Войдите в аккаунт, чтобы открыть рабочее пространство и дашборды.
        </p>
        <Link href="/login">
          <Button variant="primary">Войти</Button>
        </Link>
      </div>
    );
  }

  return <>{children}</>;
};

