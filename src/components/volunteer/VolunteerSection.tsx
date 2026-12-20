import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import { zonesData } from '../../data/zonesData';
import { clustersData, getClusterById } from '../../data/clustersData';
import { Volunteer, ClusterId } from '../../types';
import {
  Users,
  Heart,
  Briefcase,
  MapPin,
  CheckCircle2,
  ChevronRight,
  Shield,
  Stethoscope,
  Truck,
  HandHeart,
  Clock,
  Award,
  QrCode,
  Printer,
  X,
  Plus,
} from 'lucide-react';

const SKILL_OPTIONS = [
  { id: 'medical', label: 'Medical / First Aid', icon: Stethoscope },
  { id: 'logistics', label: 'Logistics / Grain Transport', icon: Truck },
  { id: 'social_work', label: 'Social Work / Counseling', icon: Heart },
  { id: 'security', label: 'Community Safety / Kebele', icon: Shield },
  { id: 'distribution', label: 'Aid Distribution & Audit', icon: HandHeart },
  { id: 'admin', label: 'Engineering / Data Sync', icon: Briefcase },
];

const generateId = () => Math.random().toString(36).slice(2, 10).toUpperCase();

const VolunteerCertificateModal: React.FC<{ volunteer: Volunteer; onClose: () => void }> = ({
  volunteer,
  onClose,
}) => {
  const { getLocalized } = useLanguage();
  const { openVerifyPortal } = useAppState();
  const cluster = getClusterById(volunteer.clusterId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto print:p-0 print:bg-white"
      onClick={onClose}
    >
      <div
        className="bg-white text-slate-900 rounded-3xl shadow-2xl border-4 border-gadaa-purple max-w-xl w-full p-6 sm:p-8 relative print:border-none print:shadow-none"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 print:hidden"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="border-4 border-dashed border-gadaa-green/50 p-5 rounded-2xl bg-gradient-to-b from-emerald-50/40 via-white to-purple-50/40 text-center space-y-4">
          <div className="h-2 w-full bg-reg235-ribbon rounded-full" />
          <div className="w-14 h-14 mx-auto rounded-full bg-white border-2 border-gadaa-purple p-1 shadow">
            <img src="/logo.png" alt="Logo" className="w-full h-full object-cover rounded-full" />
          </div>
          <div className="text-xs font-black text-gadaa-green uppercase">
            BUUSAA GONOFAA OROMIYAA · VERIFIABLE VOLUNTEER CERTIFICATE
          </div>
          <h3 className="text-2xl font-black font-serif text-gadaa-purple">{volunteer.fullName}</h3>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Certified member of the <strong>{getLocalized(cluster.name)}</strong> Volunteer & Skill Registry (
            <span className="capitalize">{volunteer.ageGradeTier.replace('_', ' ')}</span>), having contributed{' '}
            <strong className="text-gadaa-green">{volunteer.hoursLogged} verified service hours</strong> across{' '}
            {volunteer.woreda || 'Cluster Operations'}.
          </p>
          <div className="grid grid-cols-2 gap-3 text-xs text-left bg-slate-50 rounded-xl p-3 border border-slate-200">
            <div>
              <span className="text-slate-400 block">Certificate ID</span>
              <span className="font-mono font-bold text-slate-800">{volunteer.certificateCode}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Cluster / legacy_zone_id</span>
              <span className="font-bold text-gadaa-purple">
                {cluster.code} / {volunteer.legacy_zone_id}
              </span>
            </div>
          </div>
          <div className="pt-1">
            <QrCode className="w-12 h-12 mx-auto text-gadaa-green mb-1" />
            <div className="text-[10px] font-mono text-slate-400">
              REG-235-VERIFIED :: {volunteer.certificateCode}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-5 print:hidden">
          <button
            type="button"
            onClick={() => {
              onClose();
              openVerifyPortal(volunteer.certificateCode);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gadaa-purple text-gadaa-purple text-sm font-bold hover:bg-gadaa-purple/10"
          >
            <QrCode className="w-4 h-4" /> Verify QR
          </button>
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-bold">
            Close
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white px-5 py-2 rounded-xl text-sm font-bold"
          >
            <Printer className="w-4 h-4" /> Print Certificate (PDF)
          </button>
        </div>
      </div>
    </div>
  );
};

const VolunteerSection: React.FC = () => {
  const { language, getLocalized } = useLanguage();
  const { volunteers, addVolunteer, logVolunteerHours } = useAppState();
  const [view, setView] = useState<'register' | 'roster'>('register');
  const [submitted, setSubmitted] = useState<Volunteer | null>(null);
  const [selectedCert, setSelectedCert] = useState<Volunteer | null>(null);
  const [hourInputs, setHourInputs] = useState<Record<string, { hours: string; activity: string }>>({});

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    clusterId: 'south_oromia' as ClusterId,
    zoneId: 'borena',
    woreda: '',
    kebele: '',
    ageGradeTier: 'gaammee_youth' as Volunteer['ageGradeTier'],
    skills: [] as string[],
    availability: 'emergency_only' as Volunteer['availability'],
  });

  const clusterZones = zonesData.filter((z) => z.clusterId === form.clusterId);

  const handleClusterChange = (cid: ClusterId) => {
    const firstZone = zonesData.find((z) => z.clusterId === cid);
    setForm((prev) => ({
      ...prev,
      clusterId: cid,
      zoneId: firstZone ? firstZone.legacy_zone_id : prev.zoneId,
    }));
  };

  const toggleSkill = (skillId: string) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.includes(skillId)
        ? prev.skills.filter((s) => s !== skillId)
        : [...prev.skills, skillId],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName || !form.phone || form.skills.length === 0) return;

    const volunteer: Volunteer = {
      id: `vol-${generateId()}`,
      fullName: form.fullName,
      phone: form.phone,
      email: form.email,
      clusterId: form.clusterId,
      legacy_zone_id: form.zoneId,
      zoneId: form.zoneId,
      woreda: form.woreda || 'Central Aanaa',
      kebele: form.kebele || 'Kebele 01',
      ageGradeTier: form.ageGradeTier,
      skills: form.skills,
      availability: form.availability,
      status: 'approved',
      hoursLogged: 4,
      certificateCode: `BG-VOL-CERT-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      registrationDate: new Date().toISOString(),
      hoursHistory: [
        {
          id: `vh-${generateId()}`,
          date: new Date().toISOString().slice(0, 10),
          activity: 'Orientation & Rapid Response Induction',
          hours: 4,
          clusterId: form.clusterId,
          woreda: form.woreda || 'Cluster Hub',
          verifiedBy: 'Busa Gonofaa Registry',
        },
      ],
    };

    addVolunteer(volunteer);
    setSubmitted(volunteer);
  };

  const handleAddHours = (vol: Volunteer) => {
    const inp = hourInputs[vol.id];
    const hrs = Number(inp?.hours || 8);
    if (!hrs || hrs <= 0) return;
    logVolunteerHours(vol.id, {
      date: new Date().toISOString().slice(0, 10),
      activity: inp?.activity || 'Cluster Field Support & Relief Distribution',
      hours: hrs,
      clusterId: vol.clusterId,
      woreda: vol.woreda || 'Cluster Hub',
      verifiedBy: 'Cluster Coordinator',
    });
    setHourInputs((prev) => ({ ...prev, [vol.id]: { hours: '', activity: '' } }));
  };

  return (
    <section className="py-12 px-4 sm:px-6 max-w-screen-xl mx-auto space-y-8">
      {/* Decorated Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-oromia-hero text-white p-6 sm:p-8 shadow-xl border border-white/10 text-center">
        <div className="absolute inset-0 bg-oromo-weave opacity-50 pointer-events-none" />
        <div className="relative max-w-2xl mx-auto">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-white/15 rounded-full mb-3 border border-white/25">
            <Users className="w-7 h-7 text-gadaa-gold" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black mb-2">
            {language === 'om'
              ? 'Galmee Tola Ooltotaa, Ogummaa fi Ragaa Dijitaalaa'
              : language === 'am'
              ? 'የበጎ ፈቃደኞች፣ የሙያ ምዝገባ እና የምስክር ወረቀት ስርዓት'
              : 'Volunteer & Skill Registry (Labor Pledge & Digital Certificates)'}
          </h2>
          <p className="text-green-100/90 text-sm">
            {language === 'om'
              ? 'Gaammee irraa kaasee ogeeyyii fi dargaggoonni tajaajila humnaa fi ogummaa gumaachuun sa\'aatii fi ragaa dijitaalaa mirkanaa\'e argatu.'
              : 'Allowing professionals and youth (Gaammee upward) to pledge technical or physical labor, log verified service hours, and receive digital certificates.'}
          </p>
        </div>
      </div>

      {/* View Switcher */}
      <div className="flex justify-center">
        <div className="inline-flex bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-1 gap-1 shadow-sm">
          <button
            onClick={() => setView('register')}
            className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${
              view === 'register'
                ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white shadow'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Pledge Labor & Skills
          </button>
          <button
            onClick={() => setView('roster')}
            className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
              view === 'roster'
                ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white shadow'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <span>Hours Log & Certificates</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-white/20 text-current font-black">
              {volunteers.length}
            </span>
          </button>
        </div>
      </div>

      {view === 'register' &&
        (!submitted ? (
          <form
            onSubmit={handleSubmit}
            className="glass-card rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-6 md:p-8 max-w-3xl mx-auto"
          >
            <div className="grid md:grid-cols-2 gap-5 mb-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Full Name *</label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Phone Number *</label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  2026 Cluster Assignment <MapPin className="w-3.5 h-3.5 inline text-gadaa-purple" />
                </label>
                <select
                  value={form.clusterId}
                  onChange={(e) => handleClusterChange(e.target.value as ClusterId)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-sm"
                >
                  {clustersData.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} · {getLocalized(c.name)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Legacy Zone (<code className="font-mono text-gadaa-purple">legacy_zone_id</code>)
                </label>
                <select
                  value={form.zoneId}
                  onChange={(e) => setForm({ ...form, zoneId: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-sm"
                >
                  {clusterZones.map((z) => (
                    <option key={z.id} value={z.legacy_zone_id}>
                      {getLocalized(z.name)} ({z.legacy_zone_id})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Aanaa (Woreda) / Kebele
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    placeholder="Aanaa"
                    value={form.woreda}
                    onChange={(e) => setForm({ ...form, woreda: e.target.value })}
                    className="px-3 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-sm"
                  />
                  <input
                    placeholder="Kebele"
                    value={form.kebele}
                    onChange={(e) => setForm({ ...form, kebele: e.target.value })}
                    className="px-3 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Gadaa Age-Grade / Service Tier
                </label>
                <select
                  value={form.ageGradeTier}
                  onChange={(e) => setForm({ ...form, ageGradeTier: e.target.value as Volunteer['ageGradeTier'] })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-sm"
                >
                  <option value="gaammee_youth">Gaammee Youth Corps</option>
                  <option value="citizen_corps">Citizen Community Responder</option>
                  <option value="specialist">Technical / Medical Specialist</option>
                  <option value="diaspora_expert">Diaspora Technical Advisor</option>
                </select>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-3">
                Skills & Pledged Labor * (Select all that apply)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {SKILL_OPTIONS.map((skill) => {
                  const Icon = skill.icon;
                  const active = form.skills.includes(skill.id);
                  return (
                    <button
                      type="button"
                      key={skill.id}
                      onClick={() => toggleSkill(skill.id)}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border-2 text-left transition-all ${
                        active
                          ? 'border-gadaa-purple bg-gadaa-purple/10 text-gadaa-purple dark:text-regPurple-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-gadaa-green/40'
                      }`}
                    >
                      <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-gadaa-purple' : 'text-slate-400'}`} />
                      <span className="text-xs font-bold leading-tight">{skill.label}</span>
                    </button>
                  );
                })}
              </div>
              {form.skills.length === 0 && (
                <p className="text-red-500 text-xs mt-2">Please select at least one technical or labor skill.</p>
              )}
            </div>

            <button
              type="submit"
              disabled={!form.fullName || !form.phone || form.skills.length === 0}
              className="w-full bg-gradient-to-r from-gadaa-green to-gadaa-purple hover:opacity-95 disabled:opacity-40 text-white py-4 rounded-xl font-black text-base transition-all shadow-lg flex justify-center items-center gap-2"
            >
              Register & Issue Digital Volunteer ID <ChevronRight className="w-5 h-5" />
            </button>
          </form>
        ) : (
          <div className="glass-card rounded-2xl shadow-xl border-2 border-gadaa-green p-8 max-w-2xl mx-auto text-center space-y-5">
            <div className="w-20 h-20 bg-gadaa-green/10 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10 text-gadaa-green" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">Skill Pledge Registered!</h3>
            <p className="text-slate-600 dark:text-slate-300 text-sm">
              Thank you, <strong>{submitted.fullName}</strong>. Your verifiable volunteer credential has been issued under{' '}
              <strong>{getClusterById(submitted.clusterId).name.en}</strong>.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => setSelectedCert(submitted)}
                className="flex items-center gap-2 bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow"
              >
                <Award className="w-4 h-4 text-gadaa-gold" /> View Digital Certificate
              </button>
              <button
                onClick={() => {
                  setSubmitted(null);
                  setView('roster');
                }}
                className="border border-slate-300 dark:border-slate-700 px-5 py-2.5 rounded-xl font-bold text-sm"
              >
                Open Hours Log
              </button>
            </div>
          </div>
        ))}

      {view === 'roster' && (
        <div className="grid md:grid-cols-2 gap-5 max-w-5xl mx-auto">
          {volunteers.map((vol) => {
            const cl = getClusterById(vol.clusterId);
            const inp = hourInputs[vol.id] || { hours: '', activity: '' };
            return (
              <div
                key={vol.id}
                className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-black uppercase text-gadaa-purple dark:text-regPurple-300">
                      {cl.code} · {getLocalized(cl.shortName)} ({vol.legacy_zone_id})
                    </span>
                    <h3 className="font-black text-lg text-slate-900 dark:text-white">{vol.fullName}</h3>
                    <div className="text-xs text-slate-500">
                      {vol.woreda} · {vol.ageGradeTier.replace('_', ' ')}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-black text-gadaa-green">{vol.hoursLogged}h</div>
                    <div className="text-[10px] uppercase font-bold text-slate-400">Verified Hours</div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {vol.skills.map((sk) => (
                    <span
                      key={sk}
                      className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-gadaa-green/10 text-gadaa-green dark:text-emerald-300 capitalize"
                    >
                      {sk.replace('_', ' ')}
                    </span>
                  ))}
                </div>

                {/* Log New Service Hours */}
                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3 space-y-2 border border-slate-100 dark:border-slate-800">
                  <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gadaa-purple" /> Log Field Service Hours
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Hrs"
                      value={inp.hours}
                      onChange={(e) =>
                        setHourInputs((prev) => ({ ...prev, [vol.id]: { ...inp, hours: e.target.value } }))
                      }
                      className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    />
                    <input
                      placeholder="Activity (e.g. Grain distribution)"
                      value={inp.activity}
                      onChange={(e) =>
                        setHourInputs((prev) => ({ ...prev, [vol.id]: { ...inp, activity: e.target.value } }))
                      }
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    />
                    <button
                      onClick={() => handleAddHours(vol)}
                      className="bg-gadaa-green text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 hover:bg-gadaa-greenDark"
                    >
                      <Plus className="w-3.5 h-3.5" /> Log
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="font-mono text-[11px] text-slate-400">{vol.certificateCode}</span>
                  <button
                    onClick={() => setSelectedCert(vol)}
                    className="flex items-center gap-1.5 text-xs font-bold text-gadaa-purple dark:text-regPurple-300 hover:underline"
                  >
                    <Award className="w-4 h-4" /> View Digital Certificate
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedCert && <VolunteerCertificateModal volunteer={selectedCert} onClose={() => setSelectedCert(null)} />}
    </section>
  );
};

export default VolunteerSection;
