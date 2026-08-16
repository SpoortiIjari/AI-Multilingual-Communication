import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AppLayout from '../layouts/AppLayout';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';
import SkeletonLoader from '../components/common/SkeletonLoader';
import { campaignAPI } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import {
  Megaphone,
  Plus,
  Search,
  Filter,
  LayoutGrid,
  List,
  Edit,
  Trash2,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  Sparkles,
  Send,
  RefreshCw
} from 'lucide-react';

export default function CampaignsPage() {
  const { addToast } = useNotifications();

  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid');

  // Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State matching CampaignCreate backend schema
  // title: str, message: str, language: str, district: str, category: str, campaign_type: str
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    language: 'Hindi',
    district: 'All Districts',
    category: 'Emergency',
    campaign_type: 'SMS'
  });

  const categories = ['All', 'Emergency', 'Health', 'Disaster', 'Agriculture', 'Education'];

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const response = await campaignAPI.getAll();

      console.log("Campaign API Response:", response);

      setCampaigns(
        Array.isArray(response.data?.data)
          ? response.data.data
          : Array.isArray(response.data)
            ? response.data
            : []
      );
    } catch (err) {
      addToast({
        title: 'Error Loading Campaigns',
        message: err.message || 'Could not fetch campaigns from GET /campaign/',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const filteredCampaigns = campaigns.filter((cmp) => {
    const matchesSearch =
      cmp.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cmp.message?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || cmp.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleSaveCampaign = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingCampaign) {
        await campaignAPI.update(editingCampaign.id, formData);
        addToast({ title: 'Campaign Updated', message: `Updated campaign #${editingCampaign.id} in backend.`, type: 'success' });
      } else {
        await campaignAPI.create(formData);
        addToast({ title: 'Campaign Created', message: 'Created campaign in backend via POST /campaign/', type: 'success' });
      }
      setIsCreateOpen(false);
      setEditingCampaign(null);
      fetchCampaigns();
    } catch (err) {
      addToast({
        title: 'Operation Failed',
        message: err.response?.data?.detail || err.message || 'Failed to submit campaign data',
        type: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(`Delete campaign #${id} permanently from backend database?`)) {
      try {
        await campaignAPI.delete(id);
        addToast({ title: 'Campaign Deleted', message: `Deleted campaign #${id}`, type: 'warning' });
        fetchCampaigns();
      } catch (err) {
        addToast({
          title: 'Delete Failed',
          message: err.response?.data?.detail || err.message,
          type: 'error'
        });
      }
    }
  };

  const openEditModal = (cmp) => {
    setEditingCampaign(cmp);
    setFormData({
      title: cmp.title || '',
      message: cmp.message || '',
      language: cmp.language || 'Hindi',
      district: cmp.district || 'All Districts',
      category: cmp.category || 'Emergency',
      campaign_type: cmp.campaign_type || 'SMS'
    });
    setIsCreateOpen(true);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Megaphone className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              Campaign Management
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Create and manage public awareness campaigns.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={fetchCampaigns}
              className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
              title="Refresh Records"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={() => {
                setEditingCampaign(null);
                setFormData({
                  title: '',
                  message: '',
                  language: 'Hindi',
                  district: 'All Districts',
                  category: 'Emergency',
                  campaign_type: 'SMS'
                });
                setIsCreateOpen(true);
              }}
              className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Create Campaign</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search backend campaigns..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center space-x-2 text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>Category: {c}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-400'
                  }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition-colors ${viewMode === 'table' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-400'
                  }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <SkeletonLoader count={6} />
        ) : filteredCampaigns.length === 0 ? (
          <EmptyState
            title="No Campaigns Found in Database"
            description="Create your first campaign via POST /campaign/"
            icon={Megaphone}
          />
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCampaigns.map((cmp) => (
              <motion.div
                key={cmp.id}
                whileHover={{ y: -4 }}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col justify-between"
              >
                <div className="flex items-start justify-between mb-4">
                  <Badge variant="emerald">{cmp.status || 'Active'}</Badge>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => openEditModal(cmp)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(cmp.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                    {cmp.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                    {cmp.message}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex justify-between">
                  <span>Language: <strong className="text-slate-200">{cmp.language}</strong></span>
                  <span>District: <strong className="text-slate-200">{cmp.district}</strong></span>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase">
                  <th className="py-3 px-4">ID & Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Language</th>
                  <th className="py-3 px-4">District</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {filteredCampaigns.map((cmp) => (
                  <tr key={cmp.id} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900 dark:text-white">{cmp.title}</p>
                      <p className="text-[10px] text-slate-400 font-mono">ID #{cmp.id}</p>
                    </td>
                    <td className="py-3.5 px-4">{cmp.category}</td>
                    <td className="py-3.5 px-4">{cmp.language}</td>
                    <td className="py-3.5 px-4">{cmp.district}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button onClick={() => openEditModal(cmp)} className="p-1.5 text-slate-400 hover:text-blue-600">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(cmp.id)} className="p-1.5 text-slate-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal */}
        <Modal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          title={editingCampaign ? 'Edit Campaign in Database' : 'Create Campaign (POST /campaign/)'}
        >
          <form onSubmit={handleSaveCampaign} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Message Body</label>
              <textarea
                rows={3}
                required
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Language</label>
                <input
                  type="text"
                  required
                  value={formData.language}
                  onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">District</label>
                <input
                  type="text"
                  required
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="Emergency">Emergency</option>
                  <option value="Health">Health</option>
                  <option value="Disaster">Disaster</option>
                  <option value="Agriculture">Agriculture</option>
                  <option value="Education">Education</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Campaign Type</label>
                <select
                  value={formData.campaign_type}
                  onChange={(e) => setFormData({ ...formData, campaign_type: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="SMS">SMS</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="IVR">IVR</option>
                  <option value="Email">Email</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="px-4 py-2.5 rounded-xl text-slate-600 dark:text-slate-300 font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold shadow-lg shadow-blue-600/30"
              >
                {isSubmitting ? 'Saving to Database...' : 'Save Campaign'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AppLayout>
  );
}
