import React, { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import {
    Bot,
    Sparkles,
    Send,
    Clock,
    Copy,
    Check,
    ArrowRight,
    HelpCircle,
    CheckCircle2,
    Sliders,
    Coins,
    Calendar,
    FileSpreadsheet,
    Zap
} from 'lucide-react';
import { useAskAIAdvisorMutation, useGetAIRecommendationsQuery } from '../services/smartBankApi';

const QUICK_PROMPTS = [
    {
        title: 'Higher Studies Abroad',
        goal: "Master's degree tuition and visa processing fee in the UK",
        amount: 600000,
        tenure: 36,
    },
    {
        title: 'Home Renovation',
        goal: 'Modern modular kitchen refurbishment & electrical work',
        amount: 350000,
        tenure: 24,
    },
    {
        title: 'SME Expansion',
        goal: 'Retail inventory purchase for upcoming festival sales',
        amount: 800000,
        tenure: 48,
    },
    {
        title: 'Medical / Emergency',
        goal: 'Specialized healthcare and post-operative recovery expenses',
        amount: 250000,
        tenure: 18,
    },
];

export default function AIAdvisorPage() {
    const token = localStorage.getItem('access_token');
    const { data: history, refetch: refetchHistory } = useGetAIRecommendationsQuery(undefined, { skip: !token });
    const [askAI, { isLoading }] = useAskAIAdvisorMutation();

    const [form, setForm] = useState({
        goal: '',
        desired_amount: 300000,
        tenure_months: 36,
    });
    const [latestAdvice, setLatestAdvice] = useState('');
    const [copied, setCopied] = useState(false);

    if (!token) return <Navigate to="/login" replace />;

    const handleApplyQuickPrompt = (p) => {
        setForm({
            goal: p.goal,
            desired_amount: p.amount,
            tenure_months: p.tenure,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await askAI({
                goal: form.goal,
                desired_amount: Number(form.desired_amount),
                tenure_months: Number(form.tenure_months),
            }).unwrap();
            setLatestAdvice(res.response);
            if (refetchHistory) refetchHistory();
        } catch (err) {
            setLatestAdvice(
                'Unable to reach SmartBank AI engine right now. Please verify backend connection and Gemini API key.'
            );
        }
    };

    const handleCopy = () => {
        if (latestAdvice) {
            navigator.clipboard.writeText(latestAdvice);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 py-12 px-4 sm:px-6 lg:px-8 bg-grid-pattern">
            <div className="max-w-5xl mx-auto space-y-10">
                {/* HERO BANNER */}
                <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-slate-800 shadow-2xl relative overflow-hidden">
                    <div className="absolute right-0 top-0 w-80 h-80 bg-emerald-500/10 blur-[90px] pointer-events-none rounded-full" />
                    <div className="relative z-10 max-w-2xl space-y-3">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                            <Bot className="w-3.5 h-3.5" />
                            <span>Powered by Google Gemini AI 2.5</span>
                        </div>
                        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
                            SmartBank AI Financial Advisory
                        </h1>
                        <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                            Tell our neural advisor your financial goal, required capital, and preferred duration.
                            We analyze affordability, estimate repayments, and prepare your document checklist instantly.
                        </p>
                    </div>
                </div>

                {/* PROMPT CHIPS */}
                <div className="space-y-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300 block">
                        Quick Goal Templates:
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {QUICK_PROMPTS.map((p, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => handleApplyQuickPrompt(p)}
                                className="p-3.5 rounded-2xl glass-card text-left hover:border-emerald-500/40 group transition"
                            >
                                <span className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 block mb-1">
                                    {p.title}
                                </span>
                                <span className="text-[11px] text-slate-500 dark:text-slate-300 block truncate">
                                    ৳{p.amount.toLocaleString()} • {p.tenure} mo
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* MAIN ADVISOR FORM & OUTPUT */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Input Form */}
                    <div className="lg:col-span-5 p-6 sm:p-7 rounded-3xl glass-card border border-slate-200/80 dark:border-white/10 space-y-6">
                        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <Sliders className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            <span>Your Financial Parameters</span>
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                    What is your financial objective?
                                </label>
                                <textarea
                                    required
                                    rows="3"
                                    placeholder="e.g., Master's degree tuition in Germany, or expanding my boutique shop..."
                                    value={form.goal}
                                    onChange={(e) => setForm({ ...form, goal: e.target.value })}
                                    className="w-full glass-input rounded-xl px-4 py-3 text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                    Desired Capital (৳ BDT)
                                </label>
                                <input
                                    type="number"
                                    required
                                    min="10000"
                                    value={form.desired_amount}
                                    onChange={(e) => setForm({ ...form, desired_amount: e.target.value })}
                                    className="w-full glass-input rounded-xl px-4 py-3 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                    Preferred Tenure (Months)
                                </label>
                                <input
                                    type="number"
                                    required
                                    min="3"
                                    max="120"
                                    value={form.tenure_months}
                                    onChange={(e) => setForm({ ...form, tenure_months: e.target.value })}
                                    className="w-full glass-input rounded-xl px-4 py-3 text-sm"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white dark:text-slate-950 font-bold text-sm shadow-glow-sm hover:shadow-glow-md transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {isLoading ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white dark:border-slate-950 border-t-transparent rounded-full animate-spin" />
                                        <span>Consulting Gemini AI...</span>
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-4 h-4" />
                                        <span>Generate AI Advisory Briefing</span>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* AI Output Card */}
                    <div className="lg:col-span-7">
                        {latestAdvice ? (
                            <div className="p-6 sm:p-8 rounded-3xl glass-card border border-emerald-500/30 space-y-5 relative">
                                <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
                                    <div className="flex items-center gap-2.5">
                                        <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                                            <Bot className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900 dark:text-white text-base">Gemini Financial Assessment</h3>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-300">Personalized Loan Roadmap</p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleCopy}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 text-xs font-medium transition"
                                    >
                                        {copied ? (
                                            <>
                                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                                <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="w-3.5 h-3.5" />
                                                <span>Copy Advice</span>
                                            </>
                                        )}
                                    </button>
                                </div>

                                <div className="text-slate-800 dark:text-slate-100 text-sm whitespace-pre-line leading-relaxed bg-slate-100 dark:bg-slate-900/95 p-5 rounded-2xl border border-slate-200 dark:border-white/10">
                                    {latestAdvice}
                                </div>

                                <div className="flex justify-end pt-2">
                                    <Link
                                        to="/dashboard"
                                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-glow-sm transition"
                                    >
                                        <span>Proceed to Apply on Dashboard</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <div className="p-10 rounded-3xl glass-card border border-slate-200/80 dark:border-white/10 text-center space-y-4">
                                <div className="w-14 h-14 rounded-2xl bg-slate-200 dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto border border-slate-300 dark:border-slate-800">
                                    <Bot className="w-7 h-7" />
                                </div>
                                <h3 className="font-bold text-slate-900 dark:text-white text-base">Awaiting Your Financial Query</h3>
                                <p className="text-slate-500 dark:text-slate-300 text-xs max-w-md mx-auto leading-relaxed">
                                    Select a goal template above or enter your custom requirements to trigger real-time
                                    underwriting recommendations powered by Google Gemini AI.
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* ADVISORY HISTORY */}
                {history?.length > 0 && (
                    <div className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-900">
                        <div className="flex items-center justify-between">
                            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Previous Advisory Consultations</h2>
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400">
                                {history.length} Session{history.length > 1 ? 's' : ''}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {history.slice(0, 4).map((item) => (
                                <div key={item.id} className="p-5 rounded-2xl glass-card border border-slate-200/80 dark:border-white/10 space-y-3">
                                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-300">
                                        <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                                            <Clock className="w-3.5 h-3.5" />
                                            <span>{new Date(item.created_at).toLocaleString()}</span>
                                        </div>
                                    </div>
                                    <p className="text-slate-700 dark:text-slate-200 text-xs whitespace-pre-line line-clamp-5 leading-relaxed bg-slate-100/80 dark:bg-slate-900/80 p-3 rounded-xl border border-slate-200/60 dark:border-white/10">
                                        {item.response}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}