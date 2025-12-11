'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './WorkspaceSidebar.module.css';
import { useUserStore } from '@/entities/session/model/useUserStore';

export const WorkspaceSidebar = () => {
  const pathname = usePathname();
  const { user } = useUserStore();

  const baseLinks = [
    { href: '/workspace', label: 'Обзор' },
    { href: '/workspace/dashboards', label: 'Дашборды' },
    { href: '/workspace/charts', label: 'Графики' },
    { href: '/workspace/connections', label: 'Подключения' },
    { href: '/workspace/datasets', label: 'Датасеты' },
  ];

  const adminLinks =
    user?.role === 'admin'
      ? [
          { href: '/workspace/users', label: 'Пользователи' },
          { href: '/workspace/teams', label: 'Команды и участники' },
          { href: '/workspace/audit', label: 'Мониторинг действий' },
        ]
      : [];

  const links = [...baseLinks, ...adminLinks];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <div className={styles.title}>Workspace</div>
        <div className={styles.caption}>Навигация</div>
      </div>

      <nav className={styles.nav}>
        {links.map((link) => {
          const isActive =
            pathname === link.href || pathname?.startsWith(`${link.href}/`);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`${styles.link} ${isActive ? styles.active : ''}`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

