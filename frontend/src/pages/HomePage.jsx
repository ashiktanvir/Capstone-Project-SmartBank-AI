import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    Sparkles,
    ShieldCheck,
    ArrowRight,
    Zap,
    TrendingUp,
    Calculator,
    CheckCircle2,
    Sliders,
    Bot,
    Clock,
    Lock,
    Building2,
    Percent,
    Award
} from 'lucide-react';
import { useGetLoanProductsQuery, useGetPublicStatsQuery } from '../services/smartBankApi';

export default function HomePage() {
    const token = localStorage.getItem('access_token');
    const location = useLocation();
    const { data: products, isLoading, isError } = useGetLoanProductsQuery();
    const { data: stats, isLoading: statsLoading } = useGetPublicStatsQuery();

    const formatDisbursedCapital = (amount) => {
        if (!amount || amount === 0) return '৳0';
        if (amount >= 1_000_000_000) {
            return `৳${(amount / 1_000_000_000).toFixed(1)}B+`;
        }
        if (amount >= 1_000_000) {
            return `৳${(amount / 1_000_000).toFixed(1)}M+`;
        }
        if (amount >= 1_000) {
            return `৳${(amount / 1_000).toFixed(0)}K+`;
        }
        return `৳${Number(amount).toLocaleString()}`;
    };

    // Interactive Loan Calculator State
    const [calcAmount, setCalcAmount] = useState(300000);
    const [calcTenure, setCalcTenure] = useState(24);
    const [calcRate, setCalcRate] = useState(9.5);

    useEffect(() => {
        if (location.hash === '#loan-products') {
            const el = document.getElementById('loan-products');
            if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
            }
        }
    }, [location]);

    // Calculate EMI: [P * r * (1+r)^n] / [(1+r)^n - 1]
    const monthlyRate = calcRate / 12 / 100;
    const emi =
        calcRate <= 0
            ? Math.round(calcAmount / (calcTenure || 1))
            : Math.round(
                (calcAmount * monthlyRate * Math.pow(1 + monthlyRate, calcTenure)) /
                (Math.pow(1 + monthlyRate, calcTenure) - 1)
            ) || 0;
    const totalPayable = emi * calcTenure;
    const totalInterest = Math.max(0, totalPayable - calcAmount);

    return (
        <div className="relative min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 overflow-hidden bg-grid-pattern transition-colors duration-200">
            {/* Ambient Lighting Orbs */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-emerald-500/10 dark:bg-emerald-500/20 blur-[140px] pointer-events-none rounded-full" />
            <div className="absolute top-96 right-0 w-[500px] h-[350px] bg-teal-500/10 dark:bg-teal-500/15 blur-[130px] pointer-events-none rounded-full" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-24 relative z-10">
                {/* HERO SECTION */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                    {/* Left Headline Column */}
                    <div className="lg:col-span-7 space-y-6">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-semibold tracking-wide">
                            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                            <span>Powered by Google Gemini AI • Commercial Banking Standard</span>
                        </div>

                        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                            Banking Reimagined by{' '}
                            <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-cyan-600 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-400 bg-clip-text text-transparent">
                                Artificial Intelligence.
                            </span>
                        </h1>

                        <p className="text-slate-600 dark:text-slate-200 text-lg sm:text-xl font-normal max-w-2xl leading-relaxed">
                            Experience automated loan pre-approvals, intelligent personalized advisory, and frictionless
                            fund transfers—engineered with enterprise bank security.
                        </p>

                        <div className="flex flex-wrap items-center gap-4 pt-2">
                            <Link
                                to="/ai-advisor"
                                className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-white font-bold text-base shadow-glow-sm hover:shadow-glow-md transition-all duration-300 transform hover:-translate-y-0.5"
                            >
                                <Bot className="w-5 h-5" />
                                <span>Consult Gemini AI Advisor</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>

                            {!token ? (
                                <Link
                                    to="/register"
                                    className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white dark:bg-slate-900/90 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white font-semibold text-base border border-slate-300 dark:border-slate-700/80 shadow-sm transition-all duration-200"
                                >
                                    <span>Open Account in 2 Mins</span>
                                </Link>
                            ) : (
                                <Link
                                    to="/dashboard"
                                    className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white dark:bg-slate-900/90 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white font-semibold text-base border border-slate-300 dark:border-slate-700/80 shadow-sm transition-all duration-200"
                                >
                                    <span>Access Customer Portal</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            )}
                        </div>

                        {/* Trust Metrics Bar */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 border-t border-slate-200 dark:border-slate-800/80">
                            <div>
                                <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                                    {statsLoading ? (
                                        <span className="inline-block w-20 h-7 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
                                    ) : (
                                        formatDisbursedCapital(stats?.disbursed_capital)
                                    )}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-300 font-medium">
                                    Disbursed Capital
                                </p>
                            </div>
                            <div>
                                <p className="font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400">99.4%</p>
                                <p className="text-xs text-slate-500 dark:text-slate-300 font-medium">AI Accuracy Rate</p>
                            </div>
                            <div>
                                <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">&lt; 3 Min</p>
                                <p className="text-xs text-slate-500 dark:text-slate-300 font-medium">Instant Pre-Check</p>
                            </div>
                            <div>
                                <p className="font-display text-2xl font-bold text-teal-600 dark:text-teal-400">256-Bit</p>
                                <p className="text-xs text-slate-500 dark:text-slate-300 font-medium">Bank-Grade AES</p>
                            </div>
                        </div>
                    </div>

                    {/* Right Interactive Loan EMI Calculator Widget */}
                    <div className="lg:col-span-5">
                        <div className="relative p-6 sm:p-7 rounded-3xl glass-card space-y-5">
                            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                                <div className="flex items-center gap-2.5">
                                    <div className="p-2 rounded-lg bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                                        <Calculator className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900 dark:text-white text-base">Instant EMI Calculator</h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-300">Estimate your monthly installment</p>
                                    </div>
                                </div>
                                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                                    {calcRate}% APR
                                </span>
                            </div>

                            {/* 3 Variables: Loan Amount, Tenure, Interest Rate */}
                            <div className="space-y-4">
                                {/* 1. Loan Amount */}
                                <div>
                                    <div className="flex justify-between items-center text-xs mb-1.5">
                                        <label className="text-slate-700 dark:text-slate-200 font-medium">Loan Amount (৳ BDT)</label>
                                        <div className="flex items-center gap-1">
                                            <span className="text-slate-400 text-xs">৳</span>
                                            <input
                                                type="number"
                                                min="10000"
                                                max="5000000"
                                                step="10000"
                                                value={calcAmount}
                                                onChange={(e) => setCalcAmount(Math.max(0, Number(e.target.value)))}
                                                className="w-28 glass-input rounded-lg px-2.5 py-1 text-right font-display font-bold text-slate-900 dark:text-white text-sm"
                                            />
                                        </div>
                                    </div>
                                    <input
                                        type="range"
                                        min="50000"
                                        max="3000000"
                                        step="25000"
                                        value={calcAmount}
                                        onChange={(e) => setCalcAmount(Number(e.target.value))}
                                        className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                    />
                                    <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-300 mt-0.5">
                                        <span>৳50,000</span>
                                        <span>৳3,000,000</span>
                                    </div>
                                </div>

                                {/* 2. Tenure */}
                                <div>
                                    <div className="flex justify-between items-center text-xs mb-1.5">
                                        <label className="text-slate-700 dark:text-slate-200 font-medium">Tenure (Months)</label>
                                        <div className="flex items-center gap-1">
                                            <input
                                                type="number"
                                                min="3"
                                                max="120"
                                                step="1"
                                                value={calcTenure}
                                                onChange={(e) => setCalcTenure(Math.max(1, Number(e.target.value)))}
                                                className="w-20 glass-input rounded-lg px-2.5 py-1 text-right font-display font-bold text-slate-900 dark:text-white text-sm"
                                            />
                                            <span className="text-slate-400 text-xs">mo</span>
                                        </div>
                                    </div>
                                    <input
                                        type="range"
                                        min="6"
                                        max="60"
                                        step="6"
                                        value={calcTenure}
                                        onChange={(e) => setCalcTenure(Number(e.target.value))}
                                        className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                    />
                                    <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-300 mt-0.5">
                                        <span>6 Months</span>
                                        <span>60 Months ({Math.round(calcTenure / 12 * 10) / 10} yrs)</span>
                                    </div>
                                </div>

                                {/* 3. Interest Rate */}
                                <div>
                                    <div className="flex justify-between items-center text-xs mb-1.5">
                                        <label className="text-slate-700 dark:text-slate-200 font-medium">Interest Rate (% APR)</label>
                                        <div className="flex items-center gap-1">
                                            <input
                                                type="number"
                                                step="0.1"
                                                min="0.1"
                                                max="30"
                                                value={calcRate}
                                                onChange={(e) => setCalcRate(Math.max(0, Number(e.target.value)))}
                                                className="w-20 glass-input rounded-lg px-2.5 py-1 text-right font-display font-bold text-emerald-600 dark:text-emerald-400 text-sm"
                                            />
                                            <span className="text-slate-400 text-xs">%</span>
                                        </div>
                                    </div>
                                    <input
                                        type="range"
                                        min="1"
                                        max="25"
                                        step="0.1"
                                        value={calcRate}
                                        onChange={(e) => setCalcRate(Number(e.target.value))}
                                        className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                    />
                                    <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-300 mt-0.5">
                                        <span>1.0% APR</span>
                                        <span>25.0% APR</span>
                                    </div>
                                </div>
                            </div>

                            {/* Output: Estimated Monthly EMI */}
                            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-2.5">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-300 font-semibold">
                                        Estimated Monthly EMI
                                    </span>
                                    <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 font-display">
                                        ৳{emi.toLocaleString()}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800/80 text-xs">
                                    <div>
                                        <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Total Interest</span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-100">৳{totalInterest.toLocaleString()}</span>
                                    </div>
                                    <div>
                                        <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Total Repayable</span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-100">৳{totalPayable.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* BENTO FEATURE HIGHLIGHTS */}
                <div className="space-y-8">
                    <div className="text-center max-w-2xl mx-auto space-y-3">
                        <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                            Core Capabilities
                        </span>
                        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                            Engineered for Intelligence & Trust
                        </h2>
                        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base">
                            SmartBank AI blends machine intelligence with compliant banking standards to deliver an ultra-fast customer experience.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Feature 1 */}
                        <div className="p-7 rounded-3xl glass-card space-y-4">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                                <Bot className="w-6 h-6" />
                            </div>
                            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">Gemini Loan Advisor</h3>
                            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                                Discuss your financial objectives in natural language. Our integrated Gemini AI assesses
                                debt-to-income and generates custom document checklists instantly.
                            </p>
                            <div className="pt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Real-time affordability verification</span>
                            </div>
                        </div>

                        {/* Feature 2 */}
                        <div className="p-7 rounded-3xl glass-card space-y-4">
                            <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center border border-teal-500/20">
                                <Zap className="w-6 h-6" />
                            </div>
                            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">Instant Account Transfers</h3>
                            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                                Move funds across SmartBank accounts with zero fees and real-time reconciliation.
                                Enjoy instant digital receipts and complete transaction trail transparency.
                            </p>
                            <div className="pt-2 text-xs font-semibold text-teal-600 dark:text-teal-400 flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Sub-second atomic settlement</span>
                            </div>
                        </div>

                        {/* Feature 3 */}
                        <div className="p-7 rounded-3xl glass-card space-y-4">
                            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center border border-cyan-500/20">
                                <ShieldCheck className="w-6 h-6" />
                            </div>
                            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">Bank-Grade Compliance</h3>
                            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                                Robust JWT rotating session authentication, minimum reserve safeguards (৳500 / ৳1,000),
                                and dedicated Loan Officer underwriting controls.
                            </p>
                            <div className="pt-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Encrypted ledger statements</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* LOAN PRODUCTS CATALOG */}
                <div id="loan-products" className="scroll-mt-28 space-y-8">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                                Portfolio
                            </span>
                            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-2">
                                Competitive Loan Products
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 text-sm mt-1">
                                Transparent interest rates, flexible tenure terms, and zero hidden origination fees.
                            </p>
                        </div>
                    </div>

                    {isLoading && (
                        <div className="p-12 text-center rounded-2xl glass-card">
                            <div className="inline-block w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                            <p className="text-slate-500 dark:text-slate-300 text-sm">Loading real-time loan catalog from SmartBank Core...</p>
                        </div>
                    )}

                    {isError && (
                        <div className="p-6 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300 text-sm">
                            <p className="font-semibold">Unable to fetch live loan products from backend.</p>
                            <p className="text-xs text-red-500 dark:text-red-400 mt-1">
                                Ensure Django backend server is running on port 8000 with CORS allowed.
                            </p>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {products?.map((loan) => (
                            <div
                                key={loan.id}
                                className="p-6 rounded-3xl glass-card flex flex-col justify-between group hover:border-emerald-500/40 transition-all duration-300"
                            >
                                <div className="space-y-4">
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">
                                            {loan.name}
                                        </h3>
                                        <span className="px-3 py-1 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20 dark:border-emerald-500/30">
                                            {loan.interest_rate}% APR
                                        </span>
                                    </div>

                                    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed line-clamp-3">
                                        {loan.description || 'Flexible digital credit financing tailored for personal and professional milestones.'}
                                    </p>

                                    {/* Parameters Matrix */}
                                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                                        <div className="flex justify-between">
                                            <span className="text-slate-500 dark:text-slate-300">Maximum Limit</span>
                                            <span className="font-bold text-slate-800 dark:text-white">৳{Number(loan.max_amount).toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500 dark:text-slate-300">Max Tenure</span>
                                            <span className="font-bold text-slate-800 dark:text-white">{loan.max_tenure_months} Months</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500 dark:text-slate-300">Processing Time</span>
                                            <span className="font-semibold text-emerald-600 dark:text-emerald-400">Instant AI Check</span>
                                        </div>
                                    </div>
                                </div>

                                <Link
                                    to={token ? '/dashboard' : '/login'}
                                    state={{ selectedProductId: loan.id }}
                                    className="mt-6 flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-emerald-600 dark:hover:bg-emerald-500 dark:hover:text-slate-950 text-white font-bold text-sm transition-all duration-200 shadow-sm border border-transparent dark:border-slate-700/60"
                                >
                                    <span>Apply for {loan.name}</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>

                {/* AI ADVISOR CALLOUT BANNER */}
                <div className="p-8 md:p-12 rounded-3xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 dark:from-slate-900 dark:via-indigo-950/40 dark:to-slate-900 border border-emerald-200/80 dark:border-slate-700/60 shadow-xl relative overflow-hidden">
                    <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 blur-[100px] pointer-events-none rounded-full" />
                    <div className="max-w-2xl space-y-4 relative z-10">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                            <Bot className="w-3.5 h-3.5" />
                            <span>Instant Financial Guidance</span>
                        </span>
                        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                            Not sure which loan fits your monthly budget?
                        </h2>
                        <p className="text-slate-600 dark:text-slate-300 text-base">
                            Ask our Google Gemini AI assistant. Share your goals, monthly salary, and expected tenure to
                            get a tailored recommendation and personalized documentation roadmap.
                        </p>
                        <div className="pt-2">
                            <Link
                                to="/ai-advisor"
                                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md transition-all"
                            >
                                <Sparkles className="w-4 h-4" />
                                <span>Try SmartBank AI Advisor Now</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* FOOTER */}
                <footer className="pt-12 border-t border-slate-200 dark:border-slate-900 text-slate-500 dark:text-slate-400 text-xs flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-[10px]">
                            SB
                        </div>
                        <span className="font-semibold text-slate-800 dark:text-slate-300">SmartBank AI Commercial Banking</span>
                        <span>• Enterprise-Grade Financial Platform</span>
                    </div>
                    <div className="flex items-center gap-6">
                        <Link to="/" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">Products</Link>
                        <Link to="/ai-advisor" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">AI Advisor</Link>
                        <span className="text-slate-300 dark:text-slate-700">|</span>
                        <span>256-Bit SSL Encrypted</span>
                    </div>
                </footer>
            </div>
        </div>
    );
}