import Link from 'next/link';
import { AuthGate } from '@/features/auth/ui/AuthGate/AuthGate';
import { Button } from '@/shared/ui/Button/Button';
import {
  getPersonalDashboards,
  getOfficialDashboard,
} from '@/entities/dashboard/model/dashboardDb';
import styles from './workspace.module.css';

const personalDashboards = getPersonalDashboards();
const officialDashboard = getOfficialDashboard();

export default function WorkspacePage() {
  return (
    <AuthGate allowedRoles={['creator', 'admin']}>
      <section className={styles.section}>
        <p className={styles.eyebrow}>Рабочее пространство</p>
        <h1 className={styles.title}>Ваши дашборды и источники</h1>
        <p className={styles.subtitle}>
          Управляйте личными дашбордами, подключениями и датасетами. Ниже — список
          доступных дашбордов из нашей «имитации БД».
        </p>
        <div className={styles.actions}>
          <Link href="/workspace/dashboards">
            <Button variant="primary">Перейти к дашбордам</Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Открыть официальный</Button>
          </Link>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2>Доступные дашборды</h2>
          <span className={styles.caption}>
            В базе: {personalDashboards.length} личных + официальный
          </span>
        </div>
        <div className={styles.cards}>
          {officialDashboard && (
            <Link
              href={`/workspace/dashboards/${officialDashboard.id}`}
              className={styles.card}
            >
              <div className={styles.badge}>Официальный</div>
              <h3 className={styles.cardTitle}>{officialDashboard.title}</h3>
              <p className={styles.cardDesc}>
                {officialDashboard.pages[0]?.description ??
                  'Ключевые показатели компании и команды.'}
              </p>
            </Link>
          )}

          {personalDashboards.map((dashboard) => (
            <Link
              key={dashboard.id}
              href={`/workspace/dashboards/${dashboard.id}`}
              className={styles.card}
            >
              <div className={styles.badge}>Личный</div>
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

