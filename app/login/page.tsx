'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { LoginForm } from '@/components/auth/LoginForm';

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/chat');
    }
  }, [isAuthenticated, isLoading, router]);

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center p-4 sm:p-8 bg-zinc-50 dark:bg-zinc-950">
      <LoginForm />
    </div>
  );
}
