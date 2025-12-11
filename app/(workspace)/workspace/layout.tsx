'use client';

import { usePathname } from 'next/navigation';
import { Header } from '@/widgets/Header/Header';
import { WorkspaceSidebar } from '@/widgets/WorkspaceSidebar/WorkspaceSidebar';
import styles from './layout.module.css';

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideSidebar = pathname?.startsWith('/workspace/dashboards/');

  if (hideSidebar) {
    // Для страниц дашбордов показываем их «как есть», без обертки воркспейса,
    // чтобы сохранить идентичный вид с корневым Index.
    return <div className={styles.fullscreen}>{children}</div>;
  }

  return (
    <div className={styles.container}>
      <WorkspaceSidebar />
      <div className={styles.contentWrapper}>
        <Header />
        <main className={styles.main}>{children}</main>
      </div>
    </div>
  );
}

