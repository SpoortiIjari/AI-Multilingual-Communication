import React, { useEffect, useState } from 'react';
import AppLayout from '../layouts/AppLayout';
import SkeletonLoader from '../components/common/SkeletonLoader';
import Modal from '../components/common/Modal';
import { feedbackAPI, campaignAPI } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import {
  MessageSquare,
  Brain,
  Smile,
  Meh,
  Frown,
  BarChart3,
  TrendingUp,
  Filter,
  Search,
  Download,
  Sparkles,
  Send,
  RefreshCw,
  CheckCircle2,
  FileText,
  FileSpreadsheet,
  Globe,
  MapPin,
  Radio,
  Star
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';

export default function FeedbackDashboardPage() {
  const { addToast } = useNotifications();
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaign, setSelectedCampaign] = useState('');
  const [channelFilter, setChannelFilter] = useState('All');
  const [languageFilter, setLanguageFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [sentimentFilter, setSentimentFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [analyticsData, setAnalyticsData] = useState(null);
  const [feedbackLogs, setFeedbackLogs] = useState([]);

  // New feedback submission form state
  const [newComment, setNewComment] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newChannel, setNewChannel] = useState('whatsapp');
  const [newLanguage, setNewLanguage] = useState('English');
  const [newLocation, setNewLocation] = useState('Bengaluru');

  // Export report modal
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState('pdf');

  // Real-time Auto-Polling state
  const [autoPoll, setAutoPoll] = useState(true);
  const [lastSyncTime, setLastSyncTime] = useState(new Date().toLocaleTimeString());

  // Load analytics and logs
  const loadDashboardData = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const cId = selectedCampaign ? parseInt(selectedCampaign) : null;
      const [aRes, lRes] = await Promise.all([
        feedbackAPI.getAnalytics({
          campaign_id: cId,
          channel: channelFilter,
          language: languageFilter,
          location: locationFilter
        }),
        feedbackAPI.getAll({
          campaign_id: cId,
          sentiment: sentimentFilter,
          channel: channelFilter,
          language: languageFilter,
          location: locationFilter,
          search: searchQuery
        })
      ]);

      if (aRes.data && aRes.data.data) {
        setAnalyticsData(aRes.data.data);
      }
      if (lRes.data && lRes.data.data) {
        setFeedbackLogs(lRes.data.data);
      }
      setLastSyncTime(new Date().toLocaleTimeString());
    } catch (err) {
      if (!isSilent) {
        addToast({
          title: 'Feedback Error',
          message: 'Failed to load sentiment analytics data.',
          type: 'error'
        });
      }
    } finally {
      if (!isSilent) setLoading(false);
    }
  };

  useEffect(() => {
    async function initCampaigns() {
      try {
        const cRes = await campaignAPI.getAll();
        if (cRes.data && Array.isArray(cRes.data)) {
          setCampaigns(cRes.data);
        }
      } catch (err) {
        console.error('Failed to load campaigns list', err);
      }
    }
    initCampaigns();
  }, []);

  // Effect for filter changes & Real-time 3-second auto-polling interval
  useEffect(() => {
    loadDashboardData(false);

    if (!autoPoll) return;

    const interval = setInterval(() => {
      loadDashboardData(true);
    }, 3000);

    return () => clearInterval(interval);
  }, [selectedCampaign, channelFilter, languageFilter, locationFilter, sentimentFilter, autoPoll]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadDashboardData();
  };

  // Submit new user feedback & trigger instant AI sentiment classification
  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setAnalyzing(true);
    try {
      const payload = {
        campaign_id: selectedCampaign ? parseInt(selectedCampaign) : null,
        comment: newComment,
        rating: parseInt(newRating),
        channel: newChannel,
        language: newLanguage,
        location: newLocation
      };
      const res = await feedbackAPI.create(payload);
      const sentimentResult = res.data?.data?.sentiment || 'Analyzed';

      addToast({
        title: 'AI Sentiment Classified',
        message: `Feedback classified as '${sentimentResult}' sentiment.`,
        type: 'success'
      });

      setNewComment('');
      loadDashboardData();
    } catch (err) {
      addToast({
        title: 'Submission Error',
        message: 'Failed to submit user feedback.',
        type: 'error'
      });
    } finally {
      setAnalyzing(false);
    }
  };

  // Reanalyze all feedback
  const handleReanalyzeAll = async () => {
    try {
      const res = await feedbackAPI.reanalyze();
      addToast({
        title: 'AI Re-Analysis Complete',
        message: res.data?.message || 'Updated sentiment tags for all entries.',
        type: 'info'
      });
      loadDashboardData();
    } catch (err) {
      addToast({
        title: 'Re-Analysis Failed',
        message: 'Failed to reanalyze feedback.',
        type: 'error'
      });
    }
  };

  // ── Real CSV / report export ────────────────────────────────────────────────
  const handleExportReport = (e) => {
    e.preventDefault();

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10); // YYYY-MM-DD
    const campaignLabel = selectedCampaign
      ? `campaign-${selectedCampaign}`
      : 'all-campaigns';
    const filename = `feedback-report-${campaignLabel}-${dateStr}`;

    if (exportFormat === 'csv') {
      // Build CSV from loaded feedbackLogs state (real data from API)
      if (!feedbackLogs || feedbackLogs.length === 0) {
        addToast({
          title: 'No Data',
          message: 'There is no feedback data to export for the current filters.',
          type: 'warning'
        });
        setIsExportOpen(false);
        return;
      }

      // Header row
      const headers = [
        'ID', 'Comment', 'Rating', 'Sentiment', 'Sentiment Score',
        'Channel', 'Language', 'Location', 'Category', 'Campaign ID', 'Created At'
      ];

      // Data rows — escape double-quotes inside cell values
      const escapeCell = (val) => {
        if (val === null || val === undefined) return '';
        const s = String(val).replace(/"/g, '""');
        return `"${s}"`;
      };

      const rows = feedbackLogs.map((fb) => [
        escapeCell(fb.id),
        escapeCell(fb.comment),
        escapeCell(fb.rating),
        escapeCell(fb.sentiment),
        escapeCell(fb.sentiment_score),
        escapeCell(fb.channel),
        escapeCell(fb.language),
        escapeCell(fb.location),
        escapeCell(fb.category_tag),
        escapeCell(fb.campaign_id),
        escapeCell(fb.created_at)
      ].join(','));

      // Append analytics summary section if available
      const summarySection = [];
      if (analyticsData?.summary_cards) {
        const sc = analyticsData.summary_cards;
        summarySection.push('');
        summarySection.push('"=== DELIVERY SUMMARY ==="');
        summarySection.push(`"Total Sent",${escapeCell(sc.total_sent)}`);
        summarySection.push(`"Delivered",${escapeCell(sc.delivered)}`);
        summarySection.push(`"Failed",${escapeCell(sc.failed ?? 'N/A')}`);
        summarySection.push(`"Pending",${escapeCell(sc.pending ?? 'N/A')}`);
        summarySection.push(`"Open Rate",${escapeCell(sc.open_rate)}`);
        summarySection.push(`"Click-Through Rate",${escapeCell(sc.ctr)}`);
        summarySection.push(`"Responses",${escapeCell(sc.responses ?? 'N/A')}`);
        summarySection.push(`"Participation",${escapeCell(sc.participation ?? 'N/A')}`);
      }
      if (analyticsData?.sentiment_overview) {
        const so = analyticsData.sentiment_overview;
        summarySection.push('');
        summarySection.push('"=== SENTIMENT OVERVIEW ==="');
        summarySection.push(`"Positive",${escapeCell(so.positive?.count)},${escapeCell(so.positive?.percentage + '%')}`);
        summarySection.push(`"Neutral",${escapeCell(so.neutral?.count)},${escapeCell(so.neutral?.percentage + '%')}`);
        summarySection.push(`"Negative",${escapeCell(so.negative?.count)},${escapeCell(so.negative?.percentage + '%')}`);
      }

      const csvContent = [
        headers.map(escapeCell).join(','),
        ...rows,
        ...summarySection
      ].join('\n');

      // Trigger browser download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${filename}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      addToast({
        title: 'CSV Exported',
        message: `Downloaded ${feedbackLogs.length} feedback records as ${filename}.csv`,
        type: 'success'
      });

    } else {
      // PDF: open a print-friendly HTML page in a new tab
      // (no server-side PDF library installed; browser print dialog exports PDF)
      const sc = analyticsData?.summary_cards || {};
      const so = analyticsData?.sentiment_overview || {};
      const printContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Feedback & Sentiment Report — ${dateStr}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 32px; color: #1e293b; }
            h1 { color: #7c3aed; }
            h2 { color: #475569; font-size: 14px; margin-top: 24px; }
            table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12px; }
            th { background: #f1f5f9; text-align: left; padding: 6px 10px; border: 1px solid #e2e8f0; }
            td { padding: 5px 10px; border: 1px solid #e2e8f0; }
            tr:nth-child(even) { background: #f8fafc; }
            .badge-pos { color: #059669; font-weight: bold; }
            .badge-neu { color: #d97706; font-weight: bold; }
            .badge-neg { color: #dc2626; font-weight: bold; }
            .summary-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 12px; margin: 12px 0; }
            .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; text-align: center; }
            .card .val { font-size: 22px; font-weight: 900; color: #7c3aed; }
            .card .lbl { font-size: 11px; color: #64748b; margin-top: 4px; }
          </style>
        </head>
        <body>
          <h1>Feedback &amp; Sentiment Report</h1>
          <p style="color:#64748b">Generated: ${now.toLocaleString()} | Campaign: ${campaignLabel}</p>
          <h2>DELIVERY SUMMARY</h2>
          <div class="summary-grid">
            <div class="card"><div class="val">${sc.total_sent ?? '—'}</div><div class="lbl">Total Sent</div></div>
            <div class="card"><div class="val">${sc.delivered ?? '—'}</div><div class="lbl">Delivered</div></div>
            <div class="card"><div class="val">${sc.open_rate ?? '—'}</div><div class="lbl">Open Rate</div></div>
            <div class="card"><div class="val">${sc.ctr ?? '—'}</div><div class="lbl">CTR</div></div>
          </div>
          <h2>SENTIMENT OVERVIEW</h2>
          <table><tr><th>Sentiment</th><th>Count</th><th>Percentage</th></tr>
            <tr><td class="badge-pos">Positive</td><td>${so.positive?.count ?? 0}</td><td>${so.positive?.percentage ?? 0}%</td></tr>
            <tr><td class="badge-neu">Neutral</td><td>${so.neutral?.count ?? 0}</td><td>${so.neutral?.percentage ?? 0}%</td></tr>
            <tr><td class="badge-neg">Negative</td><td>${so.negative?.count ?? 0}</td><td>${so.negative?.percentage ?? 0}%</td></tr>
          </table>
          <h2>FEEDBACK RECORDS (${feedbackLogs.length} entries)</h2>
          <table>
            <tr><th>#</th><th>Comment</th><th>Rating</th><th>Sentiment</th><th>Channel</th><th>Language</th><th>Location</th></tr>
            ${feedbackLogs.map(fb => `
              <tr>
                <td>${fb.id}</td>
                <td>${(fb.comment || '').substring(0, 80)}${fb.comment?.length > 80 ? '…' : ''}</td>
                <td>${fb.rating ?? '—'} ★</td>
                <td class="badge-${(fb.sentiment || '').toLowerCase().substring(0,3)}">${fb.sentiment || '—'}</td>
                <td>${fb.channel || '—'}</td>
                <td>${fb.language || '—'}</td>
                <td>${fb.location || '—'}</td>
              </tr>`).join('')}
          </table>
        </body></html>`;

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => printWindow.print(), 500);
      }

      addToast({
        title: 'PDF Report Ready',
        message: 'Print dialog opened. Use "Save as PDF" to download.',
        type: 'success'
      });
    }

    setIsExportOpen(false);
  };

  // Data processing for Sentiment Donut Chart — use real API data, no hardcoded fallbacks
  const overview = analyticsData?.sentiment_overview || {
    positive: { count: 0, percentage: 0 },
    neutral: { count: 0, percentage: 0 },
    negative: { count: 0, percentage: 0 }
  };

  const donutData = [
    { name: 'Positive', value: overview.positive.percentage, count: overview.positive.count, color: '#10B981' },
    { name: 'Neutral', value: overview.neutral.percentage, count: overview.neutral.count, color: '#F59E0B' },
    { name: 'Negative', value: overview.negative.percentage, count: overview.negative.count, color: '#EF4444' }
  ];

  // Engagement trend — real data from API (last 7 calendar days)
  const trendData = analyticsData?.engagement_trend || [];

  // Summary cards — live from tracking API, no hardcoded defaults
  const summaryCards = analyticsData?.summary_cards || null;

  return (
    <AppLayout>
      <div className="space-y-8 pb-10">

        {/* Top Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 border border-purple-900/30 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute right-0 top-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 space-y-1">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold border border-purple-500/30">
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
              <span>Milestone 3 – Module 4</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-3">
              <Brain className="w-8 h-8 text-purple-400" />
              Feedback & Sentiment Analysis Dashboard
            </h1>
            <p className="text-sm text-slate-300">
              Collect feedback, analyze sentiment with AI/NLP, and visualize actionable audience insights.
            </p>
          </div>

          <div className="relative z-10 flex items-center space-x-3">
            <button
              onClick={handleReanalyzeAll}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold backdrop-blur-md transition-all active:scale-95 border border-white/10"
            >
              <Sparkles className="w-4 h-4 text-purple-300" />
              <span>Re-Analyze AI</span>
            </button>
            <button
              onClick={() => setIsExportOpen(true)}
              className="flex items-center space-x-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-bold shadow-lg shadow-purple-600/30 transition-all active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span>Export Report</span>
            </button>
          </div>
        </div>

        {/* 1. Feedback & Sentiment Flow Visualizer */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
          <h2 className="text-xs font-black tracking-wider text-slate-500 uppercase flex items-center gap-2">
            <Brain className="w-4 h-4 text-purple-500" />
            Feedback & Sentiment Flow
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Step 1 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-slate-900 dark:text-white">1. Collect Feedback</p>
                <p className="text-[11px] text-slate-500">Forms, Replies, Comments</p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
                <Brain className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-slate-900 dark:text-white">2. Sentiment Analysis</p>
                <p className="text-[11px] text-slate-500">AI / NLP Engine</p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                <Smile className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-slate-900 dark:text-white">3. Classification</p>
                <p className="text-[11px] text-slate-500">Positive | Neutral | Negative</p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-slate-900 dark:text-white">4. Dashboard Insights</p>
                <p className="text-[11px] text-slate-500">Actionable Analytics</p>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Dashboard Preview Section (Top 4 Cards + Donut Chart + Line Chart) */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-purple-500" />
              Dashboard Preview & Telemetry
            </h2>
            <span className="text-xs font-bold text-slate-400">Live AI Analytics</span>
          </div>

          {/* Top 4 Summary Cards — live from tracking API */}
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg text-center space-y-2 animate-pulse">
                  <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-20 mx-auto" />
                  <div className="h-7 bg-slate-200 dark:bg-slate-700 rounded w-16 mx-auto" />
                </div>
              ))}
            </div>
          ) : !summaryCards ? (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center text-sm text-slate-400 font-bold">
              No delivery data available yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Total Sent */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg text-center space-y-1">
                <p className="text-xs font-bold text-slate-500">Total Sent</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white">
                  {(summaryCards.total_sent ?? 0).toLocaleString()}
                </p>
              </div>

              {/* Delivered */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg text-center space-y-1">
                <p className="text-xs font-bold text-slate-500">Delivered</p>
                <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  {(summaryCards.delivered ?? 0).toLocaleString()}
                </p>
              </div>

              {/* Open Rate */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg text-center space-y-1">
                <p className="text-xs font-bold text-slate-500">Open Rate</p>
                <p className="text-2xl font-black text-blue-600 dark:text-blue-400">
                  {summaryCards.open_rate ?? '—'}
                </p>
              </div>

              {/* CTR */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg text-center space-y-1">
                <p className="text-xs font-bold text-slate-500">CTR</p>
                <p className="text-2xl font-black text-purple-600 dark:text-purple-400">
                  {summaryCards.ctr ?? '—'}
                </p>
              </div>
            </div>
          )}

          {/* Visualizations Grid: Sentiment Donut (Left) + Engagement Trend Line Chart (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Donut Chart: Sentiment Overview */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Smile className="w-4 h-4 text-emerald-500" />
                  Sentiment Overview
                </h3>
                <span className="text-xs font-bold text-slate-400">AI Distribution</span>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                <div className="w-52 h-52 relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {donutData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `${value}%`} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xl font-black text-slate-900 dark:text-white">
                      {overview.positive.percentage}%
                    </span>
                    <span className="text-[10px] font-bold text-emerald-500 uppercase">Positive</span>
                  </div>
                </div>

                {/* Legend List */}
                <div className="space-y-3 w-full sm:w-48">
                  {/* Positive */}
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40">
                    <div className="flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-full bg-emerald-500" />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Positive</span>
                    </div>
                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                      {overview.positive.percentage}%
                    </span>
                  </div>

                  {/* Neutral */}
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40">
                    <div className="flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-full bg-amber-500" />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Neutral</span>
                    </div>
                    <span className="text-xs font-black text-amber-600 dark:text-amber-400">
                      {overview.neutral.percentage}%
                    </span>
                  </div>

                  {/* Negative */}
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/40">
                    <div className="flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-full bg-rose-500" />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Negative</span>
                    </div>
                    <span className="text-xs font-black text-rose-600 dark:text-rose-400">
                      {overview.negative.percentage}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Line Chart: Engagement Trend — real 7-day data from API */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-500" />
                  Engagement Trend
                </h3>
                <span className="text-xs font-bold text-slate-400">7-Day Timeline (Real Data)</span>
              </div>

              <div className="w-full h-56">
                {trendData.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-slate-400 text-sm font-bold">
                    No trend data available yet. Submit feedback to generate the chart.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} />
                      <YAxis stroke="#94a3b8" fontSize={11} unit="%" />
                      <Tooltip formatter={(v) => `${v}%`} />
                      <Legend />
                      <Line type="monotone" dataKey="positive" name="Positive %" stroke="#10B981" strokeWidth={2.5} dot={{ r: 4 }} />
                      <Line type="monotone" dataKey="ctr" name="CTR %" stroke="#8B5CF6" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* 3. Interactive AI Feedback Submission & Live Tester */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              Capture Feedback & Test AI Sentiment Analysis
            </h2>
            <span className="text-xs font-bold text-slate-400">Real-Time NLP Classification</span>
          </div>

          <form onSubmit={handleFeedbackSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Channel
                </label>
                <select
                  value={newChannel}
                  onChange={(e) => setNewChannel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
                >
                  <option value="whatsapp">WhatsApp</option>
                  <option value="sms">SMS</option>
                  <option value="email">Email</option>
                  <option value="push">Push Notification</option>
                  <option value="web">Web Form</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Language
                </label>
                <select
                  value={newLanguage}
                  onChange={(e) => setNewLanguage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Kannada">Kannada</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Telugu">Telugu</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Location / District
                </label>
                <select
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
                >
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Mysuru">Mysuru</option>
                  <option value="Hubballi">Hubballi</option>
                  <option value="Mangaluru">Mangaluru</option>
                  <option value="All">All Locations</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Rating
                </label>
                <select
                  value={newRating}
                  onChange={(e) => setNewRating(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
                >
                  <option value="5">5 Stars (Excellent)</option>
                  <option value="4">4 Stars (Good)</option>
                  <option value="3">3 Stars (Average)</option>
                  <option value="2">2 Stars (Poor)</option>
                  <option value="1">1 Star (Terrible)</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Enter sample citizen reply or feedback comment e.g. 'The emergency alert was extremely helpful and timely!'"
                className="flex-1 px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                type="submit"
                disabled={analyzing}
                className="flex items-center space-x-2 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold shadow-lg shadow-purple-600/30 transition-all active:scale-95 disabled:opacity-50 shrink-0"
              >
                <Sparkles className={`w-4 h-4 ${analyzing ? 'animate-spin' : ''}`} />
                <span>{analyzing ? 'Analyzing AI...' : 'Submit & Analyze'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* 4. Drill-Down Feedback Audit Table */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                Audience Feedback Feed & AI Classifications
              </h2>
              <p className="text-xs text-slate-500">
                Individual response comments categorized by AI sentiment models.
              </p>
            </div>

            {/* Drill-Down Filters Bar */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Campaign Filter */}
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

              {/* Sentiment Filter */}
              <select
                value={sentimentFilter}
                onChange={(e) => setSentimentFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <option value="All">All Sentiments</option>
                <option value="Positive">Positive</option>
                <option value="Neutral">Neutral</option>
                <option value="Negative">Negative</option>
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
                <option value="web">Web</option>
              </select>

              {/* Location Filter */}
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <option value="All">All Locations</option>
                <option value="Bengaluru">Bengaluru</option>
                <option value="Mysuru">Mysuru</option>
                <option value="Hubballi">Hubballi</option>
                <option value="Mangaluru">Mangaluru</option>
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
                    <th className="py-3 px-3">ID</th>
                    <th className="py-3 px-3">Feedback Comment & Category</th>
                    <th className="py-3 px-3">Rating</th>
                    <th className="py-3 px-3">AI Sentiment</th>
                    <th className="py-3 px-3">Channel</th>
                    <th className="py-3 px-3">Language</th>
                    <th className="py-3 px-3">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                  {feedbackLogs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400 font-bold">
                        No feedback comments match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    feedbackLogs.map((fb) => (
                      <tr key={fb.id} className="hover:bg-slate-50 dark:hover:bg-slate-950/40 transition-colors">
                        <td className="py-3 px-3 font-mono font-bold text-slate-900 dark:text-slate-200">
                          #{fb.id}
                        </td>
                        <td className="py-3 px-3 max-w-sm">
                          <p className="font-semibold text-slate-900 dark:text-white line-clamp-2">
                            "{fb.comment}"
                          </p>
                          {fb.category_tag && (
                            <span className="inline-block mt-1 text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-300">
                              {fb.category_tag}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center space-x-0.5 text-amber-500">
                            {[...Array(fb.rating || 5)].map((_, i) => (
                              <Star key={i} className="w-3 h-3 fill-amber-500" />
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          {fb.sentiment === 'Positive' && (
                            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold text-[11px]">
                              <Smile className="w-3.5 h-3.5" />
                              <span>Positive</span>
                            </span>
                          )}
                          {fb.sentiment === 'Neutral' && (
                            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold text-[11px]">
                              <Meh className="w-3.5 h-3.5" />
                              <span>Neutral</span>
                            </span>
                          )}
                          {fb.sentiment === 'Negative' && (
                            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 font-bold text-[11px]">
                              <Frown className="w-3.5 h-3.5" />
                              <span>Negative</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <span className="uppercase text-[10px] font-black px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                            {fb.channel}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                          {fb.language}
                        </td>
                        <td className="py-3 px-3 text-slate-500">
                          {fb.location}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 5. Key Features Checklist & Outcome Banner */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-white space-y-4">
          <h3 className="text-xs font-black tracking-wider text-purple-400 uppercase">
            Module 4 Requirements Checklist
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
              <span>Capture feedback from replies, forms and surveys.</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
              <span>AI-powered sentiment analysis (Positive, Neutral, Negative).</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
              <span>Identify trends and issues in audience responses.</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
              <span>Drill-down analytics by channel, language, location, campaign.</span>
            </div>
            <div className="flex items-center space-x-2 md:col-span-2">
              <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
              <span>Export reports for stakeholders.</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center space-x-3 text-xs">
            <div className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center shrink-0 font-bold">
              🎯
            </div>
            <div>
              <span className="font-black text-purple-300">Target Outcome Achieved: </span>
              <span className="text-slate-200">
                Understand audience sentiment and campaign performance to improve future communication.
              </span>
            </div>
          </div>
        </div>

        {/* Report Exporter Modal */}
        <Modal isOpen={isExportOpen} onClose={() => setIsExportOpen(false)} title="Export Feedback & Sentiment Report">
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
                    exportFormat === 'pdf' ? 'bg-purple-600 text-white' : 'bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>PDF Executive Report</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExportFormat('csv')}
                  className={`p-3 rounded-xl border flex items-center justify-center space-x-2 font-bold ${
                    exportFormat === 'csv' ? 'bg-purple-600 text-white' : 'bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>CSV Dataset Export</span>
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
                className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold shadow-lg shadow-purple-600/30"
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
