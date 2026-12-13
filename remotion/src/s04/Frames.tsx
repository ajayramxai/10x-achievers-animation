import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {loadFonts, F} from '../theme';
import {Bust, Aimer, Head, LOOKS, Expr} from './Cast';

loadFonts();

// ---------- shared post FX for 1080x1920 ----------
export const Grain9: React.FC<{opacity?: number}> = ({opacity = 0.08}) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 12;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity}}>
      <svg width={1080} height={1920}>
        <filter id={`g9${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={1080} height={1920} filter={`url(#g9${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};
export const Vig9: React.FC<{s?: number}> = ({s = 0.6}) => (
  <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse 80% 62% at 50% 46%, rgba(0,0,0,0) 50%, rgba(6,5,10,${s}) 100%)`}} />
);

export const Cap: React.FC<{text: string; y?: number; hi?: string}> = ({text, y = 1360, hi}) => (
  <div
    style={{
      position: 'absolute',
      left: 70,
      right: 70,
      top: y,
      textAlign: 'center',
      fontFamily: F.display,
      fontSize: 84,
      lineHeight: 1.08,
      color: '#fff',
      textShadow: '0 4px 0 rgba(0,0,0,0.55), 0 0 30px rgba(0,0,0,0.6)',
      letterSpacing: -1,
    }}
  >
    {text.split(' ').map((w, i) => (
      <span key={i} style={{color: hi && w.toLowerCase().includes(hi) ? '#ffcf5a' : '#fff'}}>
        {w}{' '}
      </span>
    ))}
  </div>
);

// ---------- character sheet ----------
export const CharSheet: React.FC = () => {
  const ex: Expr[] = ['neutral', 'focus', 'doubt', 'guilt', 'relief', 'shock'];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#2c3540,#1a1d24)'}}>
      {ex.map((e, i) => (
        <div key={e} style={{position: 'absolute', left: 40 + (i % 3) * 340, top: 40 + Math.floor(i / 3) * 520, width: 320, height: 448}}>
          <Bust look={LOOKS.lead} expr={e} id={`cs${i}`} noBlink />
          <div style={{position: 'absolute', bottom: -44, width: '100%', textAlign: 'center', color: '#ddd', fontFamily: F.body, fontSize: 30}}>{e}</div>
        </div>
      ))}
      {(['b', 'c', 'home'] as const).map((k, i) => (
        <div key={k} style={{position: 'absolute', left: 40 + i * 340, top: 1090, width: 320, height: 448}}>
          <Bust look={LOOKS[k]} expr="neutral" id={`cl${i}`} noBlink />
        </div>
      ))}
      <div style={{position: 'absolute', left: 120, top: 1560, width: 560, height: 340}}>
        <svg viewBox="0 0 600 900" width={560} height={340} preserveAspectRatio="xMidYMid meet" />
      </div>
      <div style={{position: 'absolute', left: 300, top: 1580, width: 220, height: 330}}>
        <Aimer look={LOOKS.lead} id="csa" />
      </div>
    </AbsoluteFill>
  );
};

// ---------- Style frame A: the volley (hook) ----------
const Sky: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#1f3448 0%,#4c5f6e 38%,#c98b5c 62%,#e9b47a 70%,#6a4a36 71%,#3a2a22 100%)'}} />
    <div style={{position: 'absolute', left: 640, top: 1080, width: 260, height: 260, borderRadius: '50%', background: 'radial-gradient(circle,#fff1cf 0%,#ffcf8a 30%,rgba(255,170,90,0) 70%)'}} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <path d="M0 1340 Q200 1290 380 1320 Q600 1280 820 1316 Q960 1296 1080 1310 L1080 1380 L0 1380Z" fill="#5a4a48" opacity={0.6} />
      <path d="M0 1362 L1080 1362 L1080 1920 L0 1920Z" fill="#6b4d38" />
      <path d="M0 1362 L1080 1362 L1080 1420 L0 1440Z" fill="#a9774f" opacity={0.5} />
    </svg>
  </AbsoluteFill>
);

export const FrameA: React.FC = () => {
  const shooters = [
    {x: -330, y: 520, h: 1500, k: 'lead', b: 0},
    {x: 60, y: 820, h: 860, k: 'b', b: 1.5},
    {x: 300, y: 980, h: 560, k: 'c', b: 3},
    {x: 470, y: 1080, h: 380, k: 'lead', b: 4.5},
    {x: 590, y: 1150, h: 260, k: 'b', b: 6},
  ].reverse();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Sky />
      {shooters.map((s, i) => (
        <div key={i} style={{position: 'absolute', left: s.x, top: s.y, width: (s.h * 600) / 900, height: s.h, filter: s.b ? `blur(${s.b}px) brightness(${1 - s.b * 0.03})` : undefined}}>
          <Aimer look={LOOKS[s.k]} id={`a${i}`} flash={1} recoil={0.4} />
        </div>
      ))}
      {/* five bullets frozen; one is fake */}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs>
          <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation={10} />
          </filter>
          <linearGradient id="cu" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#f6c48a" />
            <stop offset="0.5" stopColor="#b8733d" />
            <stop offset="1" stopColor="#6d3a1c" />
          </linearGradient>
        </defs>
        {[
          [760, 330, 1],
          [860, 470, 1],
          [700, 560, 0],
          [920, 640, 1],
          [790, 760, 1],
        ].map(([x, y, real], i) => (
          <g key={i} transform={`translate(${x} ${y})`} opacity={real ? 1 : 0.55}>
            <path d="M-170 0 L-20 -6 L-20 6 Z" fill="#fff" opacity={0.18} />
            {!real && <ellipse cx={0} cy={0} rx={70} ry={30} fill="#7fd4ff" opacity={0.6} filter="url(#glow)" />}
            <path d="M-34 -13 L14 -13 Q44 -13 58 0 Q44 13 14 13 L-34 13 Z" fill={real ? 'url(#cu)' : '#bfe8ff'} stroke={real ? 'none' : '#e8f8ff'} strokeWidth={real ? 0 : 3} strokeDasharray={real ? undefined : '6 5'} />
            <path d="M-30 -9 L40 -9" stroke="#fff" strokeWidth={3} opacity={0.45} />
          </g>
        ))}
      </svg>
      <Cap text="Only four of them are killing anyone." y={1430} hi="four" />
      <Vig9 s={0.55} />
      <Grain9 />
    </AbsoluteFill>
  );
};

// ---------- Style frame B: the doubt close-up ----------
export const FrameB: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 60% at 20% 40%, #e9a96a 0%, #8a5a44 35%, #2b2d3a 75%, #15161d 100%)'}} />
    {/* blurred squad behind */}
    {[[600, 420, 700], [820, 560, 560], [-160, 520, 640]].map(([x, y, h], i) => (
      <div key={i} style={{position: 'absolute', left: x, top: y, width: (h * 600) / 900, height: h, filter: 'blur(14px) brightness(0.55)'}}>
        <Aimer look={LOOKS[i === 1 ? 'c' : 'b']} id={`bb${i}`} lower={1} />
      </div>
    ))}
    <div style={{position: 'absolute', left: -20, top: 330, width: 1120, height: 1568}}>
      <Bust look={LOOKS.lead} expr="doubt" id="fb" tilt={-3} noBlink />
    </div>
    <Cap text="Maybe it wasn't me." y={1560} hi="me" />
    <Vig9 s={0.65} />
    <Grain9 />
  </AbsoluteFill>
);

// ---------- Style frame C: awake at night (top-down) ----------
export const FrameC: React.FC = () => (
  <AbsoluteFill style={{background: '#10141d'}}>
    {/* bed seen from above */}
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="sheet" x1="0" x2="1">
          <stop offset="0" stopColor="#3d4a63" />
          <stop offset="1" stopColor="#222a3a" />
        </linearGradient>
      </defs>
      <rect x={110} y={140} width={860} height={1820} rx={30} fill="#2a2320" />
      <rect x={150} y={180} width={780} height={1780} rx={20} fill="#b9b3a8" opacity={0.4} />
      <rect x={200} y={300} width={680} height={560} rx={110} fill="#d8d2c6" opacity={0.6} />
      <path d="M230 700 Q540 640 850 700" stroke="#000" strokeWidth={10} opacity={0.12} fill="none" />
    </svg>
    <div style={{position: 'absolute', left: 190, top: 330, width: 700, height: 980}}>
      <Bust look={LOOKS.home} expr="stare" id="fc" noBlink />
    </div>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="sheet" x1="0" x2="1">
          <stop offset="0" stopColor="#3d4a63" />
          <stop offset="1" stopColor="#222a3a" />
        </linearGradient>
      </defs>
      <path d="M150 1120 Q540 1070 930 1130 L930 1960 L150 1960 Z" fill="url(#sheet)" />
      <path d="M150 1120 Q540 1070 930 1130 L930 1176 Q540 1112 150 1166 Z" fill="#e6e0d4" opacity={0.55} />
      {[1320, 1520, 1760].map((y) => (
        <path key={y} d={`M180 ${y} Q540 ${y - 40} 900 ${y + 10}`} stroke="#000" strokeWidth={6} opacity={0.18} fill="none" />
      ))}
    </svg>
    {/* moonlight through blinds */}
    <AbsoluteFill style={{mixBlendMode: 'screen'}}>
      <svg width={1080} height={1920}>
        <defs>
          <filter id="bl"><feGaussianBlur stdDeviation={8} /></filter>
        </defs>
        <g transform="rotate(-28 540 960)" filter="url(#bl)" opacity={0.35}>
          {new Array(9).fill(0).map((_, i) => (
            <rect key={i} x={-200} y={500 + i * 90} width={1500} height={42} fill="#8fb0e6" />
          ))}
        </g>
      </svg>
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'rgba(20,30,60,0.35)', mixBlendMode: 'multiply'}} />
    <Cap text="All five get to believe it wasn't them." y={1470} hi="five" />
    <Vig9 s={0.7} />
    <Grain9 opacity={0.1} />
  </AbsoluteFill>
);
