import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Lock, User, Eye, EyeOff, ArrowRight, ArrowLeft, KeyRound, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const AdminLogin = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('trivantaimpex');
  const [password, setPassword] = useState('12345678');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    setTimeout(() => {
      const res = login(username, password);
      if (res.success) {
        navigate('/admin');
      } else {
        setError(res.error || 'Authentication failed. Please verify credentials.');
      }
      setIsSubmitting(false);
    }, 400);
  };

  const handleFillDefaults = () => {
    setUsername('trivantaimpex');
    setPassword('12345678');
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#040D1A] flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 relative overflow-hidden text-white selection:bg-brand-cyan selection:text-[#040D1A]">
      {/* Background radial effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-brand-electric/15 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-brand-cyan/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#00d4ff0a_0%,transparent_70%)] pointer-events-none" />

      {/* Top back navigation */}
      <div className="absolute top-6 left-6 z-20">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-brand-textMuted hover:text-white transition-all backdrop-blur-md"
        >
          <ArrowLeft className="w-4 h-4 text-brand-cyan" />
          <span>Back to Main Website</span>
        </Link>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo / Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#0070E0] to-[#00D4FF] shadow-[0_0_35px_rgba(0,212,255,0.4)] border border-white/20 mb-4">
            <Shield className="w-9 h-9 text-white" />
          </div>
          <div className="flex items-center justify-center gap-2">
            <span className="text-2xl font-black text-white tracking-wider">TRIVANTA</span>
            <span className="text-2xl font-bold text-brand-cyan tracking-wider">IMPEX</span>
          </div>
          <p className="text-xs uppercase tracking-[0.25em] text-brand-cyan/90 font-bold mt-1">
            MANAGEMENT CONTROL PORTAL
          </p>
          <p className="text-xs text-brand-textMuted mt-2">
            Authorized administrative access for live website configuration and operations
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-[#0A1E2E]/90 border border-brand-border/80 rounded-3xl p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.8)] backdrop-blur-xl relative">
          <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
            <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
              <Lock className="w-4 h-4 text-brand-cyan" />
              <span>Admin Authentication</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/30">
              SECURE 256-BIT
            </span>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-950/60 border border-red-500/50 flex items-start gap-2.5 text-red-200 text-xs animate-shake">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username Input */}
            <div>
              <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
                Login ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-cyan/70">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="trivantaimpex"
                  required
                  autoComplete="username"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white placeholder-white/30 text-sm focus:outline-none focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan transition-colors"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-cyan/70">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white placeholder-white/30 text-sm focus:outline-none focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-white/40 hover:text-white transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Quick credentials hint pill */}
            <div className="pt-1">
              <button
                type="button"
                onClick={handleFillDefaults}
                className="w-full py-2 px-3 rounded-xl bg-brand-cyan/10 hover:bg-brand-cyan/15 border border-brand-cyan/25 text-[11px] text-brand-cyan font-semibold flex items-center justify-between transition-colors text-left"
              >
                <span>Default credentials ready (ID: <code className="font-mono text-white">trivantaimpex</code>)</span>
                <span className="text-[10px] text-brand-cyan/80 underline font-normal">Click to auto-fill</span>
              </button>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-brand-electric to-brand-cyan hover:from-[#0070E0] hover:to-[#00D4FF] shadow-[0_0_24px_rgba(0,212,255,0.4)] hover:shadow-[0_0_32px_rgba(0,212,255,0.6)] transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Authorizing Portal Access...</span>
                  </span>
                ) : (
                  <>
                    <span>Enter Admin Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Footer note */}
          <div className="mt-6 pt-4 border-t border-white/10 text-center">
            <p className="text-[11px] text-brand-textMuted flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-cyan" />
              <span>Full control over Website Content, Services, Sectors &amp; Leads</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
