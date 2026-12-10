import React from 'react';

interface AnimatedCulturalBackdropProps {
  variant?: 'global' | 'hero';
}

const PARTICLES = [
  { left: '8%', bottom: '12%', delay: '0s', duration: '9s', size: 'w-1.5 h-1.5', color: 'bg-gadaa-gold/60' },
  { left: '19%', bottom: '28%', delay: '1.8s', duration: '11s', size: 'w-2 h-2', color: 'bg-emerald-400/45' },
  { left: '34%', bottom: '8%', delay: '3.1s', duration: '10s', size: 'w-1.5 h-1.5', color: 'bg-gadaa-gold/50' },
  { left: '52%', bottom: '22%', delay: '0.7s', duration: '12s', size: 'w-2 h-2', color: 'bg-purple-400/40' },
  { left: '68%', bottom: '15%', delay: '2.4s', duration: '9.5s', size: 'w-1.5 h-1.5', color: 'bg-gadaa-red/50' },
  { left: '81%', bottom: '30%', delay: '4.2s', duration: '11.5s', size: 'w-2 h-2', color: 'bg-gadaa-gold/60' },
  { left: '91%', bottom: '10%', delay: '1.2s', duration: '10.5s', size: 'w-1.5 h-1.5', color: 'bg-emerald-300/45' },
];

export const AnimatedCulturalBackdrop: React.FC<AnimatedCulturalBackdropProps> = ({ variant = 'global' }) => {
  if (variant === 'hero') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
        {/* Animated Gadaa & Reg. 235 Ambient Orbs */}
        <div className="absolute -top-24 -right-16 w-[560px] h-[560px] bg-gadaa-purple/30 rounded-full blur-3xl animate-drift-orb" />
        <div
          className="absolute -bottom-24 -left-24 w-[500px] h-[500px] bg-gadaa-gold/20 rounded-full blur-3xl animate-drift-orb"
          style={{ animationDelay: '-5s' }}
        />
        <div
          className="absolute top-1/3 left-1/3 w-[380px] h-[380px] bg-gadaa-greenLight/20 rounded-full blur-3xl animate-pulse-slow"
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-[280px] h-[280px] bg-gadaa-red/15 rounded-full blur-3xl animate-drift-orb"
          style={{ animationDelay: '-8s' }}
        />

        {/* Animated Oromo Weave Overlay */}
        <div className="absolute inset-0 bg-oromo-weave opacity-65" />

        {/* Subtle Translucent Odaa Tree & Bokkuu Silhouette Watermark */}
        <svg
          viewBox="0 0 240 240"
          className="absolute -bottom-10 right-[42%] w-72 h-72 text-gadaa-gold/[0.07] animate-float-slow hidden md:block"
          fill="currentColor"
        >
          {/* Odaa Canopy */}
          <path d="M120 26c-34 0-62 18-74 42-16 4-28 18-28 34 0 19 16 34 36 34h132c20 0 36-15 36-34 0-16-12-30-28-34-12-24-40-42-74-42z" />
          {/* Trunk & Roots */}
          <path d="M108 130h24l6 72c2 10 12 18 22 20H80c10-2 20-10 22-20l6-72z" />
        </svg>

        {/* Rising Cultural Light Particles */}
        {PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className={`absolute rounded-full ${p.size} ${p.color} animate-particle-rise`}
            style={{
              left: p.left,
              bottom: p.bottom,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none" aria-hidden="true">
      {/* Subtle Ambient Cultural Gradient Orbs behind all pages */}
      <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-gadaa-green/10 dark:bg-gadaa-green/15 blur-3xl animate-drift-orb" />
      <div
        className="absolute top-1/3 -right-40 w-[500px] h-[500px] rounded-full bg-gadaa-purple/10 dark:bg-gadaa-purple/15 blur-3xl animate-drift-orb"
        style={{ animationDelay: '-6s' }}
      />
      <div
        className="absolute -bottom-40 left-1/3 w-[480px] h-[480px] rounded-full bg-gadaa-gold/10 dark:bg-gadaa-gold/10 blur-3xl animate-drift-orb"
        style={{ animationDelay: '-10s' }}
      />

      {/* Subtle Gadaa Flag Ribbon Glow along side edge */}
      <div className="hidden xl:block absolute top-1/4 left-0 w-1 h-48 rounded-r-full bg-gadaa-flag-horizontal opacity-40 animate-pulse-slow" />
      <div className="hidden xl:block absolute bottom-1/4 right-0 w-1 h-48 rounded-l-full bg-gadaa-flag-horizontal opacity-40 animate-pulse-slow" />
    </div>
  );
};

export default AnimatedCulturalBackdrop;
