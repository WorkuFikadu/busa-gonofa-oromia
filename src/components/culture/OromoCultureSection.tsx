import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import { Sparkles, Shield, Users, Heart, Sun, Coffee, Award, Compass, ChevronRight, Volume2, Calendar, ArrowRight } from 'lucide-react';
import AudioAlertPlayer from '../common/AudioAlertPlayer';

interface CulturePillar {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeOm: string;
  badgeEn: string;
  badgeAm: string;
  titleOm: string;
  titleEn: string;
  titleAm: string;
  descOm: string;
  descEn: string;
  descAm: string;
  symbols: string[];
  accent: string;
  image: string;
}

const GADAA_AGE_GRADES = [
  {
    grade: 'Dabballee',
    years: '0–8 yrs',
    roleOm: 'Ijoollee jaalalaa fi eebba maatii jalatti guddatan.',
    roleEn: 'Early childhood protected by community care and elder blessings.',
    roleAm: 'በማህበረሰብ ፍቅር እና ምርቃት የሚያድጉ ህጻናት።',
  },
  {
    grade: 'Gaammee',
    years: '8–24 yrs',
    roleOm: 'Dargaggoota Buusaa Gonofaa Gumaataa fi tola ooltummaa eegalan.',
    roleEn: 'Youth age-grade entering civic learning, Jigii work, and Busa Gonofaa Gumaata solidarity.',
    roleAm: 'ወጣቶች የቡሳ ጎኖፋ ጉማታ እና የበጎ ፈቃድ አገልግሎት የሚጀምሩበት እርከን።',
  },
  {
    grade: 'Kuusaa & Raabaa',
    years: '24–40 yrs',
    roleOm: 'Garee birmannaa, ittisa balaa fi tajaajila hawaasaa qindeessan.',
    roleEn: 'Active protectors, rapid crisis responders, and community builders.',
    roleAm: 'የአደጋ ምላሽ ሰጪዎች እና የማህበረሰብ ጠባቂዎች።',
  },
  {
    grade: 'Gadaa (Luba)',
    years: '40–48 yrs',
    roleOm: 'Abbaa Gadaa fi Bokkuu qabachuun waggaa 8f haqaa fi nagaa bulchu.',
    roleEn: 'Governing class holding the sacred Bokkuu scepter for an 8-year democratic mandate.',
    roleAm: 'ቦኩን በመያዝ ለ8 ዓመት በፍትህና በሰላም የሚያስተዳድሩ።',
  },
  {
    grade: 'Yuuba & Gadamoojjii',
    years: '48–88+ yrs',
    roleOm: 'Maanguddoota araara buusan, seera gorsan fi eebba kennan.',
    roleEn: 'Senior advisors, Gaaddisa wisdom keepers, peacemakers, and custodians of Safuu.',
    roleAm: 'የእርቅ ሽማግሌዎች፣ የጋዲሳ አማካሪዎች እና የሰፉ ጠባቂዎች።',
  },
];

const MAMMAAKSA_EEBBA = [
  {
    tag: 'Mammaaksa · Solidarity',
    om: 'Kan wal-gargaaru hin kufu; harki tokko hin dhiqatu.',
    en: 'Those who help each other never fall; one hand alone cannot wash itself.',
    am: 'የሚረዳዳ አይወድቅም፤ አንድ እጅ ብቻውን አይታጠብም።',
  },
  {
    tag: 'Mammaaksa · Unity',
    om: 'Ilkaan fi arrabni wal-hubatan malee nyaata hin alanfatan.',
    en: 'Like teeth and tongue, unity and mutual respect sustain life.',
    am: 'ጥርስ እና ምላስ በመስማማት ህይወትን እንደሚያቆዩ፣ አንድነት የህዝብ መሰረት ነው።',
  },
  {
    tag: 'Eebba · Elder Blessing',
    om: 'Biyyi nagaa haa ta’u, bokkaan roobaa haa gabbisu, buusaan gonofaa haa dagaagu!',
    en: 'May the land dwell in peace (Nagaa), may the rains nourish the harvest, and may Busa Gonofaa flourish!',
    am: 'ሀገሩ ሰላም ይሁን፣ ዝናቡ ምድሩን ያለምልም፣ ቡሳ ጎኖፋም ይስፋፋ!',
  },
];

const GADAA_FLAG_MEANINGS = [
  {
    colorNameOm: 'Gurraacha (Black)',
    colorNameEn: 'Gurraacha · Black',
    colorNameAm: 'ጥቁር (ጉራቻ)',
    swatch: 'bg-[#121212] border border-white/25 text-white',
    meaningOm: 'Waaqa, duumessa roobaa jireenya fiduu fi iccitii uumamaa kabajamaa mul’isa.',
    meaningEn: 'Represents Waaqa (Creator), life-giving rain clouds, sacred mystery, and deep wisdom.',
    meaningAm: 'ፈጣሪን (ዋቃ)፣ ህይወት ሰጪ የዝናብ ደመናን እና ጥልቅ ጥበብን ይወክላል።',
  },
  {
    colorNameOm: 'Diimaa (Red)',
    colorNameEn: 'Diimaa · Red',
    colorNameAm: 'ቀይ (ዲማ)',
    swatch: 'bg-[#c91c22] text-white',
    meaningOm: 'Jireenya, dhaloota hojii keessa jiru (Luba), gootummaa fi wareegama nagaa eeguuf kaffalamu.',
    meaningEn: 'Symbolizes vitality, courage, sacrifice of heroes, and the active Gadaa generation upholding justice.',
    meaningAm: 'ህይወትን፣ ጀግንነትን፣ የጀግኖች መስዋዕትነትን እና ፍትህን የሚያስከብረውን ትውልድ ያመለክታል።',
  },
  {
    colorNameOm: 'Adii (White)',
    colorNameEn: 'Adii · White',
    colorNameAm: 'ነጭ (አዲ)',
    swatch: 'bg-white text-slate-900 border border-slate-200',
    meaningOm: 'Nagaa Oromoo, qulqullina dhugaa (Dhugaa), araara fi jaalala uumamaa waliin jiru.',
    meaningEn: 'Signifies Nagaa (peace), pure truth (Dhugaa), reconciliation, and moral clarity.',
    meaningAm: 'ሰላምን (ነጋ)፣ የእውነት ንጽህናን (ዱጋ)፣ እርቅንና ከተፈጥሮ ጋር ያለውን ስምምነት ያሳያል።',
  },
];

const CULTURE_PILLARS: CulturePillar[] = [
  {
    id: 'gadaa-bokku',
    icon: Shield,
    badgeOm: 'Sirna Demokiraasii UNESCO',
    badgeEn: 'UNESCO Heritage · Governance',
    badgeAm: 'የዩኔስኮ ቅርስ · አስተዳደር',
    titleOm: 'Sirna Gadaa, Abbaa Gadaa fi Bokkuu',
    titleEn: 'Gadaa System, Abbaa Gadaa & Bokkuu',
    titleAm: 'የገዳ ስርዓት፣ አባ ገዳ እና ቦኩ',
    descOm:
      'Sirni Gadaa sirna bulchiinsa demokiraasii waggaa 8n aangoon nagaan itti dabarfamuu dha. Abbaan Gadaa gaaddisa Odaa jalatti Bokkuu qabachuun seera (Seera Gadaa) lallaba; haqaa fi nagaa mirkaneessa.',
    descEn:
      'An indigenous democratic governance system with peaceful 8-year power transitions across age-grades (Gaammee to Gadamoojjii). Beneath the sacred Odaa tree, the Abbaa Gadaa raises the carved Bokkuu scepter to proclaim law, justice, and peace.',
    descAm:
      'በየ 8 ዓመቱ በሰላም ስልጣን የሚተላለፍበት የኦሮሞ ዴሞክራሲያዊ ስርዓት። አባ ገዳ በቅዱሱ የኦዳ ዛፍ ጥላ ስር ቦኩን በመያዝ ህግን (ሴራ ገዳ) ያውጃል፣ ፍትህንና ሰላምን ያስከብራል።',
    symbols: ['Bokkuu Scepter', 'Odaa Assembly', 'Kallacha & Ruufa', '8-Year Baallii'],
    accent: 'from-gadaa-red via-amber-700 to-gadaa-black',
    image: '/Images/abba-gadaa-bokku-bg.jpg',
  },
  {
    id: 'busa-gonofa',
    icon: Users,
    badgeOm: 'Utubaa Birmannaa Sabaa',
    badgeEn: 'Mutual Aid · Solidarity',
    badgeAm: 'የህዝብ ትብብር · አንድነት',
    titleOm: 'Buusaa Gonofaa, Daboo fi Jigii',
    titleEn: 'Buusaa Gonofaa, Daboo & Jigii',
    titleAm: 'ቡሳ ጎኖፋ፣ ዳቦ እና ጂጊ',
    descOm:
      'Buusaa Gonofaan aadaa wal-gargaarsaa ganamaa yoo ta’u, maatiin midhaan, loon, maallaqaa fi humna (Daboo/Jigii) walitti qabuun namoota rakkataniif birmata — bu’uura "Uummata irraa, uummataan, uummataaf".',
    descEn:
      'Busa Gonofaa is the ancestral Oromo social protection institution—alongside Daboo and Jigii communal work—where communities pool grain, cattle, and labor so no elder, orphan, or crisis-hit family is ever left alone.',
    descAm:
      'ቡሳ ጎኖፋ ከዳቦ እና ጂጊ የጋራ ስራ ባህል ጋር በመሆን ማህበረሰቡ እህል፣ ከብት እና ጉልበት በማዋጣት ለተቸገሩ ወገኖች የሚደርስበት ጥንታዊ የመረዳዳት ስርዓት ነው።',
    symbols: ['Hirpha & Gumaata', 'Daboo Harvest', 'Mana Kuusaa', 'Self-Reliance'],
    accent: 'from-gadaa-green to-emerald-700',
    image: '/Images/abba-gadaa-flag-bg.jpg',
  },
  {
    id: 'siinqee',
    icon: Heart,
    badgeOm: 'Mirga Dubartootaa fi Araara',
    badgeEn: 'Women’s Peace Institution',
    badgeAm: 'የሴቶች የሰላም ተቋም',
    titleOm: 'Siinqee, Haadha Siinqee fi Ateetee',
    titleEn: 'Siinqee & Haadha Siinqee Peacemaking',
    titleAm: 'ስንቄ እና የሀደ ስንቄ እርቅ',
    descOm:
      'Siinqeen ulee qulqulluu dubartoonni Oromoo kabaja, mirga fi nagaa hawaasaa eegsisuuf qabataniidha. Yeroo waldhabdeen uumamu Haadholiin Siinqee Coqorsa qabatanii araara buusu.',
    descEn:
      'The slender carved Siinqee stick embodies the moral authority of Oromo women (Haadha Siinqee). Whenever conflict or injustice arises, women raise the Siinqee with green Coqorsa grass to halt disputes and restore reconciliation (Araara).',
    descAm:
      'ስንቄ የኦሮሞ ሴቶች (ሀደ ስንቄ) ክብርን፣ መብትን እና የማህበረሰብ ሰላምን ለማስከበር የሚይዙት የተከበረ በትር ነው። ግጭት ሲፈጠር በስንቄና ለምለም ሣር (ጮቆርሳ) እርቅ ያወርዳሉ።',
    symbols: ['Siinqee Stick', 'Araara (Peace)', 'Ateetee Song', 'Women’s Solidarity'],
    accent: 'from-gadaa-purple to-rose-700',
    image: '/Images/oromo-buna-siinqee-culture.jpg',
  },
  {
    id: 'irreechaa',
    icon: Sun,
    badgeOm: 'Ayyaana Galataa fi Nagaa',
    badgeEn: 'Thanksgiving & Renewal',
    badgeAm: 'የምስጋና እና የሰላም በዓል',
    titleOm: 'Irreechaa: Horaa fi Tulluu Irratti Galata',
    titleEn: 'Irreechaa: Thanksgiving at Hora & Tulluu',
    titleAm: 'ኢሬቻ፡ የምስጋና እና የአዲስ ተስፋ በዓል',
    descOm:
      'Irreechaan ayyaana dukkana gannaa irraa gara ifa Birraatti ce’uu kabajnuudha. Uummanni Coqorsa jiidhaa fi ilillii Birraa qabatee Malkaa/Horaa fi Tulluu irratti Waaqa galateeffata; "Mareewoo!" jedha.',
    descEn:
      'Celebrated annually as the dark rainy season (Ganna) yields to golden spring (Birraa), millions gather at sacred waters (Hora) and hilltops (Tulluu) carrying fresh Coqorsa grass and Birraa blossoms to give thanks for peace, fertility, and unity.',
    descAm:
      'የክረምቱ ጨለማ አልፎ ወደ ብርሃናማው መፀው (ቢራ) መሸጋገርን ምክንያት በማድረግ በቅዱሳን ውሃዎች (ሆራ) እና ተራሮች ላይ ለምለም ሣር እና የቢራ አበባ በመያዝ ለሰላምና ለአንድነት ምስጋና የሚቀርብበት ታላቅ በዓል ነው።',
    symbols: ['Coqorsa Grass', 'Hora & Malkaa', 'Birraa Flowers', 'Mareewoo Eebba'],
    accent: 'from-amber-600 to-emerald-700',
    image: '/Images/oromo-irreechaa-odaa.jpg',
  },
  {
    id: 'buna-safuu',
    icon: Coffee,
    badgeOm: 'Keessummeessuu fi Safuu',
    badgeEn: 'Hospitality & Ethical Order',
    badgeAm: 'እንግዳ ተቀባይነት እና ሰፉ',
    titleOm: 'Buna Qalaa, Eebba Maanguddoo fi Safuu',
    titleEn: 'Buna Qalaa, Elder Blessings & Safuu',
    titleAm: 'ቡና ቀላ፣ የሽማግሌዎች ምርቃት እና ሰፉ',
    descOm:
      'Buna Qalaa fi Buna Danfisuu sirna jaalala, tokkummaa fi keessummeessuu Oromooti. Safuun immoo kabaja Waaqaa, namaa fi uumamaa gidduu jiru eega; eebbi maanguddootaas nagaa fi milkii kadhata.',
    descEn:
      'Buna Qalaa (sacred roasted coffee ceremonial dish) and the aromatic Jabanaa coffee ritual welcome guests with warmth and elder blessings (Eebba). Safuu—the Oromo moral compass—governs reverence for elders, neighbors, animals, and the earth.',
    descAm:
      'ቡና ቀላ እና የጀበና ቡና ስነ-ስርዓት የኦሮሞን እንግዳ ተቀባይነትና ፍቅር የሚያሳይ ሲሆን፣ በሽማግሌዎች ምርቃት (ኤባ) ይታጀባል። ሰፉ ደግሞ በሰዎች፣ በአዛውንቶች እና በተፈጥሮ መካከል ያለውን የስነ-ምግባር ክብር ይጠብቃል።',
    symbols: ['Buna Qalaa', 'Jabanaa & Cini', 'Eebba Blessings', 'Safuu Ethics'],
    accent: 'from-amber-700 to-stone-800',
    image: '/Images/oromo-buna-siinqee-culture.jpg',
  },
  {
    id: 'aadaa-art',
    icon: Award,
    badgeOm: 'Uffannaa, Geerarsa fi Farda',
    badgeEn: 'Attire, Poetry & Horsemanship',
    badgeAm: 'ባህላዊ አልባሳት፣ ጌረርሳ እና ፈረስ',
    titleOm: 'Bullukkoo, Wandaboo, Geerarsa fi Farda Oromoo',
    titleEn: 'Bullukkoo, Geerarsa & Oromo Horsemanship',
    titleAm: 'ቡሉኮ፣ ዋንደቦ፣ ጌረርሳ እና የፈረስ ግልቢያ',
    descOm:
      'Uffanni aadaa kanneen akka Bullukkoo, Wandaboo fi Sabbaata halluu Gadaatiin miidhagan, walaloon Geerarsaa, Shaggooyyee fi gulufsiinsi fardaa eenyummaa, onnee fi gammachuu Oromoo ibsu.',
    descEn:
      'Handwoven Bullukkoo cloaks, Wandaboo gowns, and Sabbaata sashes in Gadaa stripes celebrate Oromo artistry across regions—from Bale and Arsi to Wollega, Borana, Hararghe, and Shawa—paired with Geerarsa poetry and proud ceremonial horsemanship.',
    descAm:
      'በገዳ ቀለማት ያጌጡ የእጅ ጥበብ ቡሉኮ፣ ዋንደቦ እና ሰባታ አልባሳት፣ የጀግንነትና የታሪክ ግጥም (ጌረርሳ) እንዲሁም የኦሮሞ የፈረስ ግልቢያ ትዕይንቶች የህዝቡን ኩራትና ባህል ያንጸባርቃሉ።',
    symbols: ['Bullukkoo & Wandaboo', 'Sabbaata Stripes', 'Geerarsa Poetry', 'Farda Gulufsiisuu'],
    accent: 'from-gadaa-purple to-indigo-800',
    image: '/Images/abba-gadaa-bokku-bg.jpg',
  },
];

export const OromoCultureSection: React.FC = () => {
  const { language } = useLanguage();
  const [selectedId, setSelectedId] = useState<string>(CULTURE_PILLARS[0].id);
  const [selectedGradeIdx, setSelectedGradeIdx] = useState<number>(3);

  const activePillar = CULTURE_PILLARS.find((p) => p.id === selectedId) || CULTURE_PILLARS[0];

  const getTitle = (p: CulturePillar) =>
    language === 'om' ? p.titleOm : language === 'am' ? p.titleAm : p.titleEn;
  const getDesc = (p: CulturePillar) =>
    language === 'om' ? p.descOm : language === 'am' ? p.descAm : p.descEn;
  const getBadge = (p: CulturePillar) =>
    language === 'om' ? p.badgeOm : language === 'am' ? p.badgeAm : p.badgeEn;

  return (
    <section
      id="oromo-culture-heritage"
      className="relative py-16 sm:py-20 overflow-hidden bg-slate-950 text-white border-y border-gadaa-gold/25"
    >
      {/* Animated Cultural Background Layer (Abbaa Gadaa Flag + Bokkuu cross-layered) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <img
          src={activePillar.image}
          alt={getTitle(activePillar)}
          className="w-full h-full object-cover opacity-25 animate-ken-burns transition-opacity duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#04180e]/95 via-[#091220]/90 to-[#190933]/95" />
        <div className="absolute inset-0 bg-oromo-weave opacity-45" />
      </div>

      <div className="relative max-w-screen-2xl mx-auto px-4 sm:px-6">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gadaa-gold/15 border border-gadaa-gold/40 text-gadaa-gold text-xs font-extrabold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              {language === 'om'
                ? 'Aadaa, Duudhaa fi Eenyummaa Ummata Oromoo'
                : language === 'am'
                ? 'የኦሮሞ ህዝብ ባህል፣ እሴቶች እና የገዳ ስልጣኔ'
                : 'Oromo Cultural Heritage · Gadaa Civilization & Living Traditions'}
            </div>
            <h2 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight text-white">
              {language === 'om'
                ? 'Duudhaa Gadaa, Bokkuu fi Aadaa Birmannaa Oromoo'
                : language === 'am'
                ? 'የአባ ገዳ፣ የቦኩ እና የኦሮሞ የባህል እሴቶች'
                : 'Expressing Oromo Culture: Abbaa Gadaa, Bokkuu & Living Heritage'}
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed mt-3">
              {language === 'om'
                ? 'Buusaa Gonofaan bu’aa duudhaa Oromoo ganamaa kan Sirna Gadaa, Bokkuu, Siinqee, Irreechaa fi Safuu irratti hundaa’eedha.'
                : language === 'am'
                ? 'ቡሳ ጎኖፋ በጥንታዊው የገዳ ስርዓት፣ ቦኩ፣ ስንቄ፣ ኢሬቻ እና ሰፉ የኦሮሞ ባህላዊ እሴቶች ላይ የተገነባ የህዝብ አንድነት ተቋም ነው።'
                : 'Busa Gonofaa draws its living strength from centuries-old Oromo civilization—where the Abbaa Gadaa Bokkuu, the Gadaa Flag, Siinqee peacemaking, Irreechaa thanksgiving, and Safuu ethics unite communities in solidarity.'}
            </p>
          </div>

          {/* Animated Waving Abbaa Gadaa Flag Emblem Pill */}
          <div className="self-start lg:self-auto flex items-center gap-4 bg-white/5 backdrop-blur-md border border-white/15 rounded-2xl p-3.5 shadow-2xl">
            <div className="w-20 h-14 rounded-lg overflow-hidden shadow-lg border border-white/25 relative animate-flag-wave flex-shrink-0">
              <div className="h-1/3 bg-[#121212]" />
              <div className="h-1/3 bg-[#c91c22]" />
              <div className="h-1/3 bg-white" />
              {/* Odaa Tree Silhouette Centered */}
              <svg
                viewBox="0 0 64 64"
                className="w-7 h-7 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-gadaa-green drop-shadow"
                fill="currentColor"
              >
                <path d="M32 10c-10 0-18 5-21 12-5 1-8 5-8 10 0 5 4 9 10 9h38c6 0 10-4 10-9 0-5-3-9-8-10-3-7-11-12-21-12z" />
                <path d="M29 39h6l2 14c1 3 3 5 6 5H21c3 0 5-2 6-5l2-14z" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-gadaa-gold">
                {language === 'om'
                  ? 'Faajjii Abbaa Gadaa'
                  : language === 'am'
                  ? 'የአባ ገዳ ሰንደቅ ዓላማ'
                  : 'Abbaa Gadaa Heritage Flag'}
              </div>
              <div className="text-xs text-slate-300 mt-0.5">
                Gurraacha · Diimaa · Adii & Odaa
              </div>
            </div>
          </div>
        </div>

        {/* Abbaa Gadaa Flag Color Symbolism Strip */}
        <div className="grid md:grid-cols-3 gap-4 mb-10">
          {GADAA_FLAG_MEANINGS.map((band, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 p-4 flex items-start gap-3.5 hover:border-gadaa-gold/45 transition-all"
            >
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-black text-xs shadow-md flex-shrink-0 ${band.swatch}`}>
                {idx === 0 ? 'I' : idx === 1 ? 'II' : 'III'}
              </div>
              <div>
                <h3 className="font-black text-sm text-white">
                  {language === 'om' ? band.colorNameOm : language === 'am' ? band.colorNameAm : band.colorNameEn}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed mt-1">
                  {language === 'om' ? band.meaningOm : language === 'am' ? band.meaningAm : band.meaningEn}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Feature Spotlight + 6 Cultural Pillars Grid */}
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Featured Visual & Deep Cultural Story */}
          <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-white/15 bg-black/40 backdrop-blur-md shadow-2xl flex flex-col">
            <div className="relative h-64 sm:h-72 overflow-hidden flex-shrink-0 bg-slate-900">
              <img
                src={activePillar.image}
                alt={getTitle(activePillar)}
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover animate-ken-burns-alt"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
              {/* Animated Gadaa Stripes Accent at Top */}
              <div className="absolute top-0 inset-x-0 h-1.5 bg-gadaa-stripes animate-gadaa-flag-sheen" />
              <div className="absolute bottom-4 left-4 right-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-gadaa-gold/40 text-gadaa-gold text-[11px] font-bold mb-2">
                  <Compass className="w-3.5 h-3.5" />
                  {getBadge(activePillar)}
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white leading-snug">
                  {getTitle(activePillar)}
                </h3>
              </div>
            </div>

            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
              <p className="text-sm text-slate-200 leading-relaxed mb-5">{getDesc(activePillar)}</p>
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-gadaa-gold mb-2.5">
                  {language === 'om'
                    ? 'Mallattoolee fi Duudhaalee Ijoo'
                    : language === 'am'
                    ? 'ዋና የባህል ምልክቶች'
                    : 'Key Cultural Expressions & Symbols'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {activePillar.symbols.map((sym) => (
                    <span
                      key={sym}
                      className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 border border-white/15 text-amber-100"
                    >
                      {sym}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: 6 Interactive Cultural Pillar Cards */}
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            {CULTURE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const isSelected = pillar.id === activePillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setSelectedId(pillar.id)}
                  className={`text-left rounded-2xl p-4 sm:p-5 border transition-all duration-300 flex flex-col justify-between group ${
                    isSelected
                      ? 'bg-white/15 border-gadaa-gold shadow-xl shadow-amber-950/30 scale-[1.01]'
                      : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/25'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div
                        className={`w-10 h-10 rounded-xl bg-gradient-to-br ${pillar.accent} flex items-center justify-center shadow-lg`}
                      >
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-[11px] font-bold text-gadaa-gold/90 bg-gadaa-gold/10 px-2.5 py-0.5 rounded-full border border-gadaa-gold/25">
                        {getBadge(pillar)}
                      </span>
                    </div>
                    <h4 className="font-black text-base text-white mb-1.5 group-hover:text-gadaa-gold transition-colors">
                      {getTitle(pillar)}
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">{getDesc(pillar)}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-bold text-emerald-300">
                    <span>{pillar.symbols.slice(0, 2).join(' · ')}</span>
                    <span className="inline-flex items-center gap-1 text-gadaa-gold">
                      {isSelected
                        ? language === 'om'
                          ? 'Mul’achaa jira'
                          : language === 'am'
                          ? 'እየታየ ነው'
                          : 'Featured'
                        : language === 'om'
                        ? 'Ilaali'
                        : language === 'am'
                        ? 'ይመልከቱ'
                        : 'Explore'}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive 8-Year Gadaa Age-Grade Cycle + Mammaaksa & Eebba Audio */}
        <div className="grid lg:grid-cols-12 gap-6 mt-10">
          {/* Interactive Gadaa Age-Grade Cycle */}
          <div className="lg:col-span-7 rounded-3xl bg-white/5 backdrop-blur-md border border-white/15 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-gadaa-gold" />
                <h3 className="font-black text-base sm:text-lg text-white">
                  {language === 'om'
                    ? 'Marsaa Gadaa Waggaa 8 fi Sadarkaa Umurii'
                    : language === 'am'
                    ? 'የ8 ዓመቱ የገዳ ዑደት እና የዕድሜ እርከኖች'
                    : 'Interactive 8-Year Gadaa Age-Grade Cycle'}
                </h3>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-gadaa-purple/50 border border-purple-400/40 text-purple-100">
                Dhaha Oromoo
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-4">
              {GADAA_AGE_GRADES.map((g, idx) => (
                <button
                  key={g.grade}
                  type="button"
                  onClick={() => setSelectedGradeIdx(idx)}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    selectedGradeIdx === idx
                      ? 'bg-gadaa-gold text-gadaa-black border-gadaa-gold shadow-lg'
                      : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <div className="font-black text-xs leading-tight">{g.grade}</div>
                  <div className={`text-[10px] mt-0.5 font-semibold ${selectedGradeIdx === idx ? 'text-slate-900' : 'text-gadaa-gold'}`}>
                    {g.years}
                  </div>
                </button>
              ))}
            </div>

            <div className="rounded-2xl bg-black/40 border border-white/10 p-4">
              <div className="text-xs font-black text-gadaa-gold uppercase tracking-wider mb-1">
                {GADAA_AGE_GRADES[selectedGradeIdx].grade} ({GADAA_AGE_GRADES[selectedGradeIdx].years})
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {language === 'om'
                  ? GADAA_AGE_GRADES[selectedGradeIdx].roleOm
                  : language === 'am'
                  ? GADAA_AGE_GRADES[selectedGradeIdx].roleAm
                  : GADAA_AGE_GRADES[selectedGradeIdx].roleEn}
              </p>
            </div>
          </div>

          {/* Mammaaksa (Proverbs) & Eebba (Blessings) Audio Player */}
          <div className="lg:col-span-5 rounded-3xl bg-white/5 backdrop-blur-md border border-white/15 p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <Volume2 className="w-5 h-5 text-emerald-400" />
              <h3 className="font-black text-base sm:text-lg text-white">
                {language === 'om'
                  ? 'Mammaaksa fi Eebba Oromoo (Sagalee)'
                  : language === 'am'
                  ? 'የኦሮሞ ምሳሌዎች እና ምርቃት (ድምጽ)'
                  : 'Oromo Proverbs (Mammaaksa) & Blessings Audio'}
              </h3>
            </div>

            {MAMMAAKSA_EEBBA.map((item, idx) => {
              const spoken = language === 'om' ? item.om : language === 'am' ? item.am : item.en;
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-black/35 border border-white/10 p-3.5 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-wider text-gadaa-gold mb-1">
                      {item.tag}
                    </div>
                    <p className="text-xs text-white font-semibold leading-relaxed">"{item.om}"</p>
                    <p className="text-[11px] text-slate-300 mt-1">
                      {language === 'am' ? item.am : item.en}
                    </p>
                  </div>
                  <div className="flex-shrink-0 pt-1">
                    <AudioAlertPlayer compact text={spoken} lang={language} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export const OromoCultureSpotlight: React.FC = () => {
  const { language, L } = useLanguage();
  const { setActiveTab } = useAppState();

  return (
    <section className="py-12 px-4 sm:px-6 max-w-screen-2xl mx-auto">
      <div className="relative rounded-3xl overflow-hidden bg-slate-950 text-white border border-white/10 shadow-xl">
        <img
          src="/Images/oromo-irreechaa-odaa.jpg"
          alt="Oromo Gadaa & Irreechaa Heritage"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#04180e]/95 via-[#091220]/90 to-[#190933]/90" />

        <div className="relative p-6 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gadaa-gold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {L(
                  'Aadaa fi Duudhaa Oromoo',
                  'Oromo Cultural Heritage · Sirna Gadaa',
                  'የኦሮሞ ባህልና የገዳ ስርዓት'
                )}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {L(
                'Duudhaa Gadaa, Bokkuu fi Aadaa Birmannaa Oromoo',
                'Rooted in Gadaa Democracy, Bokkuu, Siinqee & Irreechaa',
                'በገዳ፣ ቦኩ፣ ስንቄ እና ኢሬቻ የባህል እሴቶች ላይ የተገነባ'
              )}
            </h2>

            <p className="text-sm text-slate-300 leading-relaxed">
              {L(
                'Buusaa Gonofaan bu’aa duudhaa Oromoo ganamaa kan Sirna Gadaa, Siinqee araaraa, Irreechaa fi Safuu irratti hundaa’eedha.',
                'Explore the ancestral Oromo institutions behind Busa Gonofaa—the 8-year Gadaa cycle, Abbaa Gadaa Bokkuu, Haadha Siinqee peacemaking, and Mammaaksa proverbs.',
                'ከቡሳ ጎኖፋ ጀርባ ያሉትን ጥንታዊ የኦሮሞ እሴቶች—የ8 ዓመቱን የገዳ ዑደት፣ ቦኩ፣ ስንቄ እና የኦሮሞ ምሳሌዎችን ይመልከቱ።'
              )}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-300 font-medium">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-gadaa-gold" />
                {language === 'om' ? 'Sirna Gadaa & Bokkuu' : language === 'am' ? 'የገዳ ስርዓትና ቦኩ' : 'Gadaa & Bokkuu'}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                {language === 'om' ? 'Siinqee & Araara' : language === 'am' ? 'ስንቄና እርቅ' : 'Siinqee Peacemaking'}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-400" />
                {language === 'om' ? 'Irreechaa & Safuu' : language === 'am' ? 'ኢሬቻና ሰፉ' : 'Irreechaa & Safuu'}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-4 flex-shrink-0">
            <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5">
              <div className="w-12 h-8 rounded overflow-hidden border border-white/20 relative flex-shrink-0">
                <div className="h-1/3 bg-[#121212]" />
                <div className="h-1/3 bg-[#c91c22]" />
                <div className="h-1/3 bg-white" />
              </div>
              <div className="text-xs">
                <div className="font-bold text-gadaa-gold">
                  {L('Faajjii Abbaa Gadaa', 'Abbaa Gadaa Flag', 'የአባ ገዳ ሰንደቅ')}
                </div>
                <div className="text-[11px] text-slate-300">Gurraacha · Diimaa · Adii</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('culture')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-slate-900 hover:bg-gadaa-gold font-bold text-sm transition-colors shadow-lg"
            >
              <span>
                {L('Aadaa & Duudhaa Ilaali', 'Explore Oromo Culture', 'የኦሮሞን ባህል ይመልከቱ')}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OromoCultureSection;
