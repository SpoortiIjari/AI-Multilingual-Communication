import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bot, Radio, ArrowRight, ShieldCheck, Heart, Sparkles } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import ToastContainer from '../components/common/ToastContainer';

export default function PublicLayout({ children }) {
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Public Header Bar */}
      <header className="sticky top-0 z-40 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-blue-400 p-0.5 shadow-lg shadow-blue-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-cyan-400">
                <Bot className="w-5 h-5 animate-pulse" />
              </div>
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-1">
                JanSamvad<span className="text-cyan-500">AI</span>
              </h1>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                National Mass Communication Platform
              </p>
            </div>
          </Link>

          {/* Navigation links */}
          <nav className="hidden md:flex items-center space-x-6 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <Link to="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Overview
            </Link>
            <Link to="/about" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              About Platform
            </Link>
            <Link to="/contact" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Contact & Helplines
            </Link>
          </nav>

          {/* CTA Buttons */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/login')}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Official Sign In
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white text-xs font-bold shadow-lg shadow-blue-600/25 transition-all transform active:scale-95"
            >
              <span>Command Center</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1">{children}</main>

      {/* Public Footer */}
      <footer className="bg-slate-900 text-slate-400 pt-16 pb-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <span className="text-lg font-black text-white">JanSamvad AI</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                AI-Powered Multilingual Mass Communication & Public Awareness Management Platform designed for National Security, Disaster Management & Civic Governance.
              </p>
              <div className="flex items-center space-x-2 text-[11px] font-semibold text-cyan-400">
                <ShieldCheck className="w-4 h-4" />
                <span>MeitY & NDMA Standard Compliant</span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Core Portals</h4>
              <ul className="space-y-2 text-xs">
                <li><Link to="/emergency" className="hover:text-white transition-colors">National Emergency Radar</Link></li>
                <li><Link to="/ai-generator" className="hover:text-white transition-colors">AI Message Studio</Link></li>
                <li><Link to="/translation" className="hover:text-white transition-colors">12 Dialect Translation Engine</Link></li>
                <li><Link to="/broadcast" className="hover:text-white transition-colors">Multichannel Broadcast Hub</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Supported Languages</h4>
              <p className="text-xs leading-relaxed text-slate-400">
                Hindi, English, Kannada, Tamil, Telugu, Malayalam, Marathi, Gujarati, Punjabi, Bengali, Urdu, Odia.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Emergency Control</h4>
              <p className="text-xs text-slate-400 mb-3">
                24/7 National Disaster Management Authority Emergency Hotline:
              </p>
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-800/60 text-red-300 text-xs font-bold flex items-center justify-between">
                <span>NDMA Emergency Toll-Free:</span>
                <span className="text-white text-sm font-mono">1078</span>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
            <p>© 2026 JanSamvad AI Platform. Government of India / Emergency Response Tech.</p>
            <p className="mt-2 sm:mt-0 flex items-center gap-1">
              Built with <Heart className="w-3.5 h-3.5 text-red-500" /> for 1.4 Billion Indian Citizens
            </p>
          </div>
        </div>
      </footer>

      <ToastContainer />
    </div>
  );
}
