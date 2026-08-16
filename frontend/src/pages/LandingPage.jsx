import React, { useEffect, useState } from 'react';
import PublicLayout from '../layouts/PublicLayout';
import {
  campaignAPI,
  audienceAPI,
  notificationAPI,
  templateAPI
} from '../services/api';

export default function LandingPage() {
  const [backendStats, setBackendStats] = useState({
    campaigns: 0,
    audience: 0,
    notifications: 0,
    templates: 0
  });

  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    const loadRealStats = async () => {
      try {
        const [
          campaignsResponse,
          audienceResponse,
          notificationsResponse,
          templatesResponse
        ] = await Promise.all([
          campaignAPI.getAll(),
          audienceAPI.getAll(),
          notificationAPI.getAll(),
          templateAPI.getAll()
        ]);

        const getCount = (response) => {
          const data = response?.data;

          // If backend directly returns an array
          if (Array.isArray(data)) {
            return data.length;
          }

          // If backend returns {items: [...]}
          if (Array.isArray(data?.items)) {
            return data.items.length;
          }

          // If backend returns {data: [...]}
          if (Array.isArray(data?.data)) {
            return data.data.length;
          }

          // If backend already provides a count
          if (typeof data?.count === 'number') {
            return data.count;
          }

          if (typeof data?.total === 'number') {
            return data.total;
          }

          return 0;
        };

        setBackendStats({
          campaigns: getCount(campaignsResponse),
          audience: getCount(audienceResponse),
          notifications: getCount(notificationsResponse),
          templates: getCount(templatesResponse)
        });
      } catch (error) {
        console.error('Failed to load real dashboard statistics:', error);
      } finally {
        setLoadingStats(false);
      }
    };

    loadRealStats();
  }, []);

  const stats = [
    {
      label: 'Database Campaigns',
      value: backendStats.campaigns,
      sub: 'GET /campaign/'
    },
    {
      label: 'Registered Audience',
      value: backendStats.audience,
      sub: 'GET /audience/'
    },
    {
      label: 'Dispatched Notifications',
      value: backendStats.notifications,
      sub: 'GET /notification/'
    },
    {
      label: 'Saved Templates',
      value: backendStats.templates,
      sub: 'GET /templates/'
    }
  ];

  return (
    <PublicLayout>

      {/* Hero Section */}
      <section className="relative min-h-[500px] flex items-center justify-center overflow-hidden">

        {/* Background */}
        <div className="absolute inset-0 bg-slate-950">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(14,165,233,0.18),transparent_45%)]" />

          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(#38bdf8 1px, transparent 1px)',
              backgroundSize: '24px 24px'
            }}
          />
        </div>

        {/* Hero Content */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 relative z-10 text-center">

          <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold mb-6">
            <span>Real FastAPI Backend Integration Active</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-white">
            AI-Based Multilingual Mass Communication &{' '}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-300 bg-clip-text text-transparent">
              Public Awareness Management Platform
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Empowering Disaster Management Authorities, District Collectors,
            and Health Ministries connected directly to FastAPI endpoints.
          </p>

        </div>
      </section>


      {/* REAL BACKEND STATISTICS */}
      <section className="py-16 bg-slate-900 border-y border-slate-800">

        <div className="max-w-7xl mx-auto px-4 sm:px-6">

          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Platform Statistics
            </h2>

            <p className="text-sm text-slate-400 mt-2">
              Live data retrieved directly from the backend database
            </p>
          </div>


          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">

            {stats.map((stat, index) => (

              <div
                key={index}
                className="text-center p-6 rounded-3xl bg-slate-950 border border-slate-800 shadow-xl"
              >

                <h3 className="text-4xl sm:text-5xl font-black text-blue-400">
                  {loadingStats ? '...' : stat.value}
                </h3>

                <p className="text-sm font-bold text-white mt-3">
                  {stat.label}
                </p>

                <p className="text-[11px] text-slate-500 font-mono mt-1">
                  {stat.sub}
                </p>

              </div>

            ))}

          </div>

        </div>

      </section>


      {/* Platform Information */}
      <section className="py-20 bg-slate-950">

        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">

          <h2 className="text-3xl sm:text-4xl font-black text-white">
            One Platform. Multiple Communication Channels.
          </h2>

          <p className="mt-5 text-slate-400 max-w-3xl mx-auto leading-relaxed">
            JanSamvad AI provides AI-powered multilingual communication,
            emergency alerts, audience management, notification delivery,
            translation, and campaign management through a unified platform.
          </p>

        </div>

      </section>

    </PublicLayout>
  );
}