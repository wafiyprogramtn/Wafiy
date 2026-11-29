import React from 'react';
import { AbsoluteFill } from 'remotion';
import { COL, HEAD, BODY, Icon } from './ui.jsx';

export const Thumbnail = () => (
  <AbsoluteFill style={{ background: 'radial-gradient(circle at 28% 50%, #1d2d63 0%, #0a0f1e 60%)', overflow: 'hidden' }}>
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 80% 40%, rgba(255,178,36,0.25), transparent 45%)' }} />
    <div style={{ position: 'absolute', left: -40, top: 90, transform: 'rotate(-8deg)', filter: 'drop-shadow(0 30px 40px rgba(0,0,0,0.6))' }}>
      <Icon name="hotdog" size={620} />
    </div>
    <div style={{ position: 'absolute', left: 70, top: 470, transform: 'rotate(-6deg)', background: COL.red, padding: '10px 34px', borderRadius: 18, boxShadow: '0 16px 40px rgba(0,0,0,0.5)' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 96, color: '#fff', lineHeight: 1 }}>$1.50</div>
      <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, color: '#ffe3e6', letterSpacing: 3 }}>SINCE 1985</div>
    </div>
    <div style={{ position: 'absolute', right: 60, top: 120, width: 600, textAlign: 'right' }}>
      <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 84, color: '#fff', lineHeight: 0.95, textShadow: '0 8px 30px rgba(0,0,0,0.7)' }}>COSTCO'S</div>
      <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 190, color: COL.accent, lineHeight: 0.95, textShadow: '0 10px 40px rgba(0,0,0,0.7)' }}>$9B</div>
      <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 120, color: '#fff', lineHeight: 0.95, textShadow: '0 8px 30px rgba(0,0,0,0.7)' }}>TRICK</div>
    </div>
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 50%, transparent 60%, rgba(0,0,0,0.55) 100%)' }} />
  </AbsoluteFill>
);
