'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Logo } from '@/components/shared/logo';
import { loginSchema, type LoginFormData } from '@/lib/validations';
import { signInWithEmail, signOut, getUserRole } from '@/lib/auth/actions';

function SuperAdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setLoading(true);
    const result = await signInWithEmail(data.email, data.password);

    if (result.error) {
      toast.error(result.error);
      setLoading(false);
      return;
    }

    // Role check
    const role = await getUserRole();
    if (role !== 'super_admin') {
      await signOut();
      toast.error('This account does not have access to the Super Admin portal.');
      setLoading(false);
      return;
    }

    toast.success('Welcome back!');
    router.push(redirect || '/super-admin');
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden px-4 bg-zinc-950">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-zinc-950 to-purple-500/10" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Link href="/">
            <Logo variant="full" className="h-9 w-auto mx-auto brightness-0 invert" />
          </Link>
          <p className="text-sm text-zinc-400 mt-2">Business Control Center</p>
        </div>

        <Card className="border-zinc-800 bg-zinc-900/80 backdrop-blur-xl shadow-2xl text-zinc-100">
          <CardContent className="p-6 sm:p-8">
            <div className="mb-6">
              <h1 className="font-heading text-2xl font-bold">Super Admin Login</h1>
              <p className="text-sm text-zinc-400 mt-1">Sign in to access platform controls.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-zinc-300">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="founder@innovationlabs.in"
                  className="bg-zinc-950 border-zinc-800 text-zinc-100"
                  {...register('email')}
                />
                {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-zinc-300">Password</Label>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••"
                    className="bg-zinc-950 border-zinc-800 pr-10 text-zinc-100"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  'Sign In as Super Admin'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

import { Suspense } from 'react';

export default function SuperAdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-zinc-950">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500 relative z-10" />
        </div>
      }
    >
      <SuperAdminLoginForm />
    </Suspense>
  );
}
