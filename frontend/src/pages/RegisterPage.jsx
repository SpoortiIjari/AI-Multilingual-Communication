import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { Lock, Mail, User, ArrowRight, Bot, ShieldCheck, ArrowLeft } from 'lucide-react';

const ROLE_CONFIG = {
  admin: {
    label: 'Admin',
    emoji: '👑',
    color: 'from-purple-600 to-indigo-600',
    shadow: 'shadow-purple-600/30',
    border: 'border-purple-500/40',
    desc: 'Full system access. Manage users, campaigns, and platform settings.',
  },
  campaign_manager: {
    label: 'Campaign Manager',
    emoji: '📢',
    color: 'from-blue-600 to-cyan-600',
    shadow: 'shadow-blue-600/30',
    border: 'border-blue-500/40',
    desc: 'Create, manage, and publish awareness campaigns across districts.',
  },
  communication_officer: {
    label: 'Communication Officer',
    emoji: '📡',
    color: 'from-emerald-600 to-teal-600',
    shadow: 'shadow-emerald-600/30',
    border: 'border-emerald-500/40',
    desc: 'Handle broadcasts, notifications, and public communication channels.',
  },
};

export default function RegisterPage({ role }) {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { addToast } = useNotifications();

  const config = ROLE_CONFIG[role];

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field error on change
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.full_name.trim()) {
      newErrors.full_name = 'Full name is required.';
    } else if (formData.full_name.trim().length < 2) {
      newErrors.full_name = 'Full name must be at least 2 characters.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Enter a valid email address.';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }

    if (!formData.confirm_password) {
      newErrors.confirm_password = 'Please confirm your password.';
    } else if (formData.password !== formData.confirm_password) {
      newErrors.confirm_password = 'Passwords do not match.';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        full_name: formData.full_name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role,
      });

      addToast({
        title: 'Registration Successful!',
        message: `${config.label} account created. You can now sign in.`,
        type: 'success',
      });

      navigate('/login');
    } catch (err) {
      const detail = err.response?.data?.detail;
      const msg =
        typeof detail === 'string'
          ? detail
          : Array.isArray(detail)
          ? detail.map((d) => d.msg).join(', ')
          : err.message || 'Registration failed. Please try again.';

      addToast({
        title: 'Registration Failed',
        message: msg,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!config) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <p className="text-red-400 text-lg font-bold">Invalid registration role.</p>
          <button
            onClick={() => navigate('/register')}
            className="mt-4 px-6 py-2 rounded-xl bg-blue-600 text-white font-semibold"
          >
            Back to Role Selection
          </button>
        </div>
      </div>
    );
  }

  const inputClass = (field) =>
    `w-full px-4 py-3 rounded-2xl bg-slate-950 border text-white text-sm focus:outline-none transition-colors ${
      errors[field]
        ? 'border-red-500 focus:border-red-400'
        : 'border-slate-800 focus:border-blue-500'
    }`;

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-950 text-white flex items-center justify-center p-4 sm:p-6 font-sans">
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(#2563eb_1px,transparent_1px)] [background-size:32px_32px] opacity-20" />
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-blue-600/15 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-lg relative z-10 my-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-blue-400 p-0.5 shadow-2xl shadow-blue-500/30 mb-4">
            <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center text-cyan-400">
              <Bot className="w-8 h-8 animate-pulse" />
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            JanSamvad<span className="text-cyan-400">AI</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-medium mt-1">
            Officer Registration Portal
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="bg-slate-900/90 border border-slate-800 rounded-3xl shadow-2xl backdrop-blur-2xl p-6 sm:p-8"
        >
          {/* Role Badge */}
          <div className={`mb-6 p-4 rounded-2xl bg-gradient-to-r ${config.color} bg-opacity-10 border ${config.border} flex items-center gap-4`}>
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${config.color} flex items-center justify-center text-2xl shadow-lg ${config.shadow}`}>
              {config.emoji}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Registering as
              </p>
              <h2 className="text-lg font-black text-white">{config.label}</h2>
              <p className="text-[11px] text-slate-400 leading-tight mt-0.5">{config.desc}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  autoComplete="name"
                  className={`${inputClass('full_name')} pl-11`}
                />
              </div>
              {errors.full_name && (
                <p className="mt-1 text-xs text-red-400 font-medium">{errors.full_name}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="officer@nic.in"
                  autoComplete="email"
                  className={`${inputClass('email')} pl-11`}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-400 font-medium">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min. 6 characters"
                  autoComplete="new-password"
                  className={`${inputClass('password')} pl-11`}
                />
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-400 font-medium">{errors.password}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <ShieldCheck className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  name="confirm_password"
                  value={formData.confirm_password}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  className={`${inputClass('confirm_password')} pl-11`}
                />
              </div>
              {errors.confirm_password && (
                <p className="mt-1 text-xs text-red-400 font-medium">{errors.confirm_password}</p>
              )}
            </div>

            {/* Role (read-only display) */}
            <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
              <span className="font-semibold uppercase tracking-wider">Role (Auto-assigned)</span>
              <span className="font-mono text-slate-300 bg-slate-800 px-2 py-1 rounded-lg">{role}</span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full mt-2 py-4 rounded-2xl bg-gradient-to-r ${config.color} hover:opacity-90 text-white font-bold text-sm shadow-xl ${config.shadow} flex items-center justify-center space-x-2 transition-all disabled:opacity-50`}
            >
              <span>{isSubmitting ? 'Creating Account...' : `Register as ${config.label}`}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between">
            <button
              onClick={() => navigate('/register')}
              className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Change Role
            </button>
            <button
              onClick={() => navigate('/login')}
              className="text-xs text-blue-400 hover:text-blue-300 font-semibold transition-colors"
            >
              Already have an account? Sign In →
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
