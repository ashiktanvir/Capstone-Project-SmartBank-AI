import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { smartBankApi, useLoginUserMutation } from '../services/smartBankApi';

export default function LoginPage() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [loginUser, { isLoading, error }] = useLoginUserMutation();
    const [formData, setFormData] = useState({ email: '', password: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await loginUser({
                email: formData.email.trim().toLowerCase(),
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
        <div className="max-w-md mx-auto px-4 py-16">
            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
                <h1 className="text-2xl font-bold text-slate-900 mb-2">Welcome Back</h1>
                <p className="text-slate-500 text-sm mb-6">
                    Sign in with your email address to access your SmartBank AI dashboard.
                </p>

                {error && (
                    <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg mb-4 border border-red-200">
                        {error?.data?.detail || 'Invalid email address or password.'}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                        <input
                            type="email"
                            required
                            placeholder="you@example.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                        <input
                            type="password"
                            required
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-50"
                    >
                        {isLoading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <p className="text-center text-sm text-slate-600 mt-5">
                    Don&apos;t have an account?{' '}
                    <Link to="/register" className="text-emerald-600 font-semibold hover:underline">
                        Open Digital Account
                    </Link>
                </p>
            </div>
        </div>
    );
}