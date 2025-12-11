'use client';

import { useRouter } from 'next/navigation';
import { Modal } from '@/shared/ui/Modal/Modal';
import { LoginForm } from '../LoginForm/LoginForm';

export const LoginModal = () => {
  const router = useRouter();

  const handleClose = () => {
    router.back(); // Возвращаемся назад по истории (закрываем интерцепт)
  };

  return (
    <Modal isOpen={true} onClose={handleClose} title="Вход в аккаунт">
      <LoginForm onSuccess={handleClose} />
    </Modal>
  );
};