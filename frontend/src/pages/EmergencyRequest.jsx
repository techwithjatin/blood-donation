import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Siren,
  CheckCircle2,
  Building2,
  MapPin,
  Phone,
  Calendar,
  Droplets,
  User,
  FileText,
  BellRing,
  ShieldCheck,
  ArrowRight,
  LogIn,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Alert from '../components/common/Alert';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const URGENCY_LEVELS = [
  {
    value: 'CRITICAL',
    title: 'Critical',
    subtitle: 'Immediate / Next few hours',
    dot: 'bg-brand-500',
    activeStyle: 'border-brand-500 bg-red-50/80 text-brand-600 ring-2 ring-brand-500/15',
  },
  {
    value: 'URGENT',
    title: 'Urgent',
    subtitle: 'Within 24 hours',
    dot: 'bg-amber-500',
    activeStyle: 'border-amber-500 bg-amber-50/80 text-amber-800 ring-2 ring-amber-500/15',
  },
  {
    value: 'NORMAL',
    title: 'Standard',
    subtitle: 'Scheduled / 2–3 days',
    dot: 'bg-sky-500',
    activeStyle: 'border-sky-500 bg-sky-50/80 text-sky-800 ring-2 ring-sky-500/15',
  },
];

const EmergencyRequest = () => {
  const { isAuthenticated, user } = useAuth();

  const [formData, setFormData] = useState({
    patientName: '',
    bloodGroup: 'O+',
    unitsRequired: 1,
    hospitalName: '',
    hospitalAddress: '',
    city: '',
    contactPhone: user?.phone || '',
    requiredDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    urgency: 'CRITICAL',
    notes: '',
  });

  const [verifiedHospitals, setVerifiedHospitals] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState(null);

  useEffect(() => {
    api
      .get('/admin/hospitals')
      .then((res) => {
        if (res.data?.hospitals) {
          setVerifiedHospitals(res.data.hospitals);
        }
      })
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleHospitalSelect = (e) => {
    const selectedName = e.target.value;
    if (!selectedName) return;

    const matched = verifiedHospitals.find((h) => h.name === selectedName);
    if (matched) {
      setFormData((prev) => ({
        ...prev,
        hospitalName: matched.name,
        hospitalAddress: matched.address,
        city: matched.city,
      }));
    } else {
      setFormData((prev) => ({ ...prev, hospitalName: selectedName }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isAuthenticated) {
      setError('Please log in or register before submitting an emergency request.');
      return;
    }

    if (!formData.patientName.trim()) {
      setError('Patient name is required.');
      return;
    }

    if (!formData.hospitalName.trim()) {
      setError('Hospital name is required.');
      return;
    }

    if (!formData.city.trim()) {
      setError('City is required.');
      return;
    }

    if (!formData.contactPhone.trim()) {
      setError('A valid contact phone number is required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/requests', {
        ...formData,
        unitsRequired: Number(formData.unitsRequired),
      });

      if (res.data && res.data.success) {
        setSuccessData(res.data.request);
      }
    } catch (err) {
      console.error('Failed to submit emergency request:', err);
      setError(err.response?.data?.message || 'Failed to submit request. Please verify details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] px-3 py-1 bg-red-50 border border-red-200 text-brand-500 rounded-full mb-3">
          <Siren className="w-3.5 h-3.5" />
          Emergency Assistance
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Create Emergency Blood Request
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
          Submit immediate patient transfusion requirements. Compatible available donors in your city will be alerted automatically.
        </p>
      </div>

      {/* Unauthenticated Notice */}
      {!isAuthenticated && (
        <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-4 mb-6 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-soft">
          <div>
            <strong>Sign in required:</strong> You must be signed in to post and track emergency blood requests.
          </div>
          <Link
            to="/login"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-brand-500 text-white font-bold rounded-xl text-xs hover:bg-brand-600 shadow-crimson transition shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Log In Now</span>
          </Link>
        </div>
      )}

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {successData ? (
        <div className="bg-white rounded-3xl border border-emerald-200 p-8 sm:p-12 shadow-card text-center max-w-2xl mx-auto animate-scale-in">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 mb-2">
            Emergency Blood Request Broadcasted!
          </h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto mb-7 leading-relaxed">
            Your request for{' '}
            <strong className="text-brand-600 font-mono">
              {successData.unitsRequired} unit(s) of {successData.bloodGroup}
            </strong>{' '}
            for <strong className="text-slate-900">{successData.patientName}</strong> at{' '}
            <strong className="text-slate-900">
              {successData.hospitalName} ({successData.city})
            </strong>{' '}
            has been registered. Compatible available donors have received high-priority notifications.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Link
              to="/requester/dashboard"
              className="px-6 py-3 bg-brand-500 text-white font-bold text-xs rounded-xl hover:bg-brand-600 shadow-crimson transition inline-flex items-center justify-center gap-2"
            >
              <span>Track Request in Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => {
                setSuccessData(null);
                setFormData((prev) => ({ ...prev, patientName: '', notes: '' }));
              }}
              className="px-6 py-3 bg-slate-100 text-slate-700 font-semibold text-xs rounded-xl hover:bg-slate-200 transition"
            >
              Submit Another Request
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 cols: Form Card */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Urgency Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Emergency Priority *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {URGENCY_LEVELS.map((level) => {
                    const active = formData.urgency === level.value;
                    return (
                      <button
                        key={level.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, urgency: level.value })}
                        className={`p-3.5 rounded-xl border text-left transition-all duration-150 ${
                          active
                            ? level.activeStyle
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${level.dot}`} />
                          <span className="text-xs font-extrabold uppercase tracking-wide">{level.title}</span>
                        </div>
                        <span className="block text-[11px] opacity-80 mt-1">{level.subtitle}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Patient & Blood Group */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="patientName" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Patient Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="patientName"
                      name="patientName"
                      type="text"
                      required
                      value={formData.patientName}
                      onChange={handleChange}
                      placeholder="e.g. Ramesh Chandra"
                      className="block w-full pl-10 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="bloodGroup" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Blood Group *
                  </label>
                  <select
                    id="bloodGroup"
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                    className="block w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm font-mono font-bold text-brand-500 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  >
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Units & Required Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="unitsRequired" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Units Required (Bags) *
                  </label>
                  <div className="relative">
                    <Droplets className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="unitsRequired"
                      name="unitsRequired"
                      type="number"
                      min="1"
                      max="20"
                      required
                      value={formData.unitsRequired}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="requiredDate" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Required Date *
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="requiredDate"
                      name="requiredDate"
                      type="date"
                      required
                      value={formData.requiredDate}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>
                </div>
              </div>

              {/* Hospital & Location Block */}
              <div className="p-4 sm:p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-brand-500" />
                    Hospital & Location
                  </span>
                  {verifiedHospitals.length > 0 && (
                    <span className="text-[11px] text-slate-500 font-medium">
                      Quick-pick verified partner hospitals
                    </span>
                  )}
                </div>

                {verifiedHospitals.length > 0 && (
                  <select
                    onChange={handleHospitalSelect}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  >
                    <option value="">-- Choose from verified hospital list (optional) --</option>
                    {verifiedHospitals.map((h) => (
                      <option key={h.id} value={h.name}>
                        {h.name} ({h.city})
                      </option>
                    ))}
                  </select>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="hospitalName" className="block text-xs font-semibold text-slate-700 mb-1">
                      Hospital Name *
                    </label>
                    <input
                      id="hospitalName"
                      name="hospitalName"
                      type="text"
                      required
                      value={formData.hospitalName}
                      onChange={handleChange}
                      placeholder="e.g. Apollo Hospital, City Care..."
                      className="block w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="city" className="block text-xs font-semibold text-slate-700 mb-1">
                      City *
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="city"
                        name="city"
                        type="text"
                        required
                        value={formData.city}
                        onChange={handleChange}
                        placeholder="e.g. Mumbai, New Delhi..."
                        className="block w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="hospitalAddress" className="block text-xs font-semibold text-slate-700 mb-1">
                    Hospital Address / Ward / Room No.
                  </label>
                  <input
                    id="hospitalAddress"
                    name="hospitalAddress"
                    type="text"
                    value={formData.hospitalAddress}
                    onChange={handleChange}
                    placeholder="e.g. ICU Wing B, 3rd Floor, SV Road"
                    className="block w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>
              </div>

              {/* Contact Phone & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contactPhone" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Emergency Contact Phone *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="contactPhone"
                      name="contactPhone"
                      type="tel"
                      required
                      value={formData.contactPhone}
                      onChange={handleChange}
                      placeholder="+91 98765 43210"
                      className="block w-full pl-10 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>
                  <span className="text-[11px] text-slate-500 mt-1.5 block">
                    Accepting donors coordinate directly via this number.
                  </span>
                </div>

                <div>
                  <label htmlFor="notes" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Clinical Notes / Reason (Optional)
                  </label>
                  <div className="relative">
                    <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                    <textarea
                      id="notes"
                      name="notes"
                      rows="2"
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder="e.g. Emergency surgery, platelet requirement..."
                      className="block w-full pl-10 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 rounded-xl font-bold text-white bg-brand-500 hover:bg-brand-600 shadow-crimson transition disabled:opacity-50 text-sm flex items-center justify-center gap-2 active:scale-[0.99]"
              >
                <Siren className="w-4 h-4" />
                <span>{submitting ? 'Broadcasting Emergency Request...' : 'Broadcast Emergency Blood Request'}</span>
              </button>
            </form>
          </div>

          {/* Right 4 cols: Live Summary & Protocol Sidebar */}
          <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-elevated">
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-red-300 block">
                    Dispatch Preview
                  </span>
                  <h2 className="text-base font-bold text-white mt-0.5">Request Summary</h2>
                </div>
                <span className="w-11 h-11 rounded-xl bg-brand-500 text-white font-mono font-bold text-base flex items-center justify-center shadow-crimson">
                  {formData.bloodGroup}
                </span>
              </div>

              <div className="py-4 space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Priority</span>
                  <span className="font-bold text-red-300 uppercase">{formData.urgency}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Units Needed</span>
                  <span className="font-bold text-white tabular-nums">{formData.unitsRequired || 1} Bag(s)</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-400 shrink-0">Hospital</span>
                  <span className="font-semibold text-white text-right truncate">
                    {formData.hospitalName || 'Not entered yet'}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-400 shrink-0">City</span>
                  <span className="font-semibold text-white text-right truncate">
                    {formData.city || 'Not entered yet'}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-2.5 text-[11px] text-slate-300">
                <div className="flex items-start gap-2">
                  <BellRing className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>Compatible available donors in the selected city are notified immediately.</span>
                </div>
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Track donor acceptances and revealed contact info in your Requester Dashboard.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmergencyRequest;
