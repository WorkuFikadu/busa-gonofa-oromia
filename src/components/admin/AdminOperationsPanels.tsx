import React, { useState, useMemo } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { clustersData, getClusterById } from '../../data/clustersData';
import {
  ClusterId,
  Volunteer,
  DisasterCategory,
  AlertSeverity,
  EarlyWarningDispatchAlert,
  RBACRole,
  AuditLogEntry,
  StaffAccount,
  GadisaCouncilSession,
} from '../../types';
import {
  ROLE_CONFIG,
  PERMISSION_LABELS,
  AUDIT_STATUS_CONFIG,
  hasPermission,
} from './adminConfig';
import {
  Users,
  Search,
  Clock,
  CheckCircle2,
  Plus,
  X,
  Scale,
  Megaphone,
  Radio,
  Send,
  Shield,
  Lock,
  Terminal,
  Download,
  ChevronDown,
  ChevronUp,
  Database,
  RefreshCw,
  WifiOff,
  Bell,
  FileSpreadsheet,
  UserCheck,
  UserPlus,
  Trash2,
  KeyRound,
  ShieldAlert,
  Power,
  Check,
  Minus,
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/* 1. Volunteer & Gaammee Corps Operations Panel                              */
/* -------------------------------------------------------------------------- */
export const AdminVolunteersPanel: React.FC<{ clusterFilter: ClusterId | 'all' }> = ({ clusterFilter }) => {
  const {
    volunteers,
    incidents,
    updateVolunteerStatus,
    assignVolunteerToIncident,
    logVolunteerHours,
    currentUser,
  } = useAppState();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Volunteer['status']>('all');
  const [hourModalVol, setHourModalVol] = useState<Volunteer | null>(null);
  const [hoursValue, setHoursValue] = useState('8');
  const [activityNote, setActivityNote] = useState('');
  const [woredaInput, setWoredaInput] = useState('');

  const canManage = hasPermission(currentUser?.role, 'manage_volunteers');
  const openIncidents = useMemo(
    () => incidents.filter((inc) => inc.status !== 'resolved'),
    [incidents]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return volunteers.filter((v) => {
      if (clusterFilter !== 'all' && v.clusterId !== clusterFilter) return false;
      if (statusFilter !== 'all' && v.status !== statusFilter) return false;
      if (!q) return true;
      return (
        v.fullName.toLowerCase().includes(q) ||
        v.certificateCode.toLowerCase().includes(q) ||
        (v.woreda || '').toLowerCase().includes(q)
      );
    });
  }, [volunteers, clusterFilter, statusFilter, search]);

  const totalHours = useMemo(() => filtered.reduce((sum, v) => sum + v.hoursLogged, 0), [filtered]);

  const handleLogHoursSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hourModalVol || !canManage) return;
    const hrs = Math.max(1, Number(hoursValue) || 0);
    logVolunteerHours(hourModalVol.id, {
      date: new Date().toISOString().slice(0, 10),
      activity: activityNote.trim() || 'Field Humanitarian Relief & Assessment',
      hours: hrs,
      clusterId: hourModalVol.clusterId,
      woreda: woredaInput.trim() || hourModalVol.woreda || 'Cluster Hub',
      verifiedBy: currentUser?.fullName || 'Cluster Command',
    });
    setHourModalVol(null);
    setActivityNote('');
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Registered', value: filtered.length, color: 'text-gadaa-purple dark:text-regPurple-300' },
          { label: 'Deployed in Field', value: filtered.filter((v) => v.status === 'deployed').length, color: 'text-gadaa-green' },
          { label: 'Approved Standby', value: filtered.filter((v) => v.status === 'approved').length, color: 'text-blue-600' },
          { label: 'Verified Service Hours', value: `${totalHours.toLocaleString()}h`, color: 'text-amber-600' },
        ].map((kpi) => (
          <div key={kpi.label} className="glass-card rounded-xl border border-slate-200 dark:border-slate-700 p-4">
            <div className={`text-2xl font-black ${kpi.color}`}>{kpi.value}</div>
            <div className="text-xs font-semibold text-slate-500 mt-0.5">{kpi.label}</div>
          </div>
        ))}
      </div>

      <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search volunteer name, certificate code, or Aanaa..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | Volunteer['status'])}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending Verification</option>
          <option value="approved">Approved</option>
          <option value="deployed">Deployed</option>
        </select>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {filtered.map((vol) => {
          const cl = getClusterById(vol.clusterId);
          return (
            <div
              key={vol.id}
              className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-black text-slate-900 dark:text-white text-sm">{vol.fullName}</h3>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-gadaa-purple/10 text-gadaa-purple dark:text-regPurple-300">
                      {vol.ageGradeTier.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {cl.code} · {vol.woreda || 'Regional'} · {vol.phone}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                    <code className="text-[11px] text-gadaa-green font-mono">{vol.certificateCode}</code>
                    {vol.assignedIncidentTicket && (
                      <span className="text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        Mission: {vol.assignedIncidentTicket}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-black text-gadaa-green">{vol.hoursLogged}h</div>
                  <div className="text-[10px] text-slate-400">Logged</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {vol.skills.map((sk) => (
                  <span
                    key={sk}
                    className="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 capitalize"
                  >
                    {sk}
                  </span>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <select
                    disabled={!canManage}
                    value={vol.status}
                    onChange={(e) => updateVolunteerStatus(vol.id, e.target.value as Volunteer['status'])}
                    className="text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40"
                  >
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="deployed">Deployed</option>
                  </select>

                  <button
                    type="button"
                    disabled={!canManage}
                    onClick={() => {
                      setHourModalVol(vol);
                      setWoredaInput(vol.woreda || '');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gadaa-green hover:bg-gadaa-greenDark disabled:opacity-40 text-white text-xs font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Log Verified Hours
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">
                    Incident Mission:
                  </span>
                  <select
                    disabled={!canManage || vol.status === 'pending'}
                    value={vol.assignedIncidentTicket || ''}
                    onChange={(e) => assignVolunteerToIncident(vol.id, e.target.value)}
                    className="flex-1 text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40"
                  >
                    <option value="">Unassigned (Standby)</option>
                    {openIncidents.map((inc) => (
                      <option key={inc.id} value={inc.ticketNumber}>
                        {inc.ticketNumber} · {inc.woreda} ({inc.severity.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {hourModalVol && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setHourModalVol(null)}
        >
          <form
            onSubmit={handleLogHoursSubmit}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-gadaa-green" /> Log Hours · {hourModalVol.fullName}
              </h4>
              <button type="button" onClick={() => setHourModalVol(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Hours Served</label>
              <input
                type="number"
                min={1}
                max={200}
                value={hoursValue}
                onChange={(e) => setHoursValue(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Duty Aanaa / Hub</label>
              <input
                type="text"
                value={woredaInput}
                onChange={(e) => setWoredaInput(e.target.value)}
                placeholder="e.g. Dillo, Yabelo"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Field Activity Summary</label>
              <textarea
                rows={2}
                value={activityNote}
                onChange={(e) => setActivityNote(e.target.value)}
                placeholder="e.g. Grain distribution & borehole water chlorination"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-gadaa-green hover:bg-gadaa-greenDark text-white font-bold text-xs shadow"
            >
              Confirm & Record to Audit Ledger
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Gaaddisa Oversight Council Panel                                        */
/* -------------------------------------------------------------------------- */
export const AdminGadisaPanel: React.FC<{ clusterFilter: ClusterId | 'all' }> = ({ clusterFilter }) => {
  const { gadisaSessions, certifyGadisaSession, scheduleGadisaSession, currentUser } = useAppState();
  const { getLocalized } = useLanguage();

  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [newClusterId, setNewClusterId] = useState<ClusterId>(
    clusterFilter === 'all' ? 'central_oromia' : clusterFilter
  );
  const [newLevel, setNewLevel] = useState<GadisaCouncilSession['level']>('Cluster');
  const [newTitleEn, setNewTitleEn] = useState('');
  const [newQuarter, setNewQuarter] = useState('Q1 2027');
  const [newDate, setNewDate] = useState('2027-01-18');
  const [newChair, setNewChair] = useState(currentUser?.fullName || 'Dr. Jemal Hussein');
  const [newMobilizedM, setNewMobilizedM] = useState('120');
  const [newAgenda, setNewAgenda] = useState('Gumaata Variance Audit, Mana Kuusaa Grain Equity, Convoy POD Review');

  const canSignOff = hasPermission(currentUser?.role, 'gadisa_signoff');
  const sessions = gadisaSessions.filter(
    (s) => clusterFilter === 'all' || s.clusterId === clusterFilter
  );

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSignOff || !newTitleEn.trim()) return;
    scheduleGadisaSession({
      clusterId: newClusterId,
      level: newLevel,
      titleEn: newTitleEn.trim(),
      quarter: newQuarter.trim() || 'Q1 2027',
      scheduledDate: newDate,
      chairperson: newChair.trim() || 'Gaaddisa Oversight Chair',
      agendaFocus: newAgenda
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      mobilizedETB: Math.max(0, Number(newMobilizedM) || 0) * 1_000_000,
    });
    setNewTitleEn('');
    setShowScheduleForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="glass-card rounded-2xl border border-gadaa-purple/25 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gadaa-purple/10 flex items-center justify-center">
            <Scale className="w-5 h-5 text-gadaa-purple dark:text-regPurple-300" />
          </div>
          <div>
            <h3 className="font-black text-sm text-slate-900 dark:text-white">
              Proclamation 244/2014 &amp; Reg. 235/2015 Quarterly Gaaddisa Audits
            </h3>
            <p className="text-xs text-slate-500">
              Persistent oversight sign-off of Gumaata cash mobilization, Mana Kuusaa grain reserves, and Aanaa equity.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {canSignOff ? (
            <button
              type="button"
              onClick={() => setShowScheduleForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gadaa-purple hover:bg-purple-800 text-white text-xs font-bold shadow-sm"
            >
              {showScheduleForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              {showScheduleForm ? 'Cancel' : 'Schedule Gaaddisa Audit'}
            </button>
          ) : (
            <span className="text-[11px] font-bold px-3 py-1 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300">
              Sign-off requires Super-Admin or Gaaddisa Auditor clearance
            </span>
          )}
        </div>
      </div>

      {showScheduleForm && canSignOff && (
        <form
          onSubmit={handleCreateSession}
          className="glass-card rounded-2xl border border-gadaa-purple/30 p-5 space-y-4 bg-purple-50/30 dark:bg-purple-950/20"
        >
          <h4 className="font-black text-sm text-slate-900 dark:text-white">
            Schedule New Gaaddisa Oversight Session
          </h4>
          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Cluster</label>
              <select
                value={newClusterId}
                onChange={(e) => setNewClusterId(e.target.value as ClusterId)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
              >
                {clustersData.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} · {getLocalized(c.shortName)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Council Level</label>
              <select
                value={newLevel}
                onChange={(e) => setNewLevel(e.target.value as GadisaCouncilSession['level'])}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
              >
                <option value="Regional">Regional</option>
                <option value="Cluster">Cluster</option>
                <option value="City Admin">City Admin</option>
                <option value="Aanaa">Aanaa</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Quarter &amp; Date</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={newQuarter}
                  onChange={(e) => setNewQuarter(e.target.value)}
                  className="w-24 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                />
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="flex-1 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                Session Title
              </label>
              <input
                type="text"
                required
                value={newTitleEn}
                onChange={(e) => setNewTitleEn(e.target.value)}
                placeholder="e.g., Q1 West Oromia Emergency Water & Grain Equity Review"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                Audited Mobilized Funds (Millions ETB)
              </label>
              <input
                type="number"
                min={0}
                value={newMobilizedM}
                onChange={(e) => setNewMobilizedM(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Chairperson</label>
              <input
                type="text"
                required
                value={newChair}
                onChange={(e) => setNewChair(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                Agenda Focus (comma-separated)
              </label>
              <input
                type="text"
                value={newAgenda}
                onChange={(e) => setNewAgenda(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-gadaa-green hover:bg-gadaa-greenDark text-white text-xs font-bold shadow"
            >
              Publish Audit Session to Registry
            </button>
          </div>
        </form>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {sessions.map((ses) => {
          const isSigned = ses.status === 'completed' || Boolean(ses.signedBy);
          const cl = getClusterById(ses.clusterId);
          return (
            <div
              key={ses.id}
              className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-3.5 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-[11px] font-black uppercase text-gadaa-purple dark:text-regPurple-300">
                      {cl.code} · {ses.level} · {ses.quarter}
                    </span>
                    <h3 className="font-black text-base text-slate-900 dark:text-white mt-1">
                      {getLocalized(ses.title)}
                    </h3>
                  </div>
                  <span className="text-xs font-black text-gadaa-green bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-lg whitespace-nowrap">
                    ETB {(ses.mobilizedETB / 1000000).toFixed(0)}M
                  </span>
                </div>

                <div className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                  <span>
                    <strong className="text-slate-700 dark:text-slate-300">Chair:</strong> {ses.chairperson}
                  </span>
                  <span>
                    <strong className="text-slate-700 dark:text-slate-300">Date:</strong> {ses.scheduledDate}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {ses.agendaFocus.map((item) => (
                    <span
                      key={item}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium"
                    >
                      {item}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl leading-relaxed">
                  {ses.auditFinding}
                </p>

                {ses.signedBy && (
                  <div className="text-[11px] rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-3 py-2 text-emerald-800 dark:text-emerald-300">
                    <span className="font-bold">Certified by {ses.signedBy}</span>
                    {ses.signedAt && ` • ${new Date(ses.signedAt).toLocaleString()}`}
                    {ses.auditNotes && <p className="mt-1 italic">{ses.auditNotes}</p>}
                  </div>
                )}

                {!isSigned && canSignOff && (
                  <input
                    type="text"
                    value={notesById[ses.id] || ''}
                    onChange={(e) =>
                      setNotesById((prev) => ({ ...prev, [ses.id]: e.target.value }))
                    }
                    placeholder="Optional compliance certification notes before sign-off..."
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span
                  className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                    isSigned
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {isSigned ? 'audit verified' : ses.status}
                </span>
                <button
                  type="button"
                  disabled={!canSignOff || isSigned}
                  onClick={() => certifyGadisaSession(ses.id, notesById[ses.id])}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gadaa-purple hover:bg-purple-800 disabled:opacity-40 text-white text-xs font-bold transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isSigned ? 'Signed Off' : 'Certify Oversight'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Early Warning & Geo-Alert Broadcast Engine                              */
/* -------------------------------------------------------------------------- */
const ALERT_TEMPLATES: {
  id: string;
  label: string;
  hazard: DisasterCategory;
  severity: AlertSeverity;
  text: string;
}[] = [
  {
    id: 'drought',
    label: 'Drought Water Dispatch',
    hazard: 'drought',
    severity: 'critical',
    text: 'Akeekkachiisa Hongee: Booteen bishaanii fi nyaanni beeyladaa Wiirtuu Kilaastaraa irraa gara aanaalee miidhamaniitti ergameera.',
  },
  {
    id: 'flood',
    label: 'Awash Flood Warning',
    hazard: 'flood',
    severity: 'severe',
    text: 'Akeekkachiisa Lolaa: Roobni cimaan waan jiruuf jiraattonni qarqara lagaa gara lafa olka’aatti akka siqan ni hubachiisna.',
  },
  {
    id: 'pest',
    label: 'Crop Pest / Locust',
    hazard: 'crop_pest',
    severity: 'watch',
    text: 'Akeekkachiisa Ilbiisaa: Qonnaan bultoonni fi gareewwan tola-ooltotaa ooyiruu midhaanii hordofanii gabaasa *8181# irratti haa dabarsan.',
  },
  {
    id: 'idp',
    label: 'IDP Shelter Convoy',
    hazard: 'displacement',
    severity: 'severe',
    text: 'Birmannaa Hatattamaa: Midhaanii fi meeshaaleen mana jireenyaa Mana Kuusaa irraa gara gandoota buqqaatotaatti bobba’eera.',
  },
];

export const AdminAlertsPanel: React.FC = () => {
  const {
    tickerActive,
    tickerMessage,
    setTickerActive,
    setTickerMessage,
    earlyWarningAlerts,
    dispatchEarlyWarningAlert,
    logAction,
    currentUser,
  } = useAppState();
  const { t, getLocalized } = useLanguage();

  const [tickerDraft, setTickerDraft] = useState(tickerMessage || '');
  const [targetCluster, setTargetCluster] = useState<ClusterId>(currentUser?.assignedClusterId || 'south_oromia');
  const [aanaaleeInput, setAanaaleeInput] = useState('Dillo, Moyale, Yabelo');
  const [hazardType, setHazardType] = useState<DisasterCategory>('drought');
  const [severity, setSeverity] = useState<AlertSeverity>('severe');
  const [channel, setChannel] = useState<EarlyWarningDispatchAlert['channel']>('USSD *8181# + SMS');
  const [alertTextMain, setAlertTextMain] = useState('');
  const [alertTextOm, setAlertTextOm] = useState('');
  const [alertTextAm, setAlertTextAm] = useState('');
  const [showMultilingual, setShowMultilingual] = useState(false);
  const [recipientsEst, setRecipientsEst] = useState('45000');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const canBroadcast = hasPermission(currentUser?.role, 'broadcast_alerts');

  const notifySaved = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => setStatusNotice(null), 5000);
  };

  const handleDispatchAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canBroadcast || !alertTextMain.trim()) return;
    const targets = aanaaleeInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const primary = alertTextMain.trim();
    dispatchEarlyWarningAlert({
      clusterId: targetCluster,
      targetAanaalee: targets.length > 0 ? targets : ['Cluster Hub'],
      hazardType,
      severity,
      channel,
      message: {
        en: primary,
        om: alertTextOm.trim() || primary,
        am: alertTextAm.trim() || primary,
      },
      recipientsReached: Math.max(500, Number(recipientsEst) || 25000),
    });
    setAlertTextMain('');
    setAlertTextOm('');
    setAlertTextAm('');
    notifySaved(`Geo-targeted ${severity.toUpperCase()} ${hazardType.replace('_', ' ')} alert dispatched via ${channel}.`);
  };

  return (
    <div className="space-y-6">
      {!canBroadcast && (
        <div className="rounded-2xl border-2 border-amber-400/60 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-2 font-bold">
            <Lock className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>
              Read-Only Mode ({ROLE_CONFIG[currentUser?.role || 'woreda_operator'].shortLabel}): Regional alert broadcasting requires Super Admin, Cluster VP, Gaaddisa Auditor, or Sub-Center Desk clearance.
            </span>
          </div>
        </div>
      )}

      {statusNotice && (
        <div className="rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{statusNotice}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Portal Marquee Ticker Control */}
        <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 text-sm">
              <Megaphone className="w-5 h-5 text-gadaa-red" />
              {t.rbac?.emergencyTickerToggle || 'Portal Top Emergency Ticker'}
            </h3>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                disabled={!canBroadcast}
                checked={tickerActive}
                onChange={(e) => {
                  setTickerActive(e.target.checked);
                  logAction(
                    'TICKER_TOGGLED',
                    'Emergency Ticker',
                    `Ticker ${e.target.checked ? 'activated' : 'deactivated'}`
                  );
                  notifySaved(`Portal emergency ticker ${e.target.checked ? 'activated' : 'paused'}.`);
                }}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 rounded-full peer dark:bg-slate-700 peer-checked:bg-gadaa-red after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full" />
            </label>
          </div>

          {tickerMessage && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 text-xs text-red-700 dark:text-red-300 flex items-start justify-between gap-2">
              <div>
                <strong>Active Custom Broadcast:</strong> {tickerMessage}
              </div>
              {canBroadcast && (
                <button
                  type="button"
                  onClick={() => {
                    setTickerMessage('');
                    setTickerDraft('');
                    notifySaved('Restored default regional emergency ticker.');
                  }}
                  className="text-[11px] font-bold underline flex-shrink-0 hover:text-red-900"
                >
                  Reset
                </button>
              )}
            </div>
          )}

          <textarea
            disabled={!canBroadcast}
            value={tickerDraft}
            onChange={(e) => setTickerDraft(e.target.value)}
            placeholder="Write Regional / Cluster emergency marquee message to show at top of portal..."
            rows={4}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-gadaa-red/40 disabled:opacity-50"
          />

          <button
            type="button"
            disabled={!canBroadcast || !tickerDraft.trim()}
            onClick={() => {
              setTickerMessage(tickerDraft.trim());
              logAction('TICKER_UPDATED', 'Emergency Ticker', `Broadcasted: "${tickerDraft.slice(0, 60)}"`);
              notifySaved('Updated portal header emergency ticker live.');
            }}
            className="w-full bg-gadaa-red hover:bg-red-700 disabled:opacity-40 text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow transition-colors"
          >
            <Megaphone className="w-4 h-4" /> Broadcast Updated Alert to Portal Header
          </button>
        </div>

        {/* Targeted Cluster Geo-Alert Dispatch */}
        <form
          onSubmit={handleDispatchAlert}
          className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 text-sm">
              <Radio className="w-5 h-5 text-gadaa-purple" />
              Targeted Cluster & Aanaa Geo-Alert Dispatch
            </h3>
            <button
              type="button"
              onClick={() => setShowMultilingual((v) => !v)}
              className="text-[11px] font-bold text-gadaa-purple dark:text-regPurple-300 hover:underline"
            >
              {showMultilingual ? 'Single Message' : '+ Custom OM / AM'}
            </button>
          </div>

          {/* Quick Hazard Templates */}
          <div className="flex flex-wrap gap-1.5">
            {ALERT_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                disabled={!canBroadcast}
                onClick={() => {
                  setHazardType(tpl.hazard);
                  setSeverity(tpl.severity);
                  setAlertTextMain(tpl.text);
                }}
                className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-gadaa-purple hover:text-white text-slate-700 dark:text-slate-300 disabled:opacity-40 transition-colors"
              >
                + {tpl.label}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Target Cluster</label>
              <select
                disabled={!canBroadcast}
                value={targetCluster}
                onChange={(e) => setTargetCluster(e.target.value as ClusterId)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
              >
                {clustersData.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} · {getLocalized(c.shortName)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Delivery Channel</label>
              <select
                disabled={!canBroadcast}
                value={channel}
                onChange={(e) => setChannel(e.target.value as EarlyWarningDispatchAlert['channel'])}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
              >
                <option value="USSD *8181# + SMS">USSD *8181# + SMS</option>
                <option value="Push + SMS">Push + SMS</option>
                <option value="Radio + Siren">Radio + Siren</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Hazard Type</label>
              <select
                disabled={!canBroadcast}
                value={hazardType}
                onChange={(e) => setHazardType(e.target.value as DisasterCategory)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold capitalize"
              >
                {(['drought', 'flood', 'landslide', 'displacement', 'crop_pest', 'livestock_disease'] as DisasterCategory[]).map(
                  (h) => (
                    <option key={h} value={h}>
                      {h.replace('_', ' ')}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Severity Level</label>
              <select
                disabled={!canBroadcast}
                value={severity}
                onChange={(e) => setSeverity(e.target.value as AlertSeverity)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold uppercase"
              >
                <option value="watch">Watch</option>
                <option value="severe">Severe</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Target Aanaalee (comma-separated)</label>
              <input
                disabled={!canBroadcast}
                type="text"
                value={aanaaleeInput}
                onChange={(e) => setAanaaleeInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Est. Recipients</label>
              <input
                disabled={!canBroadcast}
                type="number"
                value={recipientsEst}
                onChange={(e) => setRecipientsEst(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
              />
            </div>
          </div>

          <textarea
            disabled={!canBroadcast}
            rows={3}
            value={alertTextMain}
            onChange={(e) => setAlertTextMain(e.target.value)}
            placeholder="Write actionable hazard guidance & evacuation/water convoy instructions..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs resize-none focus:outline-none focus:ring-2 focus:ring-gadaa-purple/40 disabled:opacity-50"
            required
          />

          {showMultilingual && (
            <div className="grid sm:grid-cols-2 gap-2.5">
              <textarea
                disabled={!canBroadcast}
                rows={2}
                value={alertTextOm}
                onChange={(e) => setAlertTextOm(e.target.value)}
                placeholder="Afaan Oromoo (optional override)..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs resize-none"
              />
              <textarea
                disabled={!canBroadcast}
                rows={2}
                value={alertTextAm}
                onChange={(e) => setAlertTextAm(e.target.value)}
                placeholder="Amharic / አማርኛ (optional override)..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs resize-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={!canBroadcast || !alertTextMain.trim()}
            className="w-full bg-gradient-to-r from-gadaa-purple to-indigo-700 hover:opacity-95 disabled:opacity-40 text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow transition-opacity"
          >
            <Send className="w-3.5 h-3.5" /> Dispatch Geo-Targeted Early Warning
          </button>
        </form>
      </div>

      {/* Dispatched Alerts Log */}
      <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-3">
        <h4 className="font-bold text-sm text-slate-900 dark:text-white">
          Dispatched Early Warning History ({earlyWarningAlerts.length})
        </h4>
        <div className="space-y-2.5">
          {earlyWarningAlerts.map((al) => {
            const cl = getClusterById(al.clusterId);
            return (
              <div
                key={al.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-black text-gadaa-purple dark:text-regPurple-300">{cl.code}</span>
                    <span className="uppercase font-black px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 text-[10px]">
                      {al.severity} · {al.hazardType}
                    </span>
                    <span className="font-semibold text-slate-600 dark:text-slate-300">{al.channel}</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-200">{getLocalized(al.message)}</p>
                  <div className="text-[11px] text-slate-500">Targets: {al.targetAanaalee.join(', ')}</div>
                </div>
                <div className="text-left sm:text-right flex-shrink-0">
                  <div className="font-black text-gadaa-green">{al.recipientsReached.toLocaleString()} reached</div>
                  <div className="text-[11px] text-slate-400">{new Date(al.timestamp).toLocaleString()}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Users, Roles & Access Control Matrix Panel                              */
/* -------------------------------------------------------------------------- */
export const AdminGovernancePanel: React.FC = () => {
  const {
    currentUser,
    staffAccounts,
    addStaffUser,
    updateStaffUser,
    removeStaffUser,
    login,
    logAction,
    logout,
  } = useAppState();
  const { language, getLocalized } = useLanguage();
  const [switchRole, setSwitchRole] = useState<RBACRole>(currentUser?.role || 'super_admin');
  const [switchCluster, setSwitchCluster] = useState<ClusterId>(currentUser?.assignedClusterId || 'central_oromia');

  const [userSearch, setUserSearch] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassphrase, setNewPassphrase] = useState('');
  const [newRole, setNewRole] = useState<RBACRole>('cluster_vp');
  const [newCluster, setNewCluster] = useState<ClusterId>('central_oromia');
  const [newWoreda, setNewWoreda] = useState('');
  const [newBadgeId, setNewBadgeId] = useState('');
  const [userActionMsg, setUserActionMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [resetTarget, setResetTarget] = useState<StaffAccount | null>(null);
  const [resetPassValue, setResetPassValue] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const canManageRBAC = hasPermission(currentUser?.role, 'manage_rbac');
  const canManageUsers = hasPermission(currentUser?.role, 'manage_users');

  const showNotice = (ok: boolean, text: string) => {
    setUserActionMsg({ ok, text });
    window.setTimeout(() => setUserActionMsg(null), 5000);
  };

  const filteredStaff = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return staffAccounts.filter((acc) => {
      if (!q) return true;
      return (
        acc.fullName.toLowerCase().includes(q) ||
        acc.username.toLowerCase().includes(q) ||
        acc.badgeId.toLowerCase().includes(q) ||
        acc.role.toLowerCase().includes(q) ||
        (acc.assignedWoreda || '').toLowerCase().includes(q)
      );
    });
  }, [staffAccounts, userSearch]);

  const userStats = useMemo(
    () => ({
      total: staffAccounts.length,
      admins: staffAccounts.filter((a) => a.role === 'super_admin' && a.isActive).length,
      active: staffAccounts.filter((a) => a.isActive).length,
      suspended: staffAccounts.filter((a) => !a.isActive).length,
    }),
    [staffAccounts]
  );

  const handleApplyContext = () => {
    if (!currentUser || !canManageRBAC) return;
    login(currentUser.username, switchRole, switchCluster);
    logAction(
      'RBAC_SCOPE_SWITCHED',
      'System Governance',
      `Operator ${currentUser.username} switched active clearance to ${switchRole} (${switchCluster})`,
      'WARNING',
      switchCluster
    );
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageUsers) return;
    const res = addStaffUser({
      username: newUsername,
      fullName: newFullName,
      role: newRole,
      assignedClusterId: newCluster,
      assignedWoreda: newWoreda,
      badgeId: newBadgeId,
      passphrase: newPassphrase,
    });
    if (!res.ok) {
      showNotice(false, res.error || 'Could not create user.');
      return;
    }
    showNotice(true, `Created staff account "${res.user?.username}" (${ROLE_CONFIG[newRole].shortLabel}).`);
    setNewFullName('');
    setNewUsername('');
    setNewPassphrase('');
    setNewWoreda('');
    setNewBadgeId('');
  };

  const handleResetPassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget || !canManageUsers) return;
    if (resetPassValue.length < 4) {
      showNotice(false, 'New passphrase must be at least 4 characters.');
      return;
    }
    const res = updateStaffUser(resetTarget.id, { passphrase: resetPassValue });
    if (!res.ok) {
      showNotice(false, res.error || 'Could not reset passphrase.');
      return;
    }
    showNotice(true, `Passphrase updated for "${resetTarget.username}".`);
    setResetTarget(null);
    setResetPassValue('');
  };

  return (
    <div className="space-y-6">
      {/* System Administrator Full-Control Banner OR Non-Admin Escalation Notice */}
      {canManageUsers ? (
        <div className="rounded-2xl border-2 border-gadaa-green/40 bg-gradient-to-r from-emerald-50 via-white to-purple-50 dark:from-emerald-950/30 dark:via-slate-900 dark:to-purple-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gadaa-green to-gadaa-purple text-white flex items-center justify-center flex-shrink-0 shadow">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-gadaa-green dark:text-emerald-300">
                System Administrator · Full System Control Active
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                You hold full Tier-1 authority across all 6 Clusters: add or remove staff users, assign roles, reset passphrases, confirm payments, dispatch convoys, rebalance hubs, broadcast alerts, and export ledgers.
              </p>
            </div>
          </div>
          <span className="text-[11px] font-black px-3 py-1 rounded-full bg-gadaa-red text-white">
            ALL MODULES UNLOCKED
          </span>
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-amber-400/60 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5 text-amber-900 dark:text-amber-200">
            <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-black">System Administrator Required to Add / Edit / Remove Users</div>
              <div className="mt-0.5">
                You are currently signed in as <strong>{currentUser?.fullName}</strong> (
                {ROLE_CONFIG[currentUser?.role || 'woreda_operator'].shortLabel}). Log out and sign in as{' '}
                <code className="font-mono font-bold">admin</code> (System Administrator) to manage staff accounts and full-system controls.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="px-3.5 py-2 rounded-xl bg-gadaa-red hover:bg-red-700 text-white font-bold shadow"
          >
            Log Out & Switch to System Admin
          </button>
        </div>
      )}

      {/* Active Session & Role Simulator */}
      {currentUser && (
        <div className="glass-card rounded-2xl border border-gadaa-purple/30 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-gadaa-green to-gadaa-purple text-white flex items-center justify-center font-black text-base shadow">
              {currentUser.fullName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-black text-base text-slate-900 dark:text-white">{currentUser.fullName}</h3>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${ROLE_CONFIG[currentUser.role].badgeClass}`}>
                  {ROLE_CONFIG[currentUser.role].tier}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Username: <code className="font-mono font-bold text-slate-700 dark:text-slate-300">{currentUser.username}</code> · Badge:{' '}
                <code className="font-mono font-bold text-gadaa-green">{currentUser.badgeId}</code> · Scope:{' '}
                <strong>{getClusterById(currentUser.assignedClusterId || 'central_oromia').code}</strong>
              </div>
            </div>
          </div>

          {canManageRBAC && (
            <div className="flex flex-wrap items-center gap-2 bg-slate-50 dark:bg-slate-800/70 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <select
                value={switchRole}
                onChange={(e) => setSwitchRole(e.target.value as RBACRole)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
              >
                {(Object.keys(ROLE_CONFIG) as RBACRole[]).map((r) => (
                  <option key={r} value={r}>
                    {ROLE_CONFIG[r].shortLabel}
                  </option>
                ))}
              </select>
              <select
                value={switchCluster}
                onChange={(e) => setSwitchCluster(e.target.value as ClusterId)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
              >
                {clustersData.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} · {getLocalized(c.shortName)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleApplyContext}
                className="px-3 py-1.5 rounded-lg bg-gadaa-purple hover:bg-purple-800 text-white text-xs font-bold inline-flex items-center gap-1"
              >
                <UserCheck className="w-3.5 h-3.5" /> Apply Role Scope
              </button>
            </div>
          )}
        </div>
      )}

      {/* User KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Staff Accounts', value: userStats.total, color: 'text-gadaa-purple dark:text-regPurple-300' },
          { label: 'System Administrators', value: userStats.admins, color: 'text-gadaa-red' },
          { label: 'Active Accounts', value: userStats.active, color: 'text-gadaa-green' },
          { label: 'Suspended Accounts', value: userStats.suspended, color: 'text-amber-600' },
        ].map((item) => (
          <div key={item.label} className="glass-card rounded-xl border border-slate-200 dark:border-slate-700 p-4">
            <div className={`text-2xl font-black ${item.color}`}>{item.value}</div>
            <div className="text-xs font-semibold text-slate-500 mt-0.5">{item.label}</div>
          </div>
        ))}
      </div>

      {userActionMsg && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-bold flex items-center gap-2 ${
            userActionMsg.ok
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-800 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950/40 border-red-300 text-red-700 dark:text-red-300'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{userActionMsg.text}</span>
        </div>
      )}

      {/* System Administrator: Add User Form */}
      {canManageUsers && (
        <form
          onSubmit={handleCreateUser}
          className="glass-card rounded-2xl border-2 border-gadaa-green/35 p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-gadaa-green" />
              Add New Staff / System User
            </h3>
            <span className="text-[11px] text-slate-500">Immediately usable on Staff Sign-In Portal</span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Full Name *</label>
              <input
                required
                type="text"
                value={newFullName}
                onChange={(e) => setNewFullName(e.target.value)}
                placeholder="e.g. Obbo Tadesse Tolasa"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Username *</label>
              <input
                required
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="e.g. tadesse.t"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Access Passphrase *</label>
              <input
                required
                type="password"
                minLength={4}
                value={newPassphrase}
                onChange={(e) => setNewPassphrase(e.target.value)}
                placeholder="Min 4 characters"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Badge ID (Optional)</label>
              <input
                type="text"
                value={newBadgeId}
                onChange={(e) => setNewBadgeId(e.target.value)}
                placeholder="Auto if blank"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Governance Role *</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as RBACRole)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
              >
                {(Object.keys(ROLE_CONFIG) as RBACRole[]).map((r) => (
                  <option key={r} value={r}>
                    {ROLE_CONFIG[r].shortLabel} ({ROLE_CONFIG[r].tier})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Cluster Scope *</label>
              <select
                value={newCluster}
                onChange={(e) => setNewCluster(e.target.value as ClusterId)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
              >
                {clustersData.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} · {getLocalized(c.shortName)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Aanaa / Woreda</label>
              <input
                type="text"
                value={newWoreda}
                onChange={(e) => setNewWoreda(e.target.value)}
                placeholder="Optional (e.g. Adama)"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-gradient-to-r from-gadaa-green to-gadaa-purple hover:opacity-95 text-white font-bold shadow flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Staff User
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Managed Staff User Directory (Add / Edit / Suspend / Remove) */}
      <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-gadaa-purple" />
            Managed Staff Directory ({filteredStaff.length} / {staffAccounts.length})
          </h3>
          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search user, badge, role..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase">
              <tr>
                {['Staff User & Badge', 'Role Clearance', 'Cluster Scope', 'Status', 'System Admin Actions'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-bold whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredStaff.map((acc) => {
                const isSelf = acc.username.toLowerCase() === currentUser?.username.toLowerCase();
                return (
                  <tr key={acc.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <span>{acc.fullName}</span>
                        {acc.isProtectedRoot && (
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-red-100 text-red-700">
                            ROOT
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        @{acc.username} · {acc.badgeId}
                        {acc.assignedWoreda ? ` · ${acc.assignedWoreda}` : ''}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {canManageUsers && !acc.isProtectedRoot ? (
                        <select
                          value={acc.role}
                          onChange={(e) => {
                            const res = updateStaffUser(acc.id, { role: e.target.value as RBACRole });
                            if (!res.ok) showNotice(false, res.error || 'Role update blocked');
                            else showNotice(true, `Updated role for @${acc.username}.`);
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold text-xs"
                        >
                          {(Object.keys(ROLE_CONFIG) as RBACRole[]).map((r) => (
                            <option key={r} value={r}>
                              {ROLE_CONFIG[r].shortLabel}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${ROLE_CONFIG[acc.role].badgeClass}`}>
                          {ROLE_CONFIG[acc.role].shortLabel}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {canManageUsers ? (
                        <select
                          value={acc.assignedClusterId}
                          onChange={(e) => {
                            const res = updateStaffUser(acc.id, { assignedClusterId: e.target.value as ClusterId });
                            if (!res.ok) showNotice(false, res.error || 'Cluster update failed');
                            else showNotice(true, `Updated cluster for @${acc.username}.`);
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold text-xs"
                        >
                          {clustersData.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.code} · {getLocalized(c.shortName)}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="font-bold text-gadaa-purple dark:text-regPurple-300">
                          {getClusterById(acc.assignedClusterId).code}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          acc.isActive
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                            : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                        }`}
                      >
                        {acc.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {canManageUsers ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setResetTarget(acc);
                              setResetPassValue('');
                            }}
                            title="Reset Passphrase"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-gadaa-purple hover:text-white font-bold transition-colors"
                          >
                            <KeyRound className="w-3 h-3" /> Key
                          </button>

                          {!acc.isProtectedRoot && !isSelf && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  const res = updateStaffUser(acc.id, { isActive: !acc.isActive });
                                  if (!res.ok) showNotice(false, res.error || 'Status update blocked');
                                  else
                                    showNotice(
                                      true,
                                      `${acc.isActive ? 'Suspended' : 'Activated'} @${acc.username}.`
                                    );
                                }}
                                title={acc.isActive ? 'Suspend Account' : 'Activate Account'}
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg font-bold transition-colors ${
                                  acc.isActive
                                    ? 'bg-amber-100 text-amber-800 hover:bg-amber-500 hover:text-white'
                                    : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-600 hover:text-white'
                                }`}
                              >
                                <Power className="w-3 h-3" /> {acc.isActive ? 'Suspend' : 'Activate'}
                              </button>

                              {confirmDeleteId === acc.id ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = removeStaffUser(acc.id);
                                    setConfirmDeleteId(null);
                                    if (!res.ok) showNotice(false, res.error || 'Delete blocked');
                                    else showNotice(true, `Removed user @${acc.username}.`);
                                  }}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-red-600 text-white font-black"
                                >
                                  Confirm Remove
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(acc.id)}
                                  title="Remove User"
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-600 hover:text-white font-bold transition-colors"
                                >
                                  <Trash2 className="w-3 h-3" /> Remove
                                </button>
                              )}
                            </>
                          )}

                          {acc.isActive && !isSelf && (
                            <button
                              type="button"
                              onClick={() => {
                                login(acc.username, acc.role, acc.assignedClusterId, acc.fullName);
                                showNotice(true, `Switched active session to @${acc.username}.`);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-gadaa-green/10 text-gadaa-green hover:bg-gadaa-green hover:text-white font-bold transition-colors"
                            >
                              Switch
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">System Admin Only</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Passphrase Reset Modal */}
      {resetTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setResetTarget(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleResetPassSubmit}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 max-w-sm w-full p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-gadaa-purple" /> Reset Passphrase (@{resetTarget.username})
              </h4>
              <button type="button" onClick={() => setResetTarget(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              required
              minLength={4}
              type="password"
              value={resetPassValue}
              onChange={(e) => setResetPassValue(e.target.value)}
              placeholder="Enter new passphrase (min 4 chars)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-gadaa-purple text-white text-xs font-bold"
              >
                Save Passphrase
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Role-Based Capability Matrix */}
      <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 overflow-x-auto">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Shield className="w-4 h-4 text-gadaa-purple" /> 2026 RBAC Policy & Permission Matrix
          </h3>
          <span className="text-[11px] text-slate-500">5 Governance Tiers</span>
        </div>
        <table className="w-full text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
            <tr>
              <th className="text-left px-4 py-3 font-bold">Capability / System Module</th>
              {(Object.keys(ROLE_CONFIG) as RBACRole[]).map((roleKey) => (
                <th key={roleKey} className="text-center px-3 py-3 font-bold whitespace-nowrap">
                  {ROLE_CONFIG[roleKey].shortLabel}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {PERMISSION_LABELS.map((perm) => (
              <tr key={perm.key} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-800 dark:text-white">{perm.label}</div>
                  <div className="text-[11px] text-slate-500">{perm.description}</div>
                </td>
                {(Object.keys(ROLE_CONFIG) as RBACRole[]).map((roleKey) => {
                  const allowed = ROLE_CONFIG[roleKey].permissions.includes(perm.key);
                  return (
                    <td key={roleKey} className="px-3 py-3 text-center">
                      {allowed ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400">
                          <Minus className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Role Cards & 6-Cluster Command Roster */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="space-y-3">
          <h4 className="font-black text-sm text-slate-800 dark:text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-gadaa-green" /> Statutory Governance Tiers
          </h4>
          {(Object.entries(ROLE_CONFIG) as [RBACRole, (typeof ROLE_CONFIG)[RBACRole]][]).map(([roleKey, cfg]) => (
            <div key={roleKey} className={`${cfg.bg} rounded-2xl border p-4`}>
              <div className="flex items-center justify-between gap-2">
                <h5 className={`font-black text-sm ${cfg.color}`}>
                  {language === 'om' ? cfg.labelOm : cfg.label}
                </h5>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${cfg.badgeClass}`}>{cfg.tier}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{cfg.scope}</p>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <h4 className="font-black text-sm text-slate-800 dark:text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-gadaa-purple" /> Authorized 6-Cluster Executive Roster
          </h4>
          <div className="space-y-2.5">
            {clustersData.map((c) => (
              <div
                key={c.id}
                className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-black text-gadaa-purple dark:text-regPurple-300">
                    {c.code} · {getLocalized(c.name)}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">{c.primaryHubs.join(' & ')}</span>
                </div>
                <div className="font-bold text-slate-900 dark:text-white">{c.chiefAdministrator}</div>
                <div className="text-[11px] text-slate-500">
                  <div>{c.deputies.development}</div>
                  <div>{c.deputies.peaceAndJustice}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Immutable Audit Log & System Diagnostics Panel                          */
/* -------------------------------------------------------------------------- */
export const AdminAuditPanel: React.FC<{ onExportJSON: () => void }> = ({ onExportJSON }) => {
  const {
    auditLog,
    offlinePendingCount,
    syncOfflineQueue,
    notificationsEnabled,
    enablePushAlerts,
    cloudSyncStatus,
    refreshFromCloud,
    currentUser,
  } = useAppState();

  const [expandedAudit, setExpandedAudit] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AuditLogEntry['status']>('ALL');

  const canExport = hasPermission(currentUser?.role, 'export_ledger');

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return auditLog.filter((entry) => {
      if (statusFilter !== 'ALL' && entry.status !== statusFilter) return false;
      if (!q) return true;
      return (
        entry.action.toLowerCase().includes(q) ||
        entry.actor.toLowerCase().includes(q) ||
        entry.targetModule.toLowerCase().includes(q) ||
        entry.details.toLowerCase().includes(q)
      );
    });
  }, [auditLog, statusFilter, search]);

  const handleExportCSV = () => {
    const header = ['ID', 'Timestamp', 'Status', 'Action', 'Module', 'Actor', 'Role', 'Cluster', 'Details'];
    const rows = filteredEntries.map((e) =>
      [e.id, e.timestamp, e.status, e.action, e.targetModule, e.actor, e.role, e.clusterId || 'all', e.details]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `busa-gonofa-audit-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* System Diagnostics & Sync Controls */}
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-gadaa-green" /> Cloud / Local State
            </div>
            <div className="text-sm font-black text-slate-900 dark:text-white mt-1 capitalize">
              {cloudSyncStatus.replace('-', ' ')}
            </div>
          </div>
          <button
            type="button"
            onClick={() => void refreshFromCloud()}
            className="px-3 py-1.5 rounded-xl bg-gadaa-purple/10 hover:bg-gadaa-purple hover:text-white text-gadaa-purple dark:text-regPurple-300 text-xs font-bold transition-colors inline-flex items-center gap-1"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${cloudSyncStatus === 'syncing' ? 'animate-spin' : ''}`} /> Sync
          </button>
        </div>

        <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <WifiOff className="w-3.5 h-3.5 text-amber-500" /> Offline Kebele Queue
            </div>
            <div className="text-sm font-black text-slate-900 dark:text-white mt-1">
              {offlinePendingCount} pending records
            </div>
          </div>
          <button
            type="button"
            disabled={offlinePendingCount === 0}
            onClick={() => void syncOfflineQueue()}
            className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white text-xs font-bold"
          >
            Flush Queue
          </button>
        </div>

        <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5 text-gadaa-red" /> Push Hazard Alerts
            </div>
            <div className="text-sm font-black text-slate-900 dark:text-white mt-1">
              {notificationsEnabled ? 'Enabled (Browser)' : 'Not Enabled'}
            </div>
          </div>
          <button
            type="button"
            disabled={notificationsEnabled}
            onClick={() => void enablePushAlerts()}
            className="px-3 py-1.5 rounded-xl bg-gadaa-green hover:bg-gadaa-greenDark disabled:opacity-40 text-white text-xs font-bold"
          >
            {notificationsEnabled ? 'Active' : 'Enable'}
          </button>
        </div>
      </div>

      {/* Audit Toolbar */}
      <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-gadaa-purple" />
          <h3 className="font-bold text-sm text-slate-800 dark:text-white">
            Immutable Audit Trail ({filteredEntries.length} / {auditLog.length})
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-1 justify-end">
          <div className="relative min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search actor, action, details..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | AuditLogEntry['status'])}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
          >
            <option value="ALL">All Severities</option>
            <option value="SUCCESS">SUCCESS</option>
            <option value="WARNING">WARNING</option>
            <option value="CRITICAL">CRITICAL</option>
          </select>

          <button
            type="button"
            disabled={!canExport}
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-gadaa-green disabled:opacity-40 px-3 py-1.5 rounded-xl text-xs font-bold"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-gadaa-green" /> Export CSV
          </button>

          <button
            type="button"
            disabled={!canExport}
            onClick={onExportJSON}
            className="inline-flex items-center gap-1.5 bg-gadaa-purple hover:bg-purple-800 disabled:opacity-40 text-white px-3 py-1.5 rounded-xl text-xs font-bold"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON
          </button>
        </div>
      </div>

      {/* Audit Entries Terminal */}
      <div className="font-mono text-xs space-y-2 max-h-[540px] overflow-y-auto pr-1">
        {filteredEntries.map((entry) => {
          const statusCfg = AUDIT_STATUS_CONFIG[entry.status];
          const isExpanded = expandedAudit === entry.id;
          return (
            <div
              key={entry.id}
              className="bg-slate-900 dark:bg-slate-950 rounded-xl p-3.5 border border-slate-800 hover:border-slate-600 transition-colors cursor-pointer"
              onClick={() => setExpandedAudit(isExpanded ? null : entry.id)}
            >
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${statusCfg.dot}`} />
                <span className="text-slate-400 whitespace-nowrap">{new Date(entry.timestamp).toLocaleString()}</span>
                <span className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${statusCfg.badge}`}>{entry.status}</span>
                <span className="text-amber-400 font-bold">[{entry.action}]</span>
                <span className="text-slate-300 truncate">{entry.targetModule}</span>
                <span className="ml-auto text-slate-500">
                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </span>
              </div>
              {isExpanded && (
                <div className="mt-2.5 pt-2.5 border-t border-slate-800 text-slate-400 grid sm:grid-cols-2 gap-1.5">
                  <div>
                    actor: <span className="text-emerald-400">{entry.actor}</span>
                  </div>
                  <div>
                    role: <span className="text-purple-400">{entry.role}</span> · ip: {entry.ipAddress}
                  </div>
                  {entry.clusterId && (
                    <div>
                      cluster: <span className="text-amber-300">{entry.clusterId}</span>
                    </div>
                  )}
                  <div className="sm:col-span-2">
                    details: <span className="text-slate-200">{entry.details}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
