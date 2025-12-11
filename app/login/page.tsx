import { LoginForm } from '@/features/auth/ui/LoginForm/LoginForm';
import Link from 'next/link';

// Обычная страница: рендерит форму по центру
export default function LoginPage() {
  return (
    <div style={{ 
      display: 'flex', 
      minHeight: '100vh', 
      alignItems: 'center', 
      justifyContent: 'center',
      backgroundColor: '#f8f9fa' 
    }}>
      <div style={{ 
        background: 'white', 
        padding: '2rem', 
        borderRadius: '12px', 
        width: '100%', 
        maxWidth: '400px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Вход</h1>
        <LoginForm />
        <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.9rem' }}>
          <Link href="/" style={{ color: '#228be6', textDecoration: 'none' }}>
            На главную
          </Link>
        </div>
      </div>
    </div>
  );
}