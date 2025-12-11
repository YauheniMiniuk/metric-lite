'use client';
import { useUIStore } from '@/shared/model/useUIStore';
import styles from './Sidebar.module.css';
import Link from 'next/link';

export const Sidebar = () => {
  const { isSidebarCollapsed, toggleSidebar } = useUIStore();

  return (
    <aside className={`${styles.sidebar} ${isSidebarCollapsed ? styles.collapsed : ''}`}>
      <div className={styles.header}>
        <button onClick={toggleSidebar}>
           {isSidebarCollapsed ? '>' : '<<<'}
        </button>
      </div>
      
      <nav className={styles.nav}>
        <Link href="/dashboard" className={styles.link}>
          <span className={styles.icon}>🏠</span>
          {!isSidebarCollapsed && <span>Dashboard</span>}
        </Link>
        <Link href="/dashboard/stats" className={styles.link}>
          <span className={styles.icon}>📊</span>
          {!isSidebarCollapsed && <span>Stats</span>}
        </Link>
      </nav>
    </aside>
  );
};