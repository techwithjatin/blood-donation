import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  RefreshCw,
  Droplets,
  Users,
  Siren,
  CheckCircle2,
  Building2,
  LayoutGrid,
  ScrollText,
  Search,
  Plus,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Alert from '../../components/common/Alert';

const AdminDashboard = () => {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'users', 'requests', 'hospitals', 'activities'
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Users Tab
  const [usersList, setUsersList] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Requests Tab
  const [requestsList, setRequestsList] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);

  // Hospitals Tab
  const [hospitalsList, setHospitalsList] = useState([]);
  const [loadingHospitals, setLoadingHospitals] = useState(false);
  const [showAddHospitalModal, setShowAddHospitalModal] = useState(false);
  const [hospitalForm, setHospitalForm] = useState({ name: '', city: '', address: '', phone: '' });
  const [addingHospital, setAddingHospital] = useState(false);

  const [alertInfo, setAlertInfo] = useState({ type: '', message: '' });

  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const res = await api.get('/admin/stats');
      if (res.data?.stats) {
        setStats(res.data.stats);
      }
    } catch (err) {
      console.warn('Failed to load admin stats:', err);
      setAlertInfo({ type: 'error', message: 'Could not load admin overview stats.' });
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const params = new URLSearchParams();
      if (userSearch.trim()) params.append('search', userSearch.trim());
      if (userRoleFilter) params.append('role', userRoleFilter);

      const res = await api.get(`/admin/users?${params.toString()}`);
      if (res.data?.users) {
        setUsersList(res.data.users);
      }
    } catch (err) {
      console.warn('Failed to load users:', err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchRequests = async () => {
    setLoadingRequests(true);
    try {
      const res = await api.get('/admin/requests');
      if (res.data?.requests) {
        setRequestsList(res.data.requests);
      }
    } catch (err) {
      console.warn('Failed to load admin requests:', err);
    } finally {
      setLoadingRequests(false);
    }
  };

  const fetchHospitals = async () => {
    setLoadingHospitals(true);
    try {
      const res = await api.get('/admin/hospitals');
      if (res.data?.hospitals) {
        setHospitalsList(res.data.hospitals);
      }
    } catch (err) {
      console.warn('Failed to load hospitals:', err);
    } finally {
      setLoadingHospitals(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'requests') fetchRequests();
    if (activeTab === 'hospitals') fetchHospitals();
  }, [activeTab, userRoleFilter]);

  const handleToggleUserVerification = async (targetUserId, currentStatus) => {
    try {
      await api.put(`/admin/users/${targetUserId}/verify`, { isVerified: !currentStatus });
      setAlertInfo({ type: 'success', message: 'User verification status updated.' });
      fetchUsers();
      fetchStats();
    } catch (err) {
      setAlertInfo({ type: 'error', message: 'Failed to update user verification.' });
    }
  };

  const handleToggleUserStatus = async (targetUserId, currentStatus) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      await api.put(`/admin/users/${targetUserId}/status`, { status: newStatus });
      setAlertInfo({ type: 'success', message: `User account is now ${newStatus}.` });
      fetchUsers();
      fetchStats();
    } catch (err) {
      setAlertInfo({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update user status.',
      });
    }
  };

  const handleToggleHospitalVerification = async (hospitalId, currentStatus) => {
    try {
      await api.put(`/admin/hospitals/${hospitalId}/verify`, { isVerified: !currentStatus });
      setAlertInfo({ type: 'success', message: 'Hospital verification updated.' });
      fetchHospitals();
    } catch (err) {
      setAlertInfo({ type: 'error', message: 'Failed to update hospital.' });
    }
  };

  const handleAddHospitalSubmit = async (e) => {
    e.preventDefault();
    setAddingHospital(true);
    try {
      const res = await api.post('/admin/hospitals', hospitalForm);
      if (res.data?.success) {
        setAlertInfo({ type: 'success', message: 'New hospital registered and verified.' });
        setShowAddHospitalModal(false);
        setHospitalForm({ name: '', city: '', address: '', phone: '' });
        fetchHospitals();
        fetchStats();
      }
    } catch (err) {
      setAlertInfo({
        type: 'error',
        message: err.response?.data?.message || 'Failed to add hospital.',
      });
    } finally {
      setAddingHospital(false);
    }
  };

  const maxBloodGroupCount = Math.max(
    1,
    ...(stats?.bloodGroupDistribution?.map((b) => b.count) || [1])
  );

  const tabs = [
    { id: 'overview', label: 'System Overview', Icon: LayoutGrid },
    { id: 'users', label: 'User Management', Icon: Users },
    { id: 'requests', label: 'Emergency Requests', Icon: Siren },
    { id: 'hospitals', label: 'Partner Hospitals', Icon: Building2 },
    { id: 'activities', label: 'Audit Logs', Icon: ScrollText },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {alertInfo.message && (
        <Alert
          type={alertInfo.type}
          message={alertInfo.message}
          onClose={() => setAlertInfo({ type: '', message: '' })}
        />
      )}

      {/* Admin Header Banner */}
      <div className="bg-white rounded-3xl shadow-card border border-slate-200/90 p-6 sm:p-8 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 mb-2.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>System Administration Console</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Admin Control Panel
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Signed in as <strong className="text-slate-800">{user?.name}</strong> ({user?.email}) • Oversee donors, emergency requests, hospitals, and system audits.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              fetchStats();
              if (activeTab === 'users') fetchUsers();
              if (activeTab === 'requests') fetchRequests();
              if (activeTab === 'hospitals') fetchHospitals();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-soft transition self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh All Data</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-soft flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-red-50 text-brand-500 flex items-center justify-center shrink-0">
            <Droplets className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-extrabold text-slate-900 tabular-nums block leading-none">
              {loadingStats ? '—' : stats?.totalDonors ?? 0}
            </span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-1 block">
              Registered Donors
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-soft flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-extrabold text-slate-900 tabular-nums block leading-none">
              {loadingStats ? '—' : stats?.totalUsers ?? 0}
            </span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-1 block">
              Total Users
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-soft flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Siren className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-extrabold text-amber-600 tabular-nums block leading-none">
              {loadingStats ? '—' : stats?.activeRequests ?? 0}
            </span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-1 block">
              Active Requests
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-soft flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-extrabold text-emerald-600 tabular-nums block leading-none">
              {loadingStats ? '—' : stats?.completedRequests ?? 0}
            </span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-1 block">
              Completed
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-soft flex items-center gap-3.5 col-span-2 lg:col-span-1">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-extrabold text-indigo-600 tabular-nums block leading-none">
              {loadingStats ? '—' : stats?.hospitalsCount ?? 0}
            </span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-1 block">
              Partner Hospitals
            </span>
          </div>
        </div>
      </div>

      {/* Pill Tabs */}
      <div className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-soft mb-6 flex gap-1 overflow-x-auto">
        {tabs.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                active
                  ? 'bg-slate-900 text-white shadow-soft'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-red-400' : 'text-slate-400'}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: System Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          {/* Blood Group Distribution */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-soft">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm">
                  Registered Donors by Blood Group
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Live supply distribution across active donor profiles</p>
              </div>
              <Droplets className="w-5 h-5 text-brand-500" />
            </div>
            <div className="space-y-3">
              {stats?.bloodGroupDistribution?.map((item) => {
                const widthPct = Math.round((item.count / maxBloodGroupCount) * 100);
                return (
                  <div key={item.bloodGroup} className="flex items-center gap-3">
                    <span className="w-10 text-center py-1 rounded-lg bg-red-50 border border-red-100 font-mono font-bold text-xs text-brand-600 shrink-0">
                      {item.bloodGroup}
                    </span>
                    <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-500 rounded-full transition-all duration-500"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-700 tabular-nums w-16 text-right">
                      {item.count} donor{item.count === 1 ? '' : 's'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Admin Audit Activity */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-soft">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm">Recent Administrator Activity</h3>
                <p className="text-xs text-slate-500 mt-0.5">Latest moderation and verification actions</p>
              </div>
              <ScrollText className="w-5 h-5 text-indigo-500" />
            </div>
            <div className="space-y-3">
              {stats?.recentActivities?.length === 0 ? (
                <p className="text-xs text-slate-400">No recent actions logged.</p>
              ) : (
                stats?.recentActivities?.map((act) => (
                  <div
                    key={act.id}
                    className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold uppercase tracking-wider text-[10px] text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                        {act.action}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(act.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-slate-700 font-medium">{act.details}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: User Management */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-6 space-y-5 animate-fade-in">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
                  placeholder="Search by name, email, phone..."
                  className="pl-9 pr-3.5 py-2 border border-slate-300 rounded-xl text-xs w-full focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
              <button
                type="button"
                onClick={fetchUsers}
                className="px-4 py-2 bg-brand-500 text-white text-xs font-bold rounded-xl hover:bg-brand-600 shadow-crimson transition"
              >
                Search
              </button>
            </div>

            <select
              value={userRoleFilter}
              onChange={(e) => setUserRoleFilter(e.target.value)}
              className="w-full sm:w-auto px-3.5 py-2 border border-slate-300 rounded-xl text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            >
              <option value="">All Roles</option>
              <option value="DONOR">Donors</option>
              <option value="REQUESTER">Requesters</option>
              <option value="ADMIN">Administrators</option>
            </select>
          </div>

          {loadingUsers ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading user registry...</div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <tr>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">User</th>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">Role &amp; Details</th>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">Verification</th>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">Status</th>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px] text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {usersList.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{u.name}</div>
                        <div className="text-slate-500 text-[11px]">
                          {u.email} • {u.phone}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border ${
                            u.role === 'ADMIN'
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                              : u.role === 'DONOR'
                              ? 'bg-red-50 text-brand-600 border-red-200'
                              : 'bg-sky-50 text-sky-700 border-sky-200'
                          }`}
                        >
                          {u.role}
                        </span>
                        {u.donorProfile && (
                          <span className="ml-2 font-mono font-bold text-brand-600">
                            {u.donorProfile.bloodGroup} · {u.donorProfile.city}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`font-semibold ${u.isVerified ? 'text-emerald-600' : 'text-slate-400'}`}>
                          {u.isVerified ? 'Verified ✓' : 'Unverified'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                            u.status === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-red-50 text-red-700 border-red-200'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleUserVerification(u.id, u.isVerified)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold transition"
                        >
                          {u.isVerified ? 'Unverify' : 'Verify'}
                        </button>
                        {u.id !== user?.id && (
                          <button
                            type="button"
                            onClick={() => handleToggleUserStatus(u.id, u.status)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                              u.status === 'ACTIVE'
                                ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                            }`}
                          >
                            {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Emergency Requests Monitor */}
      {activeTab === 'requests' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-6 animate-fade-in">
          <h3 className="text-base font-extrabold text-slate-900 mb-4">Emergency Requests Review</h3>
          {loadingRequests ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading requests...</div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <tr>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">Patient &amp; Blood</th>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">Hospital &amp; City</th>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">Requester</th>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">Urgency</th>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requestsList.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{r.patientName}</div>
                        <div className="font-mono text-brand-600 font-bold">
                          {r.bloodGroup} • {r.unitsRequired} Units
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{r.hospitalName}</div>
                        <div className="text-slate-500 text-[11px]">{r.city}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-800">{r.requester?.name}</div>
                        <div className="text-slate-400 text-[11px] font-mono">{r.contactPhone}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                            r.urgency === 'CRITICAL'
                              ? 'bg-red-50 text-brand-600 border-red-200'
                              : r.urgency === 'URGENT'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-sky-50 text-sky-800 border-sky-200'
                          }`}
                        >
                          {r.urgency}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 font-bold text-slate-800 uppercase text-[10px]">
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Partner Hospitals Directory */}
      {activeTab === 'hospitals' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-6 space-y-5 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-slate-900">Partner Hospitals</h3>
            <button
              type="button"
              onClick={() => setShowAddHospitalModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-500 text-white text-xs font-bold rounded-xl hover:bg-brand-600 shadow-crimson transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register Hospital</span>
            </button>
          </div>

          {loadingHospitals ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading hospitals...</div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <tr>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">Hospital Name</th>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">City &amp; Address</th>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">Phone</th>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px]">Verification</th>
                    <th className="py-3 px-4 font-bold uppercase tracking-wider text-[10px] text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {hospitalsList.map((h) => (
                    <tr key={h.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900">{h.name}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-800">{h.city}</div>
                        <div className="text-slate-400 text-[11px]">{h.address}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 font-mono">{h.phone}</td>
                      <td className="py-3.5 px-4">
                        <span className={`font-semibold ${h.isVerified ? 'text-emerald-600' : 'text-slate-400'}`}>
                          {h.isVerified ? 'Verified ✓' : 'Unverified'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleHospitalVerification(h.id, h.isVerified)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold transition"
                        >
                          {h.isVerified ? 'Unverify' : 'Verify'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Add Hospital Modal */}
          {showAddHospitalModal && (
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
              <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-elevated border border-slate-200 animate-scale-in">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-extrabold text-slate-900">Register New Hospital</h3>
                  <button
                    type="button"
                    onClick={() => setShowAddHospitalModal(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleAddHospitalSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Hospital Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={hospitalForm.name}
                      onChange={(e) => setHospitalForm({ ...hospitalForm, name: e.target.value })}
                      placeholder="e.g. LifeLine Trauma Center"
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={hospitalForm.city}
                      onChange={(e) => setHospitalForm({ ...hospitalForm, city: e.target.value })}
                      placeholder="e.g. Mumbai"
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Full Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={hospitalForm.address}
                      onChange={(e) => setHospitalForm({ ...hospitalForm, address: e.target.value })}
                      placeholder="e.g. Sector 12, Main Road"
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Hospital Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={hospitalForm.phone}
                      onChange={(e) => setHospitalForm({ ...hospitalForm, phone: e.target.value })}
                      placeholder="+91 98000 12345"
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowAddHospitalModal(false)}
                      className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={addingHospital}
                      className="px-5 py-2 bg-brand-500 text-white text-xs font-bold rounded-xl hover:bg-brand-600 shadow-crimson"
                    >
                      {addingHospital ? 'Saving...' : 'Add Hospital'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Audit Logs */}
      {activeTab === 'activities' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-6 animate-fade-in">
          <h3 className="text-base font-extrabold text-slate-900 mb-4">Security &amp; Activity Audit Trail</h3>
          <div className="space-y-3">
            {stats?.recentActivities?.map((act) => (
              <div key={act.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md uppercase tracking-wide text-[10px]">
                    {act.action}
                  </span>
                  <span className="text-slate-400 text-[11px]">{new Date(act.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-slate-800 font-medium">{act.details}</p>
                <div className="text-[10px] text-slate-400 font-mono">
                  Admin: {act.admin?.name || 'Administrator'} • IP: {act.ipAddress || '127.0.0.1'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
