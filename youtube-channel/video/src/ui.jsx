import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, random, staticFile } from 'remotion';
import * as L from 'lucide-react';

export const COL = {
  bg: '#090E1C', text: '#F4F6FB', muted: '#8C96B3', dim: '#4A5373',
  accent: '#FFB224', green: '#2BD67B', red: '#FF4D5E', blue: '#4D8DFF', panel: 'rgba(255,255,255,0.045)',
  line: 'rgba(255,255,255,0.10)',
};
export const colorOf = (c) => COL[c] || c || COL.accent;
export const HEAD = "'Montserrat', sans-serif";
export const BODY = "'Inter', sans-serif";

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
export const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

// spring that starts at frame `from`
export const useSpring = (from, cfg = {}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - from, fps, config: { damping: 14, stiffness: 120, mass: 0.8, ...cfg } });
};

export const Appear = ({ at = 0, y = 40, x = 0, scale = 0.92, blur = 10, children, style, cfg }) => {
  const f = useCurrentFrame();
  const s = useSpring(at, cfg);
  const o = interpolate(f, [at, at + 8], [0, 1], clamp);
  return (
    <div style={{ opacity: f < at ? 0 : o, transform: `translate(${(1 - s) * x}px, ${(1 - s) * y}px) scale(${scale + (1 - scale) * s})`, filter: s < 0.98 ? `blur(${(1 - Math.min(1, s)) * blur}px)` : 'none', ...style }}>
      {children}
    </div>
  );
};

// ---------- icons ----------
const HotDog = ({ size = 200 }) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <defs>
      <linearGradient id="bun" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#F2B36B" /><stop offset="1" stopColor="#C97A35" /></linearGradient>
      <linearGradient id="saus" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#E0583A" /><stop offset="1" stopColor="#A8321E" /></linearGradient>
    </defs>
    <g transform="rotate(-18 100 100)">
      <rect x="22" y="96" width="156" height="46" rx="23" fill="url(#bun)" />
      <rect x="12" y="78" width="176" height="34" rx="17" fill="url(#saus)" />
      <path d="M28 92 q10 -12 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#FFD43B" strokeWidth="7" fill="none" strokeLinecap="round" />
      <rect x="30" y="112" width="140" height="22" rx="11" fill="#E39A52" />
    </g>
  </svg>
);
const MAP = {
  wallet: L.Wallet, card: L.CreditCard, brain: L.Brain, percent: L.Percent, shield: L.ShieldCheck, boxes: L.Boxes,
  truck: L.Truck, package: L.Package, warehouse: L.Warehouse, megaphone: L.Megaphone, zap: L.Zap, tag: L.Tag,
  coffee: L.Coffee, clock: L.Clock, cart: L.ShoppingCart, dollar: L.DollarSign, repeat: L.Repeat, crown: L.Crown,
  alert: L.TriangleAlert || L.AlertTriangle, users: L.Users, fuel: L.Fuel, search: L.Search, sparkles: L.Sparkles,
  chicken: L.Drumstick, message: L.MessageCircle, bell: L.Bell, store: L.Store, play: L.Play,
};
export const Icon = ({ name, size = 80, color = COL.accent, stroke = 2 }) => {
  if (name === 'hotdog') return <HotDog size={size} />;
  const C = MAP[name] || L.Circle;
  return <C size={size} color={color} strokeWidth={stroke} />;
};

export const IconBadge = ({ name, at = 0, size = 64, color = COL.accent }) => {
  const f = useCurrentFrame();
  const s = useSpring(at, { damping: 10 });
  const pulse = 1 + Math.sin((f - at) / 12) * 0.03;
  return (
    <div style={{ opacity: f < at ? 0 : 1, transform: `scale(${s * pulse})`, width: size * 2, height: size * 2, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: `radial-gradient(circle, ${color}33, ${color}08 70%)`, border: `2px solid ${color}55`, boxShadow: `0 0 60px ${color}33` }}>
      <Icon name={name} size={size} color={color} />
    </div>
  );
};

// ---------- rich text: *highlight* words ----------
export const Rich = ({ text, at = 0, size = 76, color = COL.text, hi = COL.accent, weight = 800, stagger = 2.2, align = 'center', font = HEAD }) => {
  const f = useCurrentFrame();
  const tokens = [];
  let on = false;
  text.split(/(\*)/).forEach((part) => {
    if (part === '*') { on = !on; return; }
    part.split(/(\s+)/).forEach((w) => { if (w.trim()) tokens.push({ w, hi: on }); });
  });
  return (
    <div style={{ fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.15, color, textAlign: align, letterSpacing: -1 }}>
      {tokens.map((t, i) => {
        const st = at + i * stagger;
        const o = interpolate(f, [st, st + 7], [0, 1], clamp);
        const y = interpolate(f, [st, st + 10], [28, 0], { ...clamp, easing: ease });
        const bl = interpolate(f, [st, st + 8], [8, 0], clamp);
        const sweep = interpolate(f, [st + 6, st + 18], [0, 1], { ...clamp, easing: ease });
        return (
          <span key={i} style={{ display: 'inline-block', marginRight: size * 0.26, opacity: o, transform: `translateY(${y}px)`, filter: bl > 0.05 ? `blur(${bl}px)` : 'none', position: 'relative', color: t.hi ? hi : color }}>
            {t.hi && <span style={{ position: 'absolute', left: -6, right: -6, bottom: size * 0.04, height: size * 0.22, background: hi, opacity: 0.22, borderRadius: 6, transform: `scaleX(${sweep})`, transformOrigin: 'left' }} />}
            <span style={{ position: 'relative' }}>{t.w}</span>
          </span>
        );
      })}
    </div>
  );
};

export const Counter = ({ from = 0, to, at = 0, dur = 40, decimals = 0, prefix = '', suffix = '', style, grouping = true }) => {
  const f = useCurrentFrame();
  const t = ease((f - at) / dur);
  const v = from + (to - from) * t;
  const s = v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: grouping });
  return <span style={{ fontVariantNumeric: 'tabular-nums', ...style }}>{prefix}{s}{suffix}</span>;
};

export const Pill = ({ children, color = COL.accent, at = 0, size = 38 }) => (
  <Appear at={at} y={24}>
    <div style={{ display: 'inline-block', padding: `${size * 0.35}px ${size * 0.8}px`, borderRadius: 999, background: `${color}1F`, border: `2px solid ${color}88`, color,
      fontFamily: HEAD, fontWeight: 700, fontSize: size, whiteSpace: 'nowrap' }}>{children}</div>
  </Appear>
);

// ---------- background ----------
export const Background = () => {
  const f = useCurrentFrame();
  const x1 = 25 + Math.sin(f / 260) * 12, y1 = 30 + Math.cos(f / 310) * 10;
  const x2 = 75 + Math.cos(f / 290) * 12, y2 = 70 + Math.sin(f / 270) * 10;
  const off = (f * 0.25) % 80;
  const parts = new Array(46).fill(0).map((_, i) => {
    const sx = random('px' + i) * 1920, sy = random('py' + i) * 1080, sp = 0.15 + random('ps' + i) * 0.45;
    const y = (sy - f * sp + 1080 * 4) % 1080;
    const x = sx + Math.sin(f / 90 + i) * 12;
    return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 2 + random('pz' + i) * 3, height: 2 + random('pz' + i) * 3, borderRadius: 9, background: i % 3 ? '#9fb5ff' : COL.accent, opacity: 0.12 + random('po' + i) * 0.25 }} />;
  });
  return (
    <AbsoluteFill style={{ background: COL.bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${x1}% ${y1}%, rgba(77,141,255,0.20), transparent 42%), radial-gradient(circle at ${x2}% ${y2}%, rgba(255,178,36,0.11), transparent 40%)` }} />
      <AbsoluteFill style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)', backgroundSize: '80px 80px', backgroundPosition: `${off}px ${off}px`,
        maskImage: 'radial-gradient(circle at 50% 50%, black 30%, transparent 80%)', WebkitMaskImage: 'radial-gradient(circle at 50% 50%, black 30%, transparent 80%)' }} />
      {parts}
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)' }} />
    </AbsoluteFill>
  );
};

export const Grain = () => {
  const f = useCurrentFrame();
  const x = Math.floor(random('gx' + f) * 256), y = Math.floor(random('gy' + f) * 256);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: 0.045, backgroundImage: `url(${staticFile('grain.png')})`, backgroundSize: '256px 256px', backgroundPosition: `${x}px ${y}px` }} />
  );
};

export const Brand = () => (
  <div style={{ position: 'absolute', left: 56, top: 44, display: 'flex', alignItems: 'center', gap: 12, opacity: 0.55 }}>
    <div style={{ width: 30, height: 30, borderRadius: 8, background: COL.accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <L.Eye size={20} color={COL.bg} strokeWidth={3} />
    </div>
    <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 22, color: COL.text, letterSpacing: 3 }}>HIDDEN PROFIT</div>
  </div>
);
