import React, { useState } from 'react';
import { X, Phone, PhoneOff, Radio } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { ClusterId, DisasterCategory } from '../../types';
import { clustersData } from '../../data/clustersData';

interface USSDProps {
  onClose: () => void;
}

type USSDScreen =
  | 'dialer'
  | 'menu'
  | 'report_cat'
  | 'report_woreda'
  | 'report_done'
  | 'clusters'
  | 'hubs'
  | 'sms_inbox';

const USSDSimulatorModal: React.FC<USSDProps> = ({ onClose }) => {
  const { addIncident, warehouseHubs } = useAppState();
  const { L } = useLanguage();
  const [dialInput, setDialInput] = useState('*8181#');
  const [currentScreen, setCurrentScreen] = useState<USSDScreen>('dialer');
  const [selectedCat, setSelectedCat] = useState('');
  const [selectedCatKey, setSelectedCatKey] = useState<DisasterCategory>('drought');
  const [woredaInput, setWoredaInput] = useState('');
  const [ticketNum, setTicketNum] = useState('');
  const [smsMessages, setSmsMessages] = useState<string[]>([
    '8181 Alert [Central Cluster]: Awash River flash flood advisory in effect for Bora & Dugda Aanaalee. Move to elevated ground.',
    '8181 Info [South Cluster]: Yabelo & Nageelle Mana Kuusaa grain & 28 water tankers active for Borana & East Borana.',
  ]);

  const resolveClusterFromText = (text: string): { clusterId: ClusterId; legacyZone: string } => {
    const lower = text.toLowerCase();
    if (lower.includes('kibba-baha') || lower.includes('robe') || lower.includes('bale') || lower.includes('arsi')) {
      return { clusterId: 'southeast_oromia', legacyZone: 'bale' };
    }
    if (lower.includes('kibba-dhihaa') || lower.includes('jimma') || lower.includes('bedele')) {
      return { clusterId: 'southwest_oromia', legacyZone: 'jimma' };
    }
    if (lower.includes('kibba') || lower.includes('dillo') || lower.includes('yabelo') || lower.includes('borena') || lower.includes('moyale')) {
      return { clusterId: 'south_oromia', legacyZone: 'borena' };
    }
    if (lower.includes('dhiha') || lower.includes('nekemte') || lower.includes('wollega') || lower.includes('gimbi')) {
      return { clusterId: 'west_oromia', legacyZone: 'east_wollega' };
    }
    if (lower.includes('baha') || lower.includes('harar') || lower.includes('chiro') || lower.includes('hararghe')) {
      return { clusterId: 'east_oromia', legacyZone: 'west_hararghe' };
    }
    return { clusterId: 'central_oromia', legacyZone: 'east_shewa' };
  };

  const handleDial = () => {
    if (dialInput.trim() === '*8181#' || dialInput.trim() === '8181') {
      setCurrentScreen('menu');
    } else {
      alert('Dial *8181# to connect to the Busa Gonofaa emergency USSD portal.');
    }
  };

  const handleKeyPress = (num: string) => {
    if (currentScreen === 'dialer') {
      setDialInput((prev) => prev + num);
    } else if (currentScreen === 'menu') {
      if (num === '1') setCurrentScreen('report_cat');
      if (num === '2') setCurrentScreen('clusters');
      if (num === '3') setCurrentScreen('hubs');
      if (num === '4') {
        setSmsMessages((prev) => [
          '8181 Gumaata: Galatoomaa! Tola-ooltummaa fi Gumaataaf galmooftaniittu. Wiirtuun Kilaastara dhiyoo isin quunnama.',
          ...prev,
        ]);
        alert('SMS Sent: Volunteer & Gumaata confirmation sent to your 2G handset!');
      }
    } else if (currentScreen === 'report_cat') {
      if (num === '1') {
        setSelectedCat('Hongee (Drought)');
        setSelectedCatKey('drought');
      }
      if (num === '2') {
        setSelectedCat('Lolaa (Flood)');
        setSelectedCatKey('flood');
      }
      if (num === '3') {
        setSelectedCat('Ibidda (Fire)');
        setSelectedCatKey('fire');
      }
      if (['1', '2', '3'].includes(num)) {
        setCurrentScreen('report_woreda');
      }
    }
  };

  const submitWoreda = () => {
    const tkt = `BG-USSD-${Math.floor(1000 + Math.random() * 8999)}`;
    const cleanWoreda = woredaInput.trim() || 'Dillo (2G USSD Node)';
    const { clusterId, legacyZone } = resolveClusterFromText(cleanWoreda);
    const cl = clustersData.find((c) => c.id === clusterId) || clustersData[0];

    addIncident({
      id: `inc-ussd-${Date.now()}`,
      ticketNumber: tkt,
      category: selectedCatKey,
      severity: 'high',
      clusterId,
      legacy_zone_id: legacyZone,
      zoneId: legacyZone,
      woreda: cleanWoreda,
      kebele: 'USSD *8181# Field Cell',
      gare: 'Garee USSD',
      specificLocation: `2G Feature Phone Report (${cl.code})`,
      affectedPeopleEstimated: 450,
      description: `Submitted via Toll-Free USSD *8181# (${selectedCat || selectedCatKey}) from ${cleanWoreda}.`,
      reporterName: '2G Citizen Caller (*8181#)',
      reporterPhone: '0911-USSD-8181',
      reporterRole: 'citizen',
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      coordinates: { lat: cl.coordinates.lat, lng: cl.coordinates.lng },
      urgentNeeds:
        selectedCatKey === 'drought'
          ? ['Water Tanker', 'Emergency Grain']
          : selectedCatKey === 'flood'
          ? ['Rescue & Shelter', 'ORS']
          : ['Rapid Fire Response'],
    });

    setTicketNum(tkt);
    setSmsMessages((prev) => [
      `8181 Dispatch: Gabaasni keessan lakk. ${tkt} (${cleanWoreda} · ${cl.code}) gara Wiirtuu Kilaastaraa fi Command Center darbeera.`,
      ...prev,
    ]);
    setCurrentScreen('report_done');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 border-4 border-gadaa-purple/60 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-4">
          <div className="inline-flex items-center gap-1 bg-gadaa-green/20 text-gadaa-greenLight border border-gadaa-green/40 px-3 py-1 rounded-full text-xs font-bold">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>{L('Tajaajila Bilisaa USSD & SMS *8181# (2G)', 'USSD & SMS Toll-Free *8181# (2G Rural)', 'ነጻ የUSSD እና SMS *8181# (2G ገጠር)')}</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {L(
              'Akeekkachiisa Kilaastaroota 6 & gabaasa balaa intarneeta malee',
              '6-Cluster geo-targeted alerts & feature-phone reporting without internet',
              'ያለ ኢንተርኔት በ6ቱ ክላስተሮች ማንቂያና የአደጋ ሪፖርት መላኪያ'
            )}
          </p>
        </div>

        <div className="bg-[#9ea784] border-4 border-slate-800 rounded-2xl p-4 text-slate-950 font-mono shadow-inner min-h-[230px] flex flex-col justify-between select-none">
          <div className="flex justify-between items-center text-[10px] font-bold border-b border-slate-800/30 pb-1 mb-2">
            <span>ETH-TELECOM 2G</span>
            <span>📶 [*8181#]</span>
          </div>

          <div className="flex-1 text-xs leading-relaxed">
            {currentScreen === 'dialer' && (
              <div className="space-y-4 pt-4 text-center">
                <div className="text-[11px] font-bold">{L('USSD HATATTAMAA BILBILI', 'DIAL EMERGENCY USSD', 'የአስቸኳይ USSD ይደውሉ')}</div>
                <input
                  type="text"
                  value={dialInput}
                  onChange={(e) => setDialInput(e.target.value)}
                  className="bg-transparent text-center font-mono font-black text-2xl tracking-widest w-full outline-none"
                />
                <div className="text-[10px] opacity-75">
                  {L('Bilbiluuf CALL ykn Send tuqi', 'Press CALL or Send to initiate session', 'ለመጀመር CALL ወይም Send ይጫኑ')}
                </div>
              </div>
            )}

            {currentScreen === 'menu' && (
              <div className="space-y-1">
                <div className="font-bold border-b border-slate-900/20 pb-0.5 mb-1">-- {L('Buusaa Gonofaa 8181', 'Busa Gonofaa 8181', 'ቡሳ ጎኖፋ 8181')} --</div>
                <div>1. {L('Gabaasa Balaa', 'Report Hazard', 'አደጋ ሪፖርት')}</div>
                <div>2. {L('Haala Kilaastaroota 6', '6-Cluster Status', 'የ6ቱ ክላስተሮች ሁኔታ')}</div>
                <div>3. {L('Mana Kuusaa Midhaanii', 'Mana Kuusaa Hubs', 'የእህል መጋዘኖች')}</div>
                <div>4. {L('Gumaata & Tola-Ooltummaa', 'Donate & Volunteer', 'ጉማታ እና በጎ ፈቃድ')}</div>
                <div className="pt-1 text-[10px] opacity-75">{L('Lakkoofsa filadhu (1-4):', 'Reply with option (1-4):', 'ምርጫ (1-4) ይጻፉ:')}</div>
              </div>
            )}

            {currentScreen === 'report_cat' && (
              <div className="space-y-1">
                <div className="font-bold border-b border-slate-900/20 pb-0.5 mb-1">{L('Gosa Balaa Filadhaa:', 'Select Hazard Type:', 'የአደጋ አይነት ይምረጡ:')}</div>
                <div>1. {L('Hongee / Bishaan Dhabuu', 'Drought / Water Loss', 'ድርቅ / የውሃ እጥረት')}</div>
                <div>2. {L('Lolaa / Rooba Cimaa', 'Flood / Heavy Rain', 'ጎርፍ / ከባድ ዝናብ')}</div>
                <div>3. {L('Ibidda / Balaa Uumamaa', 'Fire / Natural Hazard', 'እሳት / የተፈጥሮ አደጋ')}</div>
                <div className="pt-2 text-[10px] opacity-75">{L('1, 2, ykn 3 tuqi', 'Press 1, 2, or 3', '1፣ 2 ወይም 3 ይጫኑ')}</div>
              </div>
            )}

            {currentScreen === 'report_woreda' && (
              <div className="space-y-2">
                <div className="font-bold text-[11px]">{L('Balaa:', 'Hazard:', 'አደጋ:')} {selectedCat}</div>
                <div>{L('Maqaa Aanaa fi Gandaa barreessaa:', 'Enter Aanaa & Kebele:', 'ወረዳ እና ቀበሌ ይጻፉ:')}</div>
                <input
                  type="text"
                  placeholder={L('fkn. Dillo, Toma', 'e.g. Dillo, Toma', 'ምሳሌ: ዲሎ፣ ቶማ')}
                  value={woredaInput}
                  onChange={(e) => setWoredaInput(e.target.value)}
                  className="w-full bg-white/40 border border-slate-900/40 px-2 py-1 text-xs font-mono font-bold rounded"
                />
                <button
                  onClick={submitWoreda}
                  className="w-full bg-slate-900 text-white font-bold text-[11px] py-1 rounded"
                >
                  {L('Ergi (Gara Wiirtuu Kilaastaraatti)', 'Send to Cluster Hub', 'ወደ ክላስተር ማዕከል ላክ')}
                </button>
              </div>
            )}

            {currentScreen === 'report_done' && (
              <div className="space-y-2 text-center pt-2">
                <div className="font-bold text-sm">GALATOOMAA!</div>
                <div className="text-[11px]">Gabaasni keessan Wiirtuu Kilaastaraatti galmaa'eera:</div>
                <div className="bg-slate-900 text-[#9ea784] font-bold p-1 rounded font-mono text-sm tracking-wider">
                  {ticketNum}
                </div>
                <div className="text-[10px] opacity-80">Ergaan SMS bilbila keessan irratti ergameera.</div>
              </div>
            )}

            {currentScreen === 'clusters' && (
              <div className="space-y-0.5 text-[10px]">
                <div className="font-bold border-b border-slate-900/20 pb-0.5 mb-1">Haala Kilaastaroota 6:</div>
                <div>• CL-01 Giddugaleessa: Lolaa Awaash</div>
                <div>• CL-02 Kibba-Dhihaa: Nagaa</div>
                <div>• CL-03 Dhiha: Deebisanii Dhaabuu</div>
                <div>• CL-04 Baha: Hongee / Ilbiisota</div>
                <div>• CL-05 Kibba-Baha: Birmannaa Baalee</div>
                <div>• CL-06 Kibba: Hongee Cimaa (72 Fleet)</div>
              </div>
            )}

            {currentScreen === 'hubs' && (
              <div className="space-y-0.5 text-[10px]">
                <div className="font-bold border-b border-slate-900/20 pb-0.5 mb-1">Mana Kuusaa 6 (Live Stock):</div>
                {warehouseHubs.map((hub) => (
                  <div key={hub.id}>
                    • {hub.name.om.replace('Mana Kuusaa ', '').slice(0, 22)}: {hub.grainStockQtl.toLocaleString()} Qtl
                  </div>
                ))}
              </div>
            )}

            {currentScreen === 'sms_inbox' && (
              <div className="space-y-1.5 text-[10px] max-h-[160px] overflow-y-auto">
                <div className="font-bold border-b border-slate-900/20 pb-0.5">📨 SMS Inbox (8181):</div>
                {smsMessages.map((msg, i) => (
                  <div key={i} className="bg-white/30 p-1.5 rounded border border-slate-900/20">
                    {msg}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-between items-center text-[10px] border-t border-slate-800/30 pt-1 mt-1 font-bold">
            <button onClick={() => setCurrentScreen(currentScreen === 'dialer' ? 'sms_inbox' : 'dialer')}>
              {currentScreen === 'sms_inbox' ? L('Deebi’i', 'Back', 'ተመለስ') : L('SMS Ergaalee', 'SMS Inbox', 'SMS መልዕክቶች')}
            </button>
            <button onClick={() => setCurrentScreen('dialer')}>{L('Ba’i', 'Exit', 'ውጣ')}</button>
          </div>
        </div>

        <div className="mt-5 space-y-2">
          <div className="grid grid-cols-2 gap-3 mb-2">
            <button
              onClick={handleDial}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-xl flex items-center justify-center gap-1 text-xs shadow-md"
            >
              <Phone className="w-3.5 h-3.5" /> {L('Bilbili / Ergi', 'Call / Send', 'ደውል / ላክ')}
            </button>
            <button
              onClick={() => {
                setCurrentScreen('dialer');
                setDialInput('*8181#');
              }}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-xl flex items-center justify-center gap-1 text-xs shadow-md"
            >
              <PhoneOff className="w-3.5 h-3.5" /> {L('Cufi / Haqi', 'End / Clear', 'ዝጋ / አጽዳ')}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 text-white">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((key) => (
              <button
                key={key}
                onClick={() => handleKeyPress(key)}
                className="bg-slate-800 hover:bg-slate-700 active:bg-slate-600 font-black text-sm py-2.5 rounded-xl border border-slate-700 shadow"
              >
                {key}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default USSDSimulatorModal;
