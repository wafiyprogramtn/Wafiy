// Shared timing plan: used by the React scenes (animation) AND by the
// cue exporter (sound effects), so picture and sound always line up.
export const FPS = 30;

const nb = (sc) => sc.beats.length;
const ci = (sc, i) => Math.max(0, Math.min(nb(sc) - 1, i));
export const bS = (sc, i) => (nb(sc) ? sc.beats[ci(sc, i)].start : 0);
export const bE = (sc, i) => (nb(sc) ? sc.beats[ci(sc, i)].start + sc.beats[ci(sc, i)].dur : 0);
export const bM = (sc, i, f = 0.5) => (nb(sc) ? Math.round(sc.beats[ci(sc, i)].start + sc.beats[ci(sc, i)].dur * f) : 0);

// spec: beat index or [beat, fraction-of-beat]
export const at = (sc, spec) => {
  if (Array.isArray(spec)) return spec[1] ? bM(sc, spec[0], spec[1]) : bS(sc, spec[0]) + 4;
  return bS(sc, spec) + 4;
};

// spread n items over beats [from .. last]
export function spread(sc, n, from = 0) {
  const B = Math.max(1, nb(sc));
  const first = Math.min(from, B - 1);
  const span = B - first;
  const beatOf = [];
  for (let i = 0; i < n; i++) beatOf.push(first + Math.min(span - 1, Math.floor((i * span) / n)));
  const per = {};
  beatOf.forEach((b) => (per[b] = (per[b] || 0) + 1));
  const seen = {};
  return beatOf.map((b) => {
    const k = seen[b] || 0;
    seen[b] = k + 1;
    const tot = per[b];
    const d = nb(sc) ? sc.beats[ci(sc, b)].dur : 60;
    return Math.round(bS(sc, b) + 4 + (tot > 1 ? (k * d * 0.6) / (tot - 1) : 0));
  });
}

export function plan(sc) {
  const ev = {};
  const cues = [];
  const C = (f, s, g = 1) => cues.push({ f, s, g });
  const p = sc.props || {};
  const items = (n, from = 0) => (p.at ? p.at.map((s) => at(sc, s)) : spread(sc, n, from));

  switch (sc.type) {
    case 'pricetag': {
      ev.tag = 4; C(0, 'whoosh'); C(12, 'pop');
      (p.notes || []).forEach((n, i) => {
        const f = bS(sc, n.beat) + 4 + (n.delay || 0);
        ev['note' + i] = f;
        if (n.kind === 'counter') { C(f, 'ticks', 0.7); C(f + 48, 'ding', 0.6); }
        else if (n.stamp) { C(f, 'impact', 1); }
        else C(f, 'pop');
      });
      break;
    }
    case 'kinetic': {
      if (p.icon) { ev.icon = 2; C(3, 'pop', 0.6); }
      items(p.lines.length).forEach((f, i) => { ev['line' + i] = f; C(f, 'swoosh', 0.55); });
      break;
    }
    case 'bignum': {
      const a = p.at || { num: 0, sub: 1, sub2: 1 };
      ev.num = bS(sc, a.num) + 4;
      C(ev.num - 4, 'whoosh'); C(ev.num, 'ticks', 0.6); C(ev.num + 42, 'ding', 0.6);
      ev.sub = bS(sc, a.sub) + 4;
      ev.sub2 = a.sub2 === a.sub ? ev.sub + 26 : bS(sc, a.sub2) + 4;
      if (p.sub) C(ev.sub, 'pop', 0.8);
      if (p.sub2) C(ev.sub2, 'pop', 0.8);
      if (p.coin) { ev.coin = ev.sub + 12; ev.coinHi = ev.coin + 40; C(ev.coin, 'swoosh', 0.6); C(ev.coinHi, 'coin', 0.8); }
      break;
    }
    case 'chapter': {
      ev.num = 0; ev.title = 12;
      C(-22, 'riser', 0.55); C(0, 'whoosh', 0.8); C(12, 'boom', 0.9);
      break;
    }
    case 'donut': {
      ev.ring = 6; C(0, 'swoosh'); C(6, 'riser_short', 0.45); C(54, 'ding', 0.6);
      ev.left = bS(sc, 1) + 4; C(ev.left, 'pop');
      ev.right = bS(sc, 2) + 4; C(ev.right, 'pop'); C(ev.right + 6, 'coin', 0.7);
      break;
    }
    case 'dots': {
      ev.big = 4; C(0, 'whoosh'); C(8, 'pop');
      ev.fill = bS(sc, 1) + 4; C(ev.fill, 'ticks', 0.6); C(ev.fill + 52, 'ding', 0.7);
      break;
    }
    case 'receipt': {
      ev.title = 4; C(0, 'whoosh'); C(10, 'pop');
      ev.bar0 = bS(sc, 1) + 4; ev.bar1 = bM(sc, 1, 0.55); ev.bar2 = bS(sc, 2) + 4;
      [ev.bar0, ev.bar1, ev.bar2].forEach((f, i) => { C(f, 'rise', 0.6); C(f + 18, i === 1 ? 'ding' : 'pop', 0.7); });
      break;
    }
    case 'grid': {
      ev.left = bS(sc, 0) + 4; C(ev.left, 'ticks', 0.6);
      ev.right = bS(sc, 1) + 4; C(ev.right, 'pop'); C(ev.right + 30, 'ding', 0.7);
      C(0, 'whoosh_soft', 0.7);
      break;
    }
    case 'list': {
      ev.title = 3; C(0, 'swoosh');
      items(p.items.length, Math.min(1, sc.beats.length - 1)).forEach((f, i) => { ev['item' + i] = f; C(f, 'pop', 0.85); });
      break;
    }
    case 'bars': {
      ev.title = 3; C(0, 'whoosh_soft', 0.7);
      items(p.items.length, 1).forEach((f, i) => { ev['bar' + i] = f; C(f, 'rise', 0.6); C(f + 22, 'pop'); });
      break;
    }
    case 'timeline': {
      ev.axis = bS(sc, 0) + 6; C(ev.axis, 'swoosh');
      ev.p0 = bS(sc, 1) + 4; ev.p1 = bM(sc, 1, 0.45); ev.p2 = bM(sc, 1, 0.85);
      [ev.p0, ev.p1, ev.p2].forEach((f) => C(f, 'pop'));
      ev.gap = bM(sc, 2, 0.6); C(ev.gap, 'coin', 0.8);
      ev.mult = bS(sc, 3) + 4; C(ev.mult, 'impact', 0.7);
      break;
    }
    case 'years': {
      ev.axis = 2; C(0, 'whoosh_soft', 0.7);
      items(p.points.length).forEach((f, i) => { ev['pt' + i] = f; C(f, 'pop'); C(f, 'swoosh', 0.4); });
      break;
    }
    case 'quote': {
      ev.setup = bS(sc, 0) + 6; C(ev.setup, 'pop');
      ev.quote = bS(sc, 1); C(ev.quote, 'impact', 0.8);
      ev.quoteDur = sc.beats[1] ? sc.beats[1].dur : 60;
      ev.author = bE(sc, 1) - 10; C(ev.author, 'swoosh', 0.5);
      ev.after = bS(sc, 2) + 4; C(ev.after, 'ding', 0.8);
      break;
    }
    case 'flywheel': {
      ev.n0 = bS(sc, 1) + 4; ev.n1 = bM(sc, 1, 0.6); ev.n2 = bM(sc, 2, 0.6); ev.n3 = bM(sc, 3, 0.6);
      [ev.n0, ev.n1, ev.n2, ev.n3].forEach((f) => C(f, 'pop'));
      ev.center = bS(sc, 4) + 4; C(ev.center, 'impact', 0.8); C(ev.center + 6, 'coin', 0.7);
      C(0, 'whoosh_soft', 0.7);
      break;
    }
    case 'outro': {
      ev.line = 3; C(0, 'swoosh');
      ev.button = bM(sc, 0, 0.55); C(ev.button, 'pop');
      ev.click = Math.min(bE(sc, 0), ev.button + 40); C(ev.click, 'click', 1); C(ev.click + 8, 'bell', 0.8);
      ev.comments = bS(sc, 1) + 4; C(ev.comments, 'pop');
      ev.next = bS(sc, 2) + 4; C(ev.next, 'whoosh_soft', 0.7);
      break;
    }
    case 'endscreen': {
      ev.in = 0; C(0, 'whoosh');
      break;
    }
  }
  if (!cues.some((c) => c.f <= 3 && /whoosh|swoosh/.test(c.s))) C(0, 'whoosh_soft', 0.55);
  return { ev, cues };
}
