import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/common/Alert';
import BrandLogo from '../components/common/BrandLogo';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');

  const { login, getRoleDashboardRoute } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from?.pathname;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (!email.trim() || !password.trim()) {
      setLocalError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    const result = await login(email.trim(), password);
    setSubmitting(false);

    if (result.success) {
      const destination = redirectPath || getRoleDashboardRoute(result.user.role);
      navigate(destination, { replace: true });
    } else {
      setLocalError(result.message || 'Invalid email or password.');
    }
  };

  const fillDemoAccount = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setLocalError('');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#F8FAFC] bg-clinical-grid animate-fade-in">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex flex-col items-center text-center mb-6">
          <BrandLogo size="lg" showSubtitle={false} />
          <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Access matching donors, coordinate requests, or manage donations
          </p>
        </div>

        {/* One-Click Demo Accounts */}
        <div className="mb-4 p-3.5 bg-white rounded-2xl border border-slate-200 shadow-soft">
          <div className="flex items-center justify-center gap-1.5 mb-2.5">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              One-Click Demo Accounts
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemoAccount('rahul.donor@gmail.com', 'Donor@123')}
              className="text-xs py-2 px-2.5 bg-red-50 hover:bg-red-100 text-brand-600 border border-red-200/70 rounded-xl font-bold transition text-center"
            >
              Donor (O-)
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('deepak.requester@gmail.com', 'Requester@123')}
              className="text-xs py-2 px-2.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200/70 rounded-xl font-bold transition text-center"
            >
              Requester
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('admin@bloodfinder.org', 'Admin@123')}
              className="text-xs py-2 px-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/70 rounded-xl font-bold transition text-center"
            >
              Admin
            </button>
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-white py-8 px-6 shadow-card border border-slate-200/90 rounded-2xl sm:px-9">
          {localError && <Alert type="error" message={localError} onClose={() => setLocalError('')} />}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="block w-full pl-10 pr-3.5 py-2.5 border border-slate-300 rounded-xl placeholder-slate-400 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <span className="text-[11px] font-medium text-slate-400">Min. 6 characters</span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-10 py-2.5 border border-slate-300 rounded-xl placeholder-slate-400 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl shadow-crimson text-sm font-bold text-white bg-brand-500 hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-50 transition active:scale-[0.98]"
            >
              <span>{submitting ? 'Authenticating...' : 'Sign In'}</span>
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5 text-center">
            <p className="text-xs text-slate-600">
              Don&apos;t have an account yet?{' '}
              <Link to="/register" className="font-bold text-brand-500 hover:text-brand-600 hover:underline">
                Register as a Donor or Requester
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
