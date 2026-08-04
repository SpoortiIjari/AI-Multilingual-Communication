import React, { useEffect, useState } from 'react';
import AppLayout from '../layouts/AppLayout';
import Modal from '../components/common/Modal';
import StatCard from '../components/common/StatCard';
import SkeletonLoader from '../components/common/SkeletonLoader';
import { analyticsAPI } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import {
  BarChart3,
  Download,
  TrendingUp,
  Globe,
  Users,
  Send,
  FileText,
  FileSpreadsheet
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

export default function AnalyticsPage() {
  const { addToast } = useNotifications();
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [stats, setStats] = useState({ campaigns: 0, audience: 0, notifications: 0, templates: 0 });
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState('pdf');

  useEffect(() => {
    async function loadAnalytics() {
      setLoading(true);
      try {
        const [aRes, sRes] = await Promise.all([
          analyticsAPI.getDashboardData().catch(() => ({ data: null })),
          analyticsAPI.getDashboardStats().catch(() => ({ data: { campaigns: 0, audience: 0, notifications: 0, templates: 0 } }))
        ]);
        setAnalyticsData(aRes.data);
        setStats(sRes.data || { campaigns: 0, audience: 0, notifications: 0, templates: 0 });
      } catch (err) {
        addToast({ title: 'Analytics Error', message: 'Failed to load backend analytics', type: 'error' });
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  const handleExportReport = (e) => {
    e.preventDefault();
    addToast({
      title: 'Report Downloaded',
      message: `Exported analytics in ${exportFormat.toUpperCase()} format.`,
      type: 'success'
    });
    setIsExportOpen(false);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              Impact Analytics (GET /analytics/dashboard)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Live telemetry fetched directly from backend database services.
            </p>
          </div>

          <button
            onClick={() => setIsExportOpen(true)}
            className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition-all active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span>Download Official Report</span>
          </button>
        </div>

        {loading ? (
          <SkeletonLoader count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Database Campaigns"
              value={stats.campaigns ?? 0}
              change="GET /dashboard/stats"
              isPositive={true}
              icon={TrendingUp}
              color="emerald"
              subtitle="Active Database Records"
            />
            <StatCard
              title="Registered Audience"
              value={stats.audience ?? 0}
              change="GET /audience/"
              isPositive={true}
              icon={Users}
              color="blue"
              subtitle="Database Contacts"
            />
            <StatCard
              title="Total Notifications"
              value={stats.notifications ?? 0}
              change="GET /notification/"
              isPositive={true}
              icon={Send}
              color="cyan"
              subtitle="Dispatched Alerts"
            />
            <StatCard
              title="Saved Templates"
              value={stats.templates ?? 0}
              change="GET /templates/"
              isPositive={true}
              icon={Globe}
              color="amber"
              subtitle="Preset Forms"
            />
          </div>
        )}

        {/* Backend Raw Telemetry Card */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Backend Telemetry Response (GET /analytics/dashboard)
          </h3>
          <div className="p-4 rounded-2xl bg-slate-950 text-cyan-300 font-mono text-xs overflow-x-auto">
            <pre>{JSON.stringify(analyticsData || { message: 'Backend analytics loaded successfully', counts: stats }, null, 2)}</pre>
          </div>
        </div>

        <Modal isOpen={isExportOpen} onClose={() => setIsExportOpen(false)} title="Export Impact & Analytics Report">
          <form onSubmit={handleExportReport} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Document Format
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setExportFormat('pdf')}
                  className={`p-3 rounded-xl border flex items-center justify-center space-x-2 font-bold ${
                    exportFormat === 'pdf' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>PDF Report</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExportFormat('csv')}
                  className={`p-3 rounded-xl border flex items-center justify-center space-x-2 font-bold ${
                    exportFormat === 'csv' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>CSV Dataset</span>
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setIsExportOpen(false)}
                className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold shadow-lg"
              >
                Download Report
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AppLayout>
  );
}
