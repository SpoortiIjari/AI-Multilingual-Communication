import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Radio, Send, Users, Globe, Settings, FileText, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { campaignAPI } from '../../services/api';

export default function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [campaigns, setCampaigns] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    campaignAPI.getAll().then((response) => setCampaigns(Array.isArray(response.data) ? response.data : [])).catch(() => setCampaigns([]));
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else setQuery('');
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredCampaigns = campaigns.filter(c =>
    c.title.toLowerCase().includes(query.toLowerCase()) ||
    c.category.toLowerCase().includes(query.toLowerCase())
  );

  const filteredIncidents = filteredCampaigns.filter((campaign) => campaign.category === 'Emergency');

  const quickNav = [
    { label: 'AI Message Generator', path: '/ai-generator', icon: Send },
    { label: 'Translation Center', path: '/translation', icon: Globe },
    { label: 'Emergency Alert Radar', path: '/emergency', icon: Radio },
    { label: 'User Directory', path: '/users', icon: Users },
    { label: 'Platform Settings', path: '/settings', icon: Settings }
  ].filter(n => n.label.toLowerCase().includes(query.toLowerCase()));

  const handleSelect = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-950/60 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
        >
          {/* Input Bar */}
          <div className="relative flex items-center px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
            <Search className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
            <input
              type="text"
              autoFocus
              placeholder="Search campaigns, emergency alerts, officers, or tools... (Esc to close)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 mr-2"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <kbd className="hidden sm:inline-block text-[10px] font-mono px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-300 dark:border-slate-700">
              ESC
            </kbd>
          </div>

          {/* Results List */}
          <div className="max-h-[380px] overflow-y-auto p-4 space-y-4">
            {/* Quick Pages */}
            {quickNav.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 px-2">
                  Navigation Shortcuts
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {quickNav.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.path}
                        onClick={() => handleSelect(item.path)}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 text-slate-700 dark:text-slate-200 text-xs font-medium group transition-colors"
                      >
                        <div className="flex items-center space-x-2.5">
                          <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          <span>{item.label}</span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-blue-600 transition-opacity" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Campaigns */}
            {filteredCampaigns.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 px-2">
                  Campaigns ({filteredCampaigns.length})
                </h4>
                <div className="space-y-1">
                  {filteredCampaigns.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => handleSelect('/campaigns')}
                      className="w-full text-left p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <FileText className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                        <div>
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">{c.title}</p>
                          <p className="text-[11px] text-slate-400">{c.category} â€¢ {c.district}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                        {c.status}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Incidents */}
            {filteredIncidents.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-red-500 mb-2 px-2 flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 animate-pulse" />
                  Emergency Hazards ({filteredIncidents.length})
                </h4>
                <div className="space-y-1">
                  {filteredIncidents.map((inc) => (
                    <button
                      key={inc.id}
                      onClick={() => handleSelect('/emergency')}
                      className="w-full text-left p-2.5 rounded-xl bg-red-50/50 dark:bg-red-950/20 border border-red-200/50 dark:border-red-900/30 flex items-center justify-between transition-colors"
                    >
                      <div>
                        <p className="text-xs font-bold text-red-900 dark:text-red-300">{inc.title}</p>
                        <p className="text-[11px] text-red-600/80 dark:text-red-400">{inc.district} • {inc.language}</p>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-600 text-white">
                        {inc.status || 'Emergency'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}



