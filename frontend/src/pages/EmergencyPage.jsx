import React, { useState, useEffect } from 'react';
import AppLayout from '../layouts/AppLayout';
import IndiaMap from '../components/common/IndiaMap';
import Modal from '../components/common/Modal';
import { campaignAPI, notificationAPI, deliveryAPI, audienceAPI } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import {
  Radio,
  ShieldAlert,
  Flame
} from 'lucide-react';

export default function EmergencyPage() {
  const { addToast } = useNotifications();
  const [selectedIncidentId, setSelectedIncidentId] = useState(null);
  const [isSosModalOpen, setIsSosModalOpen] = useState(false);
  const [sosReason, setSosReason] = useState('');
  const [sosTargetRegion, setSosTargetRegion] = useState('');
  const [isBroadcastingSos, setIsBroadcastingSos] = useState(false);

  const [campaigns, setCampaigns] = useState([]);
  const [audiences, setAudiences] = useState([]);

  useEffect(() => {
    async function loadBackendData() {
      try {
        const [cRes, aRes] = await Promise.all([
          campaignAPI.getAll(),
          audienceAPI.getAll()
        ]);
        setCampaigns(Array.isArray(cRes.data) ? cRes.data : []);
        setAudiences(Array.isArray(aRes.data) ? aRes.data : []);
      } catch (err) {
        addToast({ title: 'Backend unavailable', message: 'Could not load campaign and audience records.', type: 'error' });
      }
    }
    loadBackendData();
  }, []);

  const handleExecuteSos = async (e) => {
    e.preventDefault();
    setIsBroadcastingSos(true);

    try {
      // 1. Create Emergency Campaign in Backend (POST /campaign/)
      const newCampaignRes = await campaignAPI.create({
        title: `ðŸ”´ RED ALERT: ${sosReason}`,
        message: `EMERGENCY EVACUATION NOTICE for ${sosTargetRegion}. Follow local district magistrate instructions immediately. Helpline: 1078.`,
        language: 'Hindi',
        district: sosTargetRegion,
        category: 'Emergency',
        campaign_type: 'SMS'
      });

      const createdCampaignId = newCampaignRes.data?.id;
      const targetAudienceId = audiences[0]?.id;
      if (!createdCampaignId || !targetAudienceId) {
        throw new Error('An audience record is required before an emergency broadcast can be delivered.');
      }

      // 2. Create Notification Record (POST /notification/)
      const notifRes = await notificationAPI.create({
        campaign_id: Number(createdCampaignId),
        audience_id: Number(targetAudienceId)
      });

      const notificationId = notifRes.data?.data?.id || notifRes.data?.id;
      if (!notificationId) throw new Error('Backend did not return a notification ID.');

      // 3. Trigger Real Delivery (POST /delivery/{id})
      await deliveryAPI.deliverNotification(notificationId);

      addToast({
        title: 'ðŸ”´ RED ALERT SOS DISPATCHED VIA BACKEND!',
        message: `Created Campaign #${createdCampaignId}, Notification #${notificationId}, and delivered to audience #${targetAudienceId}`,
        type: 'emergency',
        duration: 8000
      });
      setIsSosModalOpen(false);
    } catch (err) {
      addToast({
        title: 'Emergency Dispatch Error',
        message: err.response?.data?.detail || err.message,
        type: 'error'
      });
    } finally {
      setIsBroadcastingSos(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="p-6 rounded-3xl bg-gradient-to-r from-red-950 via-slate-900 to-red-950 border border-red-800/80 shadow-2xl relative overflow-hidden text-white">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
            <div className="flex items-center space-x-4">
              <div className="p-3.5 rounded-2xl bg-red-600 text-white shadow-lg shadow-red-600/40 animate-pulse">
                <Radio className="w-8 h-8" />
              </div>
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-red-500 text-white font-mono text-[10px] font-black uppercase tracking-wider">
                  POST /campaign/ & POST /delivery/ SIGNALLING
                </span>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
                  National Emergency Alert Radar
                </h1>
                <p className="text-xs text-red-300 mt-1">
                  Trigger High-Priority Red SOS Cell Broadcasts via Backend APIs
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsSosModalOpen(true)}
              className="flex items-center space-x-2 px-6 py-4 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-xs shadow-2xl shadow-red-600/50 transition-all border border-red-400"
            >
              <ShieldAlert className="w-5 h-5 animate-spin" />
              <span>TRIGGER RED SOS BROADCAST</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <IndiaMap selectedId={selectedIncidentId} onSelectIncident={(id) => setSelectedIncidentId(id)} />
          </div>

          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-white shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-bold uppercase text-red-400 flex items-center gap-1.5">
                <Flame className="w-4 h-4" />
                DATABASE CAMPAIGNS ({campaigns.length})
              </span>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto text-xs">
              {campaigns.length === 0 ? (
                <p className="text-slate-500 italic">No emergency campaigns logged in database.</p>
              ) : (
                campaigns.map((c) => (
                  <div key={c.id} className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
                    <p className="font-bold text-red-400">#{c.id} - {c.title}</p>
                    <p className="text-[11px] text-slate-400 mt-1">{c.message}</p>
                    <div className="mt-2 flex justify-between text-[10px] text-slate-500 font-mono">
                      <span>Category: {c.category}</span>
                      <span>District: {c.district}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <Modal
          isOpen={isSosModalOpen}
          onClose={() => setIsSosModalOpen(false)}
          title="ðŸ”´ TRIGGER EMERGENCY RED SOS BROADCAST (BACKEND API)"
        >
          <form onSubmit={handleExecuteSos} className="space-y-4 text-xs">
            <p className="p-3 rounded-2xl bg-red-950/80 border border-red-800 text-red-200">
              This will execute <code>POST /campaign/</code>, <code>POST /notification/</code>, and <code>POST /delivery/</code> in the backend database.
            </p>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Emergency Reason / Title
              </label>
              <input
                type="text"
                required
                value={sosReason}
                onChange={(e) => setSosReason(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border text-slate-900 dark:text-white font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Target Zone / District
              </label>
              <input
                type="text"
                required
                value={sosTargetRegion}
                onChange={(e) => setSosTargetRegion(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border text-slate-900 dark:text-white font-bold"
              />
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setIsSosModalOpen(false)}
                className="px-4 py-2.5 rounded-xl text-slate-600 dark:text-slate-300 font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isBroadcastingSos}
                className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black shadow-lg"
              >
                {isBroadcastingSos ? 'Dispatching via Backend APIs...' : 'Execute Emergency Dispatch'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AppLayout>
  );
}


