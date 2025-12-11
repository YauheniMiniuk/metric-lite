import Link from 'next/link';
import { AuthGate } from '@/features/auth/ui/AuthGate/AuthGate';
import { getAllDashboards, getHomePageSlug } from '@/entities/dashboard/model/dashboardDb';
import styles from '../workspace.module.css';

const dashboards = getAllDashboards();

export default function WorkspaceDashboardsPage() {
  return (
    <AuthGate allowedRoles={['creator', 'admin']}>
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <p className={styles.eyebrow}>Дашборды</p>
            <h1 className={styles.title}>Список дашбордов</h1>
          </div>
          <span className={styles.caption}>Всего: {dashboards.length}</span>
        </div>

        <div className={styles.cards}>
          {dashboards.map((dashboard) => (
            <Link
              key={dashboard.id}
              href={`/workspace/dashboards/${dashboard.slug}/${getHomePageSlug(dashboard) ?? dashboard.pages[0]?.slug ?? ''}`}
              className={styles.card}
            >
              <div className={styles.badge}>
                {dashboard.isOfficial ? 'Официальный' : 'Личный'}
              </div>
              <h3 className={styles.cardTitle}>{dashboard.title}</h3>
              <p className={styles.cardDesc}>
                {dashboard.pages[0]?.description ?? 'Страница в разработке.'}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </AuthGate>
  );
}

