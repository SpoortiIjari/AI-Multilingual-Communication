import React, { useState, useEffect } from 'react';
import AppLayout from '../layouts/AppLayout';
import { authAPI, channelAPI } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import {
  Settings,
  User,
  Bell,
  Key,
  Shield,
  CheckCircle2,
  XCircle,
  Radio,
  Mail,
  MessageSquare,
  Phone,
  Globe,
  ToggleLeft,
  ToggleRight,
  RefreshCw,
  Lock
} from 'lucide-react';

const CHANNEL_ICONS = {
  email: Mail,
  sms: MessageSquare,
  whatsapp: Phone,
  push: Bell,
  web: Globe
};

export default function SettingsPage() {
  const { addToast } = useNotifications();

  const [profile, setProfile] = useState(null);
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('channels');
  const [testingKey, setTestingKey] = useState(null);
  const [testResults, setTestResults] = useState({});

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [profRes, chanRes] = await Promise.all([
          authAPI.getProfile().catch(() => ({ data: null })),
          channelAPI.getConfig().catch(() => ({ data: { data: [] } }))
        ]);
        if (profRes?.data) setProfile(profRes.data);
        setChannels(chanRes.data?.data || []);
      } catch (err) {
        addToast({ title: 'Error', message: 'Failed to load settings data.', type: 'error' });
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleToggleChannel = async (channelKey, currentEnabled) => {
    try {
      const res = await channelAPI.updateConfig(channelKey, { enabled: !currentEnabled });
      const updatedChannel = res.data?.data;
      setChannels(channels.map((c) => (c.channel_key === channelKey ? updatedChannel : c)));
      addToast({
        title: 'Channel Status Updated',
        message: `${channelKey.toUpperCase()} is now ${!currentEnabled ? 'ENABLED' : 'DISABLED'}.`,
        type: !currentEnabled ? 'success' : 'warning'
      });
    } catch (err) {
      addToast({ title: 'Toggle Error', message: err.response?.data?.detail || err.message, type: 'error' });
    }
  };

  const handleTestChannel = async (channelKey) => {
    setTestingKey(channelKey);
    try {
      const res = await channelAPI.testChannel([channelKey]);
      const result = res.data?.results?.[channelKey];
      setTestResults((prev) => ({ ...prev, [channelKey]: result }));
      const isSuccess = result?.status === 'success';
      addToast({
        title: `Test ${channelKey.toUpperCase()}`,
        message: result?.message || (isSuccess ? 'Connection successful.' : 'Service unavailable.'),
        type: isSuccess ? 'success' : 'error'
      });
    } catch (err) {
      addToast({ title: 'Test Failed', message: err.response?.data?.detail || err.message, type: 'error' });
    } fontFinally: {
      setTestingKey(null);
    }
  };

  const tabs = [
    { id: 'channels', label: 'Multi-Channel Config', icon: Radio },
    { id: 'profile', label: 'Profile Settings', icon: User },
    { id: 'apikeys', label: 'API Keys & Gateway', icon: Key },
    { id: 'security', label: 'Security & Audit', icon: Shield }
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            Platform & Governance Settings
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage multi-channel communication gateways, provider credentials, and administrator preferences.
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
                    isSelected
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="md:col-span-3 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
            {/* Multi-Channel Configuration Tab */}
            {activeTab === 'channels' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Radio className="w-5 h-5 text-cyan-500" />
                    Communication Channels Configuration
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Enable or disable channels for mass broadcast campaigns and test provider connectivity.
                  </p>
                </div>

                {/* Security Note Banner */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs flex items-start space-x-3">
                  <Lock className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-bold text-slate-900 dark:text-white">Security Rule Enforced:</span>
                    <p className="text-slate-600 dark:text-slate-400">
                      API keys, tokens, and provider secrets are safely loaded from environment variables (<code>.env</code>) and are never exposed in frontend code.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {channels.map((channel) => {
                    const Icon = CHANNEL_ICONS[channel.channel_key] || Radio;
                    const testRes = testResults[channel.channel_key];

                    return (
                      <div
                        key={channel.channel_key}
                        className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-start space-x-3.5">
                          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-blue-500">
                            <Icon className="w-5 h-5" />
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <span className="font-black text-sm text-slate-900 dark:text-white">
                                {channel.channel_name}
                              </span>

                              <span
                                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                                  channel.enabled
                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                    : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                                }`}
                              >
                                {channel.enabled ? 'Enabled' : 'Disabled'}
                              </span>

                              <span
                                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                                  channel.config_status === 'Connected'
                                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                                    : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                                }`}
                              >
                                Status: {channel.config_status}
                              </span>
                            </div>

                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Provider: <strong className="text-slate-700 dark:text-slate-300">{channel.provider_info}</strong>
                            </p>

                            {testRes && (
                              <p className={`text-[11px] font-bold ${testRes.status === 'success' ? 'text-emerald-500' : 'text-rose-500'}`}>
                                Test Result: {testRes.message}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
                          <button
                            type="button"
                            disabled={testingKey === channel.channel_key}
                            onClick={() => handleTestChannel(channel.channel_key)}
                            className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold flex items-center space-x-1.5 transition-all"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${testingKey === channel.channel_key ? 'animate-spin' : ''}`} />
                            <span>Test Connection</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleChannel(channel.channel_key, channel.enabled)}
                            className="flex items-center text-slate-700 dark:text-slate-300"
                            title={channel.enabled ? 'Disable Channel' : 'Enable Channel'}
                          >
                            {channel.enabled ? (
                              <ToggleRight className="w-8 h-8 text-emerald-500" />
                            ) : (
                              <ToggleLeft className="w-8 h-8 text-slate-400" />
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Profile Tab */}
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

            {activeTab !== 'profile' && activeTab !== 'channels' && (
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
