import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, ArrowLeft, Home } from 'lucide-react';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center font-sans">
      <div className="w-20 h-20 rounded-3xl bg-blue-500/10 text-cyan-400 border border-cyan-500/30 flex items-center justify-center mb-6 shadow-2xl animate-bounce">
        <Bot className="w-10 h-10" />
      </div>

      <h1 className="text-6xl font-black font-mono text-cyan-400 tracking-wider">404</h1>
      <h2 className="text-2xl font-bold text-white mt-2">Route Not Found</h2>
      <p className="text-xs text-slate-400 max-w-md mt-2 leading-relaxed">
        The JanSamvad AI radar module you requested is either moved or restricted under security policy.
      </p>

      <div className="mt-8 flex items-center space-x-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-xs font-bold text-slate-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Go Back</span>
        </button>

        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center space-x-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-xs font-bold text-white shadow-xl shadow-blue-600/30 transition-all"
        >
          <Home className="w-4 h-4" />
          <span>Return to Command Center</span>
        </button>
      </div>
    </div>
  );
}
