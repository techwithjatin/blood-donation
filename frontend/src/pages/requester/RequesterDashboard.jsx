import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Siren,
  RefreshCw,
  Phone,
  CheckCircle2,
  Users,
  Stethoscope,
  Clock,
  MapPin,
  Calendar,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Alert from '../../components/common/Alert';

const RequesterDashboard = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alertInfo, setAlertInfo] = useState({ type: '', message: '' });
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  const fetchMyRequests = async () => {
    setLoading(true);
    try {
      const res = await api.get('/requests/user/my');
      if (res.data?.requests) {
        setRequests(res.data.requests);
      }
    } catch (err) {
      console.warn('Failed to load my requests:', err);
      setAlertInfo({ type: 'error', message: 'Could not load your blood requests.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRequests();
  }, []);

  const handleUpdateStatus = async (requestId, newStatus) => {
    setUpdatingStatusId(requestId);
    try {
      const res = await api.put(`/requests/${requestId}/status`, { status: newStatus });
      if (res.data?.success) {
        setAlertInfo({
          type: 'success',
          message: `Request status updated to ${newStatus}.`,
        });
        fetchMyRequests();
      }
    } catch (err) {
      setAlertInfo({ type: 'error', message: 'Failed to update request status.' });
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const activeRequests = requests.filter((r) => ['PENDING', 'MATCHED'].includes(r.status));
  const pastRequests = requests.filter((r) => ['FULFILLED', 'CANCELLED'].includes(r.status));
  const matchedCount = activeRequests.filter((r) => r.status === 'MATCHED').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {alertInfo.message && (
        <Alert
          type={alertInfo.type}
          message={alertInfo.message}
          onClose={() => setAlertInfo({ type: '', message: '' })}
        />
      )}

      {/* Header Banner */}
      <div className="bg-white rounded-3xl shadow-card border border-slate-200/90 p-6 sm:p-8 mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200 mb-2.5">
              <Building2 className="w-3.5 h-3.5" />
              <span>Patient / Requester Account</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome, {user?.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span>
                Registered Phone: <strong className="text-slate-800">{user?.phone}</strong> — Track requests and donor responses below.
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/80 px-4 py-2.5 rounded-2xl text-xs">
              <div className="text-center pr-3 border-r border-slate-200">
                <span className="font-extrabold text-lg text-slate-900 tabular-nums block leading-none">
                  {activeRequests.length}
                </span>
                <span className="text-[10px] font-bold uppercase text-slate-400">Active</span>
              </div>
              <div className="text-center pr-3 border-r border-slate-200">
                <span className="font-extrabold text-lg text-emerald-600 tabular-nums block leading-none">
                  {matchedCount}
                </span>
                <span className="text-[10px] font-bold uppercase text-slate-400">Matched</span>
              </div>
              <div className="text-center">
                <span className="font-extrabold text-lg text-slate-500 tabular-nums block leading-none">
                  {pastRequests.length}
                </span>
                <span className="text-[10px] font-bold uppercase text-slate-400">Archived</span>
              </div>
            </div>

            <Link
              to="/emergency-request"
              className="px-5 py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl shadow-crimson transition flex items-center gap-2 active:scale-[0.98]"
            >
              <Siren className="w-4 h-4" />
              <span>Post New Request</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="space-y-10">
        {/* 1. Active Blood Requests */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Active Blood Requests ({activeRequests.length})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Live requests currently seeking donors or awaiting fulfillment
              </p>
            </div>
            <button
              type="button"
              onClick={fetchMyRequests}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-soft hover:bg-slate-50 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>

          {loading ? (
            <div className="p-10 text-center bg-white rounded-2xl border border-slate-200 shadow-soft">
              <div className="w-8 h-8 border-[3px] border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2.5" />
              <p className="text-xs font-medium text-slate-500">Loading your requests...</p>
            </div>
          ) : activeRequests.length === 0 ? (
            <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center shadow-soft">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mx-auto mb-3">
                <Stethoscope className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">No Active Emergency Requests</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto mb-5">
                You currently do not have any pending emergency requests. Need blood urgently?
              </p>
              <Link
                to="/emergency-request"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-500 text-white font-bold text-xs rounded-xl hover:bg-brand-600 shadow-crimson transition"
              >
                <Siren className="w-4 h-4" />
                <span>Create Emergency Request</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {activeRequests.map((reqItem) => {
                const acceptedResponses = reqItem.responses.filter((r) => r.status === 'ACCEPTED');

                return (
                  <div
                    key={reqItem.id}
                    className="bg-white rounded-2xl border border-slate-200 shadow-card p-6 space-y-5"
                  >
                    {/* Header line */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center font-mono font-extrabold text-lg text-brand-500 shrink-0">
                          {reqItem.bloodGroup}
                        </div>
                        <div>
                          <h3 className="font-bold text-base text-slate-900">{reqItem.patientName}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Required: <strong className="text-slate-800 tabular-nums">{reqItem.unitsRequired} unit(s)</strong> • Hospital:{' '}
                            <strong className="text-slate-800">
                              {reqItem.hospitalName} ({reqItem.city})
                            </strong>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border ${
                            reqItem.urgency === 'CRITICAL'
                              ? 'bg-red-50 text-brand-600 border-red-200'
                              : reqItem.urgency === 'URGENT'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-sky-50 text-sky-800 border-sky-200'
                          }`}
                        >
                          {reqItem.urgency}
                        </span>

                        <span
                          className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border ${
                            reqItem.status === 'MATCHED'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {reqItem.status}
                        </span>
                      </div>
                    </div>

                    {/* Hospital & Location Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100 text-slate-600">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                            Hospital Address
                          </span>
                          <span className="font-semibold text-slate-800">
                            {reqItem.hospitalAddress || 'Not specified'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Calendar className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                            Target Date
                          </span>
                          <span className="font-semibold text-slate-800">
                            {new Date(reqItem.requiredDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Phone className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                            Contact Provided
                          </span>
                          <span className="font-semibold text-slate-800 font-mono">{reqItem.contactPhone}</span>
                        </div>
                      </div>
                    </div>

                    {/* Donors who Accepted this Request */}
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2.5 flex items-center gap-2">
                        <Users className="w-4 h-4 text-emerald-600" />
                        <span>Matched &amp; Responded Donors ({acceptedResponses.length})</span>
                      </h4>

                      {acceptedResponses.length === 0 ? (
                        <div className="p-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-xs text-slate-500 flex items-center gap-2.5">
                          <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                          <span>
                            Waiting for nearby donors to accept this request. Compatible available donors have already received in-app emergency alerts.
                          </span>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          {acceptedResponses.map((resp) => (
                            <div
                              key={resp.id}
                              className="p-4 bg-emerald-50/50 border border-emerald-200 rounded-2xl text-xs space-y-2.5"
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-slate-900 text-sm">{resp.donor.name}</span>
                                  <span className="px-2 py-0.5 rounded-md font-mono text-[11px] font-bold bg-red-50 text-brand-600 border border-red-200">
                                    {resp.donor.bloodGroup}
                                  </span>
                                </div>
                                <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[10px] uppercase">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Accepted
                                </span>
                              </div>

                              {resp.message && (
                                <p className="text-slate-600 italic text-[11px] bg-white p-2.5 rounded-xl border border-emerald-100">
                                  &ldquo;{resp.message}&rdquo;
                                </p>
                              )}

                              <div className="flex items-center justify-between pt-2 border-t border-emerald-100">
                                <span className="text-slate-500 text-[11px] font-medium">Donor Contact:</span>
                                {resp.donorConsentToShareContact ? (
                                  <a
                                    href={`tel:${resp.donor.phone}`}
                                    className="font-mono font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 px-2.5 py-1 rounded-lg transition inline-flex items-center gap-1.5"
                                  >
                                    <Phone className="w-3 h-3" />
                                    <span>{resp.donor.phone}</span>
                                  </a>
                                ) : (
                                  <span className="text-slate-500 italic">Protected (Pending Consent)</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Actions: Mark as Fulfilled or Cancel */}
                    <div className="flex flex-wrap items-center justify-between pt-3 border-t border-slate-100 gap-2">
                      <span className="text-[11px] text-slate-400">
                        Submitted on {new Date(reqItem.createdAt).toLocaleDateString()}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(reqItem.id, 'FULFILLED')}
                          disabled={updatingStatusId === reqItem.id}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-soft transition"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark as Fulfilled</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(reqItem.id, 'CANCELLED')}
                          disabled={updatingStatusId === reqItem.id}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel Request</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 2. Past / Fulfilled Requests Archive */}
        {pastRequests.length > 0 && (
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 mb-3">
              Past Requests Archive ({pastRequests.length})
            </h2>
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden divide-y divide-slate-100 text-xs shadow-soft">
              {pastRequests.map((reqItem) => (
                <div
                  key={reqItem.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 hover:bg-slate-50/70 transition"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{reqItem.patientName}</span>
                      <span className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-red-50 text-brand-600 border border-red-100">
                        {reqItem.bloodGroup}
                      </span>
                      <span className="text-slate-500">({reqItem.unitsRequired} units)</span>
                    </div>
                    <p className="text-slate-500 mt-0.5">
                      {reqItem.hospitalName} • Updated on {new Date(reqItem.updatedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full self-start sm:self-auto border ${
                      reqItem.status === 'FULFILLED'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {reqItem.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RequesterDashboard;
