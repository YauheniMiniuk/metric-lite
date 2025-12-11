import { AuthGate } from '@/features/auth/ui/AuthGate/AuthGate';
import styles from '../workspace.module.css';

export default function WorkspaceChartsPage() {
  return (
    <AuthGate allowedRoles={['creator', 'admin']}>
      <section className={styles.section}>
        <p className={styles.eyebrow}>Графики</p>
        <h1 className={styles.title}>Раздел графиков</h1>
        <p className={styles.subtitle}>
          Здесь появится управление графиками, библиотека визуализаций и сохраненные шаблоны.
        </p>
        <p className={styles.placeholder}>Пока это заглушка.</p>
      </section>
    </AuthGate>
  );
}

