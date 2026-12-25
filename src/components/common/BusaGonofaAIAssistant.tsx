import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Send,
  X,
  Sparkles,
  ArrowRight,
  Trash2,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Compass,
  ShieldCheck,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  askBusaGonofaAI,
  queryLocalBusaGonofaAI,
  AIChatTurn,
  AIGuideAction,
  BusaAIResponse,
} from '../../services/busaGonofaAI';
import { Language } from '../../types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  source?: BusaAIResponse['source'];
  actions?: AIGuideAction[];
  followUps?: string[];
  timestamp: string;
}

const STARTER_PROMPTS: Record<Language, { label: string; prompt: string }[]> = {
  en: [
    { label: 'What is Busa Gonofaa?', prompt: 'What is Busa Gonofaa Oromia and Proclamation 244/2014?' },
    { label: '2026 6-Cluster Reform', prompt: 'Explain the September 2026 6 Administrative Clusters' },
    { label: 'How to Donate Gumaata', prompt: 'How do I send Gumaata via CBE or Telebirr?' },
    { label: 'Report Disaster / *8181#', prompt: 'How do I report a disaster or use USSD *8181#?' },
    { label: 'Live Oromia Status', prompt: 'Show me live operational status and grain reserves' },
    { label: 'Gadaa & Siinqee Culture', prompt: 'Explain Sirna Gadaa, Siinqee, Gaaddisa and the Oromo flag' },
  ],
  om: [
    { label: 'Buusaa Gonofaa maali?', prompt: 'Buusaa Gonofaa Oromiyaa fi Labsii 244/2014 naaf ibsi' },
    { label: 'Kilaastaroota 6 (2026)', prompt: 'Kilaastaroota 6 bara 2026 maal fa’a?' },
    { label: 'Gumaata akkamitti ergina?', prompt: 'Gumaata CBE fi Telebirr dhaan akkamitti ergina?' },
    { label: 'Balaa Gabaasuu (*8181#)', prompt: 'Balaa hatattamaa akkamitti gabaasna ykn *8181# fayyadamna?' },
    { label: 'Haala Ammaa (Live)', prompt: 'Haala balaa fi kuusaa midhaanii ammaa naaf himi' },
    { label: 'Aadaa Gadaa & Siinqee', prompt: 'Sirna Gadaa, Siinqee, Gaaddisa fi Faajjii naaf ibsi' },
  ],
  am: [
    { label: 'ቡሳ ጎኖፋ ምንድን ነው?', prompt: 'ቡሳ ጎኖፋ ኦሮሚያ እና አዋጅ 244/2014 ምንድን ነው?' },
    { label: 'ባለ 6 ክላስተር መዋቅር', prompt: 'የ2026 ባለ 6 ክላስተር የኦሮሚያ መዋቅር አስረዳኝ' },
    { label: 'ጉማታ እንዴት እንለግስ?', prompt: 'በCBE እና ቴሌብር ጉማታ እንዴት እንልካለን?' },
    { label: 'አደጋ ሪፖርት (*8181#)', prompt: 'አደጋ እንዴት ሪፖርት ይደረጋል ወይም *8181# እንጠቀማለን?' },
    { label: 'የአሁኑ ሁኔታ (Live)', prompt: 'አሁን ያለውን የአደጋና የእህል ክምችት ሁኔታ አሳየኝ' },
    { label: 'የገዳና ስንቄ ባህል', prompt: 'የገዳ ስርዓት፣ ስንቄ፣ ጋዲሳ እና ሰንደቅ አላማ አስረዳኝ' },
  ],
};

export function renderFormattedLine(line: string, keyPrefix: string, depth: number = 0): React.ReactNode {
  // Parse `code`, **bold** (including nested code/italics), and *italic* without dangerouslySetInnerHTML
  if (depth > 3 || !line) return line;
  const inlineRe =
    /(`[^`]+`|(?<!\*)\*\*(?!\*)(?:`[^`\n]+`|[^*\n]|\*(?!\*))*?(?<!\*)\*\*(?!\*)|(?<!\*)\*(?!\*|\d+#)[^\s*](?:`[^`\n]+`|\*\*[^*\n]+?\*\*|[^*\n])*?(?<!\*)\*(?!\*))/g;
  const parts: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = inlineRe.exec(line)) !== null) {
    if (match.index > lastIdx) {
      parts.push(
        <React.Fragment key={`${keyPrefix}-t-${idx++}`}>
          {line.slice(lastIdx, match.index)}
        </React.Fragment>
      );
    }
    const tok = match[0];
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
      parts.push(
        <code
          key={`${keyPrefix}-c-${idx++}`}
          className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700/80 font-mono text-[11px] font-bold text-gadaa-purple dark:text-amber-300"
        >
          {tok.slice(1, -1)}
        </code>
      );
    } else if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
      parts.push(
        <strong key={`${keyPrefix}-b-${idx++}`} className="font-extrabold text-slate-900 dark:text-white">
          {renderFormattedLine(tok.slice(2, -2), `${keyPrefix}-b-${idx}`, depth + 1)}
        </strong>
      );
    } else if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
      parts.push(
        <em key={`${keyPrefix}-i-${idx++}`} className="italic text-slate-800 dark:text-slate-100">
          {renderFormattedLine(tok.slice(1, -1), `${keyPrefix}-i-${idx}`, depth + 1)}
        </em>
      );
    } else {
      parts.push(<React.Fragment key={`${keyPrefix}-raw-${idx++}`}>{tok}</React.Fragment>);
    }
    lastIdx = match.index + tok.length;
  }

  if (lastIdx === 0) return line;
  if (lastIdx < line.length) {
    parts.push(<React.Fragment key={`${keyPrefix}-tail`}>{line.slice(lastIdx)}</React.Fragment>);
  }
  return parts;
}

function renderMessageContent(content: string): React.ReactNode {
  const lines = content.split('\n');
  return (
    <div className="space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={`sp-${idx}`} className="h-1" />;
        if (trimmed === '---' || trimmed === '***') {
          return <hr key={`hr-${idx}`} className="my-2 border-slate-200 dark:border-slate-700" />;
        }
        const headingMatch = trimmed.match(/^#{2,3}\s+(.+)$/);
        if (headingMatch) {
          return (
            <div key={`hd-${idx}`} className="font-extrabold text-[12px] text-gadaa-green dark:text-emerald-300 pt-1">
              {renderFormattedLine(headingMatch[1], `hd-${idx}`)}
            </div>
          );
        }
        const isSubBullet = /^\s{2,}(?:•|-|\d+\.)\s/.test(line);
        const isBullet = trimmed.startsWith('• ') || trimmed.startsWith('- ') || /^\d+\.\s/.test(trimmed);
        return (
          <p key={`ln-${idx}`} className={isSubBullet ? 'pl-5' : isBullet ? 'pl-2' : ''}>
            {renderFormattedLine(trimmed, `ln-${idx}`)}
          </p>
        );
      })}
    </div>
  );
}

const BusaGonofaAIAssistant: React.FC = () => {
  const { language } = useLanguage();
  const {
    aiAssistantOpen,
    aiInitialPrompt,
    openAIAssistant,
    closeAIAssistant,
    clearAiInitialPrompt,
    setActiveTab,
    openVerifyPortal,
    setDeepLinkTicket,
    isOfflineSimulated,
    incidents,
    monetaryDonations,
    warehouseHubs,
    convoyMissions,
    budgetAllocations,
    beneficiaries,
    volunteers,
    gadisaSessions,
    auditLog,
    tickerActive,
    tickerMessage,
    inKindManifests,
    distributions,
    earlyWarningAlerts,
    rebalanceTransfers,
  } = useAppState();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const liveSnapshot = {
    incidents,
    monetaryDonations,
    warehouseHubs,
    convoyMissions,
    budgetAllocations,
    beneficiaries,
    volunteers,
    gadisaSessions,
    auditLog,
    tickerActive,
    tickerMessage,
    inKindManifests,
    distributions,
    earlyWarningAlerts,
    rebalanceTransfers,
  };

  useEffect(() => {
    if (aiAssistantOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [aiAssistantOpen]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendQuery = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: clean,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory: AIChatTurn[] = [...messages, userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = isOfflineSimulated
        ? queryLocalBusaGonofaAI(clean, language, liveSnapshot)
        : await askBusaGonofaAI({
            query: clean,
            history: nextHistory,
            uiLanguage: language,
            live: liveSnapshot,
          });

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        source: res.source,
        actions: res.actions,
        followUps: res.followUps,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-run if launched with a preset prompt (e.g. from Hero / Navbar link)
  useEffect(() => {
    if (aiAssistantOpen && aiInitialPrompt && aiInitialPrompt.trim().length > 0) {
      const promptToAsk = aiInitialPrompt.trim();
      clearAiInitialPrompt();
      setInput('');
      void sendQuery(promptToAsk);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiAssistantOpen, aiInitialPrompt]);

  const handleAction = (action: AIGuideAction) => {
    if (action.type === 'navigate') {
      setActiveTab(action.target);
      closeAIAssistant();
    } else if (action.type === 'open-verify') {
      openVerifyPortal(action.target || undefined);
    } else if (action.type === 'track-ticket') {
      setDeepLinkTicket(action.target);
      setActiveTab('crisis-center');
      closeAIAssistant();
    }
  };

  const toggleSpeak = (msg: ChatMessage) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingId === msg.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const cleanSpeech = msg.content.replace(/[*`•#]/g, '');
    const utter = new SpeechSynthesisUtterance(cleanSpeech);
    utter.rate = 0.98;
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(msg.id);
    window.speechSynthesis.speak(utter);
  };

  const starters = STARTER_PROMPTS[language] || STARTER_PROMPTS.en;

  return (
    <>
      {/* Floating Dock Button */}
      {!aiAssistantOpen && (
        <button
          type="button"
          onClick={() => openAIAssistant()}
          aria-label="Open Busa Gonofaa AI Guide"
          className="fixed bottom-5 right-5 z-40 group inline-flex items-center gap-2 pl-3 pr-4 py-2.5 rounded-full bg-slate-900/95 dark:bg-gadaa-green text-white shadow-xl border border-white/15 hover:bg-gadaa-green dark:hover:bg-gadaa-greenDark hover:-translate-y-0.5 active:scale-95 transition-all"
        >
          <Bot className="w-4 h-4 text-gadaa-gold" />
          <span className="text-xs font-bold tracking-wide">
            {language === 'om' ? 'Busa AI' : language === 'am' ? 'ቡሳ AI' : 'Ask Busa AI'}
          </span>
        </button>
      )}

      {/* Drawer Modal */}
      {aiAssistantOpen && (
        <div
          className={`fixed bottom-4 right-4 z-50 flex flex-col bg-white dark:bg-slate-900 rounded-3xl border border-gadaa-purple/30 dark:border-slate-700 shadow-2xl overflow-hidden transition-all duration-200 ${
            expanded
              ? 'w-[calc(100vw-2rem)] sm:w-[680px] h-[min(86vh,720px)]'
              : 'w-[calc(100vw-2rem)] sm:w-[450px] h-[min(80vh,620px)]'
          }`}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#062415] via-gadaa-green to-gadaa-purpleDark text-white px-4 py-3.5 flex items-center justify-between gap-2 shrink-0 border-b border-white/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-2xl bg-white/15 border border-gadaa-gold/50 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-gadaa-gold" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-black text-sm truncate">
                    {language === 'om'
                      ? 'Busa AI · Gorsaa Oromiyaa'
                      : language === 'am'
                      ? 'ቡሳ AI · የኦሮሚያ አማካሪ'
                      : 'Busa AI · Oromia Advisor'}
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gadaa-gold/20 text-gadaa-gold border border-gadaa-gold/40 whitespace-nowrap shrink-0">
                    OM · EN · AM
                  </span>
                </div>
                <p className="text-[11px] text-emerald-100/85 truncate">
                  {language === 'om'
                    ? 'Beekumsa Labsii 244, Kilaastaroota 6 & Deeggarsa Live'
                    : language === 'am'
                    ? 'ስለ ቡሳ ጎኖፋ ኦሮሚያ ሁሉንም ጥያቄ ይመልሳል፣ ይመራል'
                    : 'Trained on Proc. 244/2014, Reg. 235, 6 Clusters & Live Ops'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    window.speechSynthesis?.cancel();
                    setMessages([]);
                  }}
                  title="Clear Conversation"
                  className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                title={expanded ? 'Compact view' : 'Expand view'}
                className="hidden sm:inline-flex p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white"
              >
                {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  window.speechSynthesis?.cancel();
                  closeAIAssistant();
                }}
                aria-label="Close Busa AI"
                className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Conversation Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/70 dark:bg-slate-950/60">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-gadaa-green">
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      {language === 'om'
                        ? 'Baga Nagaan Gara Busa AI Dhuftan!'
                        : language === 'am'
                        ? 'ወደ ቡሳ ጎኖፋ AI መመሪያ እንኳን በደህና መጡ!'
                        : 'Welcome to Busa AI — Your Busa Gonofaa Oromia Expert'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {language === 'om'
                      ? 'Gaaffii Afaan Oromoo, Amaariffaa ykn Ingiliffaan waa’ee Labsii 244/2014, Kilaastaroota 6, Gumaata CBE/Telebirr, *8181#, Aadaa Gadaa ykn ticket BG-2026-... na gaafadhu.'
                      : language === 'am'
                      ? 'በአማርኛ፣ በአፋን ኦሮሞ ወይም በእንግሊዝኛ ስለ አዋጅ 244/2014፣ ባለ 6 ክላስተር መዋቅር፣ የCBE/ቴሌብር ጉማታ፣ *8181# ወይም ቲኬት (BG-2026-...) ይጠይቁኝ።'
                      : 'Ask any question in English, Afaan Oromoo, or Amharic. I explain Busa Gonofaa laws, all 6 Mega-Clusters, Gumaata accounts, Gadaa culture, USSD *8181#, inspect live tickets (e.g. BG-2026-4421), and direct you to any portal page.'}
                  </p>
                </div>

                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-gadaa-purple" />
                    {language === 'om'
                      ? 'Gaaffiiwwan Ariifachiisoo'
                      : language === 'am'
                      ? 'ፈጣን ጥያቄዎች'
                      : 'Popular Questions & Quick Guides'}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {starters.map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => void sendQuery(s.prompt)}
                        className="text-left p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-gadaa-green dark:hover:border-gadaa-green text-xs font-bold text-slate-700 dark:text-slate-200 shadow-sm transition-colors"
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 shadow-sm ${
                      msg.role === 'user'
                        ? 'bg-gadaa-purple text-white rounded-br-sm text-xs font-medium'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-bl-sm'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    ) : (
                      <>
                        {renderMessageContent(msg.content)}

                        {/* Direct Navigation Action Chips */}
                        {msg.actions && msg.actions.length > 0 && (
                          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5">
                            {msg.actions.map((act, idx) => (
                              <button
                                key={`${msg.id}-act-${idx}`}
                                type="button"
                                onClick={() => handleAction(act)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-gadaa-green hover:bg-gadaa-greenDark text-white text-[11px] font-bold shadow-sm transition-colors"
                              >
                                {act.label}
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Message Meta + Voice Read-Aloud */}
                        <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-slate-400">
                          <span>
                            {msg.source === 'vercel-ai-gateway'
                              ? language === 'om'
                                ? 'Vercel AI Gateway + Beekumsa Buusaa'
                                : language === 'am'
                                ? 'Vercel AI Gateway + ቡሳ ዕውቀት'
                                : 'Vercel AI Gateway + Busa KB'
                              : language === 'om'
                              ? 'Busa AI · Beekumsa Leenjifame'
                              : language === 'am'
                              ? 'ቡሳ AI · የሰለጠነ ዕውቀት'
                              : 'Busa AI · Trained Knowledge'}
                            {' · '}
                            {msg.timestamp}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleSpeak(msg)}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 font-semibold"
                            title={language === 'om' ? 'Deebii dhaggeeffadhu' : language === 'am' ? 'መልሱን ያዳምጡ' : 'Listen to response'}
                          >
                            {speakingId === msg.id ? (
                              <>
                                <VolumeX className="w-3 h-3 text-gadaa-red" /> {language === 'om' ? 'Dhaabi' : language === 'am' ? 'አቁም' : 'Stop'}
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3 h-3" /> {language === 'om' ? 'Dubbisi' : language === 'am' ? 'አንብብ' : 'Read'}
                              </>
                            )}
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Follow-up Prompts */}
                  {msg.role === 'assistant' &&
                    msg.followUps &&
                    msg.followUps.length > 0 &&
                    msg.id === messages[messages.length - 1]?.id && (
                      <div className="mt-2 flex flex-wrap gap-1.5 max-w-[92%]">
                        {msg.followUps.map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => void sendQuery(f)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/40 text-gadaa-purple dark:text-purple-300 border border-purple-200 dark:border-purple-900 hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors"
                          >
                            <span>{f}</span>
                            <ArrowRight className="w-2.5 h-2.5" />
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              ))
            )}

            {isLoading && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-bl-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs text-slate-500 flex items-center gap-2 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-gadaa-green animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-gadaa-gold animate-bounce [animation-delay:0.15s]" />
                  <span className="w-2 h-2 rounded-full bg-gadaa-purple animate-bounce [animation-delay:0.3s]" />
                  <span className="font-semibold">
                    {language === 'om'
                      ? 'Busa AI yaadaa jira...'
                      : language === 'am'
                      ? 'ቡሳ AI እያሰበ ነው...'
                      : 'Busa AI thinking...'}
                  </span>
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuery(input);
            }}
            className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-end gap-2 shrink-0"
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendQuery(input);
                }
              }}
              placeholder={
                language === 'om'
                  ? 'Waa’ee Buusaa Gonofaa na gaafadhu...'
                  : language === 'am'
                  ? 'ስለ ቡሳ ጎኖፋ ማንኛውንም ጥያቄ ይጻፉ...'
                  : 'Ask anything about Busa Gonofaa, clusters, Gumaata, *8181#...'
              }
              className="flex-1 resize-none rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-gadaa-green max-h-24"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="p-2.5 rounded-2xl bg-gadaa-green hover:bg-gadaa-greenDark disabled:opacity-40 text-white shadow transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default BusaGonofaAIAssistant;
