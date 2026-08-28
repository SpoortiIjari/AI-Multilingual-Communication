import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Megaphone,
  Sparkles,
  Globe,
  Radio,
  BarChart3,
  AlertTriangle,
  Users,
  Settings,
  Info,
  Mail,
  ChevronLeft,
  ChevronRight,
  Shield,
  Bot,
  Brain
} from 'lucide-react';

export default function Sidebar({ isCollapsed, onToggleCollapse, isMobileOpen, onCloseMobile }) {
  const location = useLocation();

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Campaigns', path: '/campaigns', icon: Megaphone },
    { label: 'AI Generator', path: '/ai-generator', icon: Sparkles, badge: 'AI' },
    { label: 'Translation', path: '/translation', icon: Globe },
    { label: 'Broadcast', path: '/broadcast', icon: Radio },
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
    { label: 'Feedback & Sentiment', path: '/feedback', icon: Brain, badge: 'AI' },
    { label: 'Emergency Alert', path: '/emergency', icon: AlertTriangle, dangerBadge: 'LIVE' },
    { label: 'User Directory', path: '/users', icon: Users },
    { label: 'Settings', path: '/settings', icon: Settings },
    { label: 'About Platform', path: '/about', icon: Info },
    { label: 'Contact Support', path: '/contact', icon: Mail }
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-3.5">
      {/* Brand Header */}
      <div>
        <div className="flex items-center justify-between px-2 py-3 mb-4">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-blue-400 p-0.5 shadow-lg shadow-blue-500/20 shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-cyan-400">
                <Bot className="w-5 h-5 animate-pulse" />
              </div>
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <h1 className="text-base font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                  JanSamvad<span className="text-cyan-500">AI</span>
                </h1>
                <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest truncate">
                  Govt Mass-Comm
                </p>
              </div>
            )}
          </div>

          {/* Desktop Toggle Button */}
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-2xl text-xs font-semibold transition-all group ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-600/25'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                  }`
                }
                title={isCollapsed ? item.label : undefined}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-500'
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </div>

                {!isCollapsed && (
                  <div className="flex items-center space-x-1">
                    {item.badge && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-cyan-400/20 text-cyan-600 dark:text-cyan-300 border border-cyan-400/30">
                        {item.badge}
                      </span>
                    )}
                    {item.dangerBadge && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30 animate-pulse">
                        {item.dangerBadge}
                      </span>
                    )}
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Banner */}
      {!isCollapsed && (
        <div className="mt-6 p-3.5 rounded-2xl bg-gradient-to-br from-blue-900/10 via-slate-900/5 to-cyan-900/10 dark:from-slate-800/60 dark:to-slate-850/60 border border-blue-200/50 dark:border-slate-700/50 text-center">
          <div className="inline-flex items-center justify-center p-2 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 mb-2">
            <Shield className="w-5 h-5" />
          </div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-white">MeitY & NDMA Verified</h4>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
            Encrypted Emergency Alert System v4.8
          </p>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden lg:block fixed left-0 top-0 bottom-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl border-r border-slate-200/80 dark:border-slate-800 transition-all duration-300 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white dark:bg-slate-900 shadow-2xl z-50">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
