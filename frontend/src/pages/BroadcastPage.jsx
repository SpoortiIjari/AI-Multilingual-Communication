import React, { useState, useEffect } from 'react';
import AppLayout from '../layouts/AppLayout';
import Modal from '../components/common/Modal';
import { campaignAPI, channelAPI, audienceAPI, scheduleAPI } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import {
  Radio,
  Send,
  Layers,
  CheckSquare,
  Square,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  Zap,
  Mail,
  MessageSquare,
  Phone,
  Bell,
  Globe,
  Settings,
  Play,
  Ban,
  Trash2,
  Edit,
  Info,
  ChevronRight
} from 'lucide-react';

const CHANNEL_DEFINITIONS = [
  { id: 'email', name: 'Email', icon: Mail, description: 'SMTP Mass Communication Gateway' },
  { id: 'sms', name: 'SMS', icon: MessageSquare, description: 'Telecom SMS Text Broadcast' },
  { id: 'whatsapp', name: 'WhatsApp', icon: Phone, description: 'Meta WhatsApp Business API' },
  { id: 'push', name: 'Push Notification', icon: Bell, description: 'Mobile & Web Push (FCM)' },
  { id: 'web', name: 'Web Broadcast', icon: Globe, description: 'Portal Public Announcement System' }
];

const TIMEZONES = [
  'Asia/Kolkata',
  'UTC',
  'America/New_York',
  'Europe/London',
  'Asia/Dubai',
  'Asia/Tokyo'
];

export default function BroadcastPage() {
  const { addToast } = useNotifications();

  // Mode: 'instant' vs 'schedule'
  const [activeTab, setActiveTab] = useState('instant');

  const [campaigns, setCampaigns] = useState([]);
  const [audiences, setAudiences] = useState([]);
  const [channelConfigs, setChannelConfigs] = useState({});
  const [schedules, setSchedules] = useState([]);

  // Instant Dispatch Form State
  const [selectedCampaignId, setSelectedCampaignId] = useState('');
  const [selectedChannels, setSelectedChannels] = useState(['email', 'sms', 'push', 'web']);
  const [isTesting, setIsTesting] = useState(false);
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [logs, setLogs] = useState([]);
  const [sendResult, setSendResult] = useState(null);
  const [testResult, setTestResult] = useState(null);

  // Schedule Form State
  const [scheduleCampaignId, setScheduleCampaignId] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('10:00');
  const [scheduleTimezone, setScheduleTimezone] = useState('Asia/Kolkata');
  const [scheduleFrequency, setScheduleFrequency] = useState('One Time');
  const [scheduleAudienceType, setScheduleAudienceType] = useState('all');
  const [scheduleAudienceId, setScheduleAudienceId] = useState('');
  const [schedulePriority, setSchedulePriority] = useState('Normal');
  const [scheduleChannels, setScheduleChannels] = useState(['email', 'sms', 'push', 'web']);
  const [isScheduling, setIsScheduling] = useState(false);
  const [scheduleError, setScheduleError] = useState('');

  // Edit Modal State
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      const [cRes, aRes, cfgRes, schRes] = await Promise.all([
        campaignAPI.getAll().catch(() => ({ data: [] })),
        audienceAPI.getAll().catch(() => ({ data: [] })),
        channelAPI.getConfig().catch(() => ({ data: { data: [] } })),
        scheduleAPI.getAll().catch(() => ({ data: { data: [] } }))
      ]);

      const rawCampaigns = Array.isArray(cRes.data) ? cRes.data : cRes.data?.data || [];
      setCampaigns(rawCampaigns);
      if (rawCampaigns.length > 0) {
        setSelectedCampaignId(rawCampaigns[0].id);
        setScheduleCampaignId(rawCampaigns[0].id);
      }

      const rawAudiences = Array.isArray(aRes.data) ? aRes.data : aRes.data?.data || [];
      setAudiences(rawAudiences);
      if (rawAudiences.length > 0) setScheduleAudienceId(rawAudiences[0].id);

      const configsList = cfgRes.data?.data || [];
      const cfgMap = {};
      configsList.forEach((c) => {
        cfgMap[c.channel_key] = c;
      });
      setChannelConfigs(cfgMap);

      const rawSchedules = schRes.data?.data || [];
      setSchedules(rawSchedules);

      // Default date to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setScheduleDate(tomorrow.toISOString().split('T')[0]);

    } catch (err) {
      addToast({ title: 'Data Load Error', message: 'Failed to initialize broadcast data.', type: 'error' });
    }
  };

  const toggleChannel = (channelId, isSchedule = false) => {
    setValidationError('');
    setScheduleError('');
    const cfg = channelConfigs[channelId];
    if (cfg && !cfg.enabled) {
      addToast({
        title: 'Channel Disabled',
        message: `${channelId.toUpperCase()} is currently disabled by administrator.`,
        type: 'warning'
      });
      return;
    }

    if (isSchedule) {
      if (scheduleChannels.includes(channelId)) {
        setScheduleChannels(scheduleChannels.filter((c) => c !== channelId));
      } else {
        setScheduleChannels([...scheduleChannels, channelId]);
      }
    } else {
      if (selectedChannels.includes(channelId)) {
        setSelectedChannels(selectedChannels.filter((c) => c !== channelId));
      } else {
        setSelectedChannels([...selectedChannels, channelId]);
      }
    }
  };

  const handleTestChannels = async () => {
    setValidationError('');
    if (selectedChannels.length === 0) {
      const msg = 'Please select at least one communication channel.';
      setValidationError(msg);
      addToast({ title: 'Validation Warning', message: msg, type: 'warning' });
      return;
    }

    setIsTesting(true);
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] Testing connections for: ${selectedChannels.join(', ')}...`]);

    try {
      const res = await channelAPI.testChannel(selectedChannels);
      const results = res.data?.results || {};
      setTestResult(results);
      setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] Connection Test Finished.`]);
      addToast({ title: 'Testing Complete', message: 'Tested connection status for selected channels.', type: 'info' });
    } catch (err) {
      const errMsg = err.response?.data?.detail || err.message;
      setLogs((prev) => [...prev, `[ERROR] Test failed: ${errMsg}`]);
      addToast({ title: 'Test Failure', message: errMsg, type: 'error' });
    } finally {
      setIsTesting(false);
    }
  };

  const handleStartBroadcast = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!selectedCampaignId) {
      addToast({ title: 'Missing Selection', message: 'Please select a campaign.', type: 'warning' });
      return;
    }

    if (selectedChannels.length === 0) {
      const msg = 'Please select at least one communication channel.';
      setValidationError(msg);
      addToast({ title: 'Validation Warning', message: msg, type: 'warning' });
      return;
    }

    setIsBroadcasting(true);
    setSendResult(null);
    setLogs([
      `[${new Date().toLocaleTimeString()}] Dispatching Multi-Channel Campaign #${selectedCampaignId}...`,
      `[${new Date().toLocaleTimeString()}] Channels: ${selectedChannels.map(c => c.toUpperCase()).join(', ')}`
    ]);

    try {
      const res = await channelAPI.sendMultiChannel({
        campaign_id: Number(selectedCampaignId),
        channels: selectedChannels
      });

      const data = res.data;
      setSendResult(data);

      setLogs((prev) => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] COMPLETED! Overall Status: ${data.overall_status?.toUpperCase()}`
      ]);

      const toastType = data.overall_status === 'success' ? 'success' : data.overall_status === 'partial_success' ? 'warning' : 'error';
      addToast({
        title: `Dispatch: ${data.overall_status?.toUpperCase()}`,
        message: `Campaign #${selectedCampaignId} delivery processed.`,
        type: toastType
      });

    } catch (err) {
      const errMsg = err.response?.data?.detail || err.message;
      setLogs((prev) => [...prev, `[ERROR] ${errMsg}`]);
      addToast({ title: 'Broadcast Error', message: errMsg, type: 'error' });
    } finally {
      setIsBroadcasting(false);
    }
  };

  // Submit Schedule Form
  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    setScheduleError('');

    if (!scheduleCampaignId) {
      const msg = 'Please select a campaign.';
      setScheduleError(msg);
      addToast({ title: 'Validation Error', message: msg, type: 'warning' });
      return;
    }

    if (!scheduleDate) {
      const msg = 'Please select a date.';
      setScheduleError(msg);
      addToast({ title: 'Validation Error', message: msg, type: 'warning' });
      return;
    }

    if (!scheduleTime) {
      const msg = 'Please select a time.';
      setScheduleError(msg);
      addToast({ title: 'Validation Error', message: msg, type: 'warning' });
      return;
    }

    if (scheduleChannels.length === 0) {
      const msg = 'Please select at least one channel.';
      setScheduleError(msg);
      addToast({ title: 'Validation Error', message: msg, type: 'warning' });
      return;
    }

    setIsScheduling(true);

    try {
      const res = await scheduleAPI.create({
        campaign_id: Number(scheduleCampaignId),
        scheduled_date: scheduleDate,
        scheduled_time: scheduleTime,
        timezone: scheduleTimezone,
        frequency: scheduleFrequency,
        audience_id: scheduleAudienceId ? Number(scheduleAudienceId) : null,
        audience_type: scheduleAudienceType,
        channels: scheduleChannels,
        priority: schedulePriority
      });

      addToast({
        title: 'Campaign Scheduled!',
        message: res.data?.message || 'Schedule registered successfully.',
        type: 'success'
      });

      loadAllData();
    } catch (err) {
      const errMsg = err.response?.data?.detail || err.message;
      setScheduleError(errMsg);
      addToast({ title: 'Scheduling Error', message: errMsg, type: 'error' });
    } finally {
      setIsScheduling(false);
    }
  };

  const handleCancelSchedule = async (id) => {
    try {
      await scheduleAPI.cancel(id);
      addToast({ title: 'Schedule Cancelled', message: `Schedule #${id} cancelled.`, type: 'info' });
      loadAllData();
    } catch (err) {
      addToast({ title: 'Cancel Failed', message: err.response?.data?.detail || err.message, type: 'error' });
    }
  };

  const handleExecuteNow = async (id) => {
    try {
      const res = await scheduleAPI.execute(id);
      addToast({ title: 'Manual Trigger', message: res.data?.message || `Schedule #${id} triggered.`, type: 'success' });
      loadAllData();
    } catch (err) {
      addToast({ title: 'Trigger Failed', message: err.response?.data?.detail || err.message, type: 'error' });
    }
  };

  const handleDeleteSchedule = async (id) => {
    try {
      await scheduleAPI.delete(id);
      addToast({ title: 'Schedule Deleted', message: `Schedule #${id} removed.`, type: 'success' });
      loadAllData();
    } catch (err) {
      addToast({ title: 'Delete Failed', message: err.response?.data?.detail || err.message, type: 'error' });
    }
  };

  const selectedCampaignObj = campaigns.find((c) => String(c.id) === String(selectedCampaignId));
  const scheduleCampaignObj = campaigns.find((c) => String(c.id) === String(scheduleCampaignId));

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Radio className="w-6 h-6 text-cyan-500" />
            Broadcast & Campaign Scheduling Center
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Dispatch instant multi-channel broadcasts or schedule automated deliveries at specified times and timezones.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab('instant')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center space-x-2 ${
              activeTab === 'instant'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Instant Broadcast</span>
          </button>

          <button
            onClick={() => setActiveTab('schedule')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center space-x-2 ${
              activeTab === 'schedule'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Schedule Campaign & Automated Delivery</span>
          </button>
        </div>

        {/* TAB 1: INSTANT MULTI-CHANNEL BROADCAST */}
        {activeTab === 'instant' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Campaign Selection */}
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-blue-500" />
                  1. Select Approved Campaign Content
                </h3>

                <div>
                  <select
                    value={selectedCampaignId}
                    onChange={(e) => {
                      setSelectedCampaignId(e.target.value);
                      setSendResult(null);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-bold text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-all"
                  >
                    {campaigns.length === 0 ? (
                      <option value="">No Campaigns in Database (Create one first)</option>
                    ) : (
                      campaigns.map((c) => (
                        <option key={c.id} value={c.id}>
                          #{c.id} - {c.title} ({c.category || 'General'} | Status: {c.status})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {selectedCampaignObj && (
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-slate-900 dark:text-white">{selectedCampaignObj.title}</span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                        {selectedCampaignObj.status}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 line-clamp-2 italic">
                      "{selectedCampaignObj.message}"
                    </p>
                  </div>
                )}
              </div>

              {/* Channels Selection */}
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-500" />
                    2. Select Communication Channels
                  </h3>
                  <span className="text-[11px] font-bold text-slate-500">
                    {selectedChannels.length} of 5 selected
                  </span>
                </div>

                {validationError && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2 animate-shake">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{validationError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {CHANNEL_DEFINITIONS.map((channel) => {
                    const Icon = channel.icon;
                    const isSelected = selectedChannels.includes(channel.id);
                    const cfg = channelConfigs[channel.id];
                    const isEnabled = cfg ? cfg.enabled : true;

                    return (
                      <div
                        key={channel.id}
                        onClick={() => toggleChannel(channel.id)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start space-x-3 ${
                          !isEnabled
                            ? 'opacity-50 bg-slate-100 dark:bg-slate-950 border-slate-200 dark:border-slate-800 cursor-not-allowed'
                            : isSelected
                            ? 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-500 shadow-md'
                            : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <div className="mt-0.5 text-blue-600 dark:text-blue-400">
                          {isSelected ? <CheckSquare className="w-5 h-5 text-blue-600 dark:text-blue-400" /> : <Square className="w-5 h-5 text-slate-400" />}
                        </div>
                        <div className="flex-1 space-y-1">
                          <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <Icon className="w-4 h-4 text-cyan-500" />
                            {channel.name}
                          </span>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                            {channel.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    disabled={isTesting || isBroadcasting}
                    onClick={handleTestChannels}
                    className="py-3 px-4 rounded-2xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
                  >
                    <Settings className={`w-4 h-4 ${isTesting ? 'animate-spin' : ''}`} />
                    <span>{isTesting ? 'Testing Connections...' : 'Test Selected Channels'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBroadcasting || isTesting || !selectedCampaignId}
                    onClick={handleStartBroadcast}
                    className="py-3 px-4 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-700 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
                  >
                    <Send className={`w-4 h-4 ${isBroadcasting ? 'animate-bounce' : ''}`} />
                    <span>{isBroadcasting ? 'Broadcasting...' : 'Send Campaign'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {sendResult && (
                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                    <h4 className="text-xs font-black uppercase text-slate-400">Broadcast Summary</h4>
                    <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                      {sendResult.overall_status?.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    {Object.keys(sendResult.channels || {}).map((chKey) => {
                      const res = sendResult.channels[chKey];
                      const isSuccess = res.status === 'sent';
                      return (
                        <div key={chKey} className="p-3 rounded-2xl border flex items-center justify-between bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800">
                          <span className="font-bold text-slate-900 dark:text-white uppercase">{chKey}</span>
                          <span className={`font-bold text-[11px] ${isSuccess ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {isSuccess ? '✓ Sent' : '✗ Failed'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="p-6 rounded-3xl bg-slate-950 border border-slate-800 text-white font-mono shadow-2xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <span className="text-xs font-bold text-cyan-400">DELIVERY TERMINAL LOG</span>
                  <span className="text-[10px] text-slate-500">API MONITOR</span>
                </div>
                <div className="h-56 overflow-y-auto space-y-1.5 text-[11px] text-slate-300">
                  {logs.length === 0 ? (
                    <p className="text-slate-600 italic">Select campaign & channels, then click "Send Campaign"...</p>
                  ) : (
                    logs.map((log, i) => (
                      <p key={i} className="leading-tight text-cyan-300 font-mono">{log}</p>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SCHEDULE CAMPAIGN & AUTOMATED DELIVERY */}
        {activeTab === 'schedule' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Schedule Campaign Form */}
              <div className="lg:col-span-2 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-500" />
                    Schedule Campaign
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Set date, time, timezone, audience, channels, frequency, and priority for automated delivery.
                  </p>
                </div>

                {scheduleError && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{scheduleError}</span>
                  </div>
                )}

                <form onSubmit={handleScheduleSubmit} className="space-y-5 text-xs">
                  
                  {/* Campaign Name / Selection */}
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Campaign Name / Select Campaign *
                    </label>
                    <select
                      value={scheduleCampaignId}
                      onChange={(e) => setScheduleCampaignId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white"
                    >
                      {campaigns.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title} (#{c.id} | Status: {c.status})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Date & Time Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Date *
                      </label>
                      <input
                        type="date"
                        value={scheduleDate}
                        onChange={(e) => setScheduleDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Time *
                      </label>
                      <input
                        type="time"
                        value={scheduleTime}
                        onChange={(e) => setScheduleTime(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Timezone
                      </label>
                      <select
                        value={scheduleTimezone}
                        onChange={(e) => setScheduleTimezone(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white"
                      >
                        {TIMEZONES.map((tz) => (
                          <option key={tz} value={tz}>{tz}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Frequency & Priority Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Frequency
                      </label>
                      <select
                        value={scheduleFrequency}
                        onChange={(e) => setScheduleFrequency(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white"
                      >
                        <option value="One Time">One Time</option>
                        <option value="Daily">Daily</option>
                        <option value="Weekly">Weekly</option>
                        <option value="Monthly">Monthly</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Priority
                      </label>
                      <select
                        value={schedulePriority}
                        onChange={(e) => setSchedulePriority(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white"
                      >
                        <option value="Low">Low</option>
                        <option value="Normal">Normal</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                      </select>
                    </div>
                  </div>

                  {/* Audience Selection */}
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Audience Target *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={scheduleAudienceType}
                        onChange={(e) => setScheduleAudienceType(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white"
                      >
                        <option value="all">All Citizens / Audience Groups</option>
                        <option value="group">Specific User Group</option>
                        <option value="location">Location-Based</option>
                        <option value="language">Language-Based</option>
                      </select>

                      {scheduleAudienceType === 'group' && (
                        <select
                          value={scheduleAudienceId}
                          onChange={(e) => setScheduleAudienceId(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white"
                        >
                          {audiences.map((a) => (
                            <option key={a.id} value={a.id}>#{a.id} - {a.full_name} ({a.district})</option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>

                  {/* Communication Channels */}
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-2">
                      Channels *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {CHANNEL_DEFINITIONS.map((c) => {
                        const Icon = c.icon;
                        const isSelected = scheduleChannels.includes(c.id);
                        const cfg = channelConfigs[c.id];
                        const isEnabled = cfg ? cfg.enabled : true;

                        return (
                          <div
                            key={c.id}
                            onClick={() => toggleChannel(c.id, true)}
                            className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center space-x-2 ${
                              !isEnabled
                                ? 'opacity-40 bg-slate-100 dark:bg-slate-950 border-slate-200 dark:border-slate-800 cursor-not-allowed'
                                : isSelected
                                ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-500 text-blue-600 dark:text-blue-400'
                                : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
                            }`}
                          >
                            {isSelected ? <CheckSquare className="w-4 h-4 text-blue-600 shrink-0" /> : <Square className="w-4 h-4 text-slate-400 shrink-0" />}
                            <span className="font-bold text-[11px] truncate flex items-center gap-1">
                              <Icon className="w-3.5 h-3.5 text-cyan-500" />
                              {c.name}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isScheduling}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-700 hover:from-blue-500 text-white font-black text-sm shadow-xl shadow-blue-600/30 flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
                  >
                    <Calendar className={`w-4 h-4 ${isScheduling ? 'animate-spin' : ''}`} />
                    <span>{isScheduling ? 'Saving Schedule...' : 'Schedule Campaign'}</span>
                  </button>

                </form>
              </div>

              {/* Scheduling Side Information Panel */}
              <div className="space-y-6">
                <div className="p-6 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-xl space-y-4 text-xs">
                  <h4 className="text-sm font-black text-cyan-400 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Automated Delivery Engine
                  </h4>
                  <p className="text-slate-400 leading-relaxed">
                    Scheduled campaigns are continuously monitored by the backend worker. When the scheduled time arrives:
                  </p>
                  <ul className="space-y-2 text-slate-300 font-mono text-[11px]">
                    <li className="flex items-center gap-2">✓ 1. Validates campaign compliance & approval</li>
                    <li className="flex items-center gap-2">✓ 2. Locks row to prevent duplicate delivery</li>
                    <li className="flex items-center gap-2">✓ 3. Dispatches messages via selected channels</li>
                    <li className="flex items-center gap-2">✓ 4. Calculates next date for recurring schedules</li>
                  </ul>
                </div>
              </div>

            </div>

            {/* Scheduled Campaigns List Table */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-cyan-500" />
                    Scheduled Campaigns
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Active, recurring, processing, completed, and cancelled schedules.
                  </p>
                </div>

                <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  Total Schedules: {schedules.length}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase text-[10px] font-black tracking-wider">
                      <th className="py-3 px-3">Campaign</th>
                      <th className="py-3 px-3">Date & Time</th>
                      <th className="py-3 px-3">Timezone</th>
                      <th className="py-3 px-3">Frequency</th>
                      <th className="py-3 px-3">Priority</th>
                      <th className="py-3 px-3">Channels</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-semibold text-slate-800 dark:text-slate-200">
                    {schedules.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="py-8 text-center text-slate-400 italic">
                          No scheduled campaigns registered yet. Use the form above to schedule your first campaign.
                        </td>
                      </tr>
                    ) : (
                      schedules.map((sch) => {
                        let parsedChannels = [];
                        try {
                          parsedChannels = JSON.parse(sch.channels);
                        } catch (e) {
                          parsedChannels = [sch.channels];
                        }

                        return (
                          <tr key={sch.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-850/50 transition-colors">
                            <td className="py-3.5 px-3">
                              <span className="font-bold text-slate-900 dark:text-white block">{sch.campaign_name}</span>
                              <span className="text-[10px] text-slate-400 font-mono">Schedule #{sch.id} (Campaign #{sch.campaign_id})</span>
                            </td>

                            <td className="py-3.5 px-3 font-mono">
                              <span className="block font-bold">{sch.scheduled_date}</span>
                              <span className="text-[10px] text-slate-400">{sch.scheduled_time}</span>
                            </td>

                            <td className="py-3.5 px-3 text-slate-500 font-mono text-[11px]">
                              {sch.timezone}
                            </td>

                            <td className="py-3.5 px-3">
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                {sch.frequency}
                              </span>
                            </td>

                            <td className="py-3.5 px-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                sch.priority === 'Critical' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' :
                                sch.priority === 'High' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' :
                                'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                              }`}>
                                {sch.priority}
                              </span>
                            </td>

                            <td className="py-3.5 px-3">
                              <div className="flex gap-1 flex-wrap">
                                {parsedChannels.map((c) => (
                                  <span key={c} className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[9px] uppercase font-mono text-slate-600 dark:text-slate-400">
                                    {c}
                                  </span>
                                ))}
                              </div>
                            </td>

                            <td className="py-3.5 px-3">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase flex items-center gap-1 w-max ${
                                sch.status === 'scheduled' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' :
                                sch.status === 'processing' ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300' :
                                sch.status === 'sent' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' :
                                sch.status === 'partially_sent' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' :
                                sch.status === 'cancelled' ? 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400' :
                                sch.status === 'blocked' ? 'bg-rose-200 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200' :
                                'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                              }`}>
                                {sch.status === 'scheduled' && '🟢 Scheduled'}
                                {sch.status === 'processing' && '🔵 Processing'}
                                {sch.status === 'sent' && '🟢 Sent'}
                                {sch.status === 'partially_sent' && '🟡 Partially Sent'}
                                {sch.status === 'cancelled' && '⚫ Cancelled'}
                                {sch.status === 'blocked' && '⛔ Blocked'}
                                {sch.status === 'failed' && '🔴 Failed'}
                              </span>
                            </td>

                            <td className="py-3.5 px-3 text-right">
                              <div className="flex items-center justify-end space-x-1.5">
                                {sch.status === 'scheduled' && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleExecuteNow(sch.id)}
                                      className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 font-bold text-[10px] flex items-center gap-1"
                                      title="Trigger Manual Delivery Now"
                                    >
                                      <Play className="w-3 h-3" />
                                      Run
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => handleCancelSchedule(sch.id)}
                                      className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 hover:bg-amber-100 font-bold text-[10px] flex items-center gap-1"
                                      title="Cancel Schedule"
                                    >
                                      <Ban className="w-3 h-3" />
                                      Cancel
                                    </button>
                                  </>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleDeleteSchedule(sch.id)}
                                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors"
                                  title="Delete Schedule"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

      </div>
    </AppLayout>
  );
}
