```react
import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Barcode,
  Bell,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  FlaskConical,
  Lock,
  LogOut,
  MapPin,
  Minus,
  Package,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Signal,
  Battery,
  Wifi,
  Truck,
  User,
  UserCheck,
  Users,
  X,
  Upload,
  Eye,
  Siren,
  Trash2,
  RefreshCw,
} from 'lucide-react';

// =============================================================================
// INITIAL SEED DATA & STORAGE HELPERS
// =============================================================================

const STORAGE_KEY = 'lablink_demo_state_v1';

const LAB_BADGE = {
  PathCare: 'bg-teal-50 text-teal-700 border-teal-200',
  Lancet: 'bg-sky-50 text-sky-700 border-sky-200',
  Ampath: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Path 24': 'bg-slate-100 text-slate-700 border-slate-300',
};

const STAGE_META = [
  { label: 'Specimens Received', badge: 'bg-slate-100 text-slate-700 border-slate-300', nextAction: 'Under Prelim' },
  { label: 'Under Prelim', badge: 'bg-amber-50 text-amber-800 border-amber-300', nextAction: 'Results Ready' },
  { label: 'Results Ready', badge: 'bg-sky-50 text-sky-800 border-sky-300', nextAction: 'Upload Results' },
  { label: 'Uploaded', badge: 'bg-emerald-50 text-emerald-800 border-emerald-300', nextAction: null },
];

const INITIAL_LABS = [
  { id: 'LAB-1', name: 'PathCare', city: 'Bloemfontein', code: 'PC-BFN' },
  { id: 'LAB-2', name: 'Lancet', city: 'Bloemfontein', code: 'LC-BFN' },
  { id: 'LAB-3', name: 'Ampath', city: 'Bloemfontein', code: 'AM-BFN' },
  { id: 'LAB-4', name: 'Path 24', city: 'Bloemfontein', code: 'P24-BFN' },
];

const INITIAL_PRACTICES = [
  {
    id: 'PRC-1',
    name: 'Bloemfontein Medical Centre',
    doctor: 'Dr L.S. Mokoena',
    route: 'Route W-01',
    prefix: 'MK',
    address: '14 Kellner Street, Westdene, Bloemfontein',
  },
  {
    id: 'PRC-2',
    name: 'Westdene Medical Suites',
    doctor: 'Dr Heyneke',
    route: 'Route W-01',
    prefix: 'HY',
    address: '42 Barnes Street, Westdene, Bloemfontein',
  },
  {
    id: 'PRC-3',
    name: 'Barnes Street Clinic',
    doctor: 'Dr Chesiwe',
    route: 'Route W-01',
    prefix: 'CH',
    address: '78 Barnes Street, Westdene, Bloemfontein',
  },
];

const INITIAL_DRIVERS = [
  { id: 'DRV-01', name: 'Sipho N.', vehicle: 'PC-BFN-04', phone: '082 555 0101', route: 'Route W-01', lab: 'PathCare', onDuty: true, isPrimary: true },
  { id: 'DRV-02', name: 'Thabo K.', vehicle: 'PC-BFN-08', phone: '082 555 0102', route: 'Route W-02', lab: 'PathCare', onDuty: true, isPrimary: false },
  { id: 'DRV-03', name: 'Lerato M.', vehicle: 'PC-BFN-12', phone: '082 555 0103', route: 'Relief Pool', lab: 'PathCare', onDuty: true, isPrimary: false },
  { id: 'DRV-04', name: 'Kabelo D.', vehicle: 'LC-BFN-11', phone: '083 444 0201', route: 'Route L-01', lab: 'Lancet', onDuty: true, isPrimary: true },
  { id: 'DRV-05', name: 'Ruan V.', vehicle: 'AM-BFN-02', phone: '084 333 0301', route: 'Route A-01', lab: 'Ampath', onDuty: true, isPrimary: true },
];

const INITIAL_PICKUPS = [
  {
    id: 'PKP-MOK-101',
    practice: 'Dr L.S. Mokoena',
    address: '14 Kellner Street, Westdene, Bloemfontein',
    route: 'Route W-01',
    lab: 'PathCare',
    urgency: 'STAT',
    bagCount: 3,
    stickers: ['MK-0101', 'MK-0102', 'MK-0103'],
    scannedStickers: [],
    status: 'waiting', // waiting | awaiting_relief | accepted | arrived | collected | en_route_lab
    assignedDriver: 'Sipho N.',
    etaMinutes: 11,
    createdAt: '18:30',
  },
  {
    id: 'PKP-HEY-204',
    practice: 'Dr Heyneke',
    address: '42 Barnes Street, Westdene, Bloemfontein',
    route: 'Route W-01',
    lab: 'PathCare',
    urgency: 'Routine',
    bagCount: 2,
    stickers: ['HY-0204', 'HY-0205'],
    scannedStickers: [],
    status: 'waiting',
    assignedDriver: 'Sipho N.',
    etaMinutes: 18,
    createdAt: '18:22',
  },
  {
    id: 'PKP-CHE-309',
    practice: 'Dr Chesiwe',
    address: '78 Barnes Street, Westdene, Bloemfontein',
    route: 'Route W-01',
    lab: 'PathCare',
    urgency: 'Routine',
    bagCount: 3,
    stickers: ['CH-0309', 'CH-0310', 'CH-0311'],
    scannedStickers: [],
    status: 'waiting',
    assignedDriver: 'Sipho N.',
    etaMinutes: 24,
    createdAt: '18:15',
  },
];

const INITIAL_IN_TRANSIT = [
  {
    id: 'TR-LAN-01',
    driverName: 'Kabelo D.',
    vehicleId: 'LC-BFN-11',
    lab: 'Lancet',
    bags: 4,
    etaMinutes: 9,
    hasStat: false,
    stopNote: 'Direct to Lab',
  },
  {
    id: 'TR-AMP-01',
    driverName: 'Ruan V.',
    vehicleId: 'AM-BFN-02',
    lab: 'Ampath',
    bags: 2,
    etaMinutes: 6,
    hasStat: true,
    stopNote: 'STAT Direct • Hold Centrifuge',
  },
];

const INITIAL_PATIENTS = [
  {
    id: 'PAT-1',
    name: 'Z.A. Laura',
    idNumber: '9204155123081',
    reqNumber: '30001873',
    practice: 'Dr L.S. Mokoena',
    lab: 'PathCare',
    tests: ['U&E (Potassium)', 'FBC', 'Creatinine'],
    stage: 0,
    uploadedAt: null,
    resultsHistory: [
      { date: '2026-12-28', lab: 'PathCare', req: '30001873', panel: 'U&E & FBC', status: 'Pending' },
      { date: '2026-05-19', lab: 'Lancet', req: '44019283', panel: 'Lipogram', status: 'Final PDF' },
      { date: '2025-11-04', lab: 'Ampath', req: '11920411', panel: 'HbA1c', status: 'Final PDF' },
    ],
    resultsSummary: [
      { analyte: 'Potassium (K+)', value: '4.1', unit: 'mmol/L', ref: '3.5 – 5.1', flag: 'Normal' },
      { analyte: 'Haemoglobin (Hb)', value: '12.6', unit: 'g/dL', ref: '12.0 – 15.0', flag: 'Normal' },
      { analyte: 'Creatinine', value: '68', unit: 'µmol/L', ref: '49 – 90', flag: 'Normal' },
    ],
  },
  {
    id: 'PAT-2',
    name: 'Mr. Robert',
    idNumber: '6811045021087',
    reqNumber: '30001881',
    practice: 'Dr L.S. Mokoena',
    lab: 'PathCare',
    tests: ['U&E (Potassium)', 'INR (Coagulation)'],
    stage: 1,
    uploadedAt: null,
    resultsHistory: [
      { date: '2026-12-28', lab: 'PathCare', req: '30001881', panel: 'U&E & INR', status: 'Critical Alert' },
      { date: '2026-08-12', lab: 'Path 24', req: '88231044', panel: 'INR Control', status: 'Final PDF' },
    ],
    resultsSummary: [
      { analyte: 'Potassium (K+)', value: '6.8', unit: 'mmol/L', ref: '3.5 – 5.1', flag: 'HIGH' },
      { analyte: 'INR', value: '2.4', unit: 'ratio', ref: '2.0 – 3.0', flag: 'Normal' },
    ],
  },
  {
    id: 'PAT-3',
    name: 'T.M. Khumalo',
    idNumber: '7509236012084',
    reqNumber: '30001865',
    practice: 'Dr L.S. Mokoena',
    lab: 'PathCare',
    tests: ['Lipogram', 'HbA1c'],
    stage: 2,
    uploadedAt: null,
    resultsHistory: [
      { date: '2026-12-28', lab: 'PathCare', req: '30001865', panel: 'Lipogram & HbA1c', status: 'Ready' },
    ],
    resultsSummary: [
      { analyte: 'Total Cholesterol', value: '4.7', unit: 'mmol/L', ref: '< 5.0', flag: 'Normal' },
      { analyte: 'HbA1c', value: '5.5', unit: '%', ref: '4.0 – 5.6', flag: 'Normal' },
    ],
  },
];

const INITIAL_TICKETS = [
  {
    id: 'TKT-901',
    reqNumber: '30001873',
    patientName: 'Z.A. Laura',
    practice: 'Dr L.S. Mokoena',
    lab: 'PathCare',
    action: 'ADD TEST',
    testName: 'HIV ELISA',
    status: 'pending',
    createdAt: '18:10',
  },
];

const INITIAL_CRITICAL_ALERTS = [
  {
    id: 'CRIT-501',
    patientId: 'PAT-2',
    patientName: 'Mr. Robert',
    reqNumber: '30001881',
    lab: 'PathCare',
    analyte: 'Potassium (K+)',
    value: '6.8 mmol/L — CRITICALLY HIGH',
    note: 'No haemolysis detected. Please review urgently.',
    sentAt: '18:35',
    acknowledgedAt: null,
    acknowledgedBy: null,
  },
];

const INITIAL_RECEIPT_BARCODES = [
  {
    barcode: 'MKP001',
    items: [
      { id: 'r1', label: '1 x SST tube (Gold)', qty: 1, checked: true },
      { id: 'r2', label: '2 x EDTA tubes (Purple)', qty: 2, checked: true },
      { id: 'r3', label: '1 x LBC bottle', qty: 1, checked: true },
    ],
    patientName: 'Mr. Robert',
    saId: '6811045021087',
    reqNumber: '30001881',
  },
  {
    barcode: 'MK002',
    items: [
      { id: 'r4', label: '1 x EDTA tube (Purple)', qty: 1, checked: true },
      { id: 'r5', label: '1 x Citrate tube (Blue)', qty: 1, checked: true },
    ],
    patientName: 'Z.A. Laura',
    saId: '9204155123081',
    reqNumber: '30001873',
  },
  {
    barcode: 'MK003',
    items: [{ id: 'r6', label: '1 x Urine Specimen', qty: 1, checked: true }],
    patientName: 'T.M. Khumalo',
    saId: '7509236012084',
    reqNumber: '30001865',
  },
];

const INITIAL_AUDIT_LOG = [
  { id: 'AUD-1', time: '18:35', type: 'CRITICAL', text: 'PathCare flagged Potassium 6.8 mmol/L HIGH for Mr. Robert (#30001881).' },
  { id: 'AUD-2', time: '18:30', type: 'PICKUP', text: 'Dr L.S. Mokoena requested STAT pickup (3 bags: MK-0101–MK-0103) -> Sipho N.' },
  { id: 'AUD-3', time: '18:10', type: 'TICKET', text: 'Dr L.S. Mokoena requested ADD TEST: HIV ELISA on Req #30001873.' },
];

const DEFAULT_STATE = {
  labs: INITIAL_LABS,
  practices: INITIAL_PRACTICES,
  drivers: INITIAL_DRIVERS,
  pickups: INITIAL_PICKUPS,
  inTransitFleet: INITIAL_IN_TRANSIT,
  patients: INITIAL_PATIENTS,
  tickets: INITIAL_TICKETS,
  criticalAlerts: INITIAL_CRITICAL_ALERTS,
  auditLog: INITIAL_AUDIT_LOG,
  nextStickerNum: 104,
  reliefDriverName: null,
  breakdownAlert: null,
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

function nowTime() {
  return new Date().toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' });
}

function formatSticker(prefix, num) {
  return `${prefix}-${String(num).padStart(4, '0')}`;
}

// =============================================================================
// MAIN APP
// =============================================================================

export default function App() {
  // Persisted Shared State
  const [state, setState] = useState(loadState);

  // Active Session (strictly locked to logged-in role)
  const [session, setSession] = useState(null);
  // { role: 'doctor' | 'driver' | 'lab' | 'admin', email, name, labTenant? }

  // Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLabSelect, setLoginLabSelect] = useState('PathCare');
  const [loginError, setLoginError] = useState('');

  // Transient UI Toast
  const [toast, setToast] = useState(null);

  // Sync to localStorage whenever state updates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  const notify = (title, detail, tone = 'teal') => {
    setToast({ id: Date.now(), title, detail, tone });
  };

  const addAudit = (type, text) => {
    setState((prev) => ({
      ...prev,
      auditLog: [{ id: `AUD-${Date.now()}`, time: nowTime(), type, text }, ...prev.auditLog.slice(0, 29)],
    }));
  };

  // ===========================================================================
  // AUTH / LOGIN
  // ===========================================================================

  const handleQuickFill = (role) => {
    setLoginError('');
    if (role === 'doctor') {
      setLoginEmail('doctor@mokoena.co.za');
      setLoginPassword('demo123');
    } else if (role === 'driver') {
      setLoginEmail('sipho@pathcare.co.za');
      setLoginPassword('demo123');
    } else if (role === 'lab') {
      setLoginEmail('lab@pathcare.co.za');
      setLoginPassword('demo123');
    } else if (role === 'admin') {
      setLoginEmail('admin@lablink.co.za');
      setLoginPassword('demo123');
    }
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const em = loginEmail.trim().toLowerCase();
    if (loginPassword !== 'demo123') {
      setLoginError('Invalid demo password. Use demo123 or click a Quick-Fill button.');
      return;
    }
    if (em === 'doctor@mokoena.co.za') {
      setSession({ role: 'doctor', email: em, name: 'Dr L.S. Mokoena — Bloemfontein Medical Centre' });
    } else if (em === 'sipho@pathcare.co.za') {
      setSession({ role: 'driver', email: em, name: 'Sipho N. — PathCare Fleet (Route W-01)', labTenant: 'PathCare' });
    } else if (em === 'lab@pathcare.co.za' || em.startsWith('lab@')) {
      setSession({
        role: 'lab',
        email: em,
        name: `${loginLabSelect} Bloemfontein Hub`,
        labTenant: loginLabSelect,
      });
    } else if (em === 'admin@lablink.co.za') {
      setSession({ role: 'admin', email: em, name: 'Thabiso — LabLink Platform Ops' });
    } else {
      setLoginError('Unknown email. Please select one of the 4 demo roles above.');
      return;
    }
    setLoginError('');
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    notify('Demo Reset', 'All sample data restored to default.', 'teal');
  };

  // ===========================================================================
  // LOGIN SCREEN
  // ===========================================================================

  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-slate-200/40">
          {/* Left Branding Panel */}
          <div className="md:col-span-5 bg-gradient-to-br from-teal-700 to-sky-700 text-white p-8 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-black tracking-tight">LabLink</h1>
                  <p className="text-xs text-teal-100">South Africa Pathology Logistics</p>
                </div>
              </div>
              <p className="text-sm text-teal-50 leading-relaxed pt-2">
                Connecting medical practices, Zero-PHI courier fleets, and pathology laboratories on one unified clinical platform.
              </p>
              <div className="space-y-2 pt-3 text-xs text-teal-100">
                <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-300" /> Zero-PHI Sequential Barcode Pickups</div>
                <div className="flex items-center gap-2"><Siren className="w-4 h-4 text-amber-300" /> Critical Value Alerts with Read-Receipts</div>
                <div className="flex items-center gap-2"><Lock className="w-4 h-4 text-sky-300" /> Strict Multi-Tenant Lab Isolation</div>
              </div>
            </div>
            <p className="text-[11px] text-teal-200/80 pt-6">
              Bloemfontein Hub Demo • State persists locally across role switches.
            </p>
          </div>

          {/* Right Form Panel */}
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">Sign in to LabLink</h2>
              <p className="text-xs text-slate-500 mt-0.5">Select a demo role below to auto-fill credentials, then click Sign In.</p>
            </div>

            {/* One-Click Demo Quick-Fill Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill('doctor')}
                className="p-2.5 rounded-xl border border-teal-200 bg-teal-50/70 hover:bg-teal-100 text-left transition-colors cursor-pointer"
              >
                <p className="text-xs font-extrabold text-teal-900 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" /> 1. Doctor / Practice
                </p>
                <p className="text-[10px] text-teal-700 mt-0.5">Dr L.S. Mokoena • doctor@mokoena.co.za</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('driver')}
                className="p-2.5 rounded-xl border border-sky-200 bg-sky-50/70 hover:bg-sky-100 text-left transition-colors cursor-pointer"
              >
                <p className="text-xs font-extrabold text-sky-900 flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5" /> 2. Courier Driver
                </p>
                <p className="text-[10px] text-sky-700 mt-0.5">Sipho N. • sipho@pathcare.co.za</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('lab')}
                className="p-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-left transition-colors cursor-pointer"
              >
                <p className="text-xs font-extrabold text-indigo-900 flex items-center gap-1.5">
                  <FlaskConical className="w-3.5 h-3.5" /> 3. Lab & Supervisor
                </p>
                <p className="text-[10px] text-indigo-700 mt-0.5">{loginLabSelect} Hub • lab@pathcare.co.za</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('admin')}
                className="p-2.5 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200 text-left transition-colors cursor-pointer"
              >
                <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" /> 4. LabLink Admin
                </p>
                <p className="text-[10px] text-slate-600 mt-0.5">Thabiso • admin@lablink.co.za</p>
              </button>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="name@domain.co.za"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="demo123"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Lab Tenant (for Lab Login)</label>
                  <select
                    value={loginLabSelect}
                    onChange={(e) => setLoginLabSelect(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                  >
                    {state.labs.map((l) => (
                      <option key={l.id} value={l.name}>{l.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {loginError && (
                <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-extrabold shadow-sm transition-colors cursor-pointer"
              >
                Sign In
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // AUTHENTICATED SHELL (STRICTLY LOCKED TO ACTIVE ROLE)
  // ===========================================================================

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Global Top Nav */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-600 to-sky-600 text-white flex items-center justify-center shadow-sm">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-black text-slate-900">LabLink</span>
              <p className="text-[11px] text-slate-500 leading-none">{session.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-700 uppercase">
              <Lock className="w-3 h-3 text-teal-600" />
              {session.role} view locked
            </span>
            <button
              onClick={handleResetDemo}
              title="Reset Demo Data"
              className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSession(null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Log Out
            </button>
          </div>
        </div>
      </header>

      {/* Live Toast */}
      {toast && (
        <div
          className={`px-4 py-2 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow ${
            toast.tone === 'red'
              ? 'bg-red-600'
              : toast.tone === 'amber'
              ? 'bg-amber-600'
              : toast.tone === 'emerald'
              ? 'bg-emerald-600'
              : 'bg-teal-600'
          }`}
        >
          <Bell className="w-3.5 h-3.5 shrink-0" />
          <span>
            <strong>{toast.title}</strong> — {toast.detail}
          </span>
        </div>
      )}

      {/* Role-Specific Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        {session.role === 'doctor' && (
          <DoctorPortal state={state} setState={setState} notify={notify} addAudit={addAudit} />
        )}
        {session.role === 'driver' && (
          <DriverPortal state={state} setState={setState} notify={notify} addAudit={addAudit} />
        )}
        {session.role === 'lab' && (
          <LabConsole
            labTenant={session.labTenant}
            state={state}
            setState={setState}
            notify={notify}
            addAudit={addAudit}
          />
        )}
        {session.role === 'admin' && (
          <AdminPortal state={state} setState={setState} notify={notify} addAudit={addAudit} />
        )}
      </main>
    </div>
  );
}

// =============================================================================
// ROLE 1: DOCTOR / PRACTICE PORTAL
// =============================================================================

function DoctorPortal({ state, setState, notify, addAudit }) {
  const [tab, setTab] = useState('request'); // 'request' | 'patients'
  const [reqLab, setReqLab] = useState(state.labs[0]?.name || 'PathCare');
  const [reqUrgency, setReqUrgency] = useState('STAT');
  const [reqBagCount, setReqBagCount] = useState(5);

  const [search, setSearch] = useState('');
  const [detailPatientId, setDetailPatientId] = useState(null);
  const [pdfPatient, setPdfPatient] = useState(null);
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [ticketAction, setTicketAction] = useState('ADD TEST');
  const [ticketTestName, setTicketTestName] = useState('HIV ELISA');

  const unackAlerts = state.criticalAlerts.filter((a) => !a.acknowledgedAt);
  const sipho = state.drivers.find((d) => d.id === 'DRV-01');
  const assignedDriverName = sipho?.onDuty
    ? sipho.name
    : state.reliefDriverName || 'Awaiting Supervisor Relief Assignment';

  const handleRequestCollection = (e) => {
    e.preventDefault();
    const stickers = Array.from({ length: reqBagCount }, (_, i) =>
      formatSticker('MK', state.nextStickerNum + i)
    );
    const status = sipho?.onDuty || state.reliefDriverName ? 'waiting' : 'awaiting_relief';
    const newPkp = {
      id: `PKP-MOK-${state.nextStickerNum}`,
      practice: 'Dr L.S. Mokoena',
      address: '14 Kellner Street, Westdene, Bloemfontein',
      route: 'Route W-01',
      lab: reqLab,
      urgency: reqUrgency,
      bagCount: reqBagCount,
      stickers,
      scannedStickers: [],
      status,
      assignedDriver: assignedDriverName,
      etaMinutes: 11,
      createdAt: nowTime(),
    };
    setState((prev) => ({
      ...prev,
      pickups: [newPkp, ...prev.pickups],
      nextStickerNum: prev.nextStickerNum + reqBagCount,
    }));
    addAudit('PICKUP', `Dr L.S. Mokoena requested ${reqUrgency} pickup (${reqBagCount} bags: ${stickers[0]}–${stickers[stickers.length - 1]}) -> ${reqLab}.`);
    notify(
      `Collection Requested (${reqBagCount} Bags)`,
      `Stickers ${stickers[0]}–${stickers[stickers.length - 1]} assigned to ${assignedDriverName}.`,
      reqUrgency === 'STAT' ? 'red' : 'teal'
    );
  };

  const handleAcknowledge = (alertId) => {
    const t = nowTime();
    setState((prev) => ({
      ...prev,
      criticalAlerts: prev.criticalAlerts.map((a) =>
        a.id === alertId ? { ...a, acknowledgedAt: t, acknowledgedBy: 'Dr L.S. Mokoena' } : a
      ),
    }));
    addAudit('CRITICAL_ACK', `Dr L.S. Mokoena acknowledged critical alert ${alertId} at ${t}.`);
    notify('Critical Value Acknowledged', `Signed off by Dr L.S. Mokoena at ${t}.`, 'emerald');
  };

  const handleSubmitTicket = (e, patient) => {
    e.preventDefault();
    const tkt = {
      id: `TKT-${Math.floor(100 + Math.random() * 899)}`,
      reqNumber: patient.reqNumber,
      patientName: patient.name,
      practice: patient.practice,
      lab: patient.lab,
      action: ticketAction,
      testName: ticketTestName,
      status: 'pending',
      createdAt: nowTime(),
    };
    setState((prev) => ({ ...prev, tickets: [tkt, ...prev.tickets] }));
    setShowTicketForm(false);
    addAudit('TICKET', `Dr L.S. Mokoena sent ${ticketAction}: ${ticketTestName} on Req #${patient.reqNumber}.`);
    notify('Ticket Sent to Lab', `${ticketAction}: ${ticketTestName} queued for ${patient.lab}.`, 'amber');
  };

  const norm = search.trim().toLowerCase().replace(/^#/, '');
  const filteredPatients = state.patients.filter((p) =>
    !norm
      ? true
      : p.name.toLowerCase().includes(norm) ||
        p.idNumber.toLowerCase().includes(norm) ||
        p.reqNumber.toLowerCase().includes(norm)
  );
  const myPickups = state.pickups.filter((p) => p.practice === 'Dr L.S. Mokoena');
  const detailPatient = state.patients.find((p) => p.id === detailPatientId) || null;

  return (
    <div className="space-y-5">
      {/* Persistent Pinned Critical Value Alert Banner */}
      {unackAlerts.length > 0 && (
        <button
          onClick={() => {
            setTab('patients');
            setDetailPatientId(unackAlerts[0].patientId);
          }}
          className="w-full p-4 rounded-2xl bg-red-600 hover:bg-red-700 text-white shadow-md flex flex-wrap items-center justify-between gap-2 cursor-pointer"
        >
          <span className="flex items-center gap-2.5 text-sm font-black">
            <Siren className="w-5 h-5 animate-pulse" />
            🚨 {unackAlerts.length} Critical Value Requiring Doctor Attention — Click to Review
          </span>
          <span className="px-3 py-1 rounded-lg bg-white/20 text-xs font-bold">REVIEW NOW →</span>
        </button>
      )}

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 pt-3 border-b border-slate-200 flex gap-3 bg-slate-50/60">
          <button
            onClick={() => setTab('request')}
            className={`px-4 py-2.5 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
              tab === 'request' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Request Specimen Collection
          </button>
          <button
            onClick={() => setTab('patients')}
            className={`px-4 py-2.5 text-sm font-bold border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
              tab === 'patients' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Patient Progress & Results
            {unackAlerts.length > 0 && (
              <span className="w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-black inline-flex items-center justify-center">
                !
              </span>
            )}
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {tab === 'request' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Zero-PHI Request Form */}
              <form onSubmit={handleRequestCollection} className="lg:col-span-6 space-y-4">
                <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 flex items-start gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                  <p className="text-xs text-teal-900 leading-relaxed">
                    <strong>Zero-PHI Pickup Request:</strong> No patient data required. Seal bags, attach sequential pre-numbered stickers, and enter the bag count.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Target Laboratory</label>
                    <select
                      value={reqLab}
                      onChange={(e) => setReqLab(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-white"
                    >
                      {state.labs.map((l) => (
                        <option key={l.id} value={l.name}>{l.name} — {l.city}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Urgency</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Routine', 'STAT'].map((u) => (
                        <button
                          type="button"
                          key={u}
                          onClick={() => setReqUrgency(u)}
                          className={`py-2.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                            reqUrgency === u
                              ? u === 'STAT'
                                ? 'bg-red-50 border-red-600 text-red-700'
                                : 'bg-emerald-50 border-emerald-600 text-emerald-700'
                              : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          {u === 'STAT' ? 'STAT Urgent' : 'Routine'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">Number of Specimen Bags</p>
                      <p className="text-xs text-slate-500">1 sequential barcode sticker per bag (1–20)</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setReqBagCount((c) => Math.max(1, c - 1))}
                        className="w-9 h-9 rounded-lg bg-white border border-slate-300 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-9 text-center text-lg font-black">{reqBagCount}</span>
                      <button
                        type="button"
                        onClick={() => setReqBagCount((c) => Math.min(20, c + 1))}
                        className="w-9 h-9 rounded-lg bg-white border border-slate-300 flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 uppercase">Next Sticker Range</span>
                    <span className="px-3 py-1 rounded-lg bg-slate-900 text-teal-300 font-mono text-xs font-bold inline-flex items-center gap-1.5">
                      <Barcode className="w-4 h-4" />
                      {formatSticker('MK', state.nextStickerNum)}
                      {reqBagCount > 1 ? ` – ${formatSticker('MK', state.nextStickerNum + reqBagCount - 1)}` : ''}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-extrabold shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Truck className="w-4 h-4" />
                  Request Specimen Collection
                </button>
              </form>

              {/* Right: Active Pickups (Pre-Pickup vs Privacy-Preserving Post-Pickup) */}
              <div className="lg:col-span-6 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900">Active Pickups & Custody Audit</h3>
                {myPickups.map((p) => {
                  const postPickup = ['collected', 'en_route_lab'].includes(p.status);
                  return (
                    <div key={p.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${LAB_BADGE[p.lab] || 'bg-slate-100'}`}>
                            {p.lab}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                            p.urgency === 'STAT' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {p.urgency}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-slate-500">{p.createdAt}</span>
                      </div>

                      {!postPickup ? (
                        <div className="text-xs text-slate-700 space-y-1">
                          <p>
                            <strong>Status:</strong>{' '}
                            <span className="text-amber-700 font-bold uppercase">{p.status.replace('_', ' ')}</span>
                          </p>
                          <p>
                            <strong>Driver:</strong> {p.assignedDriver} • <strong>ETA:</strong> {p.etaMinutes} mins
                          </p>
                          <p className="font-mono text-[11px] text-slate-500">
                            Expected {p.bagCount} bags: {p.stickers[0]}–{p.stickers[p.stickers.length - 1]}
                          </p>
                        </div>
                      ) : (
                        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                          <p className="font-extrabold flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4" />
                            Post-Pickup Privacy Mode Active (Map & Next Stops Hidden)
                          </p>
                          <p className="font-mono font-bold">
                            Custody Audit: {p.scannedStickers.length}/{p.bagCount} bags scanned ({p.stickers[0]}–{p.stickers[p.stickers.length - 1]})
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search SA ID Number, Requisition #, or Initials & Surname..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="py-3 px-4">Patient</th>
                      <th className="py-3 px-4">Requisition #</th>
                      <th className="py-3 px-4">Lab</th>
                      <th className="py-3 px-4">Live Progress</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPatients.map((pat) => {
                      const hasCrit = state.criticalAlerts.some((a) => a.patientId === pat.id && !a.acknowledgedAt);
                      const meta = STAGE_META[pat.stage];
                      return (
                        <tr
                          key={pat.id}
                          onClick={() => {
                            setDetailPatientId(pat.id);
                            setShowTicketForm(false);
                          }}
                          className={`cursor-pointer ${hasCrit ? 'bg-red-50/70 hover:bg-red-50' : 'hover:bg-teal-50/40'}`}
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900">{pat.name}</span>
                              {hasCrit && (
                                <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-black">
                                  ! CRITICAL
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] font-mono text-slate-400">{pat.idNumber}</p>
                          </td>
                          <td className="py-3 px-4 font-mono font-semibold text-slate-700">#{pat.reqNumber}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${LAB_BADGE[pat.lab] || 'bg-slate-100'}`}>
                              {pat.lab}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${meta.badge}`}>
                              {meta.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Patient Detail Modal */}
      {detailPatient && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">{detailPatient.name}</h3>
                <p className="text-xs text-slate-300">
                  ID: {detailPatient.idNumber} • Req #{detailPatient.reqNumber} • {detailPatient.lab}
                </p>
              </div>
              <button onClick={() => setDetailPatientId(null)} className="text-slate-300 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-5">
              {/* Critical Value Alerts */}
              {state.criticalAlerts
                .filter((a) => a.patientId === detailPatient.id)
                .map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-4 rounded-xl border space-y-2 ${
                      alert.acknowledgedAt ? 'bg-emerald-50 border-emerald-300' : 'bg-red-50 border-red-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-black ${alert.acknowledgedAt ? 'text-emerald-700' : 'text-red-700'}`}>
                        {alert.acknowledgedAt ? '✓ Critical Value Reviewed' : '🚨 CRITICAL VALUE ALERT'}
                      </span>
                      <span className="text-[11px] text-slate-500">Sent {alert.sentAt}</span>
                    </div>
                    <p className="text-sm font-black text-slate-900">
                      {alert.analyte}: {alert.value}
                    </p>
                    <p className="text-xs text-slate-700 italic">"{alert.note}"</p>
                    {!alert.acknowledgedAt ? (
                      <button
                        onClick={() => handleAcknowledge(alert.id)}
                        className="w-full py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold cursor-pointer"
                      >
                        Acknowledge & Mark Reviewed
                      </button>
                    ) : (
                      <p className="text-xs font-bold text-emerald-700">
                        Signed off by {alert.acknowledgedBy} at {alert.acknowledgedAt}
                      </p>
                    )}
                  </div>
                ))}

              {/* Milestone Bar */}
              <div>
                <p className="text-xs font-bold uppercase text-slate-500 mb-2">Live Test Progress</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {STAGE_META.map((s, idx) => (
                    <div
                      key={s.label}
                      className={`p-2 rounded-lg border text-center text-[11px] font-bold ${
                        detailPatient.stage >= idx
                          ? 'bg-teal-50 border-teal-600 text-teal-900'
                          : 'bg-slate-50 border-slate-200 text-slate-400'
                      }`}
                    >
                      {s.label}
                    </div>
                  ))}
                </div>
              </div>

              {/* Unified Historical Results */}
              <div>
                <p className="text-xs font-bold uppercase text-slate-500 mb-2">Unified Results History (All Labs)</p>
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="py-2 px-3">Date</th>
                        <th className="py-2 px-3">Lab</th>
                        <th className="py-2 px-3">Panel</th>
                        <th className="py-2 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {detailPatient.resultsHistory.map((h) => (
                        <tr key={h.req}>
                          <td className="py-2 px-3 font-mono">{h.date}</td>
                          <td className="py-2 px-3 font-bold">{h.lab}</td>
                          <td className="py-2 px-3">{h.panel}</td>
                          <td className="py-2 px-3 font-semibold text-teal-700">{h.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setShowTicketForm((v) => !v)}
                  className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
                >
                  Add / Remove Test
                </button>
                <button
                  onClick={() => setPdfPatient(detailPatient)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  View PDF Report
                </button>
              </div>

              {showTicketForm && (
                <form
                  onSubmit={(e) => handleSubmitTicket(e, detailPatient)}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                >
                  <div className="grid grid-cols-2 gap-2">
                    {['ADD TEST', 'REMOVE TEST'].map((a) => (
                      <button
                        type="button"
                        key={a}
                        onClick={() => setTicketAction(a)}
                        className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                          ticketAction === a ? 'bg-teal-50 border-teal-600 text-teal-700' : 'bg-white border-slate-200'
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                  <select
                    value={ticketTestName}
                    onChange={(e) => setTicketTestName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                  >
                    <option>HIV ELISA</option>
                    <option>INR (Coagulation)</option>
                    <option>Lipogram</option>
                    <option>HbA1c</option>
                  </select>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-teal-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Submit Request to {detailPatient.lab}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PDF Report Modal */}
      {pdfPatient && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="bg-slate-900 text-white px-5 py-3 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-teal-300 uppercase">{pdfPatient.lab} Official Report</p>
                <p className="text-sm font-bold">{pdfPatient.name} (#{pdfPatient.reqNumber})</p>
              </div>
              <button onClick={() => setPdfPatient(null)} className="text-slate-300 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="py-2 px-3">Analyte</th>
                    <th className="py-2 px-3">Result</th>
                    <th className="py-2 px-3">Ref</th>
                    <th className="py-2 px-3">Flag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pdfPatient.resultsSummary.map((r) => (
                    <tr key={r.analyte}>
                      <td className="py-2 px-3 font-medium">{r.analyte}</td>
                      <td className="py-2 px-3 font-bold">{r.value} {r.unit}</td>
                      <td className="py-2 px-3 text-slate-500">{r.ref}</td>
                      <td className={`py-2 px-3 font-bold ${r.flag === 'Normal' ? 'text-emerald-600' : 'text-red-600'}`}>
                        {r.flag}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button
                onClick={() => setPdfPatient(null)}
                className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
              >
                Close PDF Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// ROLE 2: ZERO-PHI COURIER DRIVER APP (MOBILE FRAME)
// =============================================================================

function DriverPortal({ state, setState, notify, addAudit }) {
  const [activePickupId, setActivePickupId] = useState(state.pickups[0]?.id || null);
  const [mode, setMode] = useState('active'); // 'active' | 'choose_next' | 'en_route_lab'
  const [onboardBags, setOnboardBags] = useState(0);
  const [hasStat, setHasStat] = useState(false);
  const [statExtraStopsUsed, setStatExtraStopsUsed] = useState(0);

  const sipho = state.drivers.find((d) => d.id === 'DRV-01');
  const activePickup = state.pickups.find((p) => p.id === activePickupId) || state.pickups[0] || null;
  const waitingPickups = state.pickups.filter((p) => p.status === 'waiting' && p.id !== activePickup?.id);
  const allScanned = activePickup && activePickup.scannedStickers.length >= activePickup.bagCount;
  const nextSticker = activePickup ? activePickup.stickers[activePickup.scannedStickers.length] : null;
  const statLimitReached = hasStat && statExtraStopsUsed >= 1;

  const updatePickup = (id, patch) => {
    setState((prev) => ({
      ...prev,
      pickups: prev.pickups.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const handleScan = () => {
    if (!activePickup || allScanned) return;
    const nextCode = activePickup.stickers[activePickup.scannedStickers.length];
    updatePickup(activePickup.id, {
      scannedStickers: [...activePickup.scannedStickers, nextCode],
    });
  };

  const handleCollected = () => {
    if (!activePickup) return;
    updatePickup(activePickup.id, { status: 'collected' });
    setOnboardBags((b) => b + activePickup.bagCount);
    if (activePickup.urgency === 'STAT') setHasStat(true);
    addAudit('COLLECTED', `Sipho N. scanned ${activePickup.bagCount}/${activePickup.bagCount} bags at ${activePickup.practice}.`);
    notify('Samples Collected', `Custody confirmed for ${activePickup.bagCount} bags.`, activePickup.urgency === 'STAT' ? 'red' : 'emerald');
  };

  const handleSelectNext = (wp) => {
    if (statLimitReached) return;
    if (hasStat) setStatExtraStopsUsed((c) => c + 1);
    setActivePickupId(wp.id);
    setMode('active');
    updatePickup(wp.id, { status: 'accepted' });
    notify(`Next Stop: ${wp.practice}`, hasStat ? 'STAT Stop 1/1 used — direct to lab after this.' : 'Heading to next practice.', hasStat ? 'amber' : 'teal');
  };

  const handleGoToLab = () => {
    setMode('en_route_lab');
    const labTarget = activePickup?.lab || 'PathCare';
    setState((prev) => ({
      ...prev,
      inTransitFleet: [
        {
          id: 'TR-W01',
          driverName: 'Sipho N.',
          vehicleId: 'PC-BFN-04',
          lab: labTarget,
          bags: Math.max(onboardBags, activePickup?.bagCount || 0),
          etaMinutes: 11,
          hasStat,
          stopNote: hasStat ? 'STAT Priority • Hold Centrifuge' : 'Batch Centrifuge Ready',
        },
        ...prev.inTransitFleet.filter((d) => d.id !== 'TR-W01'),
      ],
    }));
    addAudit('EN_ROUTE_LAB', `Sipho N. heading to ${labTarget} Lab with ${Math.max(onboardBags, 1)} bags.`);
    notify(`En Route to ${labTarget} Lab`, 'Centrifuge Timing Board updated.', hasStat ? 'red' : 'emerald');
  };

  const handleBreakdown = () => {
    const msg = `Sipho N. (PC-BFN-04) reported breakdown / delay at ${nowTime()}. Custody transfer needed.`;
    setState((prev) => ({ ...prev, breakdownAlert: msg }));
    addAudit('BREAKDOWN', msg);
    notify('BREAKDOWN ALERT SENT', 'Supervisor notified for emergency custody transfer.', 'red');
  };

  return (
    <div className="flex flex-col items-center py-2">
      <div className="w-full max-w-[360px] bg-slate-900 rounded-[44px] p-3 shadow-2xl border-4 border-slate-800">
        <div className="bg-white rounded-[34px] overflow-hidden flex flex-col min-h-[640px]">
          {/* Phone Status Bar */}
          <div className="px-6 pt-3 pb-2 flex items-center justify-between text-[11px] font-bold text-slate-800 bg-slate-50 border-b border-slate-100">
            <span>19:33</span>
            <div className="w-16 h-4 bg-slate-900 rounded-full" />
            <div className="flex items-center gap-1">
              <Signal className="w-3.5 h-3.5" />
              <Wifi className="w-3.5 h-3.5" />
              <Battery className="w-4 h-4" />
            </div>
          </div>

          {/* Driver Header (Zero-PHI) */}
          <div className="bg-slate-900 text-white px-5 py-3.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                <ShieldCheck className="w-3 h-3" /> Zero-PHI Active
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                sipho?.onDuty ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
              }`}>
                {sipho?.onDuty ? 'ON DUTY' : 'OFF DUTY'}
              </span>
            </div>
            <p className="text-base font-black">Sipho N. — PathCare Fleet</p>
            <p className="text-[11px] text-slate-300">Route W-01: Dr Mokoena, Dr Heyneke, Dr Chesiwe</p>
          </div>

          {/* STAT Stop Limit Guardrail Banner */}
          {hasStat && (
            <div className={`px-4 py-2 text-xs font-black flex items-center gap-2 ${
              statLimitReached ? 'bg-red-600 text-white' : 'bg-amber-400 text-amber-950'
            }`}>
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {statLimitReached
                ? 'STAT Stop Limit Reached — Proceed Direct to Lab'
                : `Urgent Load Active — Stops Remaining: ${1 - statExtraStopsUsed} of 1`}
            </div>
          )}

          {/* Workflow Body */}
          <div className="p-4 flex-1 flex flex-col justify-between gap-4">
            {mode === 'en_route_lab' ? (
              <div className="my-auto bg-emerald-50 border border-emerald-300 rounded-2xl p-5 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto">
                  <Truck className="w-7 h-7" />
                </div>
                <p className="text-base font-black text-emerald-900">En Route to Lab Hub</p>
                <p className="text-xs text-emerald-800">
                  Carrying <strong>{onboardBags} sealed bags</strong>. Lab Centrifuge Board alerted.
                </p>
                <button
                  onClick={() => {
                    setMode('choose_next');
                    setOnboardBags(0);
                    setHasStat(false);
                    setStatExtraStopsUsed(0);
                  }}
                  className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  Simulate Drop-off Complete
                </button>
              </div>
            ) : mode === 'choose_next' ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-black text-slate-900">Waiting Pickups (Route W-01)</p>
                  <button onClick={() => setMode('active')} className="text-xs font-bold text-teal-700 cursor-pointer">
                    Back
                  </button>
                </div>
                {waitingPickups.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">No other waiting pickups.</p>
                ) : (
                  waitingPickups.map((wp) => (
                    <div key={wp.id} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-slate-900">{wp.practice}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          wp.urgency === 'STAT' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                        }`}>
                          {wp.urgency}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {wp.bagCount} Bags • {wp.stickers[0]}–{wp.stickers[wp.stickers.length - 1]}
                      </p>
                      <button
                        onClick={() => handleSelectNext(wp)}
                        className="w-full py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Accept Next Stop
                      </button>
                    </div>
                  ))
                )}
              </div>
            ) : activePickup ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-slate-500">{activePickup.route}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      activePickup.urgency === 'STAT' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {activePickup.urgency}
                    </span>
                  </div>
                  <p className="text-base font-black text-slate-900">{activePickup.practice}</p>
                  <p className="text-xs text-slate-600 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    {activePickup.address}
                  </p>
                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                    <span className="font-bold">{activePickup.bagCount} Sealed Bags</span>
                    <span className="font-mono font-bold text-teal-700">
                      {activePickup.stickers[0]}–{activePickup.stickers[activePickup.stickers.length - 1]}
                    </span>
                  </div>
                </div>

                <button
                  disabled={activePickup.status !== 'waiting'}
                  onClick={() => {
                    updatePickup(activePickup.id, { status: 'accepted' });
                    notify('Order Accepted', `${activePickup.practice} pickup accepted.`, 'teal');
                  }}
                  className={`w-full py-3 rounded-xl text-xs font-extrabold ${
                    activePickup.status !== 'waiting'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-teal-600 text-white cursor-pointer'
                  }`}
                >
                  {activePickup.status !== 'waiting' ? '1. Order Accepted ✓' : '1. Accept Order'}
                </button>

                <button
                  disabled={activePickup.status !== 'accepted'}
                  onClick={() => {
                    updatePickup(activePickup.id, { status: 'arrived' });
                    notify('Arrived at Practice', `Ready to scan ${activePickup.bagCount} stickers.`, 'teal');
                  }}
                  className={`w-full py-3 rounded-xl text-xs font-extrabold ${
                    ['arrived', 'collected'].includes(activePickup.status)
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : activePickup.status === 'accepted'
                      ? 'bg-teal-600 text-white cursor-pointer'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {['arrived', 'collected'].includes(activePickup.status) ? '2. Arrived at Practice ✓' : '2. Arrived at Practice'}
                </button>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-1"><Barcode className="w-4 h-4 text-teal-600" /> Sticker Scanner</span>
                    <span className="text-teal-700">{activePickup.scannedStickers.length}/{activePickup.bagCount} Scanned</span>
                  </div>
                  {activePickup.status === 'arrived' && !allScanned && (
                    <button
                      onClick={handleScan}
                      className="w-full py-2.5 rounded-lg bg-slate-900 text-teal-300 font-mono text-xs font-bold cursor-pointer"
                    >
                      Tap to Scan {nextSticker}
                    </button>
                  )}
                  <button
                    disabled={!(activePickup.status === 'arrived' && allScanned)}
                    onClick={handleCollected}
                    className={`w-full py-2.5 rounded-lg text-xs font-extrabold ${
                      activePickup.status === 'collected'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : activePickup.status === 'arrived' && allScanned
                        ? 'bg-emerald-600 text-white cursor-pointer'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {activePickup.status === 'collected' ? '3. Samples Collected ✓' : '3. Samples Collected'}
                  </button>
                </div>

                {activePickup.status === 'collected' && (
                  <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 space-y-2">
                    <button
                      disabled={statLimitReached}
                      onClick={() => setMode('choose_next')}
                      className={`w-full py-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 ${
                        statLimitReached
                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-amber-500 hover:bg-amber-600 text-white cursor-pointer'
                      }`}
                    >
                      {statLimitReached ? <Lock className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                      {statLimitReached ? 'STAT Limit Reached — Go to Lab' : 'Go to Next Practice'}
                    </button>
                    <button
                      onClick={handleGoToLab}
                      className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Truck className="w-4 h-4" />
                      Go to Lab / Office
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-8">No active pickups assigned.</p>
            )}

            <button
              onClick={handleBreakdown}
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4" />
              Report Vehicle Breakdown / Delay
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// ROLE 3: LAB & SUPERVISOR CONSOLE (4 HORIZONTAL TABS, MULTI-TENANT)
// =============================================================================

function LabConsole({ labTenant, state, setState, notify, addAudit }) {
  const [tab, setTab] = useState('transit'); // 'transit' | 'requests' | 'progress' | 'drivers'
  const [reliefChoice, setReliefChoice] = useState('Thabo K.');
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptData, setReceiptData] = useState(INITIAL_RECEIPT_BARCODES);

  // Flag Critical Modal
  const [flagPatient, setFlagPatient] = useState(null);
  const [critAnalyte, setCritAnalyte] = useState('Potassium (K+)');
  const [critValue, setCritValue] = useState('6.8 mmol/L — CRITICALLY HIGH');
  const [critNote, setCritNote] = useState('No haemolysis detected. Please review urgently.');

  // Add Lab Driver Form
  const [drvName, setDrvName] = useState('');
  const [drvVehicle, setDrvVehicle] = useState('');
  const [drvPhone, setDrvPhone] = useState('');
  const [drvRoute, setDrvRoute] = useState('Route W-02');

  const sipho = state.drivers.find((d) => d.id === 'DRV-01');
  const myDrivers = state.drivers.filter((d) => d.lab === labTenant);
  const reliefOptions = myDrivers.filter((d) => !d.isPrimary);
  const myInTransit = state.inTransitFleet.filter((d) => d.lab === labTenant);
  const myTickets = state.tickets.filter((t) => t.lab === labTenant);
  const myPatients = state.patients.filter((p) => p.lab === labTenant);

  const toggleSiphoDuty = () => {
    setState((prev) => ({
      ...prev,
      drivers: prev.drivers.map((d) => (d.id === 'DRV-01' ? { ...d, onDuty: !d.onDuty } : d)),
      reliefDriverName: !sipho?.onDuty ? null : prev.reliefDriverName,
    }));
    notify(
      sipho?.onDuty ? 'Sipho N. marked OFF DUTY' : 'Sipho N. marked ON DUTY',
      sipho?.onDuty ? 'Assign Temporary Route Driver unlocked.' : 'Primary driver restored on Route W-01.',
      sipho?.onDuty ? 'amber' : 'emerald'
    );
  };

  const assignRelief = () => {
    setState((prev) => ({
      ...prev,
      reliefDriverName: reliefChoice,
      pickups: prev.pickups.map((p) =>
        p.status === 'awaiting_relief' ? { ...p, status: 'waiting', assignedDriver: reliefChoice } : p
      ),
    }));
    addAudit('RELIEF_ASSIGNED', `Route W-01 delegated to temporary relief driver ${reliefChoice}.`);
    notify('Relief Driver Assigned', `${reliefChoice} now covering Route W-01.`, 'amber');
  };

  const handleTicketDecision = (ticketId, status) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => (t.id === ticketId ? { ...t, status } : t)),
    }));
    addAudit('TICKET_UPDATE', `Ticket ${ticketId} marked ${status} by ${labTenant}.`);
    notify(status === 'added' ? 'Test Added (Sufficient)' : 'Flagged Insufficient — Redraw', 'Doctor View updated live.', status === 'added' ? 'emerald' : 'red');
  };

  const handleAdvanceProgress = (patientId) => {
    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((p) => {
        if (p.id !== patientId || p.stage >= 3) return p;
        const nextStage = p.stage + 1;
        return { ...p, stage: nextStage, uploadedAt: nextStage === 3 ? nowTime() : p.uploadedAt };
      }),
    }));
    notify('Specimen Progress Updated', 'Doctor View updated live.', 'teal');
  };

  const handleSendCritical = (e) => {
    e.preventDefault();
    if (!flagPatient) return;
    const alertObj = {
      id: `CRIT-${Date.now()}`,
      patientId: flagPatient.id,
      patientName: flagPatient.name,
      reqNumber: flagPatient.reqNumber,
      lab: labTenant,
      analyte: critAnalyte,
      value: critValue,
      note: critNote,
      sentAt: nowTime(),
      acknowledgedAt: null,
      acknowledgedBy: null,
    };
    setState((prev) => ({ ...prev, criticalAlerts: [alertObj, ...prev.criticalAlerts] }));
    addAudit('CRITICAL', `${labTenant} sent critical alert for ${flagPatient.name} (${critAnalyte}: ${critValue}).`);
    notify('Critical Value Alert Sent', `Pinned banner locked on Doctor View for ${flagPatient.name}.`, 'red');
    setFlagPatient(null);
  };

  const handleAddDriver = (e) => {
    e.preventDefault();
    if (!drvName.trim() || !drvVehicle.trim()) return;
    const newDrv = {
      id: `DRV-${Date.now()}`,
      name: drvName.trim(),
      vehicle: drvVehicle.trim().toUpperCase(),
      phone: drvPhone.trim() || '082 000 0000',
      route: drvRoute,
      lab: labTenant,
      onDuty: true,
      isPrimary: false,
    };
    setState((prev) => ({ ...prev, drivers: [...prev.drivers, newDrv] }));
    addAudit('DRIVER_ADDED', `${labTenant} added driver ${newDrv.name} (${newDrv.vehicle}).`);
    notify('Driver Added', `${newDrv.name} added to ${labTenant} fleet.`, 'emerald');
    setDrvName('');
    setDrvVehicle('');
    setDrvPhone('');
  };

  const handleRemoveDriver = (id, name) => {
    setState((prev) => ({ ...prev, drivers: prev.drivers.filter((d) => d.id !== id) }));
    addAudit('DRIVER_REMOVED', `${labTenant} removed driver ${name}.`);
    notify('Driver Removed', `${name} removed from ${labTenant} fleet.`, 'amber');
  };

  const toggleReceiptItem = (bIdx, iIdx) => {
    setReceiptData((prev) =>
      prev.map((b, bi) =>
        bi !== bIdx
          ? b
          : {
              ...b,
              items: b.items.map((it, ii) => (ii !== iIdx ? it : { ...it, checked: !it.checked })),
            }
      )
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <FlaskConical className="w-5 h-5 text-teal-300" />
          <div>
            <h2 className="text-base font-black">{labTenant} Bloemfontein Hub</h2>
            <p className="text-xs text-slate-300">Strict Multi-Tenant Lab & Supervisor Console</p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-200 text-xs font-bold">
          Tenant: {labTenant}
        </span>
      </div>

      {/* Breakdown Alert Banner */}
      {state.breakdownAlert && (
        <div className="px-5 py-3 bg-red-600 text-white text-xs font-bold flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            EMERGENCY: {state.breakdownAlert}
          </span>
          <button
            onClick={() => setState((prev) => ({ ...prev, breakdownAlert: null }))}
            className="px-2.5 py-1 rounded bg-white/20 text-[11px] font-bold cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}

      {/* Horizontal 4-Tab Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-slate-200 bg-slate-50/70">
        {[
          { id: 'transit', label: `1. Specimens in Transit (${myInTransit.length})` },
          { id: 'requests', label: `2. Doctor's Requests (${myTickets.filter((t) => t.status === 'pending').length})` },
          { id: 'progress', label: `3. Blood Progress (${myPatients.length})` },
          { id: 'drivers', label: `4. Manage Lab Drivers (${myDrivers.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`py-3 px-3 text-xs font-extrabold border-b-2 transition-colors cursor-pointer ${
              tab === t.id
                ? 'border-teal-600 text-teal-700 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-5 sm:p-6">
        {/* TAB 1: SPECIMENS IN TRANSIT & ROUTE W-01 */}
        {tab === 'transit' && (
          <div className="space-y-5">
            {labTenant === 'PathCare' && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-black text-slate-900">Route W-01 Primary Driver: Sipho N.</p>
                  <p className="text-xs text-slate-500">
                    Dr L.S. Mokoena, Dr Heyneke, Dr Chesiwe
                    {state.reliefDriverName ? ` • Relief: ${state.reliefDriverName}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={toggleSiphoDuty}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                      sipho?.onDuty
                        ? 'bg-emerald-100 text-emerald-700 border-emerald-300'
                        : 'bg-red-100 text-red-700 border-red-300'
                    }`}
                  >
                    Sipho N.: {sipho?.onDuty ? 'ON DUTY' : 'OFF DUTY'}
                  </button>
                  {!sipho?.onDuty && (
                    <div className="flex items-center gap-1.5">
                      <select
                        value={reliefChoice}
                        onChange={(e) => setReliefChoice(e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg border border-amber-300 bg-white text-xs font-semibold"
                      >
                        {reliefOptions.map((d) => (
                          <option key={d.id} value={d.name}>{d.name}</option>
                        ))}
                      </select>
                      <button
                        onClick={assignRelief}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Assign Temporary Route Driver
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <h3 className="text-sm font-black text-slate-900">Drivers En Route to {labTenant} Lab (Centrifuge Timing)</h3>
              {myInTransit.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  No drivers currently en route to {labTenant}.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {myInTransit.map((d) => (
                    <div
                      key={d.id}
                      className={`p-4 rounded-xl border space-y-1.5 ${
                        d.hasStat ? 'bg-red-50/60 border-red-300' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-900">{d.driverName} ({d.vehicleId})</span>
                        <span className="text-sm font-black text-sky-700">ETA {d.etaMinutes} min</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600">{d.bags} sealed bags</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          d.hasStat ? 'bg-red-100 text-red-700 border-red-300' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}>
                          {d.stopNote}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: DOCTOR'S REQUESTS (ADD / REMOVE TESTS ONLY) */}
        {tab === 'requests' && (
          <div className="border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                <tr>
                  <th className="py-3 px-4">Req #</th>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Request</th>
                  <th className="py-3 px-4">Bench Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myTickets.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">
                      No add/remove test tickets for {labTenant}.
                    </td>
                  </tr>
                ) : (
                  myTickets.map((t) => (
                    <tr key={t.id}>
                      <td className="py-3 px-4 font-mono font-bold">#{t.reqNumber}</td>
                      <td className="py-3 px-4 font-semibold">{t.patientName}</td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-900">{t.action}:</span> {t.testName}
                      </td>
                      <td className="py-3 px-4">
                        {t.status === 'pending' ? (
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => handleTicketDecision(t.id, 'added')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
                            >
                              Confirm Bloods Sufficient — Test Added
                            </button>
                            <button
                              onClick={() => handleTicketDecision(t.id, 'insufficient')}
                              className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                            >
                              Flag Bloods Insufficient — Request Redraw
                            </button>
                          </div>
                        ) : (
                          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                            t.status === 'added'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-red-50 text-red-700 border-red-200'
                          }`}>
                            {t.status === 'added' ? 'Test Added (Sufficient)' : 'Insufficient — Redraw Required'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 3: BLOOD PROGRESS & SPECIMEN RECEIPT */}
        {tab === 'progress' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-500">
                Single evolving button workflow updates the Doctor View live at each stage.
              </p>
              <button
                onClick={() => setShowReceiptModal(true)}
                className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4" />
                Specimens Received — Confirm Barcodes
              </button>
            </div>

            <div className="space-y-3">
              {myPatients.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  No received specimens for {labTenant}.
                </p>
              ) : (
                myPatients.map((pat) => {
                  const meta = STAGE_META[pat.stage];
                  const latestCrit = state.criticalAlerts.find((a) => a.patientId === pat.id);
                  return (
                    <div key={pat.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-black text-slate-900">
                            {pat.name} <span className="font-mono font-normal text-slate-500">#{pat.reqNumber}</span>
                          </p>
                          <p className="text-xs text-slate-500">{pat.tests.join(' • ')}</p>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${meta.badge}`}>
                          {meta.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {meta.nextAction ? (
                          <button
                            onClick={() => handleAdvanceProgress(pat.id)}
                            className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            {meta.nextAction === 'Upload Results' && <Upload className="w-3.5 h-3.5" />}
                            {meta.nextAction} →
                          </button>
                        ) : (
                          <span className="px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-bold">
                            ✓ PDF Live on Doctor View ({pat.uploadedAt})
                          </span>
                        )}
                        <button
                          onClick={() => setFlagPatient(pat)}
                          className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          ! Flag Critical
                        </button>
                      </div>

                      {latestCrit && (
                        <div className={`px-3 py-2 rounded-lg border text-xs font-bold flex flex-wrap items-center justify-between gap-2 ${
                          latestCrit.acknowledgedAt
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                            : 'bg-red-50 border-red-300 text-red-700'
                        }`}>
                          <span>{latestCrit.analyte}: {latestCrit.value}</span>
                          <span>
                            {latestCrit.acknowledgedAt
                              ? `Acknowledged by ${latestCrit.acknowledgedBy} (${latestCrit.acknowledgedAt})`
                              : 'Sent — Awaiting Review'}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 4: MANAGE LAB DRIVERS (TENANT-SCOPED) */}
        {tab === 'drivers' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={handleAddDriver} className="lg:col-span-5 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 h-fit">
              <h3 className="text-sm font-black text-slate-900">Add Driver to {labTenant} Fleet</h3>
              <input
                type="text"
                required
                placeholder="Driver Full Name"
                value={drvName}
                onChange={(e) => setDrvName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
              />
              <input
                type="text"
                required
                placeholder="Vehicle Reg (e.g. PC-BFN-22)"
                value={drvVehicle}
                onChange={(e) => setDrvVehicle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
              />
              <input
                type="text"
                placeholder="Phone Number"
                value={drvPhone}
                onChange={(e) => setDrvPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
              />
              <input
                type="text"
                placeholder="Assigned Route (e.g. Route W-02)"
                value={drvRoute}
                onChange={(e) => setDrvRoute(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
              >
                + Add Driver
              </button>
            </form>

            <div className="lg:col-span-7 border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                  <tr>
                    <th className="py-3 px-4">Driver</th>
                    <th className="py-3 px-4">Vehicle</th>
                    <th className="py-3 px-4">Route</th>
                    <th className="py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myDrivers.map((d) => (
                    <tr key={d.id}>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {d.name}
                        <p className="text-[10px] text-slate-400 font-normal">{d.phone}</p>
                      </td>
                      <td className="py-3 px-4 font-mono">{d.vehicle}</td>
                      <td className="py-3 px-4">{d.route}</td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleRemoveDriver(d.id, d.name)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-50 text-red-700 hover:bg-red-100 font-bold text-[11px] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Specimens Received — Confirm Barcodes Modal */}
      {showReceiptModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="text-sm font-bold">Specimens Received — Confirm Barcodes</h3>
              <button onClick={() => setShowReceiptModal(false)} className="text-slate-300 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {receiptData.map((b, bi) => (
                <div key={b.barcode} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded bg-slate-900 text-teal-300 font-mono text-xs font-bold">
                      {b.barcode}
                    </span>
                    <span className="text-xs font-bold text-slate-600">
                      {b.patientName} • Req #{b.reqNumber}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {b.items.map((it, ii) => (
                      <label key={it.id} className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={it.checked}
                          onChange={() => toggleReceiptItem(bi, ii)}
                          className="rounded accent-teal-600"
                        />
                        {it.label}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              <button
                onClick={() => {
                  setShowReceiptModal(false);
                  addAudit('RECEIPT', `${labTenant} confirmed barcode intake (MKP001, MK002, MK003) and linked requisitions.`);
                  notify('Specimens Received Confirmed', 'Barcodes linked to patient requisitions.', 'emerald');
                }}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"
              >
                Confirm Receipt & Link Requisitions
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Flag Critical Value Modal */}
      {flagPatient && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleSendCritical} className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="bg-red-600 text-white px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Siren className="w-5 h-5" />
                <div>
                  <h3 className="text-sm font-bold">Flag Critical Value Alert</h3>
                  <p className="text-[11px] text-red-100">{flagPatient.name} • Req #{flagPatient.reqNumber}</p>
                </div>
              </div>
              <button type="button" onClick={() => setFlagPatient(null)} className="text-red-100 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Analyte</label>
                <input
                  type="text"
                  value={critAnalyte}
                  onChange={(e) => setCritAnalyte(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Value & Flag</label>
                <input
                  type="text"
                  value={critValue}
                  onChange={(e) => setCritValue(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-red-300 bg-red-50/40 text-xs font-bold text-red-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Lab Tech Note</label>
                <textarea
                  rows={2}
                  value={critNote}
                  onChange={(e) => setCritNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold cursor-pointer"
              >
                Send Critical Alert to Practice
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// ROLE 4: LABLINK PLATFORM ADMIN PORTAL
// =============================================================================

function AdminPortal({ state, setState, notify, addAudit }) {
  const [pName, setPName] = useState('');
  const [pDoctor, setPDoctor] = useState('');
  const [pRoute, setPRoute] = useState('Route W-01');
  const [pPrefix, setPPrefix] = useState('');
  const [pAddress, setPAddress] = useState('');

  const [lName, setLName] = useState('');
  const [lCity, setLCity] = useState('Bloemfontein');
  const [lCode, setLCode] = useState('');

  const openCritical = state.criticalAlerts.filter((a) => !a.acknowledgedAt).length;
  const activeStatRuns = state.pickups.filter((p) => p.urgency === 'STAT').length;

  const handleAddPractice = (e) => {
    e.preventDefault();
    if (!pName.trim() || !pDoctor.trim()) return;
    const item = {
      id: `PRC-${Date.now()}`,
      name: pName.trim(),
      doctor: pDoctor.trim(),
      route: pRoute,
      prefix: (pPrefix.trim() || pDoctor.slice(0, 2)).toUpperCase(),
      address: pAddress.trim() || 'Bloemfontein',
    };
    setState((prev) => ({ ...prev, practices: [...prev.practices, item] }));
    addAudit('ADMIN', `Added practice: ${item.doctor} (${item.name}).`);
    notify('Practice Added', `${item.doctor} added to ${item.route}.`, 'emerald');
    setPName('');
    setPDoctor('');
    setPPrefix('');
    setPAddress('');
  };

  const handleRemovePractice = (id, name) => {
    setState((prev) => ({ ...prev, practices: prev.practices.filter((p) => p.id !== id) }));
    addAudit('ADMIN', `Removed practice: ${name}.`);
    notify('Practice Removed', `${name} removed from platform.`, 'amber');
  };

  const handleAddLab = (e) => {
    e.preventDefault();
    if (!lName.trim()) return;
    const item = {
      id: `LAB-${Date.now()}`,
      name: lName.trim(),
      city: lCity.trim() || 'Bloemfontein',
      code: (lCode.trim() || lName.slice(0, 3)).toUpperCase(),
    };
    setState((prev) => ({ ...prev, labs: [...prev.labs, item] }));
    addAudit('ADMIN', `Added partner lab: ${item.name} (${item.city}).`);
    notify('Partner Lab Added', `${item.name} is now selectable across practices.`, 'emerald');
    setLName('');
    setLCode('');
  };

  const handleRemoveLab = (id, name) => {
    setState((prev) => ({ ...prev, labs: prev.labs.filter((l) => l.id !== id) }));
    addAudit('ADMIN', `Removed partner lab: ${name}.`);
    notify('Partner Lab Removed', `${name} removed from platform.`, 'amber');
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: 'Registered Practices', value: state.practices.length, color: 'text-teal-700' },
          { label: 'Partner Labs', value: state.labs.length, color: 'text-sky-700' },
          { label: 'Active Drivers', value: state.drivers.length, color: 'text-emerald-700' },
          { label: 'Open Critical Alerts', value: openCritical, color: 'text-red-600' },
          { label: 'Active STAT Runs', value: activeStatRuns, color: 'text-amber-600' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <p className="text-[11px] font-bold uppercase text-slate-500">{kpi.label}</p>
            <p className={`text-2xl font-black mt-1 ${kpi.color}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Manage Practices & Partner Labs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Practices */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <h3 className="text-sm font-black text-slate-900">Manage Practices</h3>
          <form onSubmit={handleAddPractice} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              required
              placeholder="Practice Name"
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
            <input
              type="text"
              required
              placeholder="Doctor Name"
              value={pDoctor}
              onChange={(e) => setPDoctor(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
            <input
              type="text"
              placeholder="Route Zone (e.g. Route W-01)"
              value={pRoute}
              onChange={(e) => setPRoute(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
            <input
              type="text"
              placeholder="Sticker Prefix (e.g. MK)"
              value={pPrefix}
              onChange={(e) => setPPrefix(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
            <input
              type="text"
              placeholder="Address"
              value={pAddress}
              onChange={(e) => setPAddress(e.target.value)}
              className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
            <button
              type="submit"
              className="sm:col-span-2 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
            >
              + Add Practice
            </button>
          </form>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 px-3">Doctor / Practice</th>
                  <th className="py-2 px-3">Prefix</th>
                  <th className="py-2 px-3">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.practices.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2 px-3">
                      <p className="font-bold text-slate-900">{p.doctor}</p>
                      <p className="text-[10px] text-slate-500">{p.name} • {p.route}</p>
                    </td>
                    <td className="py-2 px-3 font-mono font-bold text-teal-700">{p.prefix}</td>
                    <td className="py-2 px-3">
                      <button
                        onClick={() => handleRemovePractice(p.id, p.doctor)}
                        className="text-red-600 hover:underline font-bold cursor-pointer"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Partner Labs */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <h3 className="text-sm font-black text-slate-900">Manage Partner Labs</h3>
          <form onSubmit={handleAddLab} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              required
              placeholder="Lab Name"
              value={lName}
              onChange={(e) => setLName(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
            <input
              type="text"
              placeholder="Hub City"
              value={lCity}
              onChange={(e) => setLCity(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
            <input
              type="text"
              placeholder="Tenant Code"
              value={lCode}
              onChange={(e) => setLCode(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
            <button
              type="submit"
              className="sm:col-span-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
            >
              + Add Partner Lab
            </button>
          </form>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 px-3">Lab Name</th>
                  <th className="py-2 px-3">Code</th>
                  <th className="py-2 px-3">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.labs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2 px-3">
                      <p className="font-bold text-slate-900">{l.name}</p>
                      <p className="text-[10px] text-slate-500">{l.city}</p>
                    </td>
                    <td className="py-2 px-3 font-mono font-bold text-sky-700">{l.code}</td>
                    <td className="py-2 px-3">
                      <button
                        onClick={() => handleRemoveLab(l.id, l.name)}
                        className="text-red-600 hover:underline font-bold cursor-pointer"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Cross-Tenant System Audit Log */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
        <h3 className="text-sm font-black text-slate-900">Cross-Tenant System Audit Log</h3>
        <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
          {state.auditLog.map((entry) => (
            <div key={entry.id} className="py-2 flex items-start gap-3 text-xs">
              <span className="font-mono text-slate-400 shrink-0">{entry.time}</span>
              <span className={`px-2 py-0.5 rounded font-bold text-[10px] shrink-0 ${
                entry.type === 'CRITICAL' || entry.type === 'BREAKDOWN'
                  ? 'bg-red-100 text-red-700'
                  : entry.type === 'CRITICAL_ACK' || entry.type === 'COLLECTED'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-slate-100 text-slate-700'
              }`}>
                {entry.type}
              </span>
              <span className="text-slate-700">{entry.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```
