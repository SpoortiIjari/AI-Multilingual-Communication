import React, { useState, useEffect } from 'react';
import AppLayout from '../layouts/AppLayout';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import SkeletonLoader from '../components/common/SkeletonLoader';
import EmptyState from '../components/common/EmptyState';
import { audienceAPI, authAPI } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import {
  Users,
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';

export default function UserManagementPage() {
  const { addToast } = useNotifications();

  // Backend endpoint note:
  // Backend endpoint missing: GET /users/ (User account management route).
  // Connecting to GET /audience/ (Database Contacts/Audience) & GET /admin (Admin Status).

  const [audiences, setAudiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAudience, setEditingAudience] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form matching AudienceCreate backend schema:
  // full_name: str, phone: str, email: str, district: str, language: str, category: str
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    email: '',
    district: 'Central HQ',
    language: 'Hindi',
    category: 'Officer'
  });

  const fetchAudiences = async () => {
    setLoading(true);
    try {
      const response = await audienceAPI.getAll();
      setAudiences(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      addToast({ title: 'Error Loading Audience', message: err.message || 'GET /audience/ failed', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAudiences();
  }, []);

  const filtered = audiences.filter((a) => {
    return (
      a.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.district?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.email?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const handleSaveAudience = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingAudience) {
        await audienceAPI.update(editingAudience.id, formData);
        addToast({ title: 'Audience Member Updated', message: `Updated #${editingAudience.id}`, type: 'success' });
      } else {
        await audienceAPI.create(formData);
        addToast({ title: 'Audience Created', message: 'Added to backend via POST /audience/', type: 'success' });
      }
      setIsModalOpen(false);
      setEditingAudience(null);
      fetchAudiences();
    } catch (err) {
      addToast({ title: 'Operation Failed', message: err.response?.data?.detail || err.message, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(`Delete audience record #${id} from backend?`)) {
      try {
        await audienceAPI.delete(id);
        addToast({ title: 'Record Deleted', message: `Deleted #${id} via DELETE /audience/${id}`, type: 'warning' });
        fetchAudiences();
      } catch (err) {
        addToast({ title: 'Delete Error', message: err.message, type: 'error' });
      }
    }
  };

  const openEdit = (a) => {
    setEditingAudience(a);
    setFormData({
      full_name: a.full_name || '',
      phone: a.phone || '',
      email: a.email || '',
      district: a.district || 'Central HQ',
      language: a.language || 'Hindi',
      category: a.category || 'Officer'
    });
    setIsModalOpen(true);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              Audience & Officer Directory (GET /audience/)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Connected to backend database contacts endpoint <code>GET /audience/</code>
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={fetchAudiences}
              className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => {
                setEditingAudience(null);
                setFormData({
                  full_name: '',
                  phone: '',
                  email: '',
                  district: 'Central HQ',
                  language: 'Hindi',
                  category: 'Officer'
                });
                setIsModalOpen(true);
              }}
              className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white text-xs font-bold shadow-lg shadow-blue-600/30"
            >
              <Plus className="w-4 h-4" />
              <span>Add Member (POST /audience/)</span>
            </button>
          </div>
        </div>

        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl flex items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search audience members..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {loading ? (
          <SkeletonLoader count={5} type="table" />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No Audience Records Found"
            description="Create an audience record via POST /audience/"
            icon={Users}
          />
        ) : (
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase">
                  <th className="py-3 px-4">ID & Name</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">District</th>
                  <th className="py-3 px-4">Language</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900 dark:text-white">{a.full_name}</p>
                      <p className="text-[10px] text-slate-400 font-mono">ID #{a.id}</p>
                    </td>
                    <td className="py-3.5 px-4 font-mono">{a.phone}</td>
                    <td className="py-3.5 px-4 font-mono">{a.email || 'N/A'}</td>
                    <td className="py-3.5 px-4">{a.district}</td>
                    <td className="py-3.5 px-4">{a.language}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button onClick={() => openEdit(a)} className="p-1.5 text-slate-400 hover:text-blue-600">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(a.id)} className="p-1.5 text-slate-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingAudience ? 'Edit Member' : 'Add Audience Member (POST /audience/)'}
        >
          <form onSubmit={handleSaveAudience} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Phone</label>
                <input
                  type="text"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">District</label>
                <input
                  type="text"
                  required
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Language</label>
                <input
                  type="text"
                  required
                  value={formData.language}
                  onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold shadow-lg"
              >
                {isSubmitting ? 'Saving...' : 'Save Audience Member'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AppLayout>
  );
}
