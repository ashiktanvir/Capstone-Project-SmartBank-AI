import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
    Landmark,
    Sparkles,
    LayoutDashboard,
    ShieldAlert,
    LogOut,
    LogIn,
    UserPlus,
    Menu,
    X,
    CircleDollarSign,
    UserCheck,
    Sun,
    Moon
} from 'lucide-react';
import { smartBankApi, useGetProfileQuery } from '../services/smartBankApi';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();
    const { isDark, toggleTheme } = useTheme();
    const [mobileOpen, setMobileOpen] = useState(false);
    const token = localStorage.getItem('access_token');

    const { data: profile, isError } = useGetProfileQuery(undefined, {
        skip: !token,
    });

    useEffect(() => {
        if (token && isError) {
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            dispatch(smartBankApi.util.resetApiState());
        }
    }, [token, isError, dispatch]);

    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    const isAuthenticated = Boolean(token && !isError);
    const isAdmin = profile?.role === 'ADMIN' || profile?.is_staff;

    const handleLogout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        dispatch(smartBankApi.util.resetApiState());
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <header className="sticky top-0 z-50 glass-panel border-b border-slate-200/90 dark:border-slate-800/80 transition-all duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                {/* Brand Logo */}
                <Link to="/" className="flex items-center gap-3 group">
                    <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-slate-950 shadow-glow-sm group-hover:shadow-glow-md transition-all duration-300">
                        <Landmark className="w-6 h-6 stroke-[2.2]" />
                        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-white dark:border-slate-950 animate-pulse"></span>
                    </div>
                    <div>
                        <div className="flex items-center gap-1.5">
                            <span className="font-display font-bold text-xl tracking-tight text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">
                                SmartBank
                            </span>
                            <span className="text-xs font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 dark:border-emerald-500/30 tracking-wider">
                                AI
                            </span>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-300 font-medium tracking-wide uppercase">
                            Commercial Digital Banking
                        </p>
                    </div>
                </Link>

                {/* Desktop Navigation Links */}
                <nav className="hidden md:flex items-center gap-1.5">
                    <Link
                        to="/"
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition ${isActive('/')
                            ? 'bg-emerald-50 dark:bg-slate-800/90 text-emerald-700 dark:text-emerald-400 shadow-sm border border-emerald-200 dark:border-slate-700/60'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50'
                            }`}
                    >
                        <CircleDollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        Loan Catalog
                    </Link>

                    <Link
                        to="/ai-advisor"
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition ${isActive('/ai-advisor')
                            ? 'bg-emerald-50 dark:bg-slate-800/90 text-emerald-700 dark:text-emerald-400 shadow-sm border border-emerald-200 dark:border-slate-700/60'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50'
                            }`}
                    >
                        <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 animate-pulse" />
                        AI Advisor
                    </Link>

                    {isAuthenticated && !isAdmin && (
                        <Link
                            to="/dashboard"
                            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition ${isActive('/dashboard')
                                ? 'bg-emerald-50 dark:bg-slate-800/90 text-emerald-700 dark:text-emerald-400 shadow-sm border border-emerald-200 dark:border-slate-700/60'
                                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50'
                                }`}
                        >
                            <LayoutDashboard className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            Dashboard
                        </Link>
                    )}

                    {isAuthenticated && isAdmin && (
                        <Link
                            to="/admin-panel"
                            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition ${isActive('/admin-panel')
                                ? 'bg-amber-500/15 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 dark:border-amber-500/40'
                                : 'text-amber-600 dark:text-amber-400/90 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-500/10'
                                }`}
                        >
                            <ShieldAlert className="w-4 h-4 text-amber-500" />
                            Officer Command
                        </Link>
                    )}
                </nav>

                {/* Right Actions / Theme Toggle & Auth */}
                <div className="hidden md:flex items-center gap-3">
                    {/* Theme Toggle Button */}
                    <button
                        onClick={toggleTheme}
                        className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-500/40 transition shadow-sm"
                        title={isDark ? 'Switch to Corporate Light Theme' : 'Switch to Fintech Dark Theme'}
                        aria-label="Toggle Color Theme"
                    >
                        {isDark ? (
                            <Sun className="w-4 h-4 text-amber-400" />
                        ) : (
                            <Moon className="w-4 h-4 text-slate-700" />
                        )}
                    </button>

                    {isAuthenticated ? (
                        <div className="flex items-center gap-3 pl-2 border-l border-slate-200 dark:border-slate-800">
                            {/* Profile Pill */}
                            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-xs font-bold text-slate-950">
                                    {(profile?.full_name || profile?.username || 'U')[0].toUpperCase()}
                                </div>
                                <div className="text-left text-xs leading-tight">
                                    <p className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[120px]">
                                        {profile?.full_name || profile?.username}
                                    </p>
                                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                        <UserCheck className="w-2.5 h-2.5" />
                                        {isAdmin ? 'Loan Officer' : 'Verified Member'}
                                    </span>
                                </div>
                            </div>

                            <button
                                onClick={handleLogout}
                                title="Sign out"
                                className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-500 dark:text-slate-400 bg-green-500/10 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 rounded-lg border border-transparent hover:border-red-500/20 transition"
                            >
                                <LogOut className="w-3.5 h-3.5" />
                                <span>Exit</span>
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2.5">
                            <Link
                                to="/login"
                                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 transition"
                            >
                                <LogIn className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                Sign In
                            </Link>
                            <Link
                                to="/register"
                                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-950 bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500 hover:from-emerald-300 hover:to-teal-300 shadow-glow-sm hover:shadow-glow-md transition-all duration-200 transform hover:-translate-y-0.5"
                            >
                                <UserPlus className="w-4 h-4" />
                                Open Account
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Menu Toggle & Theme Toggle */}
                <div className="md:hidden flex items-center gap-2">
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300"
                        aria-label="Toggle Theme"
                    >
                        {isDark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
                    </button>
                    <button
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                        aria-label="Toggle Navigation"
                    >
                        {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile Dropdown Menu */}
            {mobileOpen && (
                <div className="md:hidden glass-panel border-b border-slate-200 dark:border-slate-800 px-4 pt-3 pb-6 space-y-3">
                    <div className="flex flex-col gap-1.5">
                        <Link
                            to="/"
                            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium ${isActive('/')
                                ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                                : 'text-slate-700 dark:text-slate-300'
                                }`}
                        >
                            <CircleDollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            Loan Products
                        </Link>
                        <Link
                            to="/ai-advisor"
                            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium ${isActive('/ai-advisor')
                                ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                                : 'text-slate-700 dark:text-slate-300'
                                }`}
                        >
                            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            AI Loan Advisor
                        </Link>

                        {isAuthenticated && !isAdmin && (
                            <Link
                                to="/dashboard"
                                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium ${isActive('/dashboard')
                                    ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                                    : 'text-slate-700 dark:text-slate-300'
                                    }`}
                            >
                                <LayoutDashboard className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                Customer Dashboard
                            </Link>
                        )}

                        {isAuthenticated && isAdmin && (
                            <Link
                                to="/admin-panel"
                                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300"
                            >
                                <ShieldAlert className="w-4 h-4 text-amber-500" />
                                Officer Command Center
                            </Link>
                        )}
                    </div>

                    <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                        {isAuthenticated ? (
                            <div className="space-y-3">
                                <div className="text-xs text-slate-500 dark:text-slate-400 px-3">
                                    Signed in as <span className="font-semibold text-slate-900 dark:text-white">{profile?.full_name || profile?.username}</span>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-red-600 dark:text-red-400 text-sm font-medium"
                                >
                                    <LogOut className="w-4 h-4" />
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-2">
                                <Link
                                    to="/login"
                                    className="text-center py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium border border-slate-200 dark:border-slate-700"
                                >
                                    Sign In
                                </Link>
                                <Link
                                    to="/register"
                                    className="text-center py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-semibold text-sm shadow-glow-sm"
                                >
                                    Register
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}