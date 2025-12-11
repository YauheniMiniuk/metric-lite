'use client';
import Link from 'next/link';
import { useUserStore } from '@/entities/session/model/useUserStore';
import { Button } from '@/shared/ui/Button/Button';
import styles from './Header.module.css';

export const Header = () => {
  const { isAuth, logout, user } = useUserStore();

  if (!isAuth) return null;

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logo}>
        Metric Lite
      </Link>
      <div className={styles.actions}>
        <Link href="/">
          <Button variant="ghost">Официальный</Button>
        </Link>
        {(user?.role === 'creator' || user?.role === 'admin') && (
          <Link href="/workspace">
            <Button variant="ghost">Workspace</Button>
          </Link>
        )}

        {isAuth ? (
          <Button onClick={logout} variant="outline">Sign Out</Button>
        ) : (
          <>
            {/* Ссылка ведет на /login, но Next.js перехватит её */}
            <Link href="/login" scroll={false}>
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/register" scroll={false}>
               <Button variant="primary">Sign Up</Button>
            </Link>
          </>
        )}
      </div>
    </header>
  );
};