import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Siren,
  Droplets,
  LayoutDashboard,
  Users,
  Building2,
  Clock,
  Activity,
  ShieldCheck,
  BellRing,
  PhoneCall,
  AlertTriangle,
  Check,
  ArrowRight,
  HeartPulse,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const COMPATIBILITY_CHART = [
  { recipient: 'O-', canReceive: ['O-'], canDonateTo: ['All Blood Types (Universal Donor)'], tag: 'Universal Donor' },
  { recipient: 'O+', canReceive: ['O+', 'O-'], canDonateTo: ['O+', 'A+', 'B+', 'AB+'], tag: 'High Demand' },
  { recipient: 'A-', canReceive: ['A-', 'O-'], canDonateTo: ['A-', 'A+', 'AB-', 'AB+'], tag: 'Rare' },
  { recipient: 'A+', canReceive: ['A+', 'A-', 'O+', 'O-'], canDonateTo: ['A+', 'AB+'], tag: 'Common' },
  { recipient: 'B-', canReceive: ['B-', 'O-'], canDonateTo: ['B-', 'B+', 'AB-', 'AB+'], tag: 'Rare' },
  { recipient: 'B+', canReceive: ['B+', 'B-', 'O+', 'O-'], canDonateTo: ['B+', 'AB+'], tag: 'Common' },
  { recipient: 'AB-', canReceive: ['AB-', 'A-', 'B-', 'O-'], canDonateTo: ['AB-', 'AB+'], tag: 'Very Rare' },
  { recipient: 'AB+', canReceive: ['All Blood Types (Universal Recipient)'], canDonateTo: ['AB+ only'], tag: 'Universal Recipient' },
];

const QUICK_BLOOD_GROUPS = ['O-', 'O+', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

const Home = () => {
  const { isAuthenticated, user, getRoleDashboardRoute } = useAuth();
  const [selectedQuickGroup, setSelectedQuickGroup] = useState('O-');
  const [stats, setStats] = useState({
    totalDonors: '7+',
    activeRequests: '3+',
    hospitals: '4+',
    matchTime: '< 2 hrs',
  });

  useEffect(() => {
    api
      .get('/donors')
      .then((res) => {
        if (res.data?.count) {
          setStats((prev) => ({ ...prev, totalDonors: `${res.data.count}+` }));
        }
      })
      .catch(() => {});
  }, []);

  const selectedChartRow =
    COMPATIBILITY_CHART.find((item) => item.recipient === selectedQuickGroup) || COMPATIBILITY_CHART[0];

  return (
    <div className="bg-[#F8FAFC] animate-fade-in">
      {/* 1. Asymmetric Split Hero Section */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200/80">
        <div className="absolute inset-0 bg-clinical-grid opacity-70 pointer-events-none" />
        <div
          className="absolute -top-28 -right-28 w-[460px] h-[460px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(214,40,40,0.09) 0%, rgba(214,40,40,0) 70%)' }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Column */}
            <div className="lg:col-span-7 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] px-3.5 py-1.5 bg-red-50 text-brand-500 border border-red-200/80 rounded-full mb-6 shadow-soft">
                <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
                <span>Emergency Blood Coordination Platform</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-slate-900 tracking-tight leading-[1.08]">
                Donate Blood,{' '}
                <span className="text-brand-500 relative inline-block">
                  Save Lives.
                  <svg
                    className="absolute -bottom-1.5 left-0 w-full h-2.5 text-red-200"
                    viewBox="0 0 200 10"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path d="M2 7 Q 100 1 198 6" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
                  </svg>
                </span>
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Every two seconds, someone needs blood. Connect directly with eligible, verified donors in your city
                during critical hospital emergencies — fast, transparent, and consent-protected.
              </p>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-col sm:flex-row justify-center lg:justify-start items-stretch sm:items-center gap-3">
                <Link
                  to="/find-donors"
                  className="px-6 py-3.5 rounded-xl text-sm font-bold text-white bg-brand-500 hover:bg-brand-600 shadow-crimson transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <Search className="w-4 h-4" />
                  <span>Find Donors Now</span>
                </Link>

                <Link
                  to="/emergency-request"
                  className="px-6 py-3.5 rounded-xl text-sm font-bold text-brand-500 bg-red-50/70 hover:bg-red-100/80 border border-red-200 transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <Siren className="w-4 h-4" />
                  <span>Post Emergency Request</span>
                </Link>

                {!isAuthenticated ? (
                  <Link
                    to="/register"
                    className="px-6 py-3.5 rounded-xl text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 transition-all duration-200 flex items-center justify-center gap-2 shadow-soft"
                  >
                    <Droplets className="w-4 h-4 text-brand-500" />
                    <span>Become a Donor</span>
                  </Link>
                ) : (
                  <Link
                    to={getRoleDashboardRoute(user?.role)}
                    className="px-6 py-3.5 rounded-xl text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 transition-all duration-200 flex items-center justify-center gap-2 shadow-soft"
                  >
                    <LayoutDashboard className="w-4 h-4 text-slate-600" />
                    <span>Go to My Dashboard</span>
                  </Link>
                )}
              </div>

              {/* Trust Strip */}
              <div className="mt-8 pt-6 border-t border-slate-200/80 flex flex-wrap justify-center lg:justify-start items-center gap-x-6 gap-y-2 text-xs text-slate-500 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Verified Donor Profiles
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-brand-500" />
                  Contact Shared Only With Consent
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <HeartPulse className="w-4 h-4 text-brand-500" />
                  Real-Time Emergency Alerts
                </span>
              </div>
            </div>

            {/* Right Interactive Quick Compatibility Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-card p-6 sm:p-7 relative">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-500 block">
                      Instant Match Preview
                    </span>
                    <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                      Select Needed Blood Group
                    </h2>
                  </div>
                  <span className="w-10 h-10 rounded-xl bg-red-50 text-brand-500 flex items-center justify-center">
                    <Droplets className="w-5 h-5" />
                  </span>
                </div>

                {/* Blood Type Selector Grid */}
                <div className="grid grid-cols-4 gap-2 mb-5">
                  {QUICK_BLOOD_GROUPS.map((bg) => {
                    const active = selectedQuickGroup === bg;
                    return (
                      <button
                        key={bg}
                        type="button"
                        onClick={() => setSelectedQuickGroup(bg)}
                        className={`py-2.5 rounded-xl font-mono text-sm font-bold border transition-all duration-150 ${
                          active
                            ? 'bg-brand-500 text-white border-brand-500 shadow-crimson scale-[1.02]'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-red-300 hover:bg-red-50/40'
                        }`}
                      >
                        {bg}
                      </button>
                    );
                  })}
                </div>

                {/* Selected Compatibility Summary */}
                <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-4 mb-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Patient Blood Type</span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white border border-slate-200 text-slate-700">
                      {selectedChartRow.tag}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
                      Compatible Donor Types
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedChartRow.canReceive.map((item) => (
                        <span
                          key={item}
                          className="px-2.5 py-1 rounded-lg bg-white border border-red-200 text-brand-600 font-mono text-xs font-bold shadow-soft"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <Link
                  to={`/find-donors?bloodGroup=${encodeURIComponent(selectedQuickGroup)}`}
                  className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 transition"
                >
                  <span>Search {selectedQuickGroup} Compatible Donors</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Key Live Statistics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-7 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 bg-white rounded-2xl shadow-card border border-slate-200/90 divide-y md:divide-y-0 md:divide-x divide-slate-100">
          <div className="p-5 sm:p-6 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-red-50 text-brand-500 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">{stats.totalDonors}</p>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Available Donors</p>
            </div>
          </div>

          <div className="p-5 sm:p-6 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">{stats.activeRequests}</p>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Active Requests</p>
            </div>
          </div>

          <div className="p-5 sm:p-6 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">{stats.hospitals}</p>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Partner Hospitals</p>
            </div>
          </div>

          <div className="p-5 sm:p-6 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 tabular-nums">{stats.matchTime}</p>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Avg. Response Time</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-brand-500 block mb-2">
            Simple 3-Step Coordination
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            How The Network Operates
          </h2>
          <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
            Designed for clarity under pressure—helping families and donors coordinate in minutes without clutter.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {/* Connector Line (Desktop) */}
          <div className="hidden md:block absolute top-14 left-[18%] right-[18%] h-[2px] bg-gradient-to-r from-red-200 via-red-300 to-red-200 pointer-events-none" />

          <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-soft hover:shadow-card hover:-translate-y-0.5 transition-all duration-200 relative">
            <div className="flex items-center justify-between mb-5">
              <div className="w-12 h-12 rounded-2xl bg-brand-500 text-white flex items-center justify-center shadow-crimson">
                <Siren className="w-5 h-5" />
              </div>
              <span className="font-mono text-xs font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                STEP 01
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Post Emergency or Search</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Submit patient details, required units, and hospital name, or search our directory of compatible donors by blood group and city.
            </p>
          </div>

          <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-soft hover:shadow-card hover:-translate-y-0.5 transition-all duration-200 relative">
            <div className="flex items-center justify-between mb-5">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-soft">
                <BellRing className="w-5 h-5" />
              </div>
              <span className="font-mono text-xs font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                STEP 02
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Automated Donor Alerts</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Our matching system alerts compatible, available donors in the vicinity with the urgency priority and hospital coordinates.
            </p>
          </div>

          <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-soft hover:shadow-card hover:-translate-y-0.5 transition-all duration-200 relative">
            <div className="flex items-center justify-between mb-5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-soft">
                <PhoneCall className="w-5 h-5" />
              </div>
              <span className="font-mono text-xs font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                STEP 03
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Consent & Direct Contact</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              When a donor accepts and grants consent, their verified phone number appears in the requester dashboard for immediate coordination.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Blood Group Compatibility Guide (Medical Matrix) */}
      <section className="bg-white py-16 border-y border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-brand-500 block mb-2">
              Blood Compatibility Matrix
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Preliminary Transfusion Compatibility
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">
              Reference for red blood cell discovery. Universal red cell donor is{' '}
              <strong className="font-mono text-brand-600">O-</strong>; universal recipient is{' '}
              <strong className="font-mono text-brand-600">AB+</strong>.
            </p>
          </div>

          {/* Medical Notice */}
          <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl text-xs text-amber-950 mb-6 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="leading-relaxed">
              <span className="font-bold">Important Medical Notice:</span> ABO and Rh blood group matching alone does not guarantee transfusion compatibility. This matrix serves as preliminary discovery only. Final cross-matching and clinical eligibility must be verified by qualified blood bank professionals.
            </div>
          </div>

          {/* Compatibility Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-soft">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <tr>
                  <th className="py-3.5 px-5 font-bold uppercase tracking-wider text-[11px]">Patient Blood Group</th>
                  <th className="py-3.5 px-5 font-bold uppercase tracking-wider text-[11px]">Compatible Donors (Can Receive From)</th>
                  <th className="py-3.5 px-5 font-bold uppercase tracking-wider text-[11px]">Can Donate Red Cells To</th>
                  <th className="py-3.5 px-5 font-bold uppercase tracking-wider text-[11px]">Category</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {COMPATIBILITY_CHART.map((row) => (
                  <tr key={row.recipient} className="hover:bg-red-50/30 transition-colors">
                    <td className="py-3.5 px-5">
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-red-50 border border-red-200 font-mono font-bold text-brand-500 text-sm">
                        {row.recipient}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex flex-wrap gap-1.5">
                        {Array.isArray(row.canReceive) ? (
                          row.canReceive.map((g) => (
                            <span
                              key={g}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-mono text-xs font-semibold"
                            >
                              {g}
                            </span>
                          ))
                        ) : (
                          <span className="font-medium text-slate-800">{row.canReceive}</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 font-medium">
                      {Array.isArray(row.canDonateTo) ? row.canDonateTo.join(', ') : row.canDonateTo}
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200/70">
                        {row.tag}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 5. Basic Blood Donation Eligibility & Facts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-brand-500 block mb-2">
              Eligibility & Guidelines
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-5">
              Who Can Donate Blood?
            </h2>
            <ul className="space-y-3.5 text-sm text-slate-600">
              {[
                { label: 'Age', desc: 'Between 18 and 65 years of age in good general health.' },
                { label: 'Weight', desc: 'At least 45 to 50 kg (depending on hospital blood bank standard).' },
                { label: 'Hemoglobin', desc: 'Healthy iron level (typically at least 12.5 g/dL).' },
                { label: 'Frequency', desc: 'Whole blood can be safely donated every 90 days (3 months).' },
                { label: 'Preparation', desc: 'Well hydrated, rested, and had a nutritious meal prior to donation.' },
              ].map((item) => (
                <li
                  key={item.label}
                  className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-soft"
                >
                  <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                  <span>
                    <strong className="text-slate-900">{item.label}:</strong> {item.desc}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-elevated relative overflow-hidden">
              <div
                className="absolute -top-20 -right-20 w-64 h-64 rounded-full pointer-events-none"
                style={{ background: 'radial-gradient(circle, rgba(214,40,40,0.35) 0%, rgba(214,40,40,0) 70%)' }}
              />
              <div className="relative">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-red-200 text-[11px] font-bold uppercase tracking-wider mb-4">
                  <HeartPulse className="w-3.5 h-3.5" />
                  <span>Community Impact</span>
                </div>
                <h3 className="text-2xl font-extrabold text-white mb-3">Why Your Donation Counts</h3>
                <p className="text-sm text-slate-300 mb-6 leading-relaxed">
                  A single voluntary donation can save up to <strong className="text-white">3 lives</strong> when separated into red blood cells, platelets, and plasma.
                </p>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-xs text-slate-200 space-y-3 mb-7">
                  <div className="flex items-start gap-2.5">
                    <Siren className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <p>
                      <strong className="text-white">Trauma emergencies:</strong> Critical surgeries may require multiple compatible units immediately.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Droplets className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <p>
                      <strong className="text-white">Ongoing care:</strong> Thalassemia, pediatric, and oncology patients depend on regular donors.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <p>
                      <strong className="text-white">Zero spam guarantee:</strong> Your phone number stays private until you explicitly consent to a request.
                    </p>
                  </div>
                </div>

                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold text-white bg-brand-500 hover:bg-brand-600 shadow-crimson transition"
                >
                  <span>Register as a Life Saver</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
