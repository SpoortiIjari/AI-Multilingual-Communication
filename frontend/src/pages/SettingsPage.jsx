import React, { useState, useEffect } from 'react';
import AppLayout from '../layouts/AppLayout';
import { authAPI } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import {
  Settings,
  User,
  Bell,
  Key,
  Globe,
  Shield,
  Save,
  CheckCircle2
} from 'lucide-react';

export default function SettingsPage() {
  const { addToast } = useNotifications();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      try {
        const response = await authAPI.getProfile();
        setProfile(response.data);
      } catch (err) {
        addToast({ title: 'Auth Required', message: 'Please sign in via /login to view live backend profile.', type: 'warning' });
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  const tabs = [
    { id: 'profile', label: 'Profile Settings', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'apikeys', label: 'API Keys & Gateway', icon: Key },
    { id: 'security', label: 'Security & Audit', icon: Shield }
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            Platform & Governance Settings (GET /profile)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Connected to real backend session endpoint <code>GET /profile</code>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-3 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-1">
            {tabs.map((t) => {
              const Icon = t.icon;
              const isSelected = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all ${
                    isSelected ? 'bg-blue-600 text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="md:col-span-3 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">
            {activeTab === 'profile' && (
              <div className="space-y-4 text-xs">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Active Backend Profile</h3>
                {profile ? (
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                    <p className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      Session Status: {profile.message || 'Authenticated'}
                    </p>
                    <p className="text-slate-400">Authenticated Email: <strong className="text-slate-200 font-mono">{profile.email}</strong></p>
                    <p className="text-slate-400">Assigned Role: <strong className="text-blue-500 uppercase">{profile.role}</strong></p>
                  </div>
                ) : (
                  <p className="text-slate-400 italic">No active JWT session. Sign in at /login to view GET /profile data.</p>
                )}
              </div>
            )}

            {activeTab !== 'profile' && (
              <div className="text-xs text-slate-400 italic">
                Settings preference tab for: <strong className="text-slate-200">{activeTab}</strong>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
