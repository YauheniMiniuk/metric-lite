'use client';

import { useUserStore } from '@/entities/session/model/useUserStore';
import styles from './WelcomeBanner.module.css';

export const WelcomeBanner = () => {
  const { user } = useUserStore();
  
  // Гидратация: на сервере user null, на клиенте подгрузится.
  // Можно добавить skeleton, если критично.
  const name = user?.name || 'Гость';

  return (
    <div className={styles.banner}>
      <h1 className={styles.title}>
        Добро пожаловать, <span className={styles.name}>{name}</span>! 👋
      </h1>
      <p className={styles.subtitle}>
        Вот что происходит в твоих проектах сегодня.
      </p>
    </div>
  );
};