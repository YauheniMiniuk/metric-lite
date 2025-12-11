'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/shared/ui/Button/Button';
import { useUserStore, type UserRole } from '@/entities/session/model/useUserStore';

const roles: UserRole[] = ['user', 'creator', 'admin'];

export default function RegisterPage() {
  const login = useUserStore((s) => s.login);
  const router = useRouter();
  const [name, setName] = useState('New User');
  const [role, setRole] = useState<UserRole>('user');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    login({ id: Date.now(), name, role });
    router.push('/');
  };

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--background)',
        padding: '1rem',
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          background: 'var(--surface)',
          padding: '2rem',
          borderRadius: '12px',
          width: '100%',
          maxWidth: '420px',
          boxShadow: 'var(--shadow)',
          border: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}
      >
        <h1 style={{ textAlign: 'center', color: 'var(--foreground)' }}>Регистрация</h1>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <span style={{ fontWeight: 600 }}>Имя</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ваше имя"
            style={{
              padding: '0.75rem',
              borderRadius: '10px',
              border: '1px solid var(--border)',
              background: 'var(--background-alt)',
              color: 'var(--foreground)',
            }}
            required
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <span style={{ fontWeight: 600 }}>Роль</span>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            style={{
              padding: '0.75rem',
              borderRadius: '10px',
              border: '1px solid var(--border)',
              background: 'var(--background-alt)',
              color: 'var(--foreground)',
            }}
          >
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>

        <Button type="submit" variant="primary">
          Создать аккаунт
        </Button>
      </form>
    </div>
  );
}

