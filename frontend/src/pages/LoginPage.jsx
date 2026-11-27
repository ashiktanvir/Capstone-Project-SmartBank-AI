import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
    Landmark,
    Lock,
    User,
    Eye,
    EyeOff,
    LogIn,
    ShieldCheck,
    Sparkles,
    CheckCircle2,
    ArrowRight
} from 'lucide-react';
import { smartBankApi, useLoginUserMutation } from '../services/smartBankApi';

export default function LoginPage() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [loginUser, { isLoading, error }] = useLoginUserMutation();
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);

    const token = localStorage.getItem('access_token');
    if (token) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await loginUser({
                username: formData.username.trim(),
                password: formData.password,
            }).unwrap();

            localStorage.setItem('access_token', response.access);
            if (response.refresh) {
                localStorage.setItem('refresh_token', response.refresh);
            }

            dispatch(smartBankApi.util.resetApiState());
            navigate('/dashboard');
        } catch (err) {
            console.error('Login failed:', err);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-grid-pattern relative overflow-hidden">
            {/* Ambient Lighting */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 blur-[130px] pointer-events-none rounded-full" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/10 blur-[130px] pointer-events-none rounded-full" />

            <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
                {/* Left Showcase Banner */}
                <div className="hidden md:block md:col-span-5 space-y-6 pr-4">
                    <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 flex items-center justify-center font-black">
                            <Landmark className="w-5 h-5 stroke-[2.2]" />
                        </div>
                        <span className="font-display font-bold text-2xl text-slate-900 dark:text-white">SmartBank AI</span>
                    </div>

                    <div className="space-y-2">
                        <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">
                            Your Intelligent Financial Command Center.
                        </h2>
                        <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                            Log in to track your active loan applications, execute peer transfers, and consult the Gemini AI financial assistant.
                        </p>
                    </div>

                    <div className="space-y-3 pt-2 text-xs text-slate-700 dark:text-slate-300">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            <span>Instant loan decisions in &lt; 3 minutes</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            <span>Zero-fee digital fund transfers</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            <span>256-Bit bank-grade encryption</span>
                        </div>
                    </div>
                </div>

                {/* Right Form Card */}
                <div className="md:col-span-7 p-8 sm:p-10 rounded-3xl glass-card border border-slate-200/80 dark:border-white/10 shadow-2xl">
                    <div className="space-y-2 mb-6">
                        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Sign In to Your Account</h1>
                        <p className="text-slate-500 dark:text-slate-300 text-xs">
                            Enter your credentials to access your SmartBank dashboard
                        </p>
                    </div>

                    {error && (
                        <div className="p-4 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs mb-6">
                            {error?.data?.detail || 'Invalid username or password. Please try again.'}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                Username
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    required
                                    placeholder="Enter your username"
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    className="w-full glass-input rounded-xl px-4 py-3 pl-10 text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500"
                                />
                                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full glass-input rounded-xl px-4 py-3 pl-10 pr-10 text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500"
                                />
                                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white dark:text-slate-950 font-bold text-sm shadow-glow-sm hover:shadow-glow-md transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white dark:border-slate-950 border-t-transparent rounded-full animate-spin" />
                                    <span>Verifying Credentials...</span>
                                </>
                            ) : (
                                <>
                                    <LogIn className="w-4 h-4" />
                                    <span>Sign In</span>
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-slate-200 dark:border-white/10 text-center text-xs text-slate-500 dark:text-slate-300">
                        <span>Don't have a SmartBank digital account yet? </span>
                        <Link to="/register" className="font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 transition">
                            Open an Account
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}