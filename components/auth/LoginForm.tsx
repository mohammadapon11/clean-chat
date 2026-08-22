'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { ApiError } from '@/services/api/client';
import { Phone, User as UserIcon, MessageSquare, AlertCircle } from 'lucide-react';

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();

  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [errors, setErrors] = useState<{ phone?: string; name?: string; general?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validatePhone = (val: string): string | null => {
    const trimmed = val.trim();
    if (!trimmed) {
      return 'Phone number is required';
    }
    // Allow digits, optional leading +, spaces, hyphens, parentheses, and dots
    const validCharsRegex = /^\+?[0-9\s\-().]+$/;
    if (!validCharsRegex.test(trimmed)) {
      return 'Phone number can only contain digits, "+", spaces, hyphens, parentheses, and dots';
    }
    // Count actual digits
    const digitsOnly = trimmed.replace(/\D/g, '');
    if (digitsOnly.length < 3) {
      return 'Phone number must contain at least 3 digits';
    }
    if (trimmed.length > 25) {
      return 'Phone number is too long (maximum 25 characters)';
    }
    return null;
  };

  const validateName = (val: string): string | null => {
    const trimmed = val.trim();
    if (!trimmed) {
      return 'Full name is required';
    }
    if (trimmed.length < 2) {
      return 'Name must be at least 2 characters';
    }
    if (trimmed.length > 50) {
      return 'Name must be at most 50 characters';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const phoneError = validatePhone(phone);
    const nameError = validateName(name);

    if (phoneError || nameError) {
      setErrors({
        phone: phoneError || undefined,
        name: nameError || undefined,
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      await login({
        phone: phone.trim(),
        name: name.trim(),
      });
      router.push('/chat');
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        if (err.details && err.details.length > 0) {
          const fieldErrors: { phone?: string; name?: string; general?: string } = {};
          err.details.forEach((detail) => {
            if (detail.path === 'phone') fieldErrors.phone = detail.message;
            else if (detail.path === 'name') fieldErrors.name = detail.message;
            else fieldErrors.general = detail.message;
          });
          setErrors(fieldErrors);
        } else {
          setErrors({ general: err.message });
        }
      } else if (err instanceof Error) {
        setErrors({ general: err.message });
      } else {
        setErrors({ general: 'An unexpected error occurred during login. Please try again.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-xl shadow-zinc-200/50 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-500/30">
          <MessageSquare className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Welcome to Clean Chat
        </h1>
        <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
          Enter your phone and name to log in or create an account
        </p>
      </div>

      {errors.general && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />
          <p className="font-medium leading-5">{errors.general}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <Input
          id="phone"
          name="phone"
          type="tel"
          label="Phone Number"
          placeholder="+15551234567"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
          }}
          error={errors.phone}
          helperText="Include country code (e.g., +15551234567 or 01712345678)"
          leftIcon={<Phone className="h-4 w-4" />}
          autoComplete="tel"
          disabled={isSubmitting}
          required
        />

        <Input
          id="name"
          name="name"
          type="text"
          label="Full Name"
          placeholder="Ada Lovelace"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
          }}
          error={errors.name}
          leftIcon={<UserIcon className="h-4 w-4" />}
          autoComplete="name"
          disabled={isSubmitting}
          required
        />

        <Button
          type="submit"
          className="w-full h-11 text-base font-semibold"
          isLoading={isSubmitting}
          disabled={isSubmitting}
        >
          Continue to Chat
        </Button>
      </form>

      {/* Demo Test Profiles for Reviewers */}
      <div className="mt-6 pt-6 border-t border-zinc-100 dark:border-zinc-800">
        <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-2.5 text-center">
          Quick Demo Accounts (1-Click Test)
        </p>
        <div className="grid grid-cols-3 gap-2">
          {[
            { name: 'Ada Lovelace', phone: '+15551234567' },
            { name: 'Alan Turing', phone: '+15559876543' },
            { name: 'Grace Hopper', phone: '+15554567890' },
          ].map((demo) => (
            <button
              key={demo.phone}
              type="button"
              onClick={() => {
                setPhone(demo.phone);
                setName(demo.name);
                setErrors({});
              }}
              className="flex flex-col items-center justify-center p-2 rounded-xl border border-zinc-200 bg-zinc-50/70 hover:bg-blue-50 hover:border-blue-300 dark:border-zinc-800 dark:bg-zinc-800/50 dark:hover:bg-blue-950/40 dark:hover:border-blue-700 transition-all text-center group cursor-pointer"
            >
              <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 truncate w-full">
                {demo.name.split(' ')[0]}
              </span>
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 truncate w-full">
                {demo.phone.slice(-4)}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
