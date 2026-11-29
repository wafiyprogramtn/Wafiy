import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';
import { COL, colorOf, HEAD, BODY, clamp, ease, useSpring, Appear, Icon, IconBadge, Rich, Counter, Pill } from './ui.jsx';
import { plan } from './timing.mjs';

const Center = ({ children, gap = 40, style }) => (
  <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap, padding: '0 140px', ...style }}>{children}</AbsoluteFill>
);
const Label = ({ children, size = 34, color = COL.muted, style }) => (
  <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: size, color, letterSpacing: 4, textTransform: 'uppercase', ...style }}>{children}</div>
);

// ---------------- PRICE TAG ----------------
const PriceTag = ({ sc, ev }) => {
  const f = useCurrentFrame();
  const p = sc.props;
  const s = useSpring(ev.tag, { damping: 7, stiffness: 90 });
  const swing = Math.sin((f - ev.tag) / 14) * 6 * Math.exp(-(f - ev.tag) / 70);
  const bob = Math.sin(f / 26) * 10;
  const notes = p.notes || [];
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 170, top: 230, transform: `translateY(${bob}px) rotate(${Math.sin(f / 40) * 3}deg)` }}>
        <Appear at={0} y={60} scale={0.6}>
          <div style={{ width: 540, height: 540, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,178,36,0.18), transparent 65%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={p.icon} size={p.icon === 'hotdog' ? 500 : 320} color={COL.accent} stroke={1.6} />
          </div>
        </Appear>
      </div>
      <div style={{ position: 'absolute', left: 860, top: 210, transformOrigin: '40px 50%', transform: `rotate(${-8 + swing}deg) scale(${s})`, opacity: f < ev.tag ? 0 : 1 }}>
        <svg width="760" height="330" viewBox="0 0 760 330" style={{ position: 'absolute', filter: 'drop-shadow(0 30px 60px rgba(0,0,0,0.5))' }}>
          <path d="M110 10 H730 a20 20 0 0 1 20 20 V300 a20 20 0 0 1 -20 20 H110 L10 165 Z" fill={COL.accent} />
          <circle cx="90" cy="165" r="18" fill={COL.bg} />
        </svg>
        <div style={{ position: 'relative', width: 760, height: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingLeft: 90 }}>
          <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 34, color: COL.bg, letterSpacing: 3, textTransform: 'uppercase', opacity: 0.8 }}>{p.label}</div>
          <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 170, color: COL.bg, lineHeight: 1 }}>{p.price}</div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 860, top: 620, width: 820, display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'flex-start' }}>
        {notes.map((n, i) => {
          const at = ev['note' + i];
          if (n.kind === 'counter') {
            return (
              <Appear key={i} at={at} y={30}>
                <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 64, color: COL.text, display: 'flex', alignItems: 'center', gap: 24 }}>
                  <span style={{ color: COL.muted }}>{p.yearFrom}</span>
                  <span style={{ color: COL.accent }}>→</span>
                  <Counter from={p.yearFrom} to={p.yearTo} at={at} dur={46} grouping={false} />
                  <span style={{ fontSize: 34, fontFamily: BODY, fontWeight: 600, color: COL.green, marginLeft: 10, opacity: interpolate(f, [at + 46, at + 54], [0, 1], clamp) }}>SAME PRICE</span>
                </div>
              </Appear>
            );
          }
          if (n.stamp) return null;
          return <Pill key={i} at={at} color={colorOf(n.color)} size={40}>{n.text}</Pill>;
        })}
      </div>
      {notes.map((n, i) => {
        if (!n.stamp) return null;
        const at = ev['note' + i];
        const k = useSpring(at, { damping: 12, stiffness: 220 });
        const sc2 = 2.4 - 1.4 * Math.min(1, k);
        return (
          <div key={'st' + i} style={{ position: 'absolute', left: 1250, top: 520, transform: `translate(-50%, -50%) rotate(-10deg) scale(${sc2})`, opacity: f < at ? 0 : interpolate(f, [at, at + 4], [0, 1], clamp) }}>
            <div style={{ border: `10px solid ${COL.red}`, color: COL.red, padding: '6px 36px', fontFamily: HEAD, fontWeight: 900, fontSize: 92, letterSpacing: 6, whiteSpace: 'nowrap', borderRadius: 18, background: 'rgba(9,14,28,0.82)' }}>{n.stamp}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------- KINETIC ----------------
const Kinetic = ({ sc, ev }) => {
  const f = useCurrentFrame();
  const lines = sc.props.lines;
  const size = lines.length > 3 ? 70 : 82;
  return (
    <Center gap={34}>
      {sc.props.icon && <IconBadge name={sc.props.icon} at={ev.icon} size={58} />}
      {lines.map((l, i) => {
        const at = ev['line' + i];
        const next = ev['line' + (i + 1)];
        const dimmed = next !== undefined && f > next ? interpolate(f, [next, next + 10], [1, 0.38], clamp) : 1;
        return <div key={i} style={{ opacity: f < at ? 0 : dimmed, transition: 'none' }}><Rich text={l} at={at} size={size} /></div>;
      })}
    </Center>
  );
};

// ---------------- BIG NUMBER ----------------
const BigNum = ({ sc, ev }) => {
  const f = useCurrentFrame();
  const p = sc.props;
  const glow = 0.5 + 0.5 * Math.sin(f / 18);
  return (
    <Center gap={26}>
      {p.icon && <IconBadge name={p.icon} at={2} size={52} />}
      <Appear at={ev.num} scale={0.7} y={20}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 260, color: COL.accent, lineHeight: 1, textShadow: `0 0 ${40 + glow * 40}px rgba(255,178,36,0.35)` }}>
          <Counter to={p.value} at={ev.num} dur={40} decimals={p.decimals || 0} prefix={p.prefix || ''} suffix={p.suffix || ''} />
        </div>
      </Appear>
      <Appear at={ev.num + 14}><Label size={38}>{p.label}</Label></Appear>
      <div style={{ height: 20 }} />
      {p.sub && <Appear at={ev.sub}><div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 56, color: COL.text }}>{p.sub}</div></Appear>}
      {p.coin && (
        <Appear at={ev.coin} y={20}>
          <div style={{ width: 1200, height: 70, borderRadius: 16, overflow: 'hidden', display: 'flex', border: `2px solid ${COL.line}` }}>
            <div style={{ width: `${97 * ease((f - ev.coin) / 30)}%`, background: 'linear-gradient(90deg,#2a3352,#3a4466)', display: 'flex', alignItems: 'center', paddingLeft: 30, fontFamily: BODY, fontWeight: 700, fontSize: 28, color: COL.muted }}>COSTS: PRODUCTS, STAFF, RENT...</div>
            <div style={{ flex: 1, background: COL.accent, boxShadow: f > ev.coinHi ? `0 0 40px ${COL.accent}` : 'none', opacity: f > ev.coinHi ? 1 : 0.3 }} />
          </div>
        </Appear>
      )}
      {p.sub2 && <Appear at={p.coin ? ev.coinHi : ev.sub2}><div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 60, color: COL.accent }}>{p.sub2}</div></Appear>}
    </Center>
  );
};

// ---------------- CHAPTER ----------------
const Chapter = ({ sc, ev }) => {
  const f = useCurrentFrame();
  const p = sc.props;
  const s = useSpring(ev.title, { damping: 12 });
  const line = interpolate(f, [ev.title, ev.title + 24], [0, 1], { ...clamp, easing: ease });
  const bgS = interpolate(f, [0, sc.dur], [1.15, 1.0]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 720, color: 'transparent', WebkitTextStroke: '3px rgba(255,178,36,0.16)', transform: `scale(${bgS})`, opacity: interpolate(f, [0, 14], [0, 1], clamp) }}>
          {String(p.num).padStart(2, '0')}
        </div>
      </AbsoluteFill>
      <Center gap={30}>
        <IconBadge name={p.icon} at={4} size={56} />
        <Appear at={6} y={20}><Label size={36} color={COL.accent}>Part {p.num}</Label></Appear>
        <div style={{ transform: `scale(${0.85 + 0.15 * s})`, opacity: f < ev.title ? 0 : 1 }}>
          <Rich text={p.title} at={ev.title} size={120} stagger={3} />
        </div>
        <div style={{ width: 600 * line, height: 6, borderRadius: 3, background: COL.accent, boxShadow: `0 0 30px ${COL.accent}` }} />
      </Center>
    </AbsoluteFill>
  );
};

// ---------------- DONUT ----------------
const Donut = ({ sc, ev }) => {
  const f = useCurrentFrame();
  const p = sc.props;
  const r = 230, c = 2 * Math.PI * r;
  const t = ease((f - ev.ring) / 48) * p.percent / 100;
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 960 - 290, top: 120 }}>
        <Appear at={0} scale={0.8}>
          <svg width="580" height="580" viewBox="0 0 580 580">
            <circle cx="290" cy="290" r={r} stroke="#232b45" strokeWidth="70" fill="none" />
            <circle cx="290" cy="290" r={r} stroke={COL.accent} strokeWidth="70" fill="none" strokeDasharray={`${c * t} ${c}`} transform="rotate(-90 290 290)" strokeLinecap="butt" style={{ filter: 'drop-shadow(0 0 20px rgba(255,178,36,0.5))' }} />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 150, color: COL.text, lineHeight: 1 }}><Counter to={p.percent} at={ev.ring} dur={48} suffix="%" /></div>
            <Label size={26}>{p.label}</Label>
          </div>
        </Appear>
      </div>
      <div style={{ position: 'absolute', top: 730, left: 0, right: 0, textAlign: 'center' }}>
        <Appear at={ev.ring + 50}><Label size={30} color={COL.muted}>{p.caption}</Label></Appear>
      </div>
      <div style={{ position: 'absolute', top: 830, left: 160, width: 760 }}>
        <Appear at={ev.left} x={-60} y={0}><div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 52, color: COL.muted, textAlign: 'center' }}>{p.left}</div></Appear>
      </div>
      <div style={{ position: 'absolute', top: 830, right: 160, width: 760 }}>
        <Appear at={ev.right} x={60} y={0}><div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 52, color: COL.accent, textAlign: 'center' }}>{p.right}</div></Appear>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- DOTS ----------------
const Dots = ({ sc, ev }) => {
  const f = useCurrentFrame();
  const p = sc.props;
  const filled = Math.round(ease((f - ev.fill) / 50) * p.percent);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 150, top: 300, width: 700 }}>
        <Appear at={ev.big} scale={0.7}>
          <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 200, color: COL.accent, lineHeight: 1 }}>{p.big}</div>
        </Appear>
        <Appear at={ev.big + 12}><Label size={40}>{p.bigLabel}</Label></Appear>
        <div style={{ height: 70 }} />
        <Appear at={ev.fill}>
          <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 130, color: COL.green, lineHeight: 1 }}><Counter to={p.percent} at={ev.fill} dur={50} suffix="%" /></div>
          <Label size={30} style={{ marginTop: 10 }}>{p.pctLabel}</Label>
        </Appear>
      </div>
      <div style={{ position: 'absolute', left: 1020, top: 190, display: 'grid', gridTemplateColumns: 'repeat(10, 64px)', gap: 12 }}>
        {new Array(100).fill(0).map((_, i) => {
          const a = 4 + i * 0.5;
          const on = f >= ev.fill && i < filled;
          return (
            <div key={i} style={{ width: 64, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: interpolate(f, [a, a + 8], [0, 1], clamp), transform: `scale(${on ? 1.08 : 1})` }}>
              <Icon name="users" size={44} color={on ? COL.green : '#39425f'} stroke={2.2} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------------- RECEIPT / MARKUP ----------------
const Receipt = ({ sc, ev }) => {
  const f = useCurrentFrame();
  const p = sc.props;
  const bars = [
    { label: 'Cost to Costco', v: p.cost, at: ev.bar0, color: '#59648a' },
    { label: 'Costco price', v: p.costco, at: ev.bar1, color: COL.accent, tag: '+14%' },
    { label: p.otherLabel, v: p.other, at: ev.bar2, color: COL.red, tag: `+${p.other - p.cost}%` },
  ];
  const H = 520, max = p.other * 1.05;
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 90, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 30 }}>
        <Appear at={ev.title}><div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 84, color: COL.text }}>Markup cap: <span style={{ color: COL.accent }}>14–15%</span></div></Appear>
      </div>
      <div style={{ position: 'absolute', bottom: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 120 }}>
        {bars.map((b, i) => {
          const t = ease((f - b.at) / 26);
          return (
            <div key={i} style={{ width: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: f < b.at ? 0 : 1 }}>
              <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 72, color: b.color === '#59648a' ? COL.text : b.color, marginBottom: 14 }}>
                <Counter to={b.v} at={b.at} dur={26} prefix="$" />
              </div>
              {b.tag && <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, color: b.color, marginBottom: 12, opacity: interpolate(f, [b.at + 18, b.at + 26], [0, 1], clamp) }}>{b.tag}</div>}
              <div style={{ width: 240, height: (H * b.v / max) * t, borderRadius: '18px 18px 0 0', background: `linear-gradient(180deg, ${b.color}, ${b.color}88)`, boxShadow: i === 1 ? `0 0 50px ${COL.accent}55` : 'none' }} />
              <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 30, color: COL.muted, marginTop: 20, textAlign: 'center' }}>{b.label}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', bottom: 60, right: 120, fontFamily: BODY, fontSize: 22, color: COL.dim, opacity: f > ev.bar2 ? 1 : 0 }}>{p.note}</div>
    </AbsoluteFill>
  );
};

// ---------------- GRID (SKU compare) ----------------
const Grid = ({ sc, ev }) => {
  const f = useCurrentFrame();
  const p = sc.props;
  const Block = ({ count, at, cols, color, size }) => (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap: 5 }}>
      {new Array(count).fill(0).map((_, i) => {
        const a = at + (i / count) * 40;
        return <div key={i} style={{ width: size, height: size, borderRadius: 4, background: color, opacity: interpolate(f, [a, a + 5], [0, 1], clamp), transform: `scale(${interpolate(f, [a, a + 6], [0.3, 1], clamp)})` }} />;
      })}
    </div>
  );
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 130, top: 170, width: 900 }}>
        <Appear at={ev.left}><Label size={34}>{p.leftLabel}</Label><div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 70, color: COL.text, margin: '10px 0 30px' }}>{p.leftValue}</div></Appear>
        <Block count={p.leftCount} at={ev.left} cols={20} color="#3a4466" size={38} />
      </div>
      <div style={{ position: 'absolute', left: 1240, top: 170, width: 560 }}>
        <Appear at={ev.right}><Label size={34} color={COL.accent}>{p.rightLabel}</Label><div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 70, color: COL.accent, margin: '10px 0 30px' }}>{p.rightValue}</div></Appear>
        <Block count={p.rightCount} at={ev.right} cols={8} color={COL.accent} size={52} />
      </div>
      <div style={{ position: 'absolute', bottom: 70, left: 130, fontFamily: BODY, fontSize: 24, color: COL.dim }}>{p.unit}</div>
    </AbsoluteFill>
  );
};

// ---------------- LIST ----------------
const List = ({ sc, ev }) => {
  const p = sc.props;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', paddingLeft: 260 }}>
      <Appear at={ev.title} x={-40} y={0}><div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 80, color: COL.text, marginBottom: 50 }}>{p.title}</div></Appear>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
        {p.items.map(([icon, text], i) => (
          <Appear key={i} at={ev['item' + i]} x={-80} y={0}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 34, background: COL.panel, border: `2px solid ${COL.line}`, borderRadius: 24, padding: '22px 40px', width: 1250 }}>
              <div style={{ width: 84, height: 84, borderRadius: 20, background: 'rgba(255,178,36,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={50} /></div>
              <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 50, color: COL.text }}>{text}</div>
            </div>
          </Appear>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------------- BARS ----------------
const Bars = ({ sc, ev }) => {
  const f = useCurrentFrame();
  const p = sc.props;
  const max = Math.max(...p.items.map((i) => i.value)) * 1.08;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', padding: '0 180px' }}>
      <Appear at={ev.title}><Label size={36}>{p.title}</Label></Appear>
      <div style={{ height: 50 }} />
      {p.items.map((it, i) => {
        const at = ev['bar' + i];
        const t = ease((f - at) / 34);
        const c = colorOf(it.color === 'muted' ? '#59648a' : it.color);
        return (
          <div key={i} style={{ marginBottom: 56, opacity: f < at ? 0 : 1 }}>
            <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 48, color: COL.text, marginBottom: 16 }}>{it.label}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
              <div style={{ height: 96, width: `${(it.value / max) * 1240 * t}px`, borderRadius: 18, background: `linear-gradient(90deg, ${c}, ${c}aa)`, boxShadow: i === 0 ? `0 0 50px ${c}55` : 'none' }} />
              <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 64, color: c === '#59648a' ? COL.muted : c, opacity: interpolate(f, [at + 24, at + 32], [0, 1], clamp) }}>{it.display}</div>
            </div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', bottom: 60, right: 140, fontFamily: BODY, fontSize: 22, color: COL.dim }}>{p.note}</div>
    </AbsoluteFill>
  );
};

// ---------------- TIMELINE (days) ----------------
const Timeline = ({ sc, ev }) => {
  const f = useCurrentFrame();
  const p = sc.props;
  const X0 = 220, X1 = 1700, Y = 560;
  const x = (d) => X0 + (d / 30) * (X1 - X0);
  const ax = ease((f - ev.axis) / 30);
  const pts = p.points;
  const pAt = [ev.p0, ev.p1, ev.p2];
  const g = ease((f - ev.gap) / 24);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center' }}>
        <Appear at={ev.axis}><div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 78, color: COL.text }}>Sell first. <span style={{ color: COL.accent }}>Pay later.</span></div></Appear>
      </div>
      <div style={{ position: 'absolute', left: X0, top: Y - 4, width: (X1 - X0) * ax, height: 8, borderRadius: 4, background: '#3a4466' }} />
      {[0, 10, 20, 30].map((d) => (
        <div key={d} style={{ position: 'absolute', left: x(d) - 60, width: 120, top: Y + 72, textAlign: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 26, color: COL.dim, opacity: ax }}>Day {d}</div>
      ))}
      {/* gap bracket */}
      <div style={{ position: 'absolute', left: x(pts[1].day), top: Y - 170, width: (x(pts[2].day) - x(pts[1].day)) * g, height: 70, borderRadius: 14, background: 'rgba(43,214,123,0.16)', border: `2px solid ${COL.green}`, opacity: f < ev.gap ? 0 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 32, color: COL.green, whiteSpace: 'nowrap' }}>{p.gapLabel}</div>
      </div>
      {pts.map((pt, i) => {
        const at = pAt[i];
        const s = useSpring(at, { damping: 9 });
        const c = colorOf(pt.color || 'blue');
        return (
          <div key={i} style={{ position: 'absolute', left: x(pt.day) - 150, top: Y - 60, width: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: f < at ? 0 : 1 }}>
            <div style={{ width: 120, height: 120, marginTop: -0, transform: `scale(${s})`, borderRadius: '50%', background: COL.bg, border: `5px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 40px ${c}55`, position: 'relative', top: 0 }}>
              <Icon name={pt.icon} size={56} color={c} />
            </div>
            <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 34, color: COL.text, marginTop: 92, textAlign: 'center' }}>{pt.label}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', bottom: 110, left: 0, right: 0, textAlign: 'center' }}>
        <Appear at={ev.mult}><div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 64, color: COL.accent }}>× ~$300 billion in sales</div></Appear>
      </div>
      <div style={{ position: 'absolute', bottom: 50, right: 120, fontFamily: BODY, fontSize: 22, color: COL.dim }}>{p.note}</div>
    </AbsoluteFill>
  );
};

// ---------------- YEARS ----------------
const Years = ({ sc, ev }) => {
  const f = useCurrentFrame();
  const p = sc.props;
  const n = p.points.length;
  const X0 = 260, X1 = 1660, Y = 520;
  const ax = ease((f - ev.axis) / 40);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: X0, top: Y - 3, width: (X1 - X0) * ax, height: 6, borderRadius: 3, background: 'linear-gradient(90deg,#3a4466,#FFB224)' }} />
      {p.points.map((pt, i) => {
        const at = ev['pt' + i];
        const x = X0 + (i * (X1 - X0)) / (n - 1);
        const s = useSpring(at, { damping: 9 });
        const up = i % 2 === 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x - 200, width: 400, top: 0, height: 1080, opacity: f < at ? 0 : 1 }}>
            <div style={{ position: 'absolute', left: 200 - 22, top: Y - 22, width: 44, height: 44, borderRadius: '50%', background: COL.accent, transform: `scale(${s})`, boxShadow: `0 0 40px ${COL.accent}` }} />
            <div style={{ position: 'absolute', left: 0, right: 0, top: up ? Y - 260 : Y + 70, textAlign: 'center', transform: `translateY(${(1 - s) * (up ? 30 : -30)}px)` }}>
              <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 92, color: i === n - 1 ? COL.accent : COL.text }}>{pt.year}</div>
              <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 36, color: COL.text }}>{pt.label}</div>
              {pt.sub && <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: 28, color: COL.muted, marginTop: 6 }}>{pt.sub}</div>}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------- QUOTE ----------------
const Quote = ({ sc, ev }) => {
  const f = useCurrentFrame();
  const p = sc.props;
  const words = p.quote.split(' ');
  const per = (ev.quoteDur * 0.85) / words.length;
  const shake = f >= ev.quote && f < ev.quote + 10 ? Math.sin(f * 3) * (10 - (f - ev.quote)) : 0;
  return (
    <Center gap={36}>
      <Appear at={ev.setup}><div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 40, color: COL.muted, fontStyle: 'italic' }}>{p.setup}</div></Appear>
      <div style={{ transform: `translateX(${shake}px)`, position: 'relative', maxWidth: 1500, textAlign: 'center' }}>
        <div style={{ position: 'absolute', left: -170, top: -130, fontFamily: HEAD, fontWeight: 900, fontSize: 300, color: COL.accent, opacity: f >= ev.quote ? 0.35 : 0, lineHeight: 1 }}>“</div>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 88, lineHeight: 1.18, color: COL.text }}>
          {words.map((w, i) => {
            const a = ev.quote + i * per;
            const hi = w.startsWith('[') || /kill/.test(w);
            return <span key={i} style={{ opacity: interpolate(f, [a, a + 4], [0, 1], clamp), color: hi ? COL.red : COL.text, marginRight: 22, display: 'inline-block' }}>{w.replace(/[[\]]/g, '')}</span>;
          })}
        </div>
      </div>
      <Appear at={ev.author}><div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 38, color: COL.accent }}>— {p.author} <span style={{ color: COL.dim, fontFamily: BODY, fontWeight: 500, fontSize: 28 }}>({p.note})</span></div></Appear>
      <div style={{ height: 10 }} />
      <Pill at={ev.after} color={COL.green} size={44}>{p.after}</Pill>
    </Center>
  );
};

// ---------------- FLYWHEEL ----------------
const Flywheel = ({ sc, ev }) => {
  const f = useCurrentFrame();
  const p = sc.props;
  const R = 330, CX = 960, CY = 560;
  const spin = f > ev.center ? (f - ev.center) * 0.35 : 0;
  const nAt = [ev.n0, ev.n1, ev.n2, ev.n3];
  const cs = useSpring(ev.center, { damping: 10 });
  return (
    <AbsoluteFill>
      <svg width="1920" height="1080" style={{ position: 'absolute' }}>
        <defs><marker id="ar" markerWidth="12" markerHeight="12" refX="6" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill={COL.accent} /></marker></defs>
        <g transform={`rotate(${spin} ${CX} ${CY})`}>
          {p.nodes.map((_, i) => {
            const a0 = (-90 + i * 90 + 14) * Math.PI / 180, a1 = (-90 + (i + 1) * 90 - 14) * Math.PI / 180;
            const start = nAt[(i + 1) % 4] ;
            const t = i === 3 ? ease((f - ev.center) / 20) : ease((f - start) / 20);
            const ae = a0 + (a1 - a0) * t;
            const d = `M ${CX + R * Math.cos(a0)} ${CY + R * Math.sin(a0)} A ${R} ${R} 0 0 1 ${CX + R * Math.cos(ae)} ${CY + R * Math.sin(ae)}`;
            return t > 0.02 ? <path key={i} d={d} stroke={COL.accent} strokeWidth="8" fill="none" markerEnd="url(#ar)" opacity="0.85" /> : null;
          })}
        </g>
      </svg>
      {p.nodes.map((n, i) => {
        const ang = (-90 + i * 90 + spin) * Math.PI / 180;
        const at = nAt[i];
        const s = useSpring(at, { damping: 9 });
        return (
          <div key={i} style={{ position: 'absolute', left: CX + R * Math.cos(ang) - 170, top: CY + R * Math.sin(ang) - 60, width: 340, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: f < at ? 0 : 1, transform: `scale(${s})`,
            background: '#141c33', border: `3px solid ${COL.accent}88`, borderRadius: 26, boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}>
            <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 38, color: COL.text, textAlign: 'center' }}>{n}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: CX - 170, top: CY - 170, width: 340, height: 340, borderRadius: '50%', background: `radial-gradient(circle, ${COL.accent}, #d38a0c)`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 30,
        transform: `scale(${cs})`, opacity: f < ev.center ? 0 : 1, boxShadow: `0 0 90px ${COL.accent}88` }}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 44, color: COL.bg, textAlign: 'center', lineHeight: 1.1 }}>{p.center}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- OUTRO ----------------
const Outro = ({ sc, ev }) => {
  const f = useCurrentFrame();
  const p = sc.props;
  const pressed = f >= ev.click && f < ev.click + 6;
  const done = f >= ev.click + 3;
  const cx = interpolate(f, [ev.button + 5, ev.click - 2], [1350, 1010], { ...clamp, easing: ease });
  const cy = interpolate(f, [ev.button + 5, ev.click - 2], [820, 610], { ...clamp, easing: ease });
  return (
    <Center gap={60}>
      <Rich text={p.line1} at={ev.line} size={80} />
      <div style={{ position: 'relative' }}>
        <Appear at={ev.button} scale={0.6}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 26, padding: '30px 70px', borderRadius: 999, background: done ? '#2a3150' : COL.red, transform: `scale(${pressed ? 0.93 : 1})`,
            fontFamily: HEAD, fontWeight: 900, fontSize: 64, color: COL.text, boxShadow: done ? 'none' : `0 0 60px ${COL.red}66` }}>
            <Icon name={done ? 'bell' : 'play'} size={56} color={COL.text} />
            {done ? 'SUBSCRIBED' : p.cta}
          </div>
        </Appear>
      </div>
      <Appear at={ev.comments}><div style={{ display: 'flex', alignItems: 'center', gap: 20, fontFamily: HEAD, fontWeight: 700, fontSize: 44, color: COL.muted }}><Icon name="message" size={48} color={COL.accent} /> Which company is next? Comment below.</div></Appear>
      <div style={{ position: 'absolute', left: cx, top: cy, opacity: f >= ev.button + 5 && f < ev.click + 30 ? 1 : 0 }}>
        <svg width="60" height="60" viewBox="0 0 24 24"><path d="M4 2 L4 20 L9 15 L12 22 L15 21 L12 14 L19 14 Z" fill="#fff" stroke="#000" strokeWidth="1" /></svg>
      </div>
    </Center>
  );
};

// ---------------- END SCREEN ----------------
const EndScreen = ({ sc }) => {
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 110, left: 0, right: 0, textAlign: 'center' }}>
        <Appear at={4}><div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 70, color: COL.text }}>Watch <span style={{ color: COL.accent }}>next</span></div></Appear>
      </div>
      {/* placeholders where YouTube end-screen elements go */}
      {[[150, 330], [1010, 330]].map(([x, y], i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: y, width: 760, height: 428, borderRadius: 26, border: `3px dashed ${COL.line}`, background: COL.panel }}>
          <Appear at={10 + i * 6}><div /></Appear>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 960 - 110, top: 820, width: 220, height: 220, borderRadius: '50%', border: `3px dashed ${COL.line}` }} />
    </AbsoluteFill>
  );
};

const TYPES = { pricetag: PriceTag, kinetic: Kinetic, bignum: BigNum, chapter: Chapter, donut: Donut, dots: Dots, receipt: Receipt, grid: Grid, list: List, bars: Bars, timeline: Timeline, years: Years, quote: Quote, flywheel: Flywheel, outro: Outro, endscreen: EndScreen };

export const SceneView = ({ sc }) => {
  const f = useCurrentFrame();
  const C = TYPES[sc.type];
  const { ev } = plan(sc);
  const inT = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: ease });
  const outT = interpolate(f, [sc.dur - 10, sc.dur], [0, 1], clamp);
  const push = interpolate(f, [0, sc.dur], [1, 1.035]);
  const scale = push * (1.05 - 0.05 * inT) * (1 - 0.03 * outT);
  return (
    <AbsoluteFill style={{ opacity: inT * (1 - outT), transform: `scale(${scale})`, filter: (1 - inT) + outT > 0.01 ? `blur(${(1 - inT) * 8 + outT * 8}px)` : 'none' }}>
      {C ? <C sc={sc} ev={ev} /> : null}
    </AbsoluteFill>
  );
};
