import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  CornerDownLeft,
  AlertTriangle,
  Truck,
  Coins,
  Warehouse,
  HeartHandshake,
  Users,
  FileText,
  RefreshCw,
  Download,
  Compass,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';

export interface CommandPalettePanelTarget {
  id: string;
  label: string;
  labelOm: string;
  labelAm: string;
  keywords: string;
}

const PANEL_TARGETS: CommandPalettePanelTarget[] = [
  { id: 'dashboard', label: '6-Cluster Overview Dashboard', labelOm: 'Gabaasa Waliigalaa Kilaastaroota 6', labelAm: 'የ6ቱ ክላስተሮች አጠቃላይ ዳሽቦርድ', keywords: 'overview summary kpi metrics' },
  { id: 'tactical-map', label: 'Tactical GIS War Room Map', labelOm: 'Kaartaa To’annoo GIS Tikaa', labelAm: 'ታክቲካል GIS ካርታ ማዕከል', keywords: 'gis map leaflet weather open-meteo' },
  { id: 'incidents', label: 'Incident Triage & AI Dispatch', labelOm: 'Adda Baasuu Balaa & Bobbaa AI', labelAm: 'የአደጋ ልየታ እና AI ስምሪት', keywords: 'triage sla emergency disaster ticket' },
  { id: 'fleet', label: 'Fleet & Convoy Dispatch Board', labelOm: 'Boordii Bobbaa Konkolaataa & Konvoyii', labelAm: 'የተሽከርካሪ እና የኮንቮይ ስምሪት', keywords: 'fleet convoy truck tanker driver pod' },
  { id: 'budget', label: 'Cluster Budget & Gumaata Ledger', labelOm: 'Baajata Kilaastaraa & Galmee Gumaataa', labelAm: 'የክላስተር በጀት እና የጉማታ መዝገብ', keywords: 'budget cash grant finance etb allocation' },
  { id: 'payments', label: 'Payment Confirmations (Paid / Pending)', labelOm: 'Mirkaneessa Kaffaltii (Kaffalame / Eegaa)', labelAm: 'የክፍያ ማረጋገጫዎች (ተከፍሏል / በመጠባበቅ ላይ)', keywords: 'telebirr cbe chapa swift tx confirmation' },
  { id: 'warehouses', label: 'Mana Kuusaa Warehouse Hubs', labelOm: 'Giddugaloota Mana Kuusaa Midhaanii', labelAm: 'የማና ኩሳ መጋዘን ማዕከላት', keywords: 'hub grain stock inventory rebalance' },
  { id: 'beneficiaries', label: 'Kebele Beneficiary Distribution Ledger', labelOm: 'Galmee Raabsaa Fayyadamtoota Gandaa', labelAm: 'የቀበሌ ተጠቃሚዎች ስርጭት መዝገብ', keywords: 'household qr beneficiary distribution' },
  { id: 'volunteers', label: 'Volunteer & Gaammee Corps', labelOm: 'Garee Tola-Ooltotaa & Gaammee', labelAm: 'የበጎ ፈቃደኞች እና ጋሜ ቡድን', keywords: 'volunteer hours deployed' },
  { id: 'gadisa', label: 'Gaaddisa Oversight Audits', labelOm: 'Odiitii To’annoo Gaaddisaa', labelAm: 'የጋዲሳ ቁጥጥር ኦዲቶች', keywords: 'council signoff compliance quarterly' },
  { id: 'ticker', label: 'Geo-Alerts & Early Warning Ticker', labelOm: 'Akeekkachiisa Naannoo & Tiikarii', labelAm: 'የቦታ ማንቂያዎች እና ቅድመ ማስጠንቀቂያ', keywords: 'ussd sms broadcast marquee alert' },
  { id: 'rbac', label: 'System Admin Users & RBAC Matrix', labelOm: 'Fayyadamtoota Bulchaa Sirnaa & RBAC', labelAm: 'የሲስተም አስተዳዳሪ ተጠቃሚዎች እና RBAC', keywords: 'users staff role password admin' },
  { id: 'audit', label: 'Audit Trail & Offline Diagnostics', labelOm: 'Galmee Odiitii & Sakatta’iinsa Offline', labelAm: 'የኦዲት መዝገብ እና የከመስመር ውጭ ምርመራ', keywords: 'logs diagnostics offline' },
];

interface PaletteItem {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigatePanel: (panelId: string) => void;
  onInspectIncident: (ticketNumber: string) => void;
  onOpenSitRep: () => void;
  onSyncOffline: () => void;
  onExportGadisaCsv: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onNavigatePanel,
  onInspectIncident,
  onOpenSitRep,
  onSyncOffline,
  onExportGadisaCsv,
}) => {
  const {
    incidents,
    convoyMissions,
    monetaryDonations,
    warehouseHubs,
    beneficiaries,
    staffAccounts,
  } = useAppState();
  const { getLocalized, L } = useLanguage();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const allItems = useMemo<PaletteItem[]>(() => {
    const items: PaletteItem[] = [
      {
        id: 'action-sitrep',
        group: L('Tarkaanfii Ariifataa', 'Quick Action', 'ፈጣን እርምጃ'),
        title: L('Gabaasa Haala Kilaastaraa (SitRep) Qopheessi & Maxxansi', 'Generate & Print Live Cluster SitRep', 'የቀጥታ የክላስተር SitRep ሪፖርት አዘጋጅ እና አትም'),
        subtitle: L('Gabaasa idilee Labsii 244/2014 bani', 'Open official Proclamation 244/2014 operational report modal', 'ይፋዊ የአዋጅ 244/2014 የሥራ ሪፖርት ክፈት'),
        badge: 'PDF / Print',
        icon: FileText,
        onSelect: () => {
          onOpenSitRep();
          onClose();
        },
      },
      {
        id: 'action-sync',
        group: L('Tarkaanfii Ariifataa', 'Quick Action', 'ፈጣን እርምጃ'),
        title: L('Kuusaa Sarara-Alaa 2G / Edge Wal-simsiisi', 'Sync Offline 2G / Edge Field Queue', 'ከመስመር ውጭ 2G / Edge ወረፋን አመሳስል'),
        subtitle: L('Gabaasa balaa fi fayyadamtoota kuufaman gara galmeetti ergi', 'Push queued incidents & beneficiary entries to regional ledger', 'የተጠራቀሙ የአደጋና የተጠቃሚ መረጃዎችን ወደ ክልል መዝገብ ላክ'),
        badge: L('Wal-simsiisa Offline', 'Offline Sync', 'ከመስመር ውጭ ማመሳሰል'),
        icon: RefreshCw,
        onSelect: () => {
          onSyncOffline();
          onClose();
        },
      },
      {
        id: 'action-csv',
        group: L('Tarkaanfii Ariifataa', 'Quick Action', 'ፈጣን እርምጃ'),
        title: L('Galmee CSV Seera-Guutumsaa Gaaddisaa Buufadhu', 'Export Gaaddisa Compliance CSV Ledger', 'የጋዲሳ ተገዢነት CSV መዝገብ አውርድ'),
        subtitle: L('Galmee Gumaataa, konvoyii fi kuusaa naannoo CSV dhaan buufadhu', 'Download regional Gumaata, convoy, and inventory transparency CSV', 'የክልል ጉማታ፣ ኮንቮይ እና ክምችት ግልጽነት CSV አውርድ'),
        badge: 'CSV',
        icon: Download,
        onSelect: () => {
          onExportGadisaCsv();
          onClose();
        },
      },
      ...PANEL_TARGETS.map((p) => ({
        id: `nav-${p.id}`,
        group: L('Kutaa Ajajaa', 'Command Module', 'የዕዝ ክፍል'),
        title: L(p.labelOm, p.label, p.labelAm),
        subtitle: `${L('Gara kutaatti ce’i', 'Jump to module', 'ወደ ክፍሉ ሂድ')} (${p.keywords})`,
        icon: Compass,
        onSelect: () => {
          onNavigatePanel(p.id);
          onClose();
        },
      })),
      ...incidents.map((inc) => ({
        id: `inc-${inc.id}`,
        group: L('Tiikeettii Balaa', 'Incident Ticket', 'የአደጋ ቲኬት'),
        title: `${inc.ticketNumber} · ${inc.woreda} (${inc.kebele})`,
        subtitle: `${inc.category.toUpperCase()} • ${inc.affectedPeopleEstimated.toLocaleString()} ${L('miidhaman', 'affected', 'ተጎጂዎች')} • ${inc.reporterName}`,
        badge: inc.severity.toUpperCase(),
        icon: AlertTriangle,
        onSelect: () => {
          onInspectIncident(inc.ticketNumber);
          onClose();
        },
      })),
      ...convoyMissions.map((c) => ({
        id: `convoy-${c.id}`,
        group: L('Konvoyii Konkolaataa', 'Fleet Convoy', 'የተሽከርካሪ ኮንቮይ'),
        title: `${c.convoyCode} · ${L('Laak. Gabatee', 'Plate', 'ታርጋ')} ${c.vehiclePlate}`,
        subtitle: `${c.cargoSummary} → ${c.destinationWoreda} (${c.driverName})`,
        badge: c.checkpointStatus.replace(/_/g, ' '),
        icon: Truck,
        onSelect: () => {
          onNavigatePanel('fleet');
          onClose();
        },
      })),
      ...monetaryDonations.slice(0, 15).map((tx) => ({
        id: `tx-${tx.id}`,
        group: L('Dabarsa Kaffaltii', 'Payment TX', 'የክፍያ ግብይት'),
        title: `${tx.transactionHash} · ETB ${tx.amountETB.toLocaleString()}`,
        subtitle: `${tx.donorName} (${tx.paymentGateway.toUpperCase()}) • ${tx.campaignTitle}`,
        badge: tx.status,
        icon: Coins,
        onSelect: () => {
          onNavigatePanel('payments');
          onClose();
        },
      })),
      ...warehouseHubs.map((hub) => ({
        id: `hub-${hub.id}`,
        group: L('Giddugala Mana Kuusaa', 'Mana Kuusaa Hub', 'የማና ኩሳ ማዕከል'),
        title: `${getLocalized(hub.name)} (${hub.location})`,
        subtitle: `${L('Midhaan:', 'Grain:', 'እህል:')} ${hub.grainStockQtl.toLocaleString()} Qtl · ${L('Qoricha:', 'Medical:', 'ህክምና:')} ${hub.medicalKitsCount}`,
        badge: hub.qaGrade,
        icon: Warehouse,
        onSelect: () => {
          onNavigatePanel('warehouses');
          onClose();
        },
      })),
      ...beneficiaries.slice(0, 15).map((hh) => ({
        id: `hh-${hh.id}`,
        group: L('Maatii Fayyadamaa', 'Beneficiary HH', 'ተጠቃሚ ቤተሰብ'),
        title: `${hh.householdCode} · ${hh.headOfHousehold}`,
        subtitle: `${hh.woreda} (${hh.kebele}) • ${L('Maatii', 'Family size', 'የቤተሰብ ብዛት')} ${hh.familySize}`,
        badge: hh.status,
        icon: HeartHandshake,
        onSelect: () => {
          onNavigatePanel('beneficiaries');
          onClose();
        },
      })),
      ...staffAccounts.map((st) => ({
        id: `staff-${st.id}`,
        group: L('Akkaawuntii Hojjetaa', 'Staff Account', 'የሰራተኛ መለያ'),
        title: `${st.fullName} (@${st.username})`,
        subtitle: `Badge: ${st.badgeId} • ${st.role} • ${st.assignedClusterId}`,
        badge: st.isActive ? L('Si’aawaa', 'Active', 'ንቁ') : L('Uggurame', 'Suspended', 'የታገደ'),
        icon: Users,
        onSelect: () => {
          onNavigatePanel('rbac');
          onClose();
        },
      })),
    ];
    return items;
  }, [
    incidents,
    convoyMissions,
    monetaryDonations,
    warehouseHubs,
    beneficiaries,
    staffAccounts,
    getLocalized,
    L,
    onNavigatePanel,
    onInspectIncident,
    onOpenSitRep,
    onSyncOffline,
    onExportGadisaCsv,
    onClose,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 14);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q) ||
          (item.badge && item.badge.toLowerCase().includes(q))
      )
      .slice(0, 20);
  }, [allItems, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length === 0 ? 0 : (prev + 1) % filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length === 0 ? 0 : (prev - 1 + filtered.length) % filtered.length
      );
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].onSelect();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-16 px-4"
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-800">
          <Search className="w-4 h-4 text-gadaa-purple shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={L(
              'Tiikeettii (BG-2026-...), konvoyii, kaffaltii, mana kuusaa ykn hojjetaa barbaadi...',
              'Search tickets (BG-2026-...), convoys, TX hashes, HH codes, hubs, staff, or actions...',
              'ቲኬቶችን (BG-2026-...)፣ ኮንቮይ፣ የክፍያ ኮድ፣ መጋዘን ወይም ሰራተኞችን ይፈልጉ...'
            )}
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              {L(
                `Kutaan ykn galmeen "${query}" wajjin wal-simu hin argamne.`,
                `No matching Command Console modules or operational records for "${query}".`,
                `ከ"${query}" ጋር የሚዛመድ የዕዝ ክፍል ወይም መዝገብ አልተገኘም።`
              )}
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.onSelect}
                  className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                    isSelected
                      ? 'bg-gadaa-purple/10 dark:bg-purple-900/30'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-gadaa-purple text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {item.group} • {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.badge && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {item.badge}
                      </span>
                    )}
                    {isSelected && <CornerDownLeft className="w-3.5 h-3.5 text-gadaa-purple" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <span>{L('↑↓ Socho’i • Enter Bani • Esc Cufi', '↑↓ Navigate • Enter Open • Esc Close', '↑↓ ይምረጡ • Enter ይክፈቱ • Esc ይዝጉ')}</span>
          <span className="font-mono font-semibold">Ctrl+K / ⌘K</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPaletteModal;
