import React from 'react';
import PublicLayout from '../layouts/PublicLayout';
import {
  Sparkles,
  Target,
  Eye,
  ShieldCheck,
  Cpu,
  Globe,
  Radio,
  Users,
  Award,
  Bot
} from 'lucide-react';

export default function AboutPage() {
  const pillars = [
    {
      icon: Target,
      title: 'Our Mission',
      desc: 'To safeguard 1.4 billion Indian citizens by providing instantaneous, AI-powered multilingual emergency alerts and mass awareness messages.'
    },
    {
      icon: Eye,
      title: 'Our Vision',
      desc: 'A digitally unified, resilient India where language barriers never delay emergency disaster response or essential civic awareness.'
    },
    {
      icon: ShieldCheck,
      title: 'Governance Standard',
      desc: 'Strict adherence to MeitY Guidelines, ISO 27001 Security, DPDP Act 2023, and C-DOT Common Alerting Protocols.'
    }
  ];

  const techStack = [
    { name: 'React.js', label: 'Frontend Logic' },
    { name: 'Tailwind CSS', label: 'Styling Engine' },
    { name: 'Framer Motion', label: 'Micro Animations' },
    { name: 'Gemini 3.6 Flash', label: 'AI NMT Engine' },
    { name: 'Recharts', label: 'Analytics Telemetry' },
    { name: 'C-DOT CAP Gateway', label: 'Cell Broadcast API' }
  ];

  const team = [
    {
      name: 'Dr. Vikramaditya Sen',
      role: 'Chief AI Architect & Director',
      org: 'Ministry of Electronics & IT',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
    },
    {
      name: 'Radhika Swaminathan, IAS',
      role: 'Head of Disaster Risk Operations',
      org: 'NDMA Command Center',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150'
    },
    {
      name: 'Arjun Deshmukh',
      role: 'Principal Systems Lead',
      org: 'C-DOT Emergency Protocols',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150'
    }
  ];

  return (
    <PublicLayout>
      <div className="py-16 bg-slate-900 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold mb-4">
              <Bot className="w-4 h-4 text-cyan-400" />
              <span>National AI Mass Communication & Public Awareness Platform</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
              About JanSamvad<span className="text-cyan-400">AI</span>
            </h1>
            <p className="text-sm text-slate-300 mt-4 leading-relaxed">
              Designed and deployed for National Security, Disaster Management Authorities, State Health Ministries, and Smart Cities.
            </p>
          </div>

          {/* Pillars Grid */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
            {pillars.map((p, i) => {
              const Icon = p.icon;
              return (
                <div key={i} className="p-8 rounded-3xl bg-slate-950/80 border border-slate-800 shadow-2xl backdrop-blur-xl">
                  <div className="w-12 h-12 rounded-2xl bg-blue-500/20 text-cyan-400 flex items-center justify-center mb-6">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{p.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{p.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Tech Stack Badges */}
          <div className="mt-20 text-center">
            <h2 className="text-xl font-bold uppercase tracking-widest text-slate-400 mb-8">
              Underlying Technology Architecture
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-4">
              {techStack.map((t, i) => (
                <div key={i} className="px-5 py-3 rounded-2xl bg-slate-800/80 border border-slate-700 text-left">
                  <p className="text-xs font-bold text-white">{t.name}</p>
                  <p className="text-[10px] text-cyan-400 font-semibold">{t.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Leadership Team */}
          <div className="mt-20">
            <h2 className="text-2xl font-black text-center text-white mb-12">
              Platform Advisory & Technology Leadership
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {team.map((m, i) => (
                <div key={i} className="p-6 rounded-3xl bg-slate-950/60 border border-slate-800 text-center">
                  <img
                    src={m.avatar}
                    alt={m.name}
                    className="w-20 h-20 rounded-2xl mx-auto object-cover ring-4 ring-cyan-500/20 mb-4"
                  />
                  <h3 className="text-base font-bold text-white">{m.name}</h3>
                  <p className="text-xs text-cyan-400 font-semibold mt-0.5">{m.role}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{m.org}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
