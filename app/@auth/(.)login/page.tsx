'use client';
import { LoginModal } from '@/features/auth/ui/LoginModal/LoginModal';

// Перехватчик: рендерит модалку
export default function InterceptedLogin() {
  return <LoginModal />;
}