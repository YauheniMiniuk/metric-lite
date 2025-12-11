'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/entities/session/model/useUserStore';
import { Button } from '@/shared/ui/Button/Button';
import { getHomePageSlug, getOfficialDashboard } from '@/entities/dashboard/model/dashboardDb';
import styles from './page.module.css';

export default function HomePage() {
  const router = useRouter();
  const { isAuth } = useUserStore();
  const official = getOfficialDashboard();
  const defaultOfficialSlug = getHomePageSlug(official) ?? official.pages[0]?.slug ?? 'overview';

  useEffect(() => {
    if (isAuth) {
      router.replace(`/${defaultOfficialSlug}`);
    }
  }, [isAuth, router, defaultOfficialSlug]);

  if (!isAuth) {
    return (
      <div className={styles.hero}>
        <p className={styles.eyebrow}>Добро пожаловать в Metric Lite</p>
        <h1 className={styles.title}>Чтобы работать, войдите в аккаунт</h1>
        <p className={styles.subtitle}>
          После входа откроется официальный дашборд с ключевыми метриками.
          Из Workspace можно будет перейти к личным дашбордам и будущим страницам.
        </p>
        <div className={styles.actions}>
          <Link href="/login">
            <Button variant="primary" style={{ fontSize: '1rem', padding: '0.9rem 1.6rem' }}>
              Войти
            </Button>
          </Link>
          <Link href="/register">
            <Button variant="outline" style={{ fontSize: '1rem', padding: '0.9rem 1.6rem' }}>
              Зарегистрироваться
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return null;
}