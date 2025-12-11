import { AuthGate } from '@/features/auth/ui/AuthGate/AuthGate';
import styles from '../workspace.module.css';

export default function WorkspaceAuditPage() {
  return (
    <AuthGate allowedRoles={['admin']}>
      <section className={styles.section}>
        <p className={styles.eyebrow}>Мониторинг</p>
        <h1 className={styles.title}>Мониторинг действий</h1>
        <p className={styles.subtitle}>
          Здесь будет аудит действий пользователей и журнал активности в системе.
        </p>
        <p className={styles.placeholder}>Пока это заглушка.</p>
      </section>
    </AuthGate>
  );
}



