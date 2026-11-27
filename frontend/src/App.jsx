import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StatementPage from './pages/StatementPage';
import TransferPage from './pages/TransferPage';
import DashboardPage from './pages/DashboardPage';
import AIAdvisorPage from './pages/AIAdvisorPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 font-sans selection:bg-emerald-500 selection:text-slate-950 transition-colors duration-200">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/ai-advisor" element={<AIAdvisorPage />} />
          <Route path="/statement" element={<StatementPage />} />
          <Route path="/transfer" element={<TransferPage />} />
          <Route path="/admin-panel" element={<AdminDashboardPage />} />
        </Routes>
      </main>
    </div>
  );
}