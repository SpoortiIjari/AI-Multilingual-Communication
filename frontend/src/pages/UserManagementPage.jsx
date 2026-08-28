import React, { useState, useEffect } from 'react';
import AppLayout from '../layouts/AppLayout';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import SkeletonLoader from '../components/common/SkeletonLoader';
import EmptyState from '../components/common/EmptyState';
import { userAPI, audienceAPI } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import {
  Users,
  Search,
  Plus,
  Edit,
  Trash2,
  RefreshCw,
  UserCheck,
  ShieldAlert,
  Building2,
  Mail,
  Lock
} from 'lucide-react';

export default function UserManagementPage() {
  const { addToast } = useNotifications();

  // Tab State: 'users' (Registered System Accounts) | 'audience' (Public Directory)
  const [activeTab, setActiveTab] = useState('users');

  const [userList, setUserList] = useState([]);
  const [audienceList, setAudienceList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state for creating/updating registered user account
  const [userForm, setUserForm] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'admin'
  });

  // Form state for audience contact
  const [audienceForm, setAudienceForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    district: '',
    language: 'Hindi',
    category: 'Officer'
  });

  // Fetch registered users from GET /users/
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await userAPI.getAll();
      setUserList(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      addToast({
        title: 'Error Loading User Accounts',
        message: err.response?.data?.detail || err.message || 'GET /users/ failed',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch audience contacts from GET /audience/
  const fetchAudience = async () => {
    setLoading(true);
    try {
      const response = await audienceAPI.getAll();
      setAudienceList(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      addToast({
        title: 'Error Loading Audience Contacts',
        message: err.response?.data?.detail || err.message || 'GET /audience/ failed',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    } else {
      fetchAudience();
    }
  }, [activeTab]);

  const handleRefresh = () => {
    if (activeTab === 'users') fetchUsers();
    else fetchAudience();
  };

  // Search filtering
  const filteredUsers = userList.filter((u) =>
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.role?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredAudience = audienceList.filter((a) =>
    a.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.district?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // User CRUD handlers
  const handleSaveUser = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingItem) {
        await userAPI.update(editingItem.id, {
          full_name: userForm.full_name,
          email: userForm.email,
          password: userForm.password || undefined,
          role: userForm.role
        });
        addToast({
          title: 'Account Updated',
          message: `Updated account #${editingItem.id} in backend database.`,
          type: 'success'
        });
      } else {
        await userAPI.create({
          full_name: userForm.full_name,
          email: userForm.email,
          password: userForm.password,
          role: userForm.role
        });
        addToast({
          title: 'User Account Created',
          message: 'Saved to backend database via POST /users/.',
          type: 'success'
        });
      }
      setIsModalOpen(false);
      setEditingItem(null);
      fetchUsers();
    } catch (err) {
      addToast({
        title: 'Save Failed',
        message: err.response?.data?.detail || err.message,
        type: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (id, email) => {
    if (window.confirm(`Permanently delete account ${email} (#${id}) from database?`)) {
      try {
        await userAPI.delete(id);
        addToast({
          title: 'Account Deleted',
          message: `Removed #${id} via DELETE /users/${id}`,
          type: 'warning'
        });
        fetchUsers();
      } catch (err) {
        addToast({ title: 'Delete Error', message: err.message, type: 'error' });
      }
    }
  };

  // Audience CRUD handlers
  const handleSaveAudience = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingItem) {
        await audienceAPI.update(editingItem.id, audienceForm);
        addToast({ title: 'Audience Member Updated', message: `Updated #${editingItem.id}`, type: 'success' });
      } else {
        await audienceAPI.create(audienceForm);
        addToast({ title: 'Audience Contact Created', message: 'Saved via POST /audience/', type: 'success' });
      }
      setIsModalOpen(false);
      setEditingItem(null);
      fetchAudience();
    } catch (err) {
      addToast({ title: 'Operation Failed', message: err.response?.data?.detail || err.message, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAudience = async (id) => {
    if (window.confirm(`Delete audience contact #${id}?`)) {
      try {
        await audienceAPI.delete(id);
        addToast({ title: 'Record Deleted', message: `Deleted #${id} via DELETE /audience/${id}`, type: 'warning' });
        fetchAudience();
      } catch (err) {
        addToast({ title: 'Delete Error', message: err.message, type: 'error' });
      }
    }
  };

  const openCreateModal = () => {
    setEditingItem(null);
    if (activeTab === 'users') {
      setUserForm({ full_name: '', email: '', password: '', role: 'admin' });
    } else {
      setAudienceForm({ full_name: '', phone: '', email: '', district: '', language: 'Hindi', category: 'Officer' });
    }
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    if (activeTab === 'users') {
      setUserForm({
        full_name: item.full_name || '',
        email: item.email || '',
        password: '',
        role: item.role || 'admin'
      });
    } else {
      setAudienceForm({
        full_name: item.full_name || '',
        phone: item.phone || '',
        email: item.email || '',
        district: item.district || '',
        language: item.language || 'Hindi',
        category: item.category || 'Officer'
      });
    }
    setIsModalOpen(true);
  };

  const getRoleBadgeVariant = (role) => {
    const r = (role || '').toLowerCase();
    if (r.includes('admin')) return 'danger';
    if (r.includes('manager')) return 'info';
    if (r.includes('officer') || r.includes('comm')) return 'success';
    return 'neutral';
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Top Header Banner */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              User Accounts & Directory
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {activeTab === 'users'
                ? `Live database registered accounts from GET /users/ (${userList.length} total records)`
                : `Audience contacts directory from GET /audience/ (${audienceList.length} total records)`}
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleRefresh}
              className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 transition-colors"
              title="Reload from backend database"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={openCreateModal}
              className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>{activeTab === 'users' ? 'Add User Account' : 'Add Audience Contact'}</span>
            </button>
          </div>
        </div>

        {/* Directory Tabs */}
        <div className="flex items-center justify-between p-2 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="flex space-x-2">
            <button
              onClick={() => setActiveTab('users')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'users'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-white'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Registered Accounts ({userList.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('audience')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'audience'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-white'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Audience Directory ({audienceList.length})</span>
            </button>
          </div>

          <div className="relative w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={activeTab === 'users' ? 'Search registered accounts...' : 'Search audience contacts...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 focus:outline-none"
            />
          </div>
        </div>

        {/* Tab 1: System Registered User Accounts */}
        {activeTab === 'users' && (
          loading ? (
            <SkeletonLoader count={5} type="table" />
          ) : filteredUsers.length === 0 ? (
            <EmptyState
              title="No System Accounts Found"
              description="No registered user accounts matching your search query in backend table 'users'."
              icon={Users}
            />
          ) : (
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase">
                    <th className="py-3 px-4">Account ID</th>
                    <th className="py-3 px-4">Full Name</th>
                    <th className="py-3 px-4">Registered Email</th>
                    <th className="py-3 px-4">System Role</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-slate-500">#{u.id}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                        {u.full_name}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-300">
                        {u.email}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={getRoleBadgeVariant(u.role)}>
                          {u.role}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          onClick={() => openEditModal(u)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
                          title="Edit User Role"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u.id, u.email)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                          title="Delete Account"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

        {/* Tab 2: Audience Directory Contacts */}
        {activeTab === 'audience' && (
          loading ? (
            <SkeletonLoader count={5} type="table" />
          ) : filteredAudience.length === 0 ? (
            <EmptyState
              title="No Audience Directory Records Found"
              description="Add a contact via POST /audience/"
              icon={Users}
            />
          ) : (
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase">
                    <th className="py-3 px-4">ID & Contact Name</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">District</th>
                    <th className="py-3 px-4">Preferred Language</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {filteredAudience.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900 dark:text-white">{a.full_name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">ID #{a.id}</p>
                      </td>
                      <td className="py-3.5 px-4 font-mono">{a.phone}</td>
                      <td className="py-3.5 px-4 font-mono">{a.email || 'N/A'}</td>
                      <td className="py-3.5 px-4">{a.district}</td>
                      <td className="py-3.5 px-4">{a.language}</td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button onClick={() => openEditModal(a)} className="p-1.5 text-slate-400 hover:text-blue-600">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDeleteAudience(a.id)} className="p-1.5 text-slate-400 hover:text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

        {/* Modal for Registered System User Account (GET/POST/PUT /users/) */}
        {activeTab === 'users' ? (
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title={editingItem ? `Edit Account #${editingItem.id}` : 'Create Registered System Account'}
          >
            <form onSubmit={handleSaveUser} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={userForm.full_name}
                  onChange={(e) => setUserForm({ ...userForm, full_name: e.target.value })}
                  placeholder="Officer Name"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Registered Email Address</label>
                <input
                  type="email"
                  required
                  disabled={Boolean(editingItem)}
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  placeholder="email@domain.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {editingItem ? 'New Password (leave blank to keep current)' : 'Account Password'}
                </label>
                <input
                  type="password"
                  required={!editingItem}
                  value={userForm.password}
                  onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  placeholder="Password"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Assigned System Role</label>
                <select
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="admin">Admin (Super Administrator)</option>
                  <option value="campaign_manager">Campaign Manager</option>
                  <option value="communication_officer">Communication Officer</option>
                  <option value="officer">Government Officer</option>
                  <option value="user">Public Citizen</option>
                </select>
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
                  className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold shadow-lg shadow-blue-600/30"
                >
                  {isSubmitting ? 'Saving Account...' : 'Save Account'}
                </button>
              </div>
            </form>
          </Modal>
        ) : (
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title={editingItem ? 'Edit Audience Contact' : 'Add Audience Contact (POST /audience/)'}
          >
            <form onSubmit={handleSaveAudience} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={audienceForm.full_name}
                  onChange={(e) => setAudienceForm({ ...audienceForm, full_name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    value={audienceForm.phone}
                    onChange={(e) => setAudienceForm({ ...audienceForm, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Email</label>
                  <input
                    type="email"
                    value={audienceForm.email}
                    onChange={(e) => setAudienceForm({ ...audienceForm, email: e.target.value })}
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
                    value={audienceForm.district}
                    onChange={(e) => setAudienceForm({ ...audienceForm, district: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Language</label>
                  <input
                    type="text"
                    required
                    value={audienceForm.language}
                    onChange={(e) => setAudienceForm({ ...audienceForm, language: e.target.value })}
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
        )}
      </div>
    </AppLayout>
  );
}
