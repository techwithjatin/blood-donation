import React, { useState, useEffect } from 'react';
import {
  BadgeCheck,
  MapPin,
  Phone,
  RefreshCw,
  Building2,
  FileText,
  CheckCircle2,
  Plus,
  Heart,
  Pencil,
  Calendar,
  Sparkles,
  X,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Alert from '../../components/common/Alert';

const DonorDashboard = () => {
  const { user, updateUser } = useAuth();

  const [isAvailable, setIsAvailable] = useState(user?.donorProfile?.isAvailable ?? true);
  const [togglingAvailability, setTogglingAvailability] = useState(false);

  const [requests, setRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(true);

  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const [alertInfo, setAlertInfo] = useState({ type: '', message: '' });

  // Response Modal State
  const [selectedRequestForResponse, setSelectedRequestForResponse] = useState(null);
  const [responseStatus, setResponseStatus] = useState('ACCEPTED');
  const [consentContact, setConsentContact] = useState(true);
  const [responseMsg, setResponseMsg] = useState('');
  const [submittingResponse, setSubmittingResponse] = useState(false);

  // Log Donation Modal State
  const [showLogDonationModal, setShowLogDonationModal] = useState(false);
  const [donationForm, setDonationForm] = useState({
    hospitalName: '',
    units: 1,
    donationDate: new Date().toISOString().split('T')[0],
  });
  const [loggingDonation, setLoggingDonation] = useState(false);

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    phone: user?.phone || '',
    city: user?.donorProfile?.city || '',
    address: user?.donorProfile?.address || '',
    medicalNotes: user?.donorProfile?.medicalNotes || '',
  });
  const [updatingProfile, setUpdatingProfile] = useState(false);

  const loadRequests = async () => {
    setLoadingRequests(true);
    try {
      const res = await api.get('/donors/requests');
      if (res.data?.requests) {
        setRequests(res.data.requests);
      }
    } catch (err) {
      console.warn('Failed to load incoming requests:', err);
    } finally {
      setLoadingRequests(false);
    }
  };

  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await api.get('/donors/history');
      if (res.data?.donations) {
        setHistory(res.data.donations);
      }
    } catch (err) {
      console.warn('Failed to load donation history:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadRequests();
    loadHistory();
  }, []);

  const handleToggleAvailability = async () => {
    setTogglingAvailability(true);
    setAlertInfo({ type: '', message: '' });
    try {
      const newStatus = !isAvailable;
      const res = await api.put('/donors/availability', { isAvailable: newStatus });
      if (res.data && res.data.success) {
        setIsAvailable(res.data.isAvailable);
        if (user?.donorProfile) {
          updateUser({
            ...user,
            donorProfile: { ...user.donorProfile, isAvailable: res.data.isAvailable },
          });
        }
        setAlertInfo({
          type: 'success',
          message: `Your status is now ${res.data.isAvailable ? 'AVAILABLE for emergency calls' : 'UNAVAILABLE / Resting'}.`,
        });
      }
    } catch (err) {
      setAlertInfo({ type: 'error', message: 'Failed to update availability status.' });
    } finally {
      setTogglingAvailability(false);
    }
  };

  const handleSubmitResponse = async (e) => {
    e.preventDefault();
    if (!selectedRequestForResponse) return;

    setSubmittingResponse(true);
    try {
      const res = await api.post('/donors/respond', {
        requestId: selectedRequestForResponse.id,
        status: responseStatus,
        donorConsentToShareContact: consentContact,
        message: responseMsg.trim() || undefined,
      });

      if (res.data && res.data.success) {
        setAlertInfo({
          type: 'success',
          message: `You successfully ${responseStatus.toLowerCase()} the request for ${selectedRequestForResponse.patientName}.`,
        });
        setSelectedRequestForResponse(null);
        setResponseMsg('');
        loadRequests();
      }
    } catch (err) {
      setAlertInfo({
        type: 'error',
        message: err.response?.data?.message || 'Failed to submit response.',
      });
    } finally {
      setSubmittingResponse(false);
    }
  };

  const handleLogDonationSubmit = async (e) => {
    e.preventDefault();
    if (!donationForm.hospitalName.trim()) return;

    setLoggingDonation(true);
    try {
      const res = await api.post('/donors/history', donationForm);
      if (res.data && res.data.success) {
        setAlertInfo({ type: 'success', message: 'Donation logged successfully! Total count updated.' });
        setShowLogDonationModal(false);
        setDonationForm({ hospitalName: '', units: 1, donationDate: new Date().toISOString().split('T')[0] });
        loadHistory();
        if (user?.donorProfile) {
          updateUser({
            ...user,
            donorProfile: {
              ...user.donorProfile,
              totalDonations: (user.donorProfile.totalDonations || 0) + Number(donationForm.units),
            },
          });
        }
      }
    } catch (err) {
      setAlertInfo({ type: 'error', message: 'Failed to log donation record.' });
    } finally {
      setLoggingDonation(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setUpdatingProfile(true);
    try {
      const res = await api.put('/auth/profile', profileForm);
      if (res.data && res.data.success) {
        updateUser(res.data.user);
        setIsEditingProfile(false);
        setAlertInfo({ type: 'success', message: 'Donor profile updated successfully.' });
      }
    } catch (err) {
      setAlertInfo({ type: 'error', message: 'Failed to update profile.' });
    } finally {
      setUpdatingProfile(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {alertInfo.message && (
        <Alert
          type={alertInfo.type}
          message={alertInfo.message}
          onClose={() => setAlertInfo({ type: '', message: '' })}
        />
      )}

      {/* Donor Identity & Availability Header Card */}
      <div className="bg-white rounded-3xl shadow-card border border-slate-200/90 p-6 sm:p-8 mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-red-50 border-2 border-red-200 flex flex-col items-center justify-center shrink-0 shadow-soft">
              <span className="font-mono font-extrabold text-2xl text-brand-500 leading-none">
                {user?.donorProfile?.bloodGroup || '—'}
              </span>
              <span className="text-[9px] font-bold uppercase tracking-wider text-brand-400 mt-1">
                Group
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{user?.name}</h1>
                {user?.isVerified && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200">
                    <BadgeCheck className="w-3.5 h-3.5" />
                    Verified Donor
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-500 mt-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {user?.donorProfile?.city || 'City not set'}
                  {user?.donorProfile?.address ? ` (${user.donorProfile.address})` : ''}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {user?.phone}
                </span>
              </div>
            </div>
          </div>

          {/* Metrics & Live Availability Switch */}
          <div className="flex flex-wrap items-center gap-5 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
            <div className="flex items-center gap-3 pr-5 border-r border-slate-200">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-brand-500 flex items-center justify-center">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <span className="text-2xl font-extrabold text-slate-900 tabular-nums leading-none block">
                  {user?.donorProfile?.totalDonations ?? 0}
                </span>
                <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-1">
                  Units Donated
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div>
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                    }`}
                  />
                  {isAvailable ? 'Available Now' : 'Resting / Busy'}
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  {isAvailable ? 'Receiving emergency alerts' : 'Alerts paused'}
                </span>
              </div>

              <button
                type="button"
                onClick={handleToggleAvailability}
                disabled={togglingAvailability}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 ${
                  isAvailable ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
                role="switch"
                aria-checked={isAvailable}
                aria-label="Toggle availability status"
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition duration-200 ease-in-out ${
                    isAvailable ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Profile Edit Toggle Strip */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Blood group <strong className="font-mono text-brand-600 font-bold">{user?.donorProfile?.bloodGroup}</strong> (locked for medical safety)
          </span>
          <button
            type="button"
            onClick={() => setIsEditingProfile(!isEditingProfile)}
            className="inline-flex items-center gap-1.5 text-brand-500 hover:text-brand-600 font-bold hover:underline"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{isEditingProfile ? 'Cancel Edit' : 'Edit Contact & Location'}</span>
          </button>
        </div>

        {/* Inline Profile Edit Form */}
        {isEditingProfile && (
          <form
            onSubmit={handleProfileUpdate}
            className="mt-4 p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4 animate-fade-in-up"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={profileForm.city}
                  onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                  className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Locality / Address
                </label>
                <input
                  type="text"
                  value={profileForm.address}
                  onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                  className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                Medical Notes (Allergies, Hemoglobin, etc.)
              </label>
              <input
                type="text"
                value={profileForm.medicalNotes}
                onChange={(e) => setProfileForm({ ...profileForm, medicalNotes: e.target.value })}
                className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="px-4 py-2 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updatingProfile}
                className="px-5 py-2 bg-brand-500 text-white rounded-xl text-xs font-bold hover:bg-brand-600 shadow-crimson"
              >
                {updatingProfile ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left 2 Cols: Incoming Emergency Requests */}
        <div className="lg:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">Incoming Blood Requests</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Urgent requests compatible with your{' '}
                <span className="font-mono font-bold text-brand-500">{user?.donorProfile?.bloodGroup}</span> blood group
              </p>
            </div>
            <button
              type="button"
              onClick={loadRequests}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-soft hover:bg-slate-50 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>

          {loadingRequests ? (
            <div className="p-10 text-center bg-white rounded-2xl border border-slate-200 shadow-soft">
              <div className="w-8 h-8 border-[3px] border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2.5" />
              <p className="text-xs font-medium text-slate-500">Checking matching requests...</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center shadow-soft">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">No Urgent Requests Pending</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                No active hospital emergencies currently match your blood group in your area. Keep your availability active!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((reqItem) => {
                const urgencyBorder =
                  reqItem.urgency === 'CRITICAL'
                    ? 'border-l-4 border-l-brand-500'
                    : reqItem.urgency === 'URGENT'
                    ? 'border-l-4 border-l-amber-500'
                    : 'border-l-4 border-l-sky-500';

                return (
                  <div
                    key={reqItem.id}
                    className={`bg-white rounded-2xl border border-slate-200 ${urgencyBorder} p-5 shadow-soft hover:shadow-card transition-all`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 mb-3.5">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 text-brand-500 font-mono font-bold text-sm flex items-center justify-center shrink-0">
                          {reqItem.bloodGroup}
                        </span>
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm">{reqItem.patientName}</h3>
                          <p className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2">
                            <span>
                              Needs <strong className="text-slate-800 tabular-nums">{reqItem.unitsRequired} unit(s)</strong>
                            </span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              By {new Date(reqItem.requiredDate).toLocaleDateString()}
                            </span>
                          </p>
                        </div>
                      </div>

                      <span
                        className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full self-start sm:self-auto border ${
                          reqItem.urgency === 'CRITICAL'
                            ? 'bg-red-50 text-brand-600 border-red-200'
                            : reqItem.urgency === 'URGENT'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-sky-50 text-sky-800 border-sky-200'
                        }`}
                      >
                        {reqItem.urgency}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-xs space-y-1.5 mb-4 text-slate-600">
                      <p className="flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>
                          <strong className="text-slate-800">Hospital:</strong> {reqItem.hospitalName} ({reqItem.city})
                        </span>
                      </p>
                      {reqItem.hospitalAddress && (
                        <p className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>
                            <strong className="text-slate-800">Location:</strong> {reqItem.hospitalAddress}
                          </span>
                        </p>
                      )}
                      {reqItem.notes && (
                        <p className="flex items-start gap-2">
                          <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-slate-800">Notes:</strong> {reqItem.notes}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      {reqItem.myResponse ? (
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-slate-500">You responded:</span>
                          <span
                            className={`px-2 py-0.5 rounded-md font-bold uppercase text-[11px] ${
                              reqItem.myResponse.status === 'ACCEPTED'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {reqItem.myResponse.status}
                          </span>
                          {reqItem.myResponse.donorConsentToShareContact && (
                            <span className="text-emerald-700 text-[11px] font-medium">(Phone shared)</span>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2.5 w-full sm:w-auto">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedRequestForResponse(reqItem);
                              setResponseStatus('ACCEPTED');
                            }}
                            className="flex-1 sm:flex-initial px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-xl shadow-crimson transition active:scale-[0.98]"
                          >
                            Accept &amp; Share Contact
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedRequestForResponse(reqItem);
                              setResponseStatus('REJECTED');
                            }}
                            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Col: Donation History Timeline */}
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900">Donation History</h2>
            <button
              type="button"
              onClick={() => setShowLogDonationModal(true)}
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-500 hover:text-brand-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl border border-red-200/70 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Donation</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-soft">
            {loadingHistory ? (
              <p className="text-xs text-slate-400 text-center py-6">Loading history...</p>
            ) : history.length === 0 ? (
              <div className="text-center py-8">
                <Heart className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs text-slate-500 mb-3">No past donations recorded yet.</p>
                <button
                  type="button"
                  onClick={() => setShowLogDonationModal(true)}
                  className="px-4 py-2 bg-red-50 text-brand-600 font-bold text-xs rounded-xl hover:bg-red-100 border border-red-200 transition"
                >
                  Log Your Recent Donation
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((don) => (
                  <div
                    key={don.id}
                    className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl text-xs space-y-1.5 hover:border-slate-200 transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-800">{don.hospitalName}</span>
                      <span className="font-mono font-bold text-brand-600 bg-red-50 px-2 py-0.5 rounded-md border border-red-100 tabular-nums shrink-0">
                        {don.units} Unit(s)
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-500 text-[11px]">
                      <span>{new Date(don.donationDate).toLocaleDateString()}</span>
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Completed
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Accept / Decline Modal */}
      {selectedRequestForResponse && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-elevated border border-slate-200 animate-scale-in">
            <div className="flex items-start justify-between gap-3 mb-2">
              <h3 className="text-lg font-extrabold text-slate-900">
                {responseStatus === 'ACCEPTED' ? 'Accept Emergency Request' : 'Decline Request'}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedRequestForResponse(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              Patient: <strong className="text-slate-900">{selectedRequestForResponse.patientName}</strong> at{' '}
              {selectedRequestForResponse.hospitalName}
            </p>

            <form onSubmit={handleSubmitResponse} className="space-y-4">
              {responseStatus === 'ACCEPTED' && (
                <div className="p-3.5 bg-red-50/80 rounded-2xl border border-red-200">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentContact}
                      onChange={(e) => setConsentContact(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-brand-500 rounded border-slate-300"
                    />
                    <span className="text-xs text-slate-800 leading-relaxed">
                      <strong>Consent to share contact:</strong> I consent to sharing my phone number (
                      <strong className="font-mono">{user?.phone}</strong>) with the patient&apos;s family for coordination.
                    </span>
                  </label>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Message for Family / Hospital (Optional)
                </label>
                <textarea
                  rows="2"
                  value={responseMsg}
                  onChange={(e) => setResponseMsg(e.target.value)}
                  placeholder="e.g. I am in Mumbai and can reach the hospital by 4 PM."
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedRequestForResponse(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingResponse}
                  className="px-5 py-2 bg-brand-500 text-white text-xs font-bold rounded-xl hover:bg-brand-600 shadow-crimson transition"
                >
                  {submittingResponse ? 'Submitting...' : 'Confirm Response'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Donation Modal */}
      {showLogDonationModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-elevated border border-slate-200 animate-scale-in">
            <div className="flex items-start justify-between gap-3 mb-1">
              <h3 className="text-lg font-extrabold text-slate-900">Log Completed Donation</h3>
              <button
                type="button"
                onClick={() => setShowLogDonationModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Add past donation records to your official donor profile.
            </p>

            <form onSubmit={handleLogDonationSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Hospital / Blood Bank *</label>
                <input
                  type="text"
                  required
                  value={donationForm.hospitalName}
                  onChange={(e) => setDonationForm({ ...donationForm, hospitalName: e.target.value })}
                  placeholder="e.g. City Care Hospital Blood Bank"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Units (Bags)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={donationForm.units}
                    onChange={(e) => setDonationForm({ ...donationForm, units: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Donation Date</label>
                  <input
                    type="date"
                    value={donationForm.donationDate}
                    onChange={(e) => setDonationForm({ ...donationForm, donationDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowLogDonationModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loggingDonation}
                  className="px-5 py-2 bg-brand-500 text-white text-xs font-bold rounded-xl hover:bg-brand-600 shadow-crimson"
                >
                  {loggingDonation ? 'Logging...' : 'Save Donation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DonorDashboard;
