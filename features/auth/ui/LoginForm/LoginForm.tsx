'use client';

import React from 'react';
import { Button } from '@/shared/ui/Button/Button';
import { useUserStore } from '@/entities/session/model/useUserStore';
import { useRouter } from 'next/navigation';
import styles from './LoginForm.module.css';

export const LoginForm = ({ onSuccess }: { onSuccess?: () => void }) => {
  const login = useUserStore((s) => s.login);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Имитация запроса
    login({ id: 1, name: 'Senior Developer', role: 'user' });
    
    if (onSuccess) {
      onSuccess();
    } else {
      router.push('/');
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label className={styles.label}>Email</label>
        <input type="email" className={styles.input} placeholder="dev@example.com" required />
      </div>
      <div className={styles.field}>
        <label className={styles.label}>Password</label>
        <input type="password" className={styles.input} placeholder="********" required />
      </div>
      <Button type="submit" variant="primary" className={styles.submitBtn}>
        Войти
      </Button>
    </form>
  );
};