import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import {
  ShieldAlert,
  Building2,
  MapPin,
  HeartHandshake,
  UserCheck,
  Lock,
  Mail,
  ArrowRight,
  Bot,
  CheckCircle2,
  UserPlus
} from 'lucide-react';
import Modal from '../components/common/Modal';

export default function LoginPage({ initialMode = 'login' }) {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const { addToast } = useNotifications();

  const [mode, setMode] = useState(initialMode); // 'login' | 'register'

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);
  const goToRegister = () => {
    navigate("/register");
  };
  const [selectedRole, setSelectedRole] = useState('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const roles = [
    { id: 'admin', label: 'Super Admin', icon: ShieldAlert },
    { id: 'officer', label: 'Government Officer', icon: Building2 },
    { id: 'manager', label: 'District Magistrate', icon: MapPin },
    { id: 'ngo', label: 'NGO Partner', icon: HeartHandshake },
    { id: 'user', label: 'Public Citizen', icon: UserCheck }
  ];

  const fillDemoCredentials = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const cleanEmail = email.trim().toLowerCase();
    try {
      if (mode === 'register') {
        await register({
          full_name: fullName.trim(),
          email: cleanEmail,
          password,
          role: selectedRole
        });
        addToast({
          title: 'Registration Successful',
          message: 'Account created in backend database. Now sign in.',
          type: 'success'
        });
        setMode('login');
      } else {
        await login({ email: cleanEmail, password });
        addToast({
          title: 'Authentication Successful',
          message: 'Connected to backend session.',
          type: 'success'
        });
        navigate('/dashboard');
      }
    } catch (err) {
      addToast({
        title: 'Authentication Failed',
        message: err.response?.data?.detail || err.message || 'Error connecting to backend API',
        type: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-950 text-white flex items-center justify-center p-4 sm:p-6 font-sans">
      <div className="absolute inset-0 bg-[radial-gradient(#2563eb_1px,transparent_1px)] [background-size:32px_32px] opacity-25" />
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[140px] pointer-events-none" />

      <div className="w-full max-w-4xl relative z-10 my-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-blue-400 p-0.5 shadow-2xl shadow-blue-500/30 mb-4">
            <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center text-cyan-400">
              <Bot className="w-8 h-8 animate-pulse" />
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white flex items-center justify-center gap-2">
            JanSamvad<span className="text-cyan-400">AI</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-medium mt-1">
            Real Backend Authenticated Officer Portal
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="bg-slate-900/90 border border-slate-800 rounded-3xl shadow-2xl backdrop-blur-2xl p-6 sm:p-8"
        >
          {/* Mode Switcher */}
          <div className="flex justify-center mb-6">
            <div className="p-1 rounded-2xl bg-slate-950 border border-slate-800 flex space-x-1">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${mode === 'login' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
              >
                Sign In (POST /login)
              </button>
              <button
                type="button"
                onClick={goToRegister}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${mode === 'register' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
              >
                Register (POST /register)
              </button>
            </div>
          </div>

          {/* Role Picker */}
          {mode === 'register' && (
            <div className="mb-6">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Role Persona:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {roles.map((r) => {
                  const Icon = r.icon;
                  const isSelected = selectedRole === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedRole(r.id)}
                      className={`p-3 rounded-2xl border text-left transition-all ${isSelected
                        ? 'bg-blue-600 text-white border-blue-400 shadow'
                        : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:bg-slate-800'
                        }`}
                    >
                      <Icon className="w-5 h-5 mb-1" />
                      <p className="text-xs font-bold leading-tight">{r.label}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <form onSubmit={handleLoginSubmit}
            autoComplete="off"
            className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Officer Name"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  autoComplete="off"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  autoComplete="new-password"
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-4 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-700 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-sm shadow-xl shadow-blue-600/30 flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Authenticating with Backend...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800 text-center text-[11px] text-slate-500 flex items-center justify-center space-x-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>JWT Auth connected to http://localhost:8000</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

