import { AuthGate } from '@/features/auth/ui/AuthGate/AuthGate';
import styles from '../workspace.module.css';

export default function WorkspaceUsersPage() {
  return (
    <AuthGate allowedRoles={['admin']}>
      <section className={styles.section}>
        <p className={styles.eyebrow}>Администрирование</p>
        <h1 className={styles.title}>Пользователи</h1>
        <p className={styles.subtitle}>
          Здесь появится список пользователей, управление ролями и статусами.
        </p>
        <p className={styles.placeholder}>Пока это заглушка.</p>
      </section>
    </AuthGate>
  );
}



