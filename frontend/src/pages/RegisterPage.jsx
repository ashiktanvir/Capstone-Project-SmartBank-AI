import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
    User,
    Mail,
    Phone,
    Lock,
    Eye,
    EyeOff,
    CheckCircle2,
    AlertCircle,
    UserPlus,
    Building2,
    ShieldCheck,
    Coins,
    Briefcase,
    Sparkles
} from 'lucide-react';
import { useRegisterUserMutation } from '../services/smartBankApi';

const ACCOUNT_DETAILS = {
    SAVINGS: {
        title: 'Savings Account',
        minBalance: 500,
        interest: '4.50% p.a.',
        idealFor: 'Individuals saving for personal goals & daily banking',
        perks: 'Earns monthly interest, free digital transfers, eligible for Personal & Education Loans.',
    },
    CURRENT: {
        title: 'Current Account',
        minBalance: 1000,
        interest: '0.00% (Transactional)',
        idealFor: 'Entrepreneurs, freelancers & SME business operations',
        perks: 'Unlimited daily transactions, higher transfer limits, priority eligibility for SME Business Loans.',
    },
};

export default function RegisterPage() {
    const navigate = useNavigate();
    const token = localStorage.getItem('access_token');
    const [registerUser, { isLoading, error }] = useRegisterUserMutation();

    const [validationError, setValidationError] = useState('');
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        full_name: '',
        phone: '',
        monthly_income: '',
        account_type: 'SAVINGS',
        initial_deposit: 500,
    });
    const [showPassword, setShowPassword] = useState(false);

    if (token) {
        return <Navigate to="/dashboard" replace />;
    }

    const selectedPlan = ACCOUNT_DETAILS[formData.account_type];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setValidationError('');

        if (name === 'account_type') {
            const nextMin = ACCOUNT_DETAILS[value].minBalance;
            setFormData((prev) => ({
                ...prev,
                account_type: value,
                initial_deposit: Math.max(Number(prev.initial_deposit) || 0, nextMin),
            }));
            return;
        }

        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectAccountType = (typeKey) => {
        setValidationError('');
        const nextMin = ACCOUNT_DETAILS[typeKey].minBalance;
        setFormData((prev) => ({
            ...prev,
            account_type: typeKey,
            initial_deposit: Math.max(Number(prev.initial_deposit) || 0, nextMin),
        }));
    };

    const validateForm = () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const bdPhoneRegex = /^(?:\+8801|01)[3-9]\d{8}$/;

        if (!emailRegex.test(formData.email.trim())) {
            return 'Please enter a valid email address so we can send your Welcome Email.';
        }
        if (!bdPhoneRegex.test(formData.phone.trim())) {
            return 'Please enter a valid 11-digit Bangladeshi phone number (e.g., 01712345678 or +8801712345678).';
        }
        if (Number(formData.initial_deposit) < selectedPlan.minBalance) {
            return `Minimum opening balance for a ${selectedPlan.title} is ৳${selectedPlan.minBalance.toLocaleString()}.`;
        }
        if (formData.password.length < 8) {
            return 'Password must be at least 8 characters long.';
        }
        return '';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setValidationError('');

        const clientError = validateForm();
        if (clientError) {
            setValidationError(clientError);
            return;
        }

        try {
            await registerUser({
                ...formData,
                username: formData.username.trim(),
                email: formData.email.trim().toLowerCase(),
                phone: formData.phone.trim(),
                monthly_income: Number(formData.monthly_income),
                initial_deposit: Number(formData.initial_deposit),
            }).unwrap();

            navigate('/login');
        } catch (err) {
            console.error('Registration failed:', err);
        }
    };

    const formatBackendError = (errData) => {
        if (!errData) return 'Registration failed. Please check your inputs.';
        if (typeof errData === 'string') return errData;
        return Object.entries(errData)
            .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(' ') : msgs}`)
            .join(' | ');
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 py-12 px-4 sm:px-6 lg:px-8 bg-grid-pattern relative overflow-hidden">
            {/* Ambient Lighting */}
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-emerald-500/10 blur-[140px] pointer-events-none rounded-full" />

            <div className="max-w-3xl mx-auto space-y-8 relative z-10">
                <div className="text-center space-y-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                        2-Minute Digital Onboarding
                    </span>
                    <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                        Open Digital Account
                    </h1>
                    <p className="text-slate-600 dark:text-slate-300 text-sm max-w-md mx-auto">
                        Create your SmartBank AI customer profile and activate your instant bank account.
                    </p>
                </div>

                <div className="p-8 sm:p-10 rounded-3xl glass-card border border-slate-200/80 dark:border-white/10 shadow-2xl">
                    {(validationError || error) && (
                        <div className="mb-6 p-4 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs flex items-start gap-2.5">
                            <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                            <span>{validationError || formatBackendError(error?.data)}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Two Account Types Selection (Earlier Design with Restored Specs) */}
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2.5">
                                Select Account Type
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {Object.entries(ACCOUNT_DETAILS).map(([key, details]) => {
                                    const isSelected = formData.account_type === key;
                                    return (
                                        <div
                                            key={key}
                                            onClick={() => handleSelectAccountType(key)}
                                            className={`p-4 rounded-2xl cursor-pointer border transition-all ${
                                                isSelected
                                                    ? 'bg-emerald-500/15 border-emerald-500 shadow-glow-sm'
                                                    : 'bg-slate-100 dark:bg-slate-900/80 border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-emerald-500/40'
                                            }`}
                                        >
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="font-bold text-slate-900 dark:text-white text-sm">{details.title}</span>
                                                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                                    {details.interest}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-600 dark:text-slate-300 mb-2">{details.idealFor}</p>
                                            <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-200 dark:border-white/10">
                                                <span className="text-slate-700 dark:text-slate-300 font-medium">
                                                    Min Balance: ৳{details.minBalance.toLocaleString()}
                                                </span>
                                                <span className={`text-[10px] font-bold uppercase ${isSelected ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                                                    {isSelected ? 'Selected' : 'Select'}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Full Name */}
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                Full Name
                            </label>
                            <input
                                type="text"
                                name="full_name"
                                required
                                placeholder="e.g. Tanvir Ahmed"
                                value={formData.full_name}
                                onChange={handleChange}
                                className="w-full glass-input rounded-xl px-4 py-3 text-sm"
                            />
                        </div>

                        {/* Username & Phone */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                    Username
                                </label>
                                <input
                                    type="text"
                                    name="username"
                                    required
                                    placeholder="tanvir26"
                                    value={formData.username}
                                    onChange={handleChange}
                                    className="w-full glass-input rounded-xl px-4 py-3 text-sm font-mono"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                    Phone Number (11-digit BD)
                                </label>
                                <input
                                    type="tel"
                                    name="phone"
                                    required
                                    placeholder="01712345678"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="w-full glass-input rounded-xl px-4 py-3 text-sm"
                                />
                            </div>
                        </div>

                        {/* Email & Monthly Income */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    required
                                    placeholder="name@example.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full glass-input rounded-xl px-4 py-3 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                    Monthly Income (৳ BDT)
                                </label>
                                <input
                                    type="number"
                                    name="monthly_income"
                                    required
                                    min="0"
                                    placeholder="e.g. 60000"
                                    value={formData.monthly_income}
                                    onChange={handleChange}
                                    className="w-full glass-input rounded-xl px-4 py-3 text-sm"
                                />
                            </div>
                        </div>

                        {/* Account Type & Opening Balance Inputs */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                    Account Type Selection
                                </label>
                                <select
                                    name="account_type"
                                    value={formData.account_type}
                                    onChange={handleChange}
                                    className="w-full glass-input rounded-xl px-4 py-3 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                                >
                                    <option value="SAVINGS" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                                        Savings Account (Min ৳500)
                                    </option>
                                    <option value="CURRENT" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                                        Current Account (Min ৳1,000)
                                    </option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                    Opening Balance (Min ৳{selectedPlan.minBalance.toLocaleString()})
                                </label>
                                <input
                                    type="number"
                                    name="initial_deposit"
                                    required
                                    min={selectedPlan.minBalance}
                                    value={formData.initial_deposit}
                                    onChange={handleChange}
                                    className="w-full glass-input rounded-xl px-4 py-3 text-sm"
                                />
                            </div>
                        </div>

                        {/* Earlier Dynamic Account Details Card */}
                        <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900/95 border border-slate-200 dark:border-white/10 space-y-1.5 text-xs">
                            <div className="flex justify-between items-center font-bold text-slate-900 dark:text-white">
                                <span className="flex items-center gap-1.5">
                                    <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                    <span>{selectedPlan.title} Details</span>
                                </span>
                                <span className="text-emerald-600 dark:text-emerald-400 font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                    Min Balance: ৳{selectedPlan.minBalance.toLocaleString()} • {selectedPlan.interest}
                                </span>
                            </div>
                            <p className="text-slate-600 dark:text-slate-300">
                                <span className="font-semibold text-slate-800 dark:text-slate-200">Best for:</span> {selectedPlan.idealFor}
                            </p>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                <span className="font-semibold text-slate-800 dark:text-slate-200">Perks:</span> {selectedPlan.perks}
                            </p>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                Password (Min. 8 characters)
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    required
                                    minLength={8}
                                    placeholder="Minimum 8 characters"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="w-full glass-input rounded-xl px-4 py-3 pr-10 text-sm"
                                />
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
                            className="w-full py-4 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-white dark:text-slate-950 font-bold text-sm shadow-glow-sm hover:shadow-glow-md transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white dark:border-slate-950 border-t-transparent rounded-full animate-spin" />
                                    <span>Opening Digital Account & Ledger...</span>
                                </>
                            ) : (
                                <>
                                    <UserPlus className="w-4 h-4" />
                                    <span>Create Account & Activate</span>
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-slate-200 dark:border-white/10 text-center text-xs text-slate-500 dark:text-slate-300">
                        <span>Already have an account? </span>
                        <Link to="/login" className="font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 transition">
                            Sign In
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}