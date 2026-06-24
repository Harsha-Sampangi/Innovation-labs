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
import { signInWithEmail, signInWithGoogle, signOut, getUserRole } from '@/lib/auth/actions';

function AdminLoginForm() {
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
    if (role !== 'admin' && role !== 'team_member') {
      await signOut();
      toast.error('This account does not have access to the Admin portal.');
      setLoading(false);
      return;
    }

    toast.success('Welcome back!');
    router.push(redirect || '/admin');
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden px-4 bg-slate-950">
      <div className="absolute inset-0 grid-pattern opacity-10" />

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
          <p className="text-sm text-slate-400 mt-2">Team Operations Portal</p>
        </div>

        <Card className="border-slate-800 bg-slate-900 shadow-2xl text-slate-100">
          <CardContent className="p-6 sm:p-8">
            <div className="mb-6">
              <h1 className="font-heading text-2xl font-bold">Admin Login</h1>
              <p className="text-sm text-slate-400 mt-1">Sign in to manage projects and team operations.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-300">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@innovationlabs.in"
                  className="bg-slate-950 border-slate-800 text-slate-100"
                  {...register('email')}
                />
                {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-slate-300">Password</Label>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••"
                    className="bg-slate-950 border-slate-800 pr-10 text-slate-100"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  'Sign In as Admin'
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

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-950">
          <Loader2 className="h-8 w-8 animate-spin text-primary relative z-10" />
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
