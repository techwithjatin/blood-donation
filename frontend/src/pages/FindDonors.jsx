import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  AlertTriangle,
  Phone,
  Lock,
  Siren,
  BadgeCheck,
  X,
  Droplets,
  HeartHandshake,
  ArrowRight,
} from 'lucide-react';
import api from '../services/api';
import Alert from '../components/common/Alert';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const FindDonors = () => {
  const [searchParams] = useSearchParams();
  const initialBloodGroup = searchParams.get('bloodGroup') || '';

  const [bloodGroup, setBloodGroup] = useState(
    BLOOD_GROUPS.includes(initialBloodGroup.toUpperCase()) ? initialBloodGroup.toUpperCase() : ''
  );
  const [city, setCity] = useState('');
  const [availableOnly, setAvailableOnly] = useState(true);
  const [exactMatch, setExactMatch] = useState(false);

  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [disclaimer, setDisclaimer] = useState('');
  const [selectedDonorForContact, setSelectedDonorForContact] = useState(null);

  const fetchDonors = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (bloodGroup) params.append('bloodGroup', bloodGroup);
      if (city.trim()) params.append('city', city.trim());
      params.append('availableOnly', availableOnly ? 'true' : 'false');
      params.append('exactMatch', exactMatch ? 'true' : 'false');

      const res = await api.get(`/donors?${params.toString()}`);
      if (res.data && res.data.success) {
        setDonors(res.data.donors);
        setDisclaimer(res.data.disclaimer);
      }
    } catch (err) {
      console.error('Failed to load donors:', err);
      setError('Could not retrieve donors at this time. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonors();
  }, [bloodGroup, availableOnly, exactMatch]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDonors();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-7">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-brand-500 mb-1.5">
            <Droplets className="w-3.5 h-3.5" />
            Donor Discovery Directory
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Find Compatible Blood Donors
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
            Search verified voluntary donors by blood group compatibility and city. Contact details remain protected until explicit donor consent.
          </p>
        </div>

        <Link
          to="/emergency-request"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-brand-600 border border-red-200 text-xs font-bold transition shrink-0"
        >
          <Siren className="w-4 h-4" />
          <span>Need Blood Urgently? Post Request</span>
        </Link>
      </div>

      {/* Medical Safety Disclaimer */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 mb-6 text-xs text-amber-950 flex items-start gap-3">
        <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-4 h-4" />
        </span>
        <div className="leading-relaxed pt-0.5">
          <span className="font-bold">Medical Safety Note:</span>{' '}
          {disclaimer ||
            'ABO/Rh compatibility discovery is preliminary only. Certified blood bank cross-matching is strictly required prior to transfusion.'}
        </div>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {/* Search & Filter Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 sm:p-6 mb-8 space-y-5">
        {/* Quick Blood Group Pills */}
        <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-slate-100">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1">
            Quick Filter:
          </span>
          <button
            type="button"
            onClick={() => setBloodGroup('')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
              bloodGroup === ''
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            All
          </button>
          {BLOOD_GROUPS.map((bg) => (
            <button
              key={bg}
              type="button"
              onClick={() => setBloodGroup(bg)}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold border transition ${
                bloodGroup === bg
                  ? 'bg-brand-500 text-white border-brand-500 shadow-crimson'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-red-300 hover:bg-red-50/40'
              }`}
            >
              {bg}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          {/* Blood Group Select */}
          <div>
            <label htmlFor="bloodGroup" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Patient Blood Group
            </label>
            <select
              id="bloodGroup"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            >
              <option value="">All Blood Groups</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          {/* City Input */}
          <div>
            <label htmlFor="city" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              City or Locality
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Mumbai, Delhi, Pune..."
                className="w-full pl-10 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
          </div>

          {/* Filter Toggles */}
          <div className="space-y-2.5 pb-1">
            <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="w-4 h-4 accent-brand-500 rounded border-slate-300"
              />
              <span>Available donors only</span>
            </label>

            <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={exactMatch}
                onChange={(e) => setExactMatch(e.target.checked)}
                className="w-4 h-4 accent-brand-500 rounded border-slate-300"
              />
              <span>Exact blood group only</span>
            </label>
          </div>

          {/* Search Button */}
          <div>
            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm rounded-xl shadow-crimson transition flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <Search className="w-4 h-4" />
              <span>Search Donors</span>
            </button>
          </div>
        </form>
      </div>

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-extrabold text-slate-900">
            Matching Donors
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white font-mono text-xs font-bold tabular-nums">
            {donors.length}
          </span>
        </div>
        {bloodGroup && (
          <span className="text-xs bg-red-50 text-brand-600 font-bold px-3 py-1 rounded-full border border-red-200">
            {exactMatch ? `Exact match: ${bloodGroup}` : `Compatible with ${bloodGroup}`}
          </span>
        )}
      </div>

      {/* Results Grid / States */}
      {loading ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-slate-200 shadow-soft">
          <div className="w-10 h-10 border-[3px] border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-600">Finding compatible donors in network...</p>
        </div>
      ) : donors.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-soft">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1.5">No matching donors found</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
            Try unchecking &ldquo;Available donors only&rdquo; or post an emergency request so nearby compatible donors receive instant alerts.
          </p>
          <Link
            to="/emergency-request"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-500 text-white text-xs font-bold rounded-xl hover:bg-brand-600 shadow-crimson transition"
          >
            <span>Post Emergency Blood Request</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {donors.map((donor) => (
            <div
              key={donor.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-soft hover:shadow-card hover:border-red-200 transition-all duration-200 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center font-mono font-bold text-base text-brand-500 shrink-0 group-hover:bg-brand-500 group-hover:text-white group-hover:border-brand-500 transition-colors">
                      {donor.bloodGroup}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-slate-900 text-sm">{donor.name}</h3>
                        {donor.isVerified && (
                          <BadgeCheck className="w-4 h-4 text-sky-500 shrink-0" title="Verified Identity" />
                        )}
                      </div>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>
                          {donor.city}
                          {donor.state ? `, ${donor.state}` : ''}
                        </span>
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full shrink-0 border ${
                      donor.isAvailable
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-500 border-slate-200'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        donor.isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                      }`}
                    />
                    {donor.isAvailable ? 'Available' : 'Resting'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs p-3 bg-slate-50 rounded-xl border border-slate-100 mb-4">
                  <div>
                    <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                      Donations
                    </span>
                    <span className="font-bold text-slate-800 tabular-nums mt-0.5 block">
                      {donor.totalDonations} completed
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                      Verification
                    </span>
                    <span className="font-semibold text-slate-800 mt-0.5 block">
                      {donor.isVerified ? 'Verified Donor' : 'Registered Member'}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDonorForContact(donor)}
                className="w-full py-2.5 px-3 bg-red-50/80 hover:bg-brand-500 text-brand-600 hover:text-white text-xs font-bold rounded-xl border border-red-200 hover:border-brand-500 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Contact Donor</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Privacy-Safe Contact Modal */}
      {selectedDonorForContact && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-elevated border border-slate-200 animate-scale-in">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-500 flex items-center gap-1.5">
                  <HeartHandshake className="w-3.5 h-3.5" />
                  Privacy & Donor Coordination
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 mt-1">
                  Connect with {selectedDonorForContact.name}{' '}
                  <span className="font-mono text-brand-500">({selectedDonorForContact.bloodGroup})</span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDonorForContact(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl text-xs text-slate-600 space-y-3 mb-6 leading-relaxed">
              <div className="flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong className="text-slate-900">Privacy Protection:</strong> Direct phone numbers are safeguarded to prevent spam and protect voluntary donors.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <Siren className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                <p>
                  <strong className="text-slate-900">How Coordination Works:</strong> Post an{' '}
                  <strong>Emergency Blood Request</strong> so {selectedDonorForContact.name} receives an instant alert with your hospital location. Once they accept, their verified phone number appears directly in your Requester Dashboard.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <Link
                to="/emergency-request"
                className="flex-1 py-2.5 px-4 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-xl text-center shadow-crimson transition flex items-center justify-center gap-1.5"
              >
                <span>Post Emergency Request</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setSelectedDonorForContact(null)}
                className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FindDonors;
