import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../layouts/AppLayout';
import StatCard from '../components/common/StatCard';
import IndiaMap from '../components/common/IndiaMap';
import SkeletonLoader from '../components/common/SkeletonLoader';
import WebBroadcastBanner from '../components/common/WebBroadcastBanner';
import { analyticsAPI, campaignAPI, notificationAPI } from '../services/api';

import { useNotifications } from '../context/NotificationContext';
import {
  Megaphone,
  Send,
  Globe,
  Users,
  Radio,
  Sparkles,
  CloudSun,
  AlertTriangle,
  ArrowUpRight,
  Plus
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { addToast } = useNotifications();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ campaigns: 0, audience: 0, notifications: 0, templates: 0 });
  const [analyticsData, setAnalyticsData] = useState(null);
  const [recentCampaigns, setRecentCampaigns] = useState([]);

  useEffect(() => {
    async function fetchDashboardData() {
      setLoading(true);
      try {
        const [statsRes, analyticsRes, campaignsRes] = await Promise.all([
          analyticsAPI.getDashboardStats().catch(() => ({ data: { campaigns: 0, audience: 0, notifications: 0, templates: 0 } })),
          analyticsAPI.getDashboardData().catch(() => ({ data: null })),
          campaignAPI.getAll().catch(() => ({ data: [] }))
        ]);

        setStats(statsRes.data || { campaigns: 0, audience: 0, notifications: 0, templates: 0 });
        setAnalyticsData(analyticsRes.data);
        // Backend GET /campaign/ returns { count: N, data: [...] }
        const campaignsData = campaignsRes.data?.data ?? campaignsRes.data;
        setRecentCampaigns(Array.isArray(campaignsData) ? campaignsData : []);
      } catch (err) {
        addToast({
          title: 'Error Loading Dashboard',
          message: err.message || 'Failed to fetch backend metrics',
          type: 'error'
        });
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardData();
  }, []);

  const languageShareColors = ['#2563EB', '#06B6D4', '#16A34A', '#F59E0B', '#8B5CF6', '#EC4899'];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Live Web Broadcast Announcement Banner */}
        <WebBroadcastBanner />

        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-blue-900/10 via-slate-900/5 to-cyan-900/10 dark:from-slate-900 dark:to-slate-850 p-6 rounded-3xl border border-blue-200/50 dark:border-slate-800">
          <div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Connected to FastAPI Backend (GET /dashboard/stats)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
              Public Awareness Command Center
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Live Database Monitoring • Realtime Backend Telemetry
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => navigate('/ai-generator')}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white text-xs font-bold shadow-lg shadow-blue-600/20 transition-all"
            >
              <Sparkles className="w-4 h-4 text-cyan-200" />
              <span>AI Message Generator</span>
            </button>
            <button
              onClick={() => navigate('/broadcast')}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750 transition-colors"
            >
              <Send className="w-4 h-4 text-blue-500" />
              <span>Quick Broadcast</span>
            </button>
          </div>
        </div>

        {/* Top KPI Cards Grid */}
        {loading ? (
          <SkeletonLoader count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Campaigns (Backend)"
              value={stats.campaigns ?? 0}
              change="Live DB Record"
              isPositive={true}
              icon={Megaphone}
              color="blue"
              subtitle="GET /dashboard/stats"
            />
            <StatCard
              title="Audience Directory"
              value={stats.audience ?? 0}
              change="Registered Members"
              isPositive={true}
              icon={Users}
              color="cyan"
              subtitle="GET /audience/"
            />
            <StatCard
              title="Notifications Created"
              value={stats.notifications ?? 0}
              change="Dispatch Records"
              isPositive={true}
              icon={Send}
              color="emerald"
              subtitle="GET /notification/"
            />
            <StatCard
              title="Templates Saved"
              value={stats.templates ?? 0}
              change="AI Preset Forms"
              isPositive={true}
              icon={Globe}
              color="amber"
              subtitle="GET /templates/"
            />
          </div>
        )}

        {/* Middle Section: Spatial Map Radar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <IndiaMap onSelectIncident={() => navigate('/emergency')} />
          </div>

          <div className="space-y-6">
            <div className="p-5 rounded-3xl bg-gradient-to-br from-blue-600 to-cyan-600 text-white shadow-xl">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-200" />
                Emergency Quick Operations
              </h3>
              <p className="text-xs text-blue-100 mt-1">
                Execute live campaign dispatches directly against FastAPI endpoints.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() => navigate('/emergency')}
                  className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 font-bold text-left transition-all"
                >
                  <AlertTriangle className="w-4 h-4 text-red-300 mb-1" />
                  Red SOS Alert
                </button>
                <button
                  onClick={() => navigate('/translation')}
                  className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 font-bold text-left transition-all"
                >
                  <Globe className="w-4 h-4 text-cyan-200 mb-1" />
                  NMT Translate
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Backend Campaigns Table */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Database Campaigns</h3>
              <p className="text-xs text-slate-400">Fetched via GET /campaign/</p>
            </div>
            <button
              onClick={() => navigate('/campaigns')}
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              Manage Campaigns <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="py-3 px-3">ID & Title</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Language</th>
                  <th className="py-3 px-3">District</th>
                  <th className="py-3 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {recentCampaigns.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-400 italic">
                      No campaigns found in backend. Click "Manage Campaigns" to create one.
                    </td>
                  </tr>
                ) : (
                  recentCampaigns.slice(0, 5).map((cmp) => (
                    <tr key={cmp.id} className="hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors">
                      <td className="py-3 px-3">
                        <p className="font-bold text-slate-900 dark:text-white">{cmp.title}</p>
                        <p className="text-[10px] text-slate-400 font-mono">ID #{cmp.id}</p>
                      </td>
                      <td className="py-3 px-3">{cmp.category}</td>
                      <td className="py-3 px-3">{cmp.language}</td>
                      <td className="py-3 px-3">{cmp.district}</td>
                      <td className="py-3 px-3">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-600 border border-blue-500/20">
                          {cmp.status || 'Active'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
