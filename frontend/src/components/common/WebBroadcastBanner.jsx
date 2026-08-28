import React, { useState, useEffect } from 'react';
import { channelAPI } from '../../services/api';
import { Radio, X, BellRing, Sparkles } from 'lucide-react';

export default function WebBroadcastBanner() {
  const [broadcasts, setBroadcasts] = useState([]);
  const [dismissedIds, setDismissedIds] = useState([]);

  useEffect(() => {
    async function loadBroadcasts() {
      try {
        const res = await channelAPI.getWebBroadcasts();
        const items = res.data?.data || [];
        setBroadcasts(items);
      } catch (err) {
        // Silent fail if web broadcast endpoint unavailable
      }
    }
    loadBroadcasts();
  }, []);

  const handleDismiss = (id) => {
    setDismissedIds([...dismissedIds, id]);
  };

  const activeBroadcasts = broadcasts.filter((b) => !dismissedIds.includes(b.id));

  if (activeBroadcasts.length === 0) return null;

  return (
    <div className="space-y-3 mb-6">
      {activeBroadcasts.slice(0, 2).map((b) => (
        <div
          key={b.id}
          className="p-4 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-600 to-indigo-700 text-white shadow-xl shadow-blue-500/10 flex items-start justify-between gap-4 animate-fade-in"
        >
          <div className="flex items-start space-x-3">
            <div className="p-2 rounded-xl bg-white/20 backdrop-blur-md text-white mt-0.5">
              <Radio className="w-4 h-4 animate-pulse" />
            </div>

            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-md">
                  Web Broadcast Announcement
                </span>
                <span className="text-[10px] text-cyan-200">
                  {b.created_at}
                </span>
              </div>

              <h4 className="text-sm font-black text-white">{b.title}</h4>
              <p className="text-xs text-cyan-100 line-clamp-2">{b.message}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleDismiss(b.id)}
            className="p-1.5 rounded-xl hover:bg-white/20 text-white/80 hover:text-white transition-all shrink-0"
            title="Dismiss Announcement"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
