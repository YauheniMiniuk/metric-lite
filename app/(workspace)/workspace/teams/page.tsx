import { AuthGate } from '@/features/auth/ui/AuthGate/AuthGate';
import styles from '../workspace.module.css';

export default function WorkspaceTeamsPage() {
  return (
    <AuthGate allowedRoles={['admin']}>
      <section className={styles.section}>
        <p className={styles.eyebrow}>Администрирование</p>
        <h1 className={styles.title}>Команды и участники</h1>
        <p className={styles.subtitle}>
          Настройка команд, участников и их ролей появится в этой секции.
        </p>
        <p className={styles.placeholder}>Пока это заглушка.</p>
      </section>
    </AuthGate>
  );
}



