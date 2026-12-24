import React, { useState } from 'react';
import { Share2, MessageCircle, Send, Check } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface SocialShareBarProps {
  title: string;
  message: string;
  url?: string;
  compact?: boolean;
}

export const SocialShareBar: React.FC<SocialShareBarProps> = ({
  title,
  message,
  url = typeof window !== 'undefined' ? window.location.origin : 'https://busa-gonofa-oromia-4cr4.vercel.app',
  compact = false,
}) => {
  const { L } = useLanguage();
  const [copied, setCopied] = useState(false);
  const fullText = `${title}\n${message}\n${url}`;

  const handleWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(fullText)}`, '_blank', 'noopener,noreferrer');
  };

  const handleTelegram = () => {
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(`${title}\n${message}`)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleNativeOrCopy = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, text: message, url });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    navigator.clipboard?.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex flex-wrap items-center gap-2 ${compact ? '' : 'pt-1'}`}>
      <button
        type="button"
        onClick={handleWhatsApp}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366]/15 hover:bg-[#25D366] text-[#128C7E] dark:text-[#4ade80] hover:text-white border border-[#25D366]/40 text-xs font-bold transition-all"
      >
        <MessageCircle className="w-3.5 h-3.5" />
        WhatsApp
      </button>
      <button
        type="button"
        onClick={handleTelegram}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0088cc]/15 hover:bg-[#0088cc] text-[#0088cc] dark:text-[#38bdf8] hover:text-white border border-[#0088cc]/40 text-xs font-bold transition-all"
      >
        <Send className="w-3.5 h-3.5" />
        Telegram
      </button>
      <button
        type="button"
        onClick={() => void handleNativeOrCopy()}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold transition-all"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
        {copied ? L('Garagalchameera!', 'Copied!', 'ተቀድቷል!') : L('Qoodi / Garagalchi', 'Share / Copy', 'አጋራ / ቅዳ')}
      </button>
    </div>
  );
};

export default SocialShareBar;
