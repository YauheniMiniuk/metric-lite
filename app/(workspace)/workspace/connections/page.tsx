import { AuthGate } from '@/features/auth/ui/AuthGate/AuthGate';
import styles from '../workspace.module.css';

export default function WorkspaceConnectionsPage() {
  return (
    <AuthGate allowedRoles={['creator', 'admin']}>
      <section className={styles.section}>
        <p className={styles.eyebrow}>Подключения</p>
        <h1 className={styles.title}>Источники данных</h1>
        <p className={styles.subtitle}>
          В будущем здесь будет каталог подключений, статусы интеграций и тестовые подключения
          к источникам данных.
        </p>
        <p className={styles.placeholder}>Пока это заглушка.</p>
      </section>
    </AuthGate>
  );
}

