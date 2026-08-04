import { useEffect, useState } from 'react';
import { AlertTriangle, MapPin, Radio, ShieldAlert } from 'lucide-react';
import { campaignAPI } from '../../services/api';

export default function IndiaMap({ onSelectIncident, selectedId }) {
  const [campaigns, setCampaigns] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    campaignAPI.getAll()
      .then((response) => setCampaigns(Array.isArray(response.data) ? response.data : []))
      .catch(() => setError('Live campaign locations could not be loaded.'));
  }, []);

  return (
    <section className="rounded-3xl border border-slate-800 bg-slate-900 p-6 text-white shadow-2xl">
      <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-red-500/30 bg-red-500/20 p-2.5 text-red-400"><Radio className="h-5 w-5" /></div>
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold">LIVE CAMPAIGN SITUATION FEED <span className="rounded-full border border-emerald-500/30 bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] text-emerald-400">DATABASE</span></h3>
            <p className="mt-1 text-xs text-slate-400">Districts and alerts shown here are fetched from GET /campaign/.</p>
          </div>
        </div>
        <ShieldAlert className="h-5 w-5 shrink-0 text-cyan-400" />
      </div>

      <div className="mt-5 max-h-80 space-y-3 overflow-y-auto pr-1">
        {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">{error}</p>}
        {!error && campaigns.length === 0 && <p className="rounded-xl border border-slate-700 bg-slate-950 p-4 text-xs text-slate-400">No campaign activity is currently stored in the backend.</p>}
        {campaigns.map((campaign) => {
          const active = selectedId === campaign.id;
          return (
            <button key={campaign.id} type="button" onClick={() => onSelectIncident?.(campaign.id)} className={`w-full rounded-2xl border p-4 text-left transition ${active ? 'border-cyan-400 bg-cyan-500/10' : 'border-slate-800 bg-slate-950 hover:border-slate-600'}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-100">{campaign.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">{campaign.message}</p>
                </div>
                <AlertTriangle className={`h-4 w-4 shrink-0 ${campaign.category === 'Emergency' ? 'text-red-400' : 'text-amber-400'}`} />
              </div>
              <div className="mt-3 flex items-center gap-2 text-[11px] text-cyan-300"><MapPin className="h-3.5 w-3.5" /> {campaign.district || 'District not specified'} <span className="text-slate-600">•</span> {campaign.language}</div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
