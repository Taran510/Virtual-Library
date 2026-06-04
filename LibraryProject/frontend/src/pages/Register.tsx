import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ParticleBg } from '../components/common/ParticleBg';
import { UserCheck, Mail, Lock, User as UserIcon, Eye, EyeOff, Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const registerSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['student', 'librarian']),
});

type RegisterForm = z.infer<typeof registerSchema>;

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'student'
    }
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const payload = {
        username: data.username,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        password: data.password,
        roles: [data.role]
      };
      const res = await axios.post('/api/auth/register', payload);
      setSuccess(res.data.message || 'Registration successful! Verification email sent.');
      setTimeout(() => {
        navigate('/login');
      }, 3500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Username or email may already be in use.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-50 dark:bg-[#0b0c14] px-4 py-12 text-slate-800 dark:text-slate-100 transition-colors duration-300">
      <ParticleBg />

      {/* Floating Theme Toggle */}
      <div className="absolute top-4 right-4 z-50">
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#111322]/80 backdrop-blur-md p-3 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-all shadow-md hover:shadow-lg hover:scale-105"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </div>
      
      <div className="absolute top-1/3 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-brand-500/5 dark:bg-brand-500/10 blur-[100px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#111322]/50 p-6 md:p-8 shadow-2xl shadow-slate-200/50 dark:shadow-none backdrop-blur-md"
      >
        <div className="flex flex-col items-center mb-6">
          <Link to="/" className="flex items-center gap-2 mb-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center font-bold text-white shadow-lg shadow-brand-500/25">
              V
            </div>
            <span className="font-sans font-bold text-lg tracking-wider text-slate-800 dark:text-white">VIRTUAL LIBRARY</span>
          </Link>
          <h2 className="text-xl font-bold text-slate-855 dark:text-white">Create Library Account</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Get access to books, holds, and digital documents</p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-500 dark:text-rose-400 font-semibold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-400 tracking-wider mb-2">First Name</label>
              <input
                {...register('firstName')}
                type="text"
                className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-[#0b0c14]/60 py-2.5 px-4 text-xs text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-all"
                placeholder="First name"
              />
              {errors.firstName && (
                <span className="mt-1 text-[10px] text-rose-500 dark:text-rose-400 font-medium">{errors.firstName.message}</span>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-400 tracking-wider mb-2">Last Name</label>
              <input
                {...register('lastName')}
                type="text"
                className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-[#0b0c14]/60 py-2.5 px-4 text-xs text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-all"
                placeholder="Last name"
              />
              {errors.lastName && (
                <span className="mt-1 text-[10px] text-rose-500 dark:text-rose-400 font-medium">{errors.lastName.message}</span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-400 tracking-wider mb-2">Username</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <UserIcon className="h-4 w-4" />
              </span>
              <input
                {...register('username')}
                type="text"
                className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-[#0b0c14]/60 py-2.5 pl-10 pr-4 text-xs text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-all"
                placeholder="Choose username"
              />
            </div>
            {errors.username && (
              <span className="mt-1 text-[10px] text-rose-500 dark:text-rose-400 font-medium">{errors.username.message}</span>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-400 tracking-wider mb-2">Email Address</label>
            <input
              {...register('email')}
              type="email"
              className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-[#0b0c14]/60 py-2.5 px-4 text-xs text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-all"
              placeholder="name@university.edu"
            />
            {errors.email && (
              <span className="mt-1 text-[10px] text-rose-500 dark:text-rose-400 font-medium">{errors.email.message}</span>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-400 tracking-wider mb-2">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <Lock className="h-4 w-4" />
              </span>
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-[#0b0c14]/60 py-2.5 pl-10 pr-10 text-xs text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-all"
                placeholder="Min. 6 characters"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-800 dark:hover:text-white"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <span className="mt-1 text-[10px] text-rose-500 dark:text-rose-400 font-medium">{errors.password.message}</span>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-400 tracking-wider mb-2">Request Account Role</label>
            <div className="grid grid-cols-2 gap-4">
              <label className="relative flex cursor-pointer items-center justify-center rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50/45 dark:bg-[#0b0c14]/40 py-2 text-xs font-semibold text-slate-550 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-all [&:has(input:checked)]:border-brand-500 [&:has(input:checked)]:bg-brand-500/10 [&:has(input:checked)]:text-brand-600 dark:[&:has(input:checked)]:text-brand-400 select-none">
                <input {...register('role')} type="radio" value="student" className="sr-only" />
                Student / Reader
              </label>
              <label className="relative flex cursor-pointer items-center justify-center rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50/45 dark:bg-[#0b0c14]/40 py-2 text-xs font-semibold text-slate-550 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-all [&:has(input:checked)]:border-brand-500 [&:has(input:checked)]:bg-brand-500/10 [&:has(input:checked)]:text-brand-600 dark:[&:has(input:checked)]:text-brand-400 select-none">
                <input {...register('role')} type="radio" value="librarian" className="sr-only" />
                Librarian
              </label>
            </div>
            {errors.role && (
              <span className="mt-1 text-[10px] text-rose-500 dark:text-rose-400 font-medium">{errors.role.message}</span>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-sm font-semibold text-white transition-all shadow-lg shadow-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <p className="mt-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-650 dark:text-brand-400 hover:text-brand-500 dark:hover:text-brand-300 font-bold transition-colors">Sign In</Link>
        </p>
      </motion.div>
    </div>
  );
};
