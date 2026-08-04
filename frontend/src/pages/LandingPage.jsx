import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import { analyticsAPI } from '../services/api';
import {
  Sparkles,
  Radio,
  Globe,
  ShieldCheck,
  Building2,
  ArrowRight,
  Send,
  Bot,
  Layers,
  Activity
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  const [backendStats, setBackendStats] = useState({ campaigns: 0, audience: 0, notifications: 0, templates: 0 });

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await analyticsAPI.getDashboardStats();
        if (res.data) setBackendStats(res.data);
      } catch (err) {}
    }
    loadStats();
  }, []);

  const stats = [
    { label: 'Database Campaigns', value: backendStats.campaigns ?? 0, sub: 'GET /dashboard/stats' },
    { label: 'Registered Audience', value: backendStats.audience ?? 0, sub: 'GET /audience/' },
    { label: 'Dispatched Notifications', value: backendStats.notifications ?? 0, sub: 'GET /notification/' },
    { label: 'Saved Templates', value: backendStats.templates ?? 0, sub: 'GET /templates/' }
  ];

  const features = [
    {
      icon: Sparkles,
      title: 'AI Translation Service',
      desc: 'Context-aware translation powered by backend POST /translation/ endpoint in official Indian languages.'
    },
    {
      icon: Radio,
      title: 'Multichannel Cell Broadcast',
      desc: 'Simultaneous alert push via BSNL/Airtel gateways connected to POST /notification/ and POST /delivery/.'
    },
    {
      icon: ShieldCheck,
      title: 'Emergency Red SOS',
      desc: 'High-priority red alert override system integrated with NDMA & C-DOT Common Alerting Protocol (CAP).'
    },
    {
      icon: Globe,
      title: 'Voice Audio Synthesis',
      desc: 'Backend Text-to-Speech (TTS) audio generation endpoint via POST /audio/ for rural voice advisories.'
    },
    {
      icon: Activity,
      title: 'Spatial Hazard Radar',
      desc: 'Real-time hazard monitoring for flood, cyclone, heatwave, and landslide emergency watch.'
    },
    {
      icon: Layers,
      title: 'Impact Analytics',
      desc: 'Comprehensive telemetry analytics dashboard driven by GET /analytics/dashboard endpoint.'
    }
  ];

  return (
    <PublicLayout>
      <section className="relative overflow-hidden pt-12 pb-24 lg:pt-20 lg:pb-32 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:24px_24px] opacity-20" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-tr from-blue-600/30 via-cyan-500/20 to-purple-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold mb-6 shadow-xl backdrop-blur-md">
              <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
              <span>Real FastAPI Backend Integration Active</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
              AI-Based Multilingual Mass Communication &{' '}
              <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-300 bg-clip-text text-transparent">
                Public Awareness Management Platform
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Empowering Disaster Management Authorities, District Collectors, and Health Ministries connected directly to FastAPI endpoints.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center space-x-2.5 px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-700 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-sm shadow-2xl shadow-blue-600/40 transition-all"
              >
                <Bot className="w-5 h-5 text-cyan-300" />
                <span>Launch Command Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => navigate('/emergency')}
                className="flex items-center space-x-2 px-6 py-4 rounded-2xl bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/40 font-bold text-sm transition-all"
              >
                <Radio className="w-4 h-4 text-red-400 animate-pulse" />
                <span>Live Disaster Radar</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Backend Live Stats Bar */}
      <section className="py-12 bg-white dark:bg-slate-900 border-y border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <div key={i} className="text-center">
                <h3 className="text-3xl sm:text-4xl font-black text-blue-600 dark:text-blue-400 tracking-tight">
                  {stat.value}
                </h3>
                <p className="text-xs font-bold text-slate-900 dark:text-white mt-1">{stat.label}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Powered by Live FastAPI Endpoints
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, idx) => {
              const Icon = f.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl"
                >
                  <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{f.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
