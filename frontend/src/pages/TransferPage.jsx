import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
    useGetAccountsQuery,
    useTransferFundsMutation,
} from '../services/smartBankApi';

export default function TransferPage() {
    const token = localStorage.getItem('access_token');
    const { data: accounts, isLoading: accountsLoading } = useGetAccountsQuery(undefined, {
        skip: !token,
    });
    const [transferFunds, { isLoading: isTransferring }] = useTransferFundsMutation();

    const [selectedAccountId, setSelectedAccountId] = useState('');
    const [recipientAccount, setRecipientAccount] = useState('');
    const [amount, setAmount] = useState('');
    const [note, setNote] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [receipt, setReceipt] = useState(null);

    useEffect(() => {
        if (accounts?.length && !selectedAccountId) {
            setSelectedAccountId(String(accounts[0].id));
        }
    }, [accounts, selectedAccountId]);

    if (!token) return <Navigate to="/login" replace />;

    if (accountsLoading) {
        return (
            <div className="max-w-2xl mx-auto px-4 py-12 text-slate-500">
                Loading your account details...
            </div>
        );
    }

    const activeAccount =
        accounts?.find((acc) => String(acc.id) === String(selectedAccountId)) || accounts?.[0];
    const currentBalance = Number(activeAccount?.balance || 0);
    const minBalance = activeAccount?.account_type === 'CURRENT' ? 1000 : 500;
    const maxTransferable = Math.max(0, currentBalance - minBalance);

    const extractErrorMessage = (err) => {
        const data = err?.data;
        if (!data) return 'Fund transfer failed. Please check the details and try again.';
        if (typeof data === 'string') return data;
        if (data.error) return data.error;
        if (data.detail) return data.detail;

        const firstFieldError = Object.entries(data).find(([, val]) => Array.isArray(val) && val.length);
        if (firstFieldError) {
            const [field, messages] = firstFieldError;
            return `${field.replace(/_/g, ' ')}: ${messages[0]}`;
        }
        return 'Fund transfer failed. Please check the details and try again.';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        setReceipt(null);

        const cleanedRecipient = recipientAccount.trim().toUpperCase();
        const numericAmount = Number(amount);

        if (!activeAccount?.id) {
            setErrorMsg('No active source account found.');
            return;
        }
        if (!cleanedRecipient) {
            setErrorMsg('Please enter the recipient SmartBank account number.');
            return;
        }
        if (cleanedRecipient === activeAccount.account_number) {
            setErrorMsg('You cannot transfer funds to the same source account.');
            return;
        }
        if (numericAmount <= 0) {
            setErrorMsg('Transfer amount must be greater than ৳0.');
            return;
        }
        if (numericAmount > maxTransferable) {
            setErrorMsg(
                `You must maintain a minimum balance of ৳${minBalance.toLocaleString()} in your ${activeAccount?.account_type_display || activeAccount?.account_type
                }. Maximum transferable amount is ৳${maxTransferable.toLocaleString()}.`
            );
            return;
        }

        try {
            const res = await transferFunds({
                accountId: activeAccount.id,
                recipient_account_number: cleanedRecipient,
                amount: numericAmount,
                note: note.trim(),
            }).unwrap();

            setReceipt({
                ...res,
                amount: numericAmount,
                recipientAccount: cleanedRecipient,
                note: note.trim(),
            });
            setRecipientAccount('');
            setAmount('');
            setNote('');
        } catch (err) {
            setErrorMsg(extractErrorMessage(err));
        }
    };

    return (
        <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
            <div className="flex justify-between items-center">
                <Link
                    to="/dashboard"
                    // className="text-sm font-semibold text-slate-600 hover:text-slate-900"
                    className="text-sm font-semibold text-emerald-600 hover:underline"
                >
                    ← Back to Dashboard
                </Link>
                <Link
                    to="/statement"
                    className="text-sm font-semibold text-emerald-600 hover:underline"
                >
                    View Statement →
                </Link>
            </div>

            {/* Balance & Minimum Limit Summary */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                    <p className="text-xs uppercase text-slate-400">From Account</p>
                    {accounts?.length > 1 ? (
                        <select
                            value={activeAccount?.id || ''}
                            onChange={(e) => {
                                setSelectedAccountId(e.target.value);
                                setErrorMsg('');
                                setReceipt(null);
                            }}
                            className="mt-1 w-full bg-slate-800 text-white text-sm font-bold rounded-lg px-2.5 py-1.5 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        >
                            {accounts.map((acc) => (
                                <option key={acc.id} value={acc.id}>
                                    {acc.account_number} ({acc.account_type})
                                </option>
                            ))}
                        </select>
                    ) : (
                        <>
                            <p className="text-base font-bold mt-1">{activeAccount?.account_number}</p>
                            <p className="text-xs text-slate-400">
                                {activeAccount?.account_type_display || activeAccount?.account_type}
                            </p>
                        </>
                    )}
                </div>

                <div>
                    <p className="text-xs uppercase text-slate-400">Current Balance</p>
                    <p className="text-lg font-bold text-white mt-1">
                        ৳{currentBalance.toLocaleString()}
                    </p>
                    <p className="text-xs text-amber-300">
                        Min Balance Hold: ৳{minBalance.toLocaleString()}
                    </p>
                </div>

                <div>
                    <p className="text-xs uppercase text-slate-400">Max Transferable</p>
                    <p className="text-lg font-bold text-emerald-400 mt-1">
                        ৳{maxTransferable.toLocaleString()}
                    </p>
                    <p className="text-xs text-slate-400">Available right now</p>
                </div>
            </div>

            {/* Transfer Form */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm">
                <h1 className="text-xl font-bold text-slate-900 mb-1">Instant Fund Transfer</h1>
                <p className="text-sm text-slate-500 mb-6">
                    Transfer money instantly to another active SmartBank AI account.
                </p>

                {errorMsg && (
                    <div className="bg-red-50 text-red-700 text-sm p-3.5 rounded-lg mb-5 border border-red-200">
                        {errorMsg}
                    </div>
                )}

                {receipt && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6 space-y-1">
                        <p className="text-sm font-bold text-emerald-900">✓ Transfer Completed</p>
                        <p className="text-xs text-emerald-800">{receipt.message}</p>
                        <p className="text-xs font-mono text-emerald-700">
                            Reference: {receipt.reference_number} • New Balance: ৳
                            {Number(receipt.new_balance).toLocaleString()}
                        </p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Recipient Account Number
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="e.g. SB-91892970 or CA-46697298"
                            value={recipientAccount}
                            onChange={(e) => setRecipientAccount(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Transfer Amount (৳ BDT)
                        </label>
                        <input
                            type="number"
                            required
                            min="1"
                            max={maxTransferable > 0 ? maxTransferable : undefined}
                            step="0.01"
                            placeholder={`Up to ৳${maxTransferable.toLocaleString()}`}
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Reference / Note (Optional)
                        </label>
                        <input
                            type="text"
                            maxLength="150"
                            placeholder="e.g. Education purpose in abroad."
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isTransferring || maxTransferable <= 0}
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-40"
                    >
                        {isTransferring ? 'Processing Transfer...' : 'Transfer Funds Now'}
                    </button>
                </form>
            </div>
        </div>
    );
}