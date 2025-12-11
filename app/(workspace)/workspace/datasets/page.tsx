import { AuthGate } from '@/features/auth/ui/AuthGate/AuthGate';
import styles from '../workspace.module.css';

export default function WorkspaceDatasetsPage() {
  return (
    <AuthGate allowedRoles={['creator', 'admin']}>
      <section className={styles.section}>
        <p className={styles.eyebrow}>Датасеты</p>
        <h1 className={styles.title}>Хранилище данных</h1>
        <p className={styles.subtitle}>
          Планируем добавить список датасетов, управление схемами и превью данных прямо в
          рабочем пространстве.
        </p>
        <p className={styles.placeholder}>Пока это заглушка.</p>
      </section>
    </AuthGate>
  );
}

