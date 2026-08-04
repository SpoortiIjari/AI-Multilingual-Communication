import React, { useState, useEffect } from 'react';
import AppLayout from '../layouts/AppLayout';
import { campaignAPI, audienceAPI, notificationAPI, deliveryAPI } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import {
  Radio,
  Send,
  Users,
  Layers,
  FileCheck,
  RefreshCw
} from 'lucide-react';

export default function BroadcastPage() {
  const { addToast } = useNotifications();

  const [campaigns, setCampaigns] = useState([]);
  const [audiences, setAudiences] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState('');
  const [selectedAudienceId, setSelectedAudienceId] = useState('');
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [cRes, aRes] = await Promise.all([
          campaignAPI.getAll().catch(() => ({ data: [] })),
          audienceAPI.getAll().catch(() => ({ data: [] }))
        ]);
        setCampaigns(Array.isArray(cRes.data) ? cRes.data : []);
        setAudiences(Array.isArray(aRes.data) ? aRes.data : []);

        if (cRes.data?.length > 0) setSelectedCampaignId(cRes.data[0].id);
        if (aRes.data?.length > 0) setSelectedAudienceId(aRes.data[0].id);
      } catch (err) {
        addToast({ title: 'Error', message: 'Failed to load backend broadcast options', type: 'error' });
      }
    }
    loadData();
  }, []);

  const handleStartBroadcast = async (e) => {
    e.preventDefault();
    if (!selectedCampaignId || !selectedAudienceId) {
      addToast({ title: 'Missing Selection', message: 'Please select a campaign and audience.', type: 'warning' });
      return;
    }

    setIsBroadcasting(true);
    setLogs(['[00:01] Calling POST /notification/ to create notification record...']);

    try {
      // 1. Create Notification Record in backend database
      const notifRes = await notificationAPI.create({
        campaign_id: Number(selectedCampaignId),
        audience_id: Number(selectedAudienceId)
      });

      const notificationId = notifRes.data?.data?.id || notifRes.data?.id;
      if (!notificationId) throw new Error('Backend did not return a notification ID.');
      setLogs((prev) => [...prev, `[00:02] Notification record created in DB with ID #${notificationId}`]);
      setLogs((prev) => [...prev, `[00:03] Executing POST /delivery/${notificationId}...`]);

      // 2. Execute Real Delivery in backend database
      const deliveryRes = await deliveryAPI.deliverNotification(notificationId);

      setLogs((prev) => [
        ...prev,
        `[00:04] SUCCESS: Backend status updated to Delivered. Message: ${deliveryRes.data?.message || 'Delivered'}`
      ]);

      addToast({
        title: 'Broadcast Dispatched via Backend',
        message: `Notification #${notificationId} delivered to Audience #${selectedAudienceId}`,
        type: 'success'
      });
    } catch (err) {
      setLogs((prev) => [...prev, `[ERROR] ${err.response?.data?.detail || err.message}`]);
      addToast({
        title: 'Broadcast Execution Error',
        message: err.response?.data?.detail || err.message,
        type: 'error'
      });
    } finally {
      setIsBroadcasting(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Radio className="w-6 h-6 text-cyan-500" />
            Broadcast Execution Center (POST /notification/ & POST /delivery/)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Dispatch real database campaigns to audience members via backend delivery services.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-500" />
                Select Campaign & Audience Target
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Select Database Campaign (GET /campaign/)
                  </label>
                  <select
                    value={selectedCampaignId}
                    onChange={(e) => setSelectedCampaignId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white"
                  >
                    {campaigns.length === 0 ? (
                      <option value="">No Campaigns in Database (Create one first)</option>
                    ) : (
                      campaigns.map((c) => (
                        <option key={c.id} value={c.id}>
                          #{c.id} - {c.title} ({c.category})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Select Audience Group (GET /audience/)
                  </label>
                  <select
                    value={selectedAudienceId}
                    onChange={(e) => setSelectedAudienceId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white"
                  >
                    {audiences.length === 0 ? (
                      <option value="">No Audiences in Database (Create one in User Directory)</option>
                    ) : (
                      audiences.map((a) => (
                        <option key={a.id} value={a.id}>
                          #{a.id} - {a.full_name} ({a.district})
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <button
                type="button"
                disabled={isBroadcasting || !selectedCampaignId || !selectedAudienceId}
                onClick={handleStartBroadcast}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-700 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-sm shadow-xl shadow-blue-600/30 flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
              >
                <Send className={`w-4 h-4 ${isBroadcasting ? 'animate-bounce' : ''}`} />
                <span>{isBroadcasting ? 'Executing Backend Delivery...' : 'Trigger POST /notification/ & POST /delivery/'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div className="p-6 rounded-3xl bg-slate-950 border border-slate-800 text-white font-mono shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-bold text-cyan-400">DELIVERY TERMINAL LOG</span>
                <span className="text-[10px] text-slate-500">API EXECUTION</span>
              </div>

              <div className="h-48 overflow-y-auto space-y-1.5 text-[11px] text-slate-300">
                {logs.length === 0 ? (
                  <p className="text-slate-600 italic">Select campaign & audience then click trigger button...</p>
                ) : (
                  logs.map((log, i) => (
                    <p key={i} className="leading-tight text-cyan-300 font-mono">
                      {log}
                    </p>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

