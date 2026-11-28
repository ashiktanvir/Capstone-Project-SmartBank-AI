import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
    FileText,
    ArrowDownLeft,
    ArrowUpRight,
    Calendar,
    Printer,
    Filter,
    ArrowLeft,
    Search,
    TrendingDown,
    TrendingUp,
    Wallet,
    Hash
} from 'lucide-react';
import {
    useGetProfileQuery,
    useGetAccountsQuery,
    useGetAccountStatementQuery,
} from '../services/smartBankApi';

export default function StatementPage() {
    const token = localStorage.getItem('access_token');
    const { data: profile } = useGetProfileQuery(undefined, { skip: !token });
    const { data: accounts, isLoading: accountsLoading } = useGetAccountsQuery(undefined, {
        skip: !token,
    });

    const [selectedAccountId, setSelectedAccountId] = useState('');
    const [draftStartDate, setDraftStartDate] = useState('');
    const [draftEndDate, setDraftEndDate] = useState('');
    const [appliedStartDate, setAppliedStartDate] = useState('');
    const [appliedEndDate, setAppliedEndDate] = useState('');
    const [hasSearched, setHasSearched] = useState(false);
    const [filterError, setFilterError] = useState('');

    useEffect(() => {
        if (accounts?.length && !selectedAccountId) {
            setSelectedAccountId(String(accounts[0].id));
        }
    }, [accounts, selectedAccountId]);

    const activeAccount =
        accounts?.find((acc) => String(acc.id) === String(selectedAccountId)) || accounts?.[0];

    const {
        data: statement,
        isLoading: statementLoading,
        isFetching,
    } = useGetAccountStatementQuery(
        {
            accountId: activeAccount?.id,
            startDate: appliedStartDate,
            endDate: appliedEndDate,
        },
        { skip: !token || !activeAccount?.id || !hasSearched }
    );

    if (!token) return <Navigate to="/login" replace />;

    if (accountsLoading) {
        return (
            <div className="min-h-screen bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-400 flex items-center justify-center">
                <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-emerald-500 dark:border-emerald-400 border-t-transparent rounded-full animate-spin" />
                    <span>Loading ledger records...</span>
                </div>
            </div>
        );
    }

    const setQuickDate = (days) => {
        const end = new Date();
        const start = new Date();
        start.setDate(end.getDate() - days);

        const sStr = start.toISOString().split('T')[0];
        const eStr = end.toISOString().split('T')[0];

        setDraftStartDate(sStr);
        setDraftEndDate(eStr);
        setAppliedStartDate(sStr);
        setAppliedEndDate(eStr);
        setHasSearched(true);
        setFilterError('');
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setFilterError('');

        if (!draftStartDate || !draftEndDate) {
            setFilterError('Please select both From Date and To Date to generate your statement.');
            return;
        }

        if (draftStartDate > draftEndDate) {
            setFilterError('From Date cannot be later than To Date.');
            return;
        }

        setAppliedStartDate(draftStartDate);
        setAppliedEndDate(draftEndDate);
        setHasSearched(true);
    };

    const handlePrint = () => {
        window.print();
    };

    const transactions = statement?.transactions || [];

    // Calculate Inflow & Outflow totals
    const totalCredit = transactions
        .filter((t) => t.transaction_type === 'DEPOSIT' || t.transaction_type === 'CREDIT' || t.transaction_type === 'TRANSFER_IN')
        .reduce((acc, t) => acc + Number(t.amount || 0), 0);

    const totalDebit = transactions
        .filter((t) => t.transaction_type === 'WITHDRAWAL' || t.transaction_type === 'DEBIT' || t.transaction_type === 'TRANSFER_OUT')
        .reduce((acc, t) => acc + Number(t.amount || 0), 0);

    // Transferable balance after minimum holding requirement (৳500 Savings / ৳1,000 Current)
    const minHold = activeAccount?.account_type === 'CURRENT' ? 1000 : 500;
    const transferableBalance =
        statement?.account?.current_balance !== undefined
            ? Number(statement.account.current_balance)
            : Math.max(0, Number(activeAccount?.balance || 0) - minHold);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 py-12 px-4 sm:px-6 lg:px-8 bg-grid-pattern">
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <Link
                            to="/dashboard"
                            className="text-sm font-semibold text-emerald-600 hover:underline"
                        >
                            ← Back to Dashboard
                        </Link>
                        <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">Digital Account Statement</h1>
                        <p className="text-slate-600 dark:text-slate-300 text-sm">
                            Official ledger statement for{' '}
                            <span className="font-mono font-semibold text-slate-900 dark:text-white">
                                {activeAccount?.account_number}
                            </span>{' '}
                            ({activeAccount?.account_type_display || activeAccount?.account_type})
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        {accounts?.length > 1 && (
                            <div className="relative flex items-center">
                                <Wallet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 absolute left-3.5 pointer-events-none" />
                                <select
                                    value={activeAccount?.id || ''}
                                    onChange={(e) => {
                                        setSelectedAccountId(e.target.value);
                                        setFilterError('');
                                    }}
                                    aria-label="Select Account"
                                    className="pl-9 pr-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                                >
                                    {accounts.map((acc) => (
                                        <option
                                            key={acc.id}
                                            value={acc.id}
                                            className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                        >
                                            {acc.account_number} ({acc.account_type_display || acc.account_type})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <button
                            onClick={handlePrint}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition shadow-sm"
                        >
                            <Printer className="w-4 h-4" />
                            <span>Print / PDF Export</span>
                        </button>
                    </div>
                </div>

                {/* FILTER CONTROLS */}
                <div className="p-6 rounded-3xl glass-card border border-slate-200/80 dark:border-white/10 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300 flex items-center gap-1.5">
                            <Filter className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span>Select Statement Period</span>
                        </span>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => setQuickDate(7)}
                                className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 transition border border-slate-200 dark:border-white/10"
                            >
                                Last 7 Days
                            </button>
                            <button
                                type="button"
                                onClick={() => setQuickDate(30)}
                                className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 transition border border-slate-200 dark:border-white/10"
                            >
                                Last 30 Days
                            </button>
                            <button
                                type="button"
                                onClick={() => setQuickDate(90)}
                                className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 transition border border-slate-200 dark:border-white/10"
                            >
                                Last 90 Days
                            </button>
                        </div>
                    </div>

                    <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                        <div className="sm:col-span-5">
                            <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">From Date</label>
                            <input
                                type="date"
                                value={draftStartDate}
                                onChange={(e) => setDraftStartDate(e.target.value)}
                                className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white"
                            />
                        </div>
                        <div className="sm:col-span-5">
                            <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">To Date</label>
                            <input
                                type="date"
                                value={draftEndDate}
                                onChange={(e) => setDraftEndDate(e.target.value)}
                                className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <button
                                type="submit"
                                disabled={statementLoading || isFetching}
                                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-glow-sm transition flex items-center justify-center gap-1.5"
                            >
                                <Search className="w-3.5 h-3.5" />
                                <span>Find</span>
                            </button>
                        </div>
                    </form>

                    {filterError && (
                        <p className="text-xs text-red-600 dark:text-red-400 font-medium">{filterError}</p>
                    )}
                </div>

                {/* STATEMENT TOTALS (WHEN QUERIED) */}
                {hasSearched && statement && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="p-5 rounded-2xl glass-card border border-emerald-500/20">
                            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-300 mb-1">
                                <span>Total Inflow (Credits)</span>
                                <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <p className="font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                +৳{totalCredit.toLocaleString()}
                            </p>
                        </div>

                        <div className="p-5 rounded-2xl glass-card border border-red-500/20">
                            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-300 mb-1">
                                <span>Total Outflow (Debits)</span>
                                <TrendingDown className="w-4 h-4 text-red-500 dark:text-red-400" />
                            </div>
                            <p className="font-display text-2xl font-bold text-red-600 dark:text-red-400">
                                -৳{totalDebit.toLocaleString()}
                            </p>
                        </div>

                        <div className="p-5 rounded-2xl glass-card border border-slate-200/80 dark:border-white/10">
                            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-300 mb-1">
                                <span>Current Available Balance</span>
                                <FileText className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                            </div>
                            <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                                ৳{transferableBalance.toLocaleString()}
                            </p>
                        </div>
                    </div>
                )}

                {/* TRANSACTION LEDGER TABLE */}
                <div className="p-6 rounded-3xl glass-card border border-slate-200/80 dark:border-white/10 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Transaction Ledger</h2>
                        {hasSearched && (
                            <span className="text-xs text-slate-500 dark:text-slate-300">
                                {transactions.length} Records Found ({appliedStartDate} to {appliedEndDate})
                            </span>
                        )}
                    </div>

                    {!hasSearched ? (
                        <div className="p-10 text-center text-slate-500 dark:text-slate-400 space-y-2">
                            <Calendar className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-600 mb-2" />
                            <p className="text-sm">Select a date range above and click "Find" to generate your ledger.</p>
                        </div>
                    ) : transactions.length === 0 ? (
                        <div className="p-10 text-center text-slate-500 dark:text-slate-400 space-y-2">
                            <FileText className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-600 mb-2" />
                            <p className="text-sm">No transaction activity recorded for this period.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                        <th className="py-3 px-3">Date & Time</th>
                                        <th className="py-3 px-3">Type</th>
                                        <th className="py-3 px-3">Description / Ref</th>
                                        <th className="py-3 px-3 text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                                    {transactions.map((t, idx) => {
                                        const isCredit =
                                            t.transaction_type === 'DEPOSIT' ||
                                            t.transaction_type === 'CREDIT' ||
                                            t.transaction_type === 'TRANSFER_IN';
                                        const refNumber = t.reference_number || t.reference || t.ref;
                                        return (
                                            <tr key={t.id || idx} className="hover:bg-slate-100/70 dark:hover:bg-slate-900/50 transition">
                                                <td className="py-3.5 px-3 text-slate-700 dark:text-slate-300 font-mono whitespace-nowrap">
                                                    {new Date(t.created_at || t.timestamp).toLocaleString()}
                                                </td>
                                                <td className="py-3.5 px-3 whitespace-nowrap">
                                                    <span
                                                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${isCredit
                                                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                                            : 'bg-red-500/15 text-red-700 dark:text-red-400'
                                                            }`}
                                                    >
                                                        {isCredit ? (
                                                            <ArrowDownLeft className="w-3 h-3" />
                                                        ) : (
                                                            <ArrowUpRight className="w-3 h-3" />
                                                        )}
                                                        {t.transaction_type}
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-3 text-slate-700 dark:text-slate-300">
                                                    <p className="font-medium text-slate-800 dark:text-slate-200">
                                                        {t.description || t.note || 'SmartBank System Transfer'}
                                                    </p>
                                                    {refNumber && (
                                                        <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                                                            <Hash className="w-3 h-3 opacity-75" />
                                                            {refNumber}
                                                        </span>
                                                    )}
                                                </td>
                                                <td
                                                    className={`py-3.5 px-3 text-right font-display font-bold text-sm whitespace-nowrap ${isCredit ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-slate-200'
                                                        }`}
                                                >
                                                    {isCredit ? '+' : '-'}৳{Number(t.amount).toLocaleString()}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}