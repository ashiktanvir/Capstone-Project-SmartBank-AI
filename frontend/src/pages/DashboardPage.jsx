import React, { useState, useEffect } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import {
    CreditCard,
    FileText,
    Sparkles,
    Send,
    CheckCircle2,
    Clock,
    XCircle,
    Copy,
    Check,
    UserCheck,
    AlertCircle,
    TrendingUp
} from 'lucide-react';
import {
    useGetProfileQuery,
    useGetAccountsQuery,
    useGetLoanProductsQuery,
    useGetLoanApplicationsQuery,
    useSubmitLoanApplicationMutation,
} from '../services/smartBankApi';

export default function DashboardPage() {
    const token = localStorage.getItem('access_token');
    const location = useLocation();
    const preselectedProductId = location.state?.selectedProductId || '';

    const { data: profile } = useGetProfileQuery(undefined, { skip: !token });
    const isAdmin = profile?.role === 'ADMIN' || profile?.is_staff;

    const { data: accounts } = useGetAccountsQuery(undefined, { skip: !token || isAdmin });
    const { data: products } = useGetLoanProductsQuery();
    const { data: applications, refetch: refetchApps } = useGetLoanApplicationsQuery(undefined, {
        skip: !token || isAdmin,
    });
    const [submitLoan, { isLoading: isSubmitting }] = useSubmitLoanApplicationMutation();

    const [selectedAccountId, setSelectedAccountId] = useState('');
    const [loanForm, setLoanForm] = useState({
        loan_product: preselectedProductId,
        requested_amount: 150000,
        tenure_months: 12,
        purpose: '',
        monthly_income: '',
        employment_type: 'SALARIED',
        existing_obligations: 0,
    });
    const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
    const [copiedAccount, setCopiedAccount] = useState(false);

    useEffect(() => {
        if (accounts?.length && !selectedAccountId) {
            setSelectedAccountId(String(accounts[0].id));
        }
    }, [accounts, selectedAccountId]);

    useEffect(() => {
        if (preselectedProductId) {
            setLoanForm((prev) => ({
                ...prev,
                loan_product: String(preselectedProductId),
            }));
        }
    }, [preselectedProductId]);

    // Pre-fill monthly_income from customer profile once loaded
    useEffect(() => {
        if (profile?.profile?.monthly_income && !loanForm.monthly_income) {
            setLoanForm((prev) => ({
                ...prev,
                monthly_income: profile.profile.monthly_income,
            }));
        }
    }, [profile]);

    if (!token) return <Navigate to="/login" replace />;
    if (isAdmin) return <Navigate to="/admin-panel" replace />;

    const activeAccount =
        accounts?.find((acc) => String(acc.id) === String(selectedAccountId)) || accounts?.[0];
    const selectedProduct =
        products?.find((p) => String(p.id) === String(loanForm.loan_product)) || products?.[0];

    // Real-time EMI calculation for loan form
    const rate = Number(selectedProduct?.interest_rate || 9.5);
    const mRate = rate / 12 / 100;
    const estEMI = Math.round(
        (Number(loanForm.requested_amount || 0) * mRate * Math.pow(1 + mRate, Number(loanForm.tenure_months || 12))) /
        (Math.pow(1 + mRate, Number(loanForm.tenure_months || 12)) - 1)
    ) || 0;

    const handleCopyAccount = () => {
        if (activeAccount?.account_number) {
            navigator.clipboard.writeText(activeAccount.account_number);
            setCopiedAccount(true);
            setTimeout(() => setCopiedAccount(false), 2000);
        }
    };

    const handleApply = async (e) => {
        e.preventDefault();
        setStatusMsg({ type: '', text: '' });
        try {
            await submitLoan({
                loan_product: Number(loanForm.loan_product || products?.[0]?.id),
                requested_amount: Number(loanForm.requested_amount),
                tenure_months: Number(loanForm.tenure_months),
                purpose: loanForm.purpose,
                monthly_income: Number(loanForm.monthly_income),
                employment_type: loanForm.employment_type,
                existing_obligations: Number(loanForm.existing_obligations || 0),
            }).unwrap();

            setStatusMsg({ type: 'success', text: 'Loan application submitted successfully to Officer Queue!' });
            setLoanForm((prev) => ({
                ...prev,
                requested_amount: 150000,
                tenure_months: 12,
                purpose: '',
            }));
            if (refetchApps) refetchApps();
        } catch (err) {
            const errData = err?.data;
            const details =
                errData && typeof errData === 'object'
                    ? Object.entries(errData)
                        .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(' ') : v}`)
                        .join(' | ')
                    : 'Error submitting application. Please verify all fields.';
            setStatusMsg({ type: 'error', text: details });
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'APPROVED':
                return (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        APPROVED
                    </span>
                );
            case 'REJECTED':
                return (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/15 text-red-400 border border-red-500/30">
                        <XCircle className="w-3.5 h-3.5" />
                        REJECTED
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 border border-amber-500/30 animate-pulse">
                        <Clock className="w-3.5 h-3.5" />
                        UNDER REVIEW
                    </span>
                );
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 py-10 px-4 sm:px-6 lg:px-8 bg-grid-pattern">
            <div className="max-w-7xl mx-auto space-y-10">
                {/* TOP WELCOME & SUMMARY BAR */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    {/* Welcome greeting */}
                    <div className="lg:col-span-6 space-y-2">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold border border-emerald-500/20">
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Active Verified Customer</span>
                        </div>
                        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                            Welcome, {profile?.full_name || profile?.username}
                        </h1>
                        <p className="text-slate-600 dark:text-slate-300 text-sm">
                            Manage your digital banking accounts, initiate fund transfers, and track credit facilities.
                        </p>
                    </div>

                    {/* VIRTUAL PLATINUM DEBIT CARD + MULTI-ACCOUNT SWITCHER */}
                    <div className="lg:col-span-6 space-y-3">
                        {accounts?.length > 1 && (
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                    Your Accounts ({accounts.length})
                                </span>
                                <div className="flex flex-wrap gap-2">
                                    {accounts.map((acc) => {
                                        const isSelected = String(acc.id) === String(activeAccount?.id);
                                        return (
                                            <button
                                                key={acc.id}
                                                type="button"
                                                onClick={() => {
                                                    setSelectedAccountId(String(acc.id));
                                                    setCopiedAccount(false);
                                                }}
                                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border flex items-center gap-1.5 ${isSelected
                                                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                                                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500/50'
                                                    }`}
                                            >
                                                <span>{acc.account_type === 'CURRENT' ? 'Current' : 'Savings'}</span>
                                                <span className="font-mono opacity-85">({acc.account_number})</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <div className="virtual-card bg-gradient-to-br from-white via-slate-50 to-emerald-50/90 dark:from-slate-900 dark:via-[#0b252c] dark:to-emerald-950/90 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 shadow-md dark:shadow-none p-6 sm:p-7 rounded-3xl relative transition-transform duration-300 hover:scale-[1.01]">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <span className="text-[10px] font-bold tracking-widest text-emerald-700 dark:text-emerald-400 uppercase">
                                        SmartBank AI • Platinum
                                    </span>
                                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                                        {activeAccount?.account_type_display || activeAccount?.account_type || 'Digital Deposit'}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-6 rounded bg-gradient-to-tr from-amber-400 to-yellow-200 opacity-90 shadow-sm" />
                                    <CreditCard className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                                </div>
                            </div>

                            {/* Balance Display */}
                            <div className="my-4">
                                <span className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-medium">
                                    Available Balance
                                </span>
                                <div className="font-display text-3xl sm:text-4xl font-black text-slate-900 dark:text-white flex items-baseline gap-1 mt-0.5">
                                    <span className="text-emerald-600 dark:text-emerald-400">৳</span>
                                    <span>{Number(activeAccount?.balance || 0).toLocaleString()}</span>
                                    <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">BDT</span>
                                </div>
                            </div>

                            {/* Card Details Footer */}
                            <div className="flex justify-between items-end pt-3 border-t border-slate-200 dark:border-slate-700/60 text-xs">
                                <div>
                                    <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 block">Account Number</span>
                                    <button
                                        onClick={handleCopyAccount}
                                        className="font-mono text-slate-800 dark:text-slate-200 font-bold hover:text-emerald-600 dark:hover:text-emerald-400 transition flex items-center gap-1.5 mt-0.5"
                                        title="Click to copy account number"
                                    >
                                        <span>{activeAccount?.account_number || 'Loading...'}</span>
                                        {copiedAccount ? (
                                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                        ) : (
                                            <Copy className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                                        )}
                                    </button>
                                </div>

                                <div className="text-right">
                                    <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 block">Holder</span>
                                    <span className="font-medium text-slate-800 dark:text-slate-200">
                                        {profile?.full_name || profile?.username}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* QUICK ACTION SHORTCUTS */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <Link
                        to="/transfer"
                        className="p-4 rounded-2xl glass-card flex items-center gap-3.5 group hover:border-emerald-500/40"
                    >
                        <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-500 group-hover:text-slate-950 transition duration-200">
                            <Send className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">Transfer Money</p>
                            <p className="text-xs text-slate-500 dark:text-slate-300">Instant inter-bank</p>
                        </div>
                    </Link>

                    <Link
                        to="/statement"
                        className="p-4 rounded-2xl glass-card flex items-center gap-3.5 group hover:border-teal-500/40"
                    >
                        <div className="p-3 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 group-hover:bg-teal-500 group-hover:text-slate-950 transition duration-200">
                            <FileText className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-teal-600 dark:group-hover:text-teal-400 transition">Account Statement</p>
                            <p className="text-xs text-slate-500 dark:text-slate-300">View transaction history</p>
                        </div>
                    </Link>

                    <Link
                        to="/ai-advisor"
                        className="p-4 rounded-2xl glass-card flex items-center gap-3.5 group hover:border-indigo-500/40"
                    >
                        <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-500 group-hover:text-slate-950 transition duration-200">
                            <Sparkles className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">AI Advisor</p>
                            <p className="text-xs text-slate-500 dark:text-slate-300">Gemini check</p>
                        </div>
                    </Link>

                    <Link
                        to="/#loan-products"
                        className="p-4 rounded-2xl glass-card flex items-center gap-3.5 group hover:border-cyan-500/40"
                    >
                        <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 group-hover:bg-cyan-500 group-hover:text-slate-950 transition duration-200">
                            <TrendingUp className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition">Credit Catalog</p>
                            <p className="text-xs text-slate-500 dark:text-slate-300">Explore loan tiers</p>
                        </div>
                    </Link>
                </div>

                {/* MAIN SPLIT: APPLY FORM vs RECENT APPLICATIONS */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Apply for Loan Form */}
                    <div className="lg:col-span-6 p-6 sm:p-8 rounded-3xl glass-card border border-slate-200/80 dark:border-white/10">
                        <div className="flex items-center justify-between pb-5 border-b border-slate-200 dark:border-white/10">
                            <div>
                                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Apply for a New Loan</h2>
                                <p className="text-xs text-slate-500 dark:text-slate-300 mt-0.5">
                                    Instant pre-assessment with fast officer disbursement
                                </p>
                            </div>
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                Step 1 of 1
                            </span>
                        </div>

                        {statusMsg.text && (
                            <div
                                className={`mt-4 text-sm p-4 rounded-xl flex items-start gap-2.5 ${statusMsg.type === 'success'
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                                    : 'bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30'
                                    }`}
                            >
                                {statusMsg.type === 'success' ? (
                                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                ) : (
                                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                                )}
                                <span className="leading-relaxed">{statusMsg.text}</span>
                            </div>
                        )}

                        <form onSubmit={handleApply} className="space-y-5 mt-6">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                    Select Loan Product
                                </label>
                                <select
                                    value={loanForm.loan_product || products?.[0]?.id || ''}
                                    onChange={(e) => setLoanForm({ ...loanForm, loan_product: e.target.value })}
                                    className="w-full glass-input rounded-xl px-4 py-3 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                                >
                                    {products?.map((p) => (
                                        <option key={p.id} value={p.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                                            {p.name} ({p.interest_rate}% APR • Max ৳{Number(p.max_amount).toLocaleString()})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                        Requested Amount (৳)
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="1000"
                                        value={loanForm.requested_amount}
                                        onChange={(e) => setLoanForm({ ...loanForm, requested_amount: e.target.value })}
                                        className="w-full glass-input rounded-xl px-4 py-3 text-sm"
                                        placeholder="e.g. 200000"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                        Tenure (Months)
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="3"
                                        max="120"
                                        value={loanForm.tenure_months}
                                        onChange={(e) => setLoanForm({ ...loanForm, tenure_months: e.target.value })}
                                        className="w-full glass-input rounded-xl px-4 py-3 text-sm"
                                        placeholder="12"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                        Employment Type
                                    </label>
                                    <select
                                        value={loanForm.employment_type}
                                        onChange={(e) => setLoanForm({ ...loanForm, employment_type: e.target.value })}
                                        className="w-full glass-input rounded-xl px-4 py-3 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                                    >
                                        <option value="SALARIED">Salaried Employee</option>
                                        <option value="BUSINESS">Business Owner</option>
                                        <option value="SELF_EMPLOYED">Self-Employed / Professional</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                        Monthly Income (৳)
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        value={loanForm.monthly_income}
                                        onChange={(e) => setLoanForm({ ...loanForm, monthly_income: e.target.value })}
                                        className="w-full glass-input rounded-xl px-4 py-3 text-sm"
                                        placeholder="e.g. 60000"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                    Existing Monthly Obligations (৳)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={loanForm.existing_obligations}
                                    onChange={(e) => setLoanForm({ ...loanForm, existing_obligations: e.target.value })}
                                    className="w-full glass-input rounded-xl px-4 py-3 text-sm"
                                    placeholder="0 if none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                                    Purpose of Loan
                                </label>
                                <textarea
                                    required
                                    rows="3"
                                    value={loanForm.purpose}
                                    onChange={(e) => setLoanForm({ ...loanForm, purpose: e.target.value })}
                                    className="w-full glass-input rounded-xl px-4 py-3 text-sm"
                                    placeholder="Describe why you need this loan (e.g., Higher education abroad, inventory purchase, or house refurbishment)..."
                                />
                            </div>

                            {/* Real-time EMI projection card */}
                            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900/95 border border-slate-200 dark:border-white/10 flex items-center justify-between">
                                <div>
                                    <span className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-300 font-semibold block">
                                        Estimated Monthly EMI
                                    </span>
                                    <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 font-display">
                                        ৳{estEMI.toLocaleString()}
                                    </span>
                                    <span className="text-[10px] text-slate-500 dark:text-slate-300 block mt-0.5">
                                        Based on {rate}% APR for {loanForm.tenure_months} months
                                    </span>
                                </div>
                                <div className="text-right text-xs text-slate-500 dark:text-slate-300">
                                    <span>Instant disbursement to</span>
                                    <p className="font-semibold text-slate-900 dark:text-slate-200">{activeAccount?.account_number}</p>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white dark:text-slate-950 font-bold text-sm shadow-glow-sm hover:shadow-glow-md transition-all duration-200 disabled:opacity-50"
                            >
                                {isSubmitting ? 'Submitting Application...' : 'Submit Application for Review'}
                            </button>
                        </form>
                    </div>

                    {/* Applications Tracker */}
                    <div className="lg:col-span-6 space-y-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Your Loan Applications</h2>
                                <p className="text-xs text-slate-500 dark:text-slate-300">Live status & officer decision audit trail</p>
                            </div>
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                Total: {applications?.length || 0}
                            </span>
                        </div>

                        {(!applications || applications.length === 0) ? (
                            <div className="p-8 rounded-3xl glass-card text-center space-y-3">
                                <div className="w-12 h-12 rounded-2xl bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center mx-auto">
                                    <FileText className="w-6 h-6" />
                                </div>
                                <h3 className="font-bold text-slate-900 dark:text-white text-base">No Loan Applications Found</h3>
                                <p className="text-slate-500 dark:text-slate-400 text-xs max-w-sm mx-auto leading-relaxed">
                                    You haven't submitted any loan applications yet. Fill in the form to apply for pre-approved digital loans.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {applications.map((app) => (
                                    <div
                                        key={app.id}
                                        className="p-5 rounded-2xl glass-card space-y-3 hover:border-slate-300 dark:hover:border-slate-700 transition"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                                                        {app.application_number}
                                                    </span>
                                                    <span className="text-xs text-slate-400">•</span>
                                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                                        {new Date(app.created_at).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <h3 className="font-bold text-slate-900 dark:text-white text-base mt-1">
                                                    {app.loan_product_name || `Product #${app.loan_product}`}
                                                </h3>
                                            </div>
                                            <div>{getStatusBadge(app.status)}</div>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-100 dark:bg-slate-900/95 border border-slate-200/60 dark:border-white/10 text-xs">
                                            <div>
                                                <p className="text-slate-500 dark:text-slate-300">Requested</p>
                                                <p className="font-bold text-slate-900 dark:text-white">৳{Number(app.requested_amount).toLocaleString()}</p>
                                            </div>
                                            <div>
                                                <p className="text-slate-500 dark:text-slate-300">Tenure</p>
                                                <p className="font-bold text-slate-900 dark:text-white">{app.tenure_months} Mo</p>
                                            </div>
                                            <div>
                                                <p className="text-slate-500 dark:text-slate-300">Monthly Income</p>
                                                <p className="font-bold text-slate-900 dark:text-white">৳{Number(app.monthly_income || 0).toLocaleString()}</p>
                                            </div>
                                        </div>

                                        {app.purpose && (
                                            <p className="text-xs text-slate-600 dark:text-slate-300 italic">
                                                "{app.purpose}"
                                            </p>
                                        )}

                                        {app.remarks && (
                                            <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-xs">
                                                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-0.5">
                                                    Officer Remarks:
                                                </span>
                                                <p className="text-slate-600 dark:text-slate-200">{app.remarks}</p>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}