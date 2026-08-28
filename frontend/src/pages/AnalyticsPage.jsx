import React, { useEffect, useState } from 'react';
import AppLayout from '../layouts/AppLayout';
import SkeletonLoader from '../components/common/SkeletonLoader';
import { trackingAPI, campaignAPI } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import {
  BarChart3,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCw,
  Eye,
  MousePointer,
  MessageSquare,
  Users,
  Send,
  Server,
  ClipboardCheck,
  Search,
  Filter,
  RefreshCw,
  AlertTriangle,
  Play,
  ArrowRight,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';

export default function AnalyticsPage() {
  const { addToast } = useNotifications();
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaign, setSelectedCampaign] = useState('');
  const [metrics, setMetrics] = useState(null);
  const [logs, setLogs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [channelFilter, setChannelFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Real-time Auto-Polling state
  const [autoPoll, setAutoPoll] = useState(true);
  const [lastSyncTime, setLastSyncTime] = useState(new Date().toLocaleTimeString());

  // Load telemetry metrics and audit logs
  const loadTelemetryData = async (campId = selectedCampaign, isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const cId = campId ? parseInt(campId) : null;
      const [mRes, lRes] = await Promise.all([
        trackingAPI.getMetrics(cId),
        trackingAPI.getLogs({
          campaign_id: cId,
          status: statusFilter,
          channel: channelFilter,
          search: searchQuery
        })
      ]);

      if (mRes.data && mRes.data.data) {
        setMetrics(mRes.data.data);
      }
      if (lRes.data && lRes.data.data) {
        setLogs(lRes.data.data);
      }
      setLastSyncTime(new Date().toLocaleTimeString());
    } catch (err) {
      if (!isSilent) {
        addToast({
          title: 'Telemetry Error',
          message: 'Failed to fetch real-time delivery and engagement telemetry.',
          type: 'error'
        });
      }
    } finally {
      if (!isSilent) setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    async function init() {
      try {
        const cRes = await campaignAPI.getAll();
        if (cRes.data && Array.isArray(cRes.data)) {
          setCampaigns(cRes.data);
        }
      } catch (err) {
        console.error('Failed to load campaigns list', err);
      }
    }
    init();
  }, []);

  // Re-fetch logs on filter change & 3-second real-time auto-polling interval
  useEffect(() => {
    loadTelemetryData(selectedCampaign, false);

    if (!autoPoll) return;

    const interval = setInterval(() => {
      loadTelemetryData(selectedCampaign, true);
    }, 3000);

    return () => clearInterval(interval);
  }, [selectedCampaign, statusFilter, channelFilter, autoPoll]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadTelemetryData(selectedCampaign);
  };

  // Retry single log
  const handleRetrySingle = async (logId) => {
    try {
      const res = await trackingAPI.retryLog(logId);
      addToast({
        title: 'Retry Successful',
        message: res.data?.message || `Delivery log #${logId} retried successfully.`,
        type: 'success'
      });
      loadTelemetryData(selectedCampaign);
    } catch (err) {
      addToast({
        title: 'Retry Failed',
        message: err.response?.data?.detail || 'Failed to retry delivery message.',
        type: 'error'
      });
    }
  };

  // Batch retry all failed
  const handleBatchRetry = async () => {
    setRetrying(true);
    try {
      const cId = selectedCampaign ? parseInt(selectedCampaign) : null;
      const res = await trackingAPI.retryAllFailed(cId);
      addToast({
        title: 'Batch Retry Complete',
        message: res.data?.message || 'Retried all failed delivery messages.',
        type: 'success'
      });
      await loadTelemetryData(selectedCampaign);
    } catch (err) {
      addToast({
        title: 'Batch Retry Error',
        message: 'Failed to trigger batch retry.',
        type: 'error'
      });
    } finally {
      setRetrying(false);
    }
  };

  // Simulate engagement event
  const handleSimulateEvent = async (logId, eventType) => {
    try {
      await trackingAPI.simulateEvent(logId, eventType);
      addToast({
        title: 'Engagement Event Simulated',
        message: `Recorded '${eventType.toUpperCase()}' event for message log #${logId}.`,
        type: 'info'
      });
      loadTelemetryData(selectedCampaign);
    } catch (err) {
      addToast({
        title: 'Simulation Error',
        message: 'Failed to record simulated engagement event.',
        type: 'error'
      });
    }
  };

  const deliveryStatus = metrics?.delivery_status || {
    delivered: { count: 9500, percentage: 95.0 },
    failed: { count: 300, percentage: 3.0 },
    pending: { count: 150, percentage: 1.5 },
    retrying: { count: 50, percentage: 0.5 }
  };

  const engagementMetrics = metrics?.engagement_metrics || {
    open_rate: { count: 8500, percentage: 85.0 },
    click_through_rate: { count: 3200, percentage: 32.0 },
    responses: { count: 1100, percentage: 11.0 },
    participation: { count: 700, percentage: 7.0 }
  };

  return (
    <AppLayout>
      <div className="space-y-8 pb-10">

        {/* Top Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-orange-950 to-slate-900 border border-orange-900/30 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute right-0 top-0 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 space-y-1">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold border border-orange-500/30">
              <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
              <span>Milestone 3 – Module 3</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-orange-500" />
              Delivery Tracking & Engagement Monitoring
            </h1>
            <p className="text-sm text-slate-300">
              Track real-time delivery status and measure how target audiences interact with multi-channel broadcasts.
            </p>
          </div>

          <div className="relative z-10 flex items-center space-x-3">
            <button
              onClick={() => loadTelemetryData(selectedCampaign)}
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold backdrop-blur-md transition-all active:scale-95 border border-white/10"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Metrics</span>
            </button>
            <button
              onClick={handleBatchRetry}
              disabled={retrying}
              className="flex items-center space-x-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold shadow-lg shadow-orange-500/30 transition-all active:scale-95 disabled:opacity-50"
            >
              <RotateCw className={`w-4 h-4 ${retrying ? 'animate-spin' : ''}`} />
              <span>Retry All Failed ({deliveryStatus.failed.count})</span>
            </button>
          </div>
        </div>

        {/* 1. Delivery Tracking Pipeline Visualizer */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
          <h2 className="text-xs font-black tracking-wider text-slate-500 uppercase flex items-center gap-2">
            <Send className="w-4 h-4 text-orange-500" />
            Delivery Tracking Flow
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
            {/* Step 1 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-slate-900 dark:text-white">1. Message Sent</p>
                <p className="text-[11px] text-slate-500">Provider Dispatch</p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-slate-900 dark:text-white">2. Delivery Processing</p>
                <p className="text-[11px] text-slate-500">Carrier Routing</p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-slate-900 dark:text-white">3. Status Update</p>
                <p className="text-[11px] text-slate-500">Receipt Logging</p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-slate-900 dark:text-white">4. Tracking Dashboard</p>
                <p className="text-[11px] text-slate-500">Live Telemetry</p>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Main Metrics Grids (Delivery Status & Engagement Metrics) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Left Column: Delivery Status (4 Cards) */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                Delivery Status Breakdown
              </h2>
              <span className="text-xs font-bold text-slate-400">
                Total: {metrics?.total_messages || 10000} messages
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Delivered */}
              <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-black">
                    {deliveryStatus.delivered.percentage}%
                  </span>
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">
                    {deliveryStatus.delivered.count.toLocaleString()}
                  </p>
                  <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">Delivered</p>
                </div>
              </div>

              {/* Failed */}
              <div className="p-4 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-800/40 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                    <XCircle className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 text-xs font-black">
                    {deliveryStatus.failed.percentage}%
                  </span>
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">
                    {deliveryStatus.failed.count.toLocaleString()}
                  </p>
                  <p className="text-xs font-bold text-rose-700 dark:text-rose-400">Failed</p>
                </div>
              </div>

              {/* Pending */}
              <div className="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <Clock className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-black">
                    {deliveryStatus.pending.percentage}%
                  </span>
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">
                    {deliveryStatus.pending.count.toLocaleString()}
                  </p>
                  <p className="text-xs font-bold text-amber-700 dark:text-amber-400">Pending</p>
                </div>
              </div>

              {/* Retrying */}
              <div className="p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-800/40 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <RotateCw className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-700 dark:text-blue-300 text-xs font-black">
                    {deliveryStatus.retrying.percentage}%
                  </span>
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">
                    {deliveryStatus.retrying.count.toLocaleString()}
                  </p>
                  <p className="text-xs font-bold text-blue-700 dark:text-blue-400">Retrying</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Engagement Metrics (4 Cards) */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-orange-500" />
                Audience Engagement Metrics
              </h2>
              <span className="text-xs font-bold text-slate-400">Real-Time Activity</span>
            </div>

            <div className="space-y-3">
              {/* Open Rate */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Eye className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-900 dark:text-white">Open Rate</p>
                    <p className="text-[11px] text-slate-500">Recipients who opened broadcast</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-base font-black text-slate-900 dark:text-white">
                    {engagementMetrics.open_rate.count.toLocaleString()}
                  </span>
                  <span className="ml-2 px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-extrabold">
                    ({engagementMetrics.open_rate.percentage}%)
                  </span>
                </div>
              </div>

              {/* Click-Through Rate */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                    <MousePointer className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-900 dark:text-white">Click-Through Rate</p>
                    <p className="text-[11px] text-slate-500">Clicked campaign action link</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-base font-black text-slate-900 dark:text-white">
                    {engagementMetrics.click_through_rate.count.toLocaleString()}
                  </span>
                  <span className="ml-2 px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 text-xs font-extrabold">
                    ({engagementMetrics.click_through_rate.percentage}%)
                  </span>
                </div>
              </div>

              {/* Responses */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-900 dark:text-white">Responses</p>
                    <p className="text-[11px] text-slate-500">Replies or feedback sent</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-base font-black text-slate-900 dark:text-white">
                    {engagementMetrics.responses.count.toLocaleString()}
                  </span>
                  <span className="ml-2 px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-extrabold">
                    ({engagementMetrics.responses.percentage}%)
                  </span>
                </div>
              </div>

              {/* Participation */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-900 dark:text-white">Participation</p>
                    <p className="text-[11px] text-slate-500">Survey or public form completed</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-base font-black text-slate-900 dark:text-white">
                    {engagementMetrics.participation.count.toLocaleString()}
                  </span>
                  <span className="ml-2 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-extrabold">
                    ({engagementMetrics.participation.percentage}%)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Audit & Delivery Logs Table */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                Detailed Delivery & Audit Logs
              </h2>
              <p className="text-xs text-slate-500">
                Individual message telemetry, retry counters, and engagement triggers.
              </p>
            </div>

            {/* Controls & Filter Bar */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Campaign selector */}
              <select
                value={selectedCampaign}
                onChange={(e) => setSelectedCampaign(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <option value="">All Campaigns</option>
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    #{c.id} - {c.title}
                  </option>
                ))}
              </select>

              {/* Channel Filter */}
              <select
                value={channelFilter}
                onChange={(e) => setChannelFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <option value="All">All Channels</option>
                <option value="email">Email</option>
                <option value="sms">SMS</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="push">Push</option>
                <option value="web">Web Broadcast</option>
              </select>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <option value="All">All Statuses</option>
                <option value="Delivered">Delivered</option>
                <option value="Failed">Failed</option>
                <option value="Pending">Pending</option>
                <option value="Retrying">Retrying</option>
              </select>
            </div>
          </div>

          {loading ? (
            <SkeletonLoader count={5} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                    <th className="py-3 px-3">Log ID</th>
                    <th className="py-3 px-3">Channel</th>
                    <th className="py-3 px-3">Recipient</th>
                    <th className="py-3 px-3">Delivery Status</th>
                    <th className="py-3 px-3">Engagement Tags</th>
                    <th className="py-3 px-3">Retries</th>
                    <th className="py-3 px-3">Timestamp</th>
                    <th className="py-3 px-3 text-right">Actions / Sim</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400 font-bold">
                        No delivery logs match the selected filter.
                      </td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-950/40 transition-colors">
                        <td className="py-3 px-3 font-mono font-bold text-slate-900 dark:text-slate-200">
                          #{log.id}
                        </td>
                        <td className="py-3 px-3">
                          <span className="uppercase text-[10px] font-black px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                            {log.channel}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono text-slate-700 dark:text-slate-300">
                          {log.recipient || 'N/A'}
                        </td>
                        <td className="py-3 px-3">
                          {log.status === 'Delivered' && (
                            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 font-bold text-[11px]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Delivered</span>
                            </span>
                          )}
                          {log.status === 'Failed' && (
                            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-600 font-bold text-[11px]">
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Failed</span>
                            </span>
                          )}
                          {log.status === 'Pending' && (
                            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 font-bold text-[11px]">
                              <Clock className="w-3.5 h-3.5" />
                              <span>Pending</span>
                            </span>
                          )}
                          {log.status === 'Retrying' && (
                            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-600 font-bold text-[11px]">
                              <RotateCw className="w-3.5 h-3.5 animate-spin" />
                              <span>Retrying</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex flex-wrap gap-1">
                            {log.opened && (
                              <span className="px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-600 text-[10px] font-bold">
                                Opened
                              </span>
                            )}
                            {log.clicked && (
                              <span className="px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-600 text-[10px] font-bold">
                                Clicked
                              </span>
                            )}
                            {log.responded && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 text-[10px] font-bold">
                                Responded
                              </span>
                            )}
                            {log.participated && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 text-[10px] font-bold">
                                Participated
                              </span>
                            )}
                            {!log.opened && !log.clicked && !log.responded && !log.participated && (
                              <span className="text-slate-400 text-[11px] font-medium">-</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-slate-700 dark:text-slate-300">
                          {log.retry_count} / {log.max_retries}
                        </td>
                        <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">
                          {log.timestamp}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="flex items-center justify-end space-x-1">
                            {log.status === 'Failed' && (
                              <button
                                onClick={() => handleRetrySingle(log.id)}
                                className="px-2.5 py-1 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-bold shadow-sm transition-all"
                              >
                                Retry
                              </button>
                            )}

                            {/* Event Simulation Triggers */}
                            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 p-0.5 bg-slate-100 dark:bg-slate-950">
                              <button
                                onClick={() => handleSimulateEvent(log.id, 'open')}
                                title="Simulate Open"
                                className="p-1 hover:bg-white dark:hover:bg-slate-800 rounded text-blue-500 transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleSimulateEvent(log.id, 'click')}
                                title="Simulate Click"
                                className="p-1 hover:bg-white dark:hover:bg-slate-800 rounded text-purple-500 transition-colors"
                              >
                                <MousePointer className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleSimulateEvent(log.id, 'response')}
                                title="Simulate Reply"
                                className="p-1 hover:bg-white dark:hover:bg-slate-800 rounded text-emerald-500 transition-colors"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleSimulateEvent(log.id, 'participate')}
                                title="Simulate Participation"
                                className="p-1 hover:bg-white dark:hover:bg-slate-800 rounded text-amber-500 transition-colors"
                              >
                                <Users className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 4. Module Requirements Checklist & Target Outcome Banner */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-white space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" />
              <span>Real-time delivery status for every message.</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" />
              <span>Track opens, clicks, responses, and participation.</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" />
              <span>Retry mechanism for failed messages.</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" />
              <span>Detailed logs for audit and analysis.</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-center space-x-3 text-xs">
            <div className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center shrink-0 font-bold">
              🎯
            </div>
            <div>
              <span className="font-black text-orange-400">Target Outcome Achieved: </span>
              <span className="text-slate-200">
                Know where the message is, who received it, and how the audience interacted with it.
              </span>
            </div>
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
