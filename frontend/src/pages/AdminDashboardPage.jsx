import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
    ShieldAlert,
    CheckCircle2,
    XCircle,
    Clock,
    Search,
    Filter,
    Coins,
    User,
    Check,
    AlertCircle,
    FileText,
    TrendingUp,
    Building2,
    Calendar
} from 'lucide-react';
import {
    useGetProfileQuery,
    useGetLoanApplicationsQuery,
    useReviewLoanApplicationMutation,
} from '../services/smartBankApi';

export default function AdminDashboardPage() {
    const token = localStorage.getItem('access_token');
    const { data: profile, isLoading: profileLoading } = useGetProfileQuery(undefined, { skip: !token });
    const { data: applications, isLoading: appsLoading, refetch: refetchApps } = useGetLoanApplicationsQuery(undefined, {
        skip: !token,
    });
    const [reviewLoan, { isLoading: isReviewing }] = useReviewLoanApplicationMutation();

    const [statusFilter, setStatusFilter] = useState('ALL');
    const [remarksMap, setRemarksMap] = useState({});
    const [feedback, setFeedback] = useState({ type: '', text: '' });

    if (!token) return <Navigate to="/login" replace />;

    if (profileLoading || appsLoading) {
        return (
            <div className="min-h-screen bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-400 flex items-center justify-center">
                <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-amber-500 dark:border-amber-400 border-t-transparent rounded-full animate-spin" />
                    <span>Loading Loan Officer Command Center...</span>
                </div>
            </div>
        );
    }

    const isAdmin = profile?.role === 'ADMIN' || profile?.is_staff;
    if (!isAdmin) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleDecision = async (appId, applicationNumber, decision) => {
        setFeedback({ type: '', text: '' });
        try {
            const res = await reviewLoan({
                id: appId,
                status: decision,
                remarks:
                    remarksMap[appId] ||
                    (decision === 'APPROVED' ? 'Approved and auto-disbursed by Underwriting Officer.' : 'Declined under current policy.'),
            }).unwrap();

            const msg =
                decision === 'APPROVED' && res?.disbursed_to
                    ? `Application ${applicationNumber} APPROVED & funds auto-disbursed to Account ${res.disbursed_to}.`
                    : `Application ${applicationNumber} marked as ${decision}.`;
            setFeedback({ type: 'success', text: msg });
            if (refetchApps) refetchApps();
        } catch (err) {
            const errMsg = err?.data?.error || `Failed to review ${applicationNumber}.`;
            setFeedback({ type: 'error', text: errMsg });
        }
    };

    const allApps = applications || [];
    const filteredApps = allApps.filter((app) =>
        statusFilter === 'ALL' ? true : app.status === statusFilter
    );

    const pendingCount = allApps.filter((a) => a.status === 'PENDING').length;
    const approvedCount = allApps.filter((a) => a.status === 'APPROVED').length;
    const rejectedCount = allApps.filter((a) => a.status === 'REJECTED').length;
    const totalDisbursed = allApps
        .filter((a) => a.status === 'APPROVED')
        .reduce((sum, a) => sum + Number(a.requested_amount || 0), 0);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 py-12 px-4 sm:px-6 lg:px-8 bg-grid-pattern">
            <div className="max-w-7xl mx-auto space-y-10">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-semibold">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            <span>Executive Underwriting Console</span>
                        </div>
                        <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                            Loan Officer Command Center
                        </h1>
                        <p className="text-slate-600 dark:text-slate-300 text-sm">
                            Underwriter: <span className="font-semibold text-slate-900 dark:text-white">{profile?.full_name || profile?.username}</span> • Authority to Approve & Disburse
                        </p>
                    </div>
                </div>

                {/* STATS CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div className="p-5 rounded-2xl glass-card border border-slate-200/80 dark:border-white/10">
                        <span className="text-xs text-slate-500 dark:text-slate-300 block mb-1">Total Loan Queue</span>
                        <p className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">{allApps.length}</p>
                    </div>

                    <div className="p-5 rounded-2xl glass-card border border-amber-500/30">
                        <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold block mb-1">Pending Review</span>
                        <p className="font-display text-3xl font-extrabold text-amber-600 dark:text-amber-400 flex items-center gap-2">
                            <span>{pendingCount}</span>
                            {pendingCount > 0 && <span className="w-2.5 h-2.5 bg-amber-400 rounded-full animate-ping" />}
                        </p>
                    </div>

                    <div className="p-5 rounded-2xl glass-card border border-emerald-500/30">
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold block mb-1">Approved Loans</span>
                        <p className="font-display text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">{approvedCount}</p>
                    </div>

                    <div className="p-5 rounded-2xl glass-card border border-teal-500/30">
                        <span className="text-xs text-slate-500 dark:text-slate-300 block mb-1">Total Disbursed Capital</span>
                        <p className="font-display text-2xl font-extrabold text-teal-600 dark:text-teal-300">
                            ৳{totalDisbursed.toLocaleString()}
                        </p>
                    </div>
                </div>

                {/* FEEDBACK ALERT */}
                {feedback.text && (
                    <div
                        className={`p-4 rounded-xl flex items-start gap-2.5 text-sm ${
                            feedback.type === 'success'
                                ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                                : 'bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300'
                        }`}
                    >
                        {feedback.type === 'success' ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                        )}
                        <span>{feedback.text}</span>
                    </div>
                )}

                {/* QUEUE & CONTROLS */}
                <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Application Adjudication Queue</h2>

                        {/* Filter Tabs */}
                        <div className="flex gap-2">
                            {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((filter) => (
                                <button
                                    key={filter}
                                    onClick={() => setStatusFilter(filter)}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                                        statusFilter === filter
                                            ? 'bg-amber-400 text-slate-950 shadow-sm font-bold'
                                            : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/10'
                                    }`}
                                >
                                    {filter} {filter === 'PENDING' && pendingCount > 0 ? `(${pendingCount})` : ''}
                                </button>
                            ))}
                        </div>
                    </div>

                    {filteredApps.length === 0 ? (
                        <div className="p-12 text-center rounded-3xl glass-card border border-slate-200/80 dark:border-white/10 space-y-2 text-slate-500 dark:text-slate-300">
                            <FileText className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-600 mb-2" />
                            <p className="text-base font-semibold text-slate-900 dark:text-white">No applications match filter: {statusFilter}</p>
                            <p className="text-xs">Queue is clear or no applications have been submitted.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredApps.map((app) => (
                                <div
                                    key={app.id}
                                    className="p-6 rounded-3xl glass-card border border-slate-200/80 dark:border-white/10 space-y-5"
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/10">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono text-xs text-amber-600 dark:text-amber-400 font-bold">
                                                    {app.application_number}
                                                </span>
                                                <span className="text-xs text-slate-400 dark:text-slate-500">•</span>
                                                <span className="text-xs text-slate-500 dark:text-slate-300">
                                                    {new Date(app.created_at).toLocaleString()}
                                                </span>
                                            </div>
                                            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-1">
                                                {app.loan_product_name || `Product #${app.loan_product}`}
                                            </h3>
                                            <p className="text-xs text-slate-500 dark:text-slate-300 mt-0.5">
                                                Applicant: <span className="text-slate-900 dark:text-slate-200 font-semibold">{app.customer_name || 'Customer'}</span>
                                            </p>
                                        </div>

                                        <div>
                                            {app.status === 'APPROVED' ? (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                    APPROVED & DISBURSED
                                                </span>
                                            ) : app.status === 'REJECTED' ? (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30">
                                                    <XCircle className="w-3.5 h-3.5" />
                                                    DECLINED
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30 animate-pulse">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    PENDING REVIEW
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Financial breakdown */}
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-100 dark:bg-slate-900/95 border border-slate-200/60 dark:border-white/10 text-xs">
                                        <div>
                                            <span className="text-slate-500 dark:text-slate-300 block">Requested Amount</span>
                                            <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                                                ৳{Number(app.requested_amount).toLocaleString()}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500 dark:text-slate-300 block">Tenure</span>
                                            <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                                                {app.tenure_months} Months
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500 dark:text-slate-300 block">Monthly Income</span>
                                            <span className="font-display text-base font-bold text-emerald-600 dark:text-emerald-400">
                                                ৳{Number(app.monthly_income || 0).toLocaleString()}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500 dark:text-slate-300 block">Monthly Obligations</span>
                                            <span className="font-display text-base font-bold text-slate-700 dark:text-slate-200">
                                                ৳{Number(app.existing_obligations || 0).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>

                                    {app.purpose && (
                                        <div className="text-xs text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200/60 dark:border-white/10">
                                            <span className="font-semibold text-slate-500 dark:text-slate-300 block mb-0.5">Borrower's Stated Purpose:</span>
                                            <p className="italic">"{app.purpose}"</p>
                                        </div>
                                    )}

                                    {/* Review Actions if Pending */}
                                    {app.status === 'PENDING' && (
                                        <div className="p-4 rounded-2xl bg-amber-500/5 dark:bg-slate-900/80 border border-amber-500/20 space-y-3">
                                            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
                                                Underwriter Adjudication Decision
                                            </span>
                                            <input
                                                type="text"
                                                placeholder="Enter underwriter remarks or justification note..."
                                                value={remarksMap[app.id] || ''}
                                                onChange={(e) =>
                                                    setRemarksMap({ ...remarksMap, [app.id]: e.target.value })
                                                }
                                                className="w-full glass-input rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white"
                                            />
                                            <div className="flex gap-3 pt-1">
                                                <button
                                                    onClick={() => handleDecision(app.id, app.application_number, 'APPROVED')}
                                                    disabled={isReviewing}
                                                    className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-glow-sm transition flex items-center justify-center gap-1.5"
                                                >
                                                    <Check className="w-4 h-4" />
                                                    <span>Approve & Disburse Capital</span>
                                                </button>
                                                <button
                                                    onClick={() => handleDecision(app.id, app.application_number, 'REJECTED')}
                                                    disabled={isReviewing}
                                                    className="flex-1 py-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-600 dark:text-red-400 font-bold text-xs border border-red-500/30 transition flex items-center justify-center gap-1.5"
                                                >
                                                    <XCircle className="w-4 h-4" />
                                                    <span>Decline Application</span>
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {app.remarks && app.status !== 'PENDING' && (
                                        <div className="text-xs text-slate-600 dark:text-slate-300 p-3 rounded-xl bg-slate-100 dark:bg-slate-900/70 border border-slate-200/60 dark:border-white/10">
                                            <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-0.5">Decision Remarks:</span>
                                            <p className="text-slate-700 dark:text-slate-200">{app.remarks}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}