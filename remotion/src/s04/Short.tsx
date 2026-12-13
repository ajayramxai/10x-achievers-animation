import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, useVideoConfig} from 'remotion';
import {F} from '../theme';
import {Bust, Aimer, LOOKS, Expr} from './Cast';
import {Grain9, Vig9, FrameC} from './Frames';
import words from '../../public/s04/words-tight.json';

const FPS = 30;
const s = (t: number) => Math.round(t * FPS);
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const lin = (f: number, a: number, b: number, from: number, to: number, e = true) =>
  interpolate(f, [a, b], [from, to], {...cl, easing: e ? ease : undefined});

export const TOTAL = s(34.0);
// Audio files (voice-over, music, SFX) are not in this repo. Put your own in public/s04/ and set on: true.
export const AUDIO = {on: false, music: true, mac: true};

// ---------------- camera + whip transitions ----------------
const Shot: React.FC<{dur: number; whipIn?: number; whipOut?: number; cam?: [number, number, number, number, number, number]; shake?: [number, number]; children: React.ReactNode}> = ({
  dur,
  whipIn = 0,
  whipOut = 0,
  cam = [1, 0, 0, 1.08, 0, 0],
  shake,
  children,
}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, dur], [0, 1], cl);
  const k = cam[0] + (cam[3] - cam[0]) * p;
  const x = cam[1] + (cam[4] - cam[1]) * p;
  const y = cam[2] + (cam[5] - cam[2]) * p;
  let sx = 0,
    sy = 0;
  if (shake) {
    const amt = interpolate(f, [shake[0], shake[0] + 2, shake[1]], [0, 1, 0], cl) * 26;
    sx = Math.sin(f * 2.7) * amt;
    sy = Math.cos(f * 3.3) * amt;
  }
  let wx = 0,
    blur = 0;
  const W = 5;
  if (whipIn && f < W) {
    const t = 1 - f / W;
    wx += whipIn * 900 * t * t;
    blur = Math.max(blur, 40 * t);
  }
  if (whipOut && f > dur - W) {
    const t = (f - (dur - W)) / W;
    wx -= whipOut * 900 * t * t;
    blur = Math.max(blur, 40 * t);
  }
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <AbsoluteFill
        style={{
          transform: `translate(${x + sx + wx}px, ${y + sy}px) scale(${k})`,
          filter: blur > 0.5 ? `blur(${blur}px)` : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- shared pieces ----------------
const DuskSky: React.FC<{dark?: number}> = ({dark = 0}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#1f3448 0%,#4c5f6e 38%,#c98b5c 62%,#e9b47a 70%,#6a4a36 71%,#3a2a22 100%)'}} />
    <div style={{position: 'absolute', left: 640, top: 1080, width: 260, height: 260, borderRadius: '50%', background: 'radial-gradient(circle,#fff1cf 0%,#ffcf8a 30%,rgba(255,170,90,0) 70%)'}} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <path d="M0 1340 Q200 1290 380 1320 Q600 1280 820 1316 Q960 1296 1080 1310 L1080 1380 L0 1380Z" fill="#5a4a48" opacity={0.6} />
      <path d="M0 1362 L1080 1362 L1080 1920 L0 1920Z" fill="#6b4d38" />
      <path d="M0 1362 L1080 1362 L1080 1420 L0 1440Z" fill="#a9774f" opacity={0.5} />
    </svg>
    {dark > 0 && <AbsoluteFill style={{background: `rgba(10,14,28,${dark})`}} />}
  </AbsoluteFill>
);

const Lineup: React.FC<{flashAt?: number[]; recoilAt?: number; lower?: number; walk?: boolean; sil?: boolean}> = ({flashAt = [], recoilAt, lower = 0, walk, sil}) => {
  const f = useCurrentFrame();
  const shooters = [
    {x: -330, y: 520, h: 1500, k: 'lead', b: 0},
    {x: 60, y: 820, h: 860, k: 'b', b: 1.5},
    {x: 300, y: 980, h: 560, k: 'c', b: 3},
    {x: 470, y: 1080, h: 380, k: 'lead', b: 4.5},
    {x: 590, y: 1150, h: 260, k: 'b', b: 6},
  ];
  return (
    <>
      {shooters
        .map((sh, i) => {
          const fa = flashAt[i] ?? flashAt[0];
          const fl = fa !== undefined ? interpolate(f - fa, [0, 1, 6], [0, 1, 0], cl) : 0;
          const ra = recoilAt ?? fa;
          const rc = ra !== undefined ? interpolate(f - ra, [0, 2, 10], [0, 1, 0], cl) : 0;
          const bob = walk ? Math.abs(Math.sin((f + i * 5) / 5)) * -10 : 0;
          const wx = walk ? -f * (1.2 + i * 0.1) : 0;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: sh.x + wx,
                top: sh.y + bob,
                width: (sh.h * 600) / 900,
                height: sh.h,
                filter: sil ? `brightness(0.12) blur(${sh.b}px)` : sh.b ? `blur(${sh.b}px) brightness(${1 - sh.b * 0.03})` : undefined,
                transform: walk ? 'scaleX(-1)' : undefined,
              }}
            >
              <Aimer look={LOOKS[sh.k]} id={`ln${i}`} flash={fl} recoil={rc * 1.6} lower={lower} />
            </div>
          );
        })
        .reverse()}
    </>
  );
};

const Bullet: React.FC<{x: number; y: number; kind?: 'real' | 'ghost' | 'wax'; ghostT?: number; scale?: number; crumble?: number}> = ({x, y, kind = 'real', ghostT = 0, scale = 1, crumble = 0}) => {
  const op = kind === 'ghost' ? 1 - ghostT * 0.85 : 1 - crumble;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={op}>
      <path d="M-260 0 L-30 -7 L-30 7 Z" fill="#fff" opacity={0.18} />
      {kind === 'ghost' && <ellipse cx={0} cy={0} rx={80} ry={34} fill="#7fd4ff" opacity={0.6 * ghostT} filter="url(#bglow)" />}
      <path d="M-34 -13 L14 -13 Q44 -13 58 0 Q44 13 14 13 L-34 13 Z" fill={kind === 'wax' ? 'url(#waxg)' : 'url(#cu)'} />
      {kind === 'ghost' && <path d="M-34 -13 L14 -13 Q44 -13 58 0 Q44 13 14 13 L-34 13 Z" fill="#cdeeff" opacity={ghostT} stroke="#e8f8ff" strokeWidth={3} strokeDasharray="6 5" />}
      <path d="M-30 -9 L40 -9" stroke="#fff" strokeWidth={3} opacity={0.45} />
      {crumble > 0 &&
        new Array(10).fill(0).map((_, i) => (
          <circle key={i} cx={20 + i * 8 + crumble * 60} cy={Math.sin(i * 2.1) * 20 * crumble + (i % 3) * 6} r={5 - crumble * 2} fill="#e9dcc0" opacity={1 - crumble} />
        ))}
    </g>
  );
};
const BulletDefs: React.FC = () => (
  <defs>
    <filter id="bglow" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation={10} />
    </filter>
    <linearGradient id="cu" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#f6c48a" />
      <stop offset="0.5" stopColor="#b8733d" />
      <stop offset="1" stopColor="#6d3a1c" />
    </linearGradient>
    <linearGradient id="waxg" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#fbf3dc" />
      <stop offset="0.5" stopColor="#e3d2a6" />
      <stop offset="1" stopColor="#a8916a" />
    </linearGradient>
    <linearGradient id="brass" x1="0" x2="1">
      <stop offset="0" stopColor="#7a5a26" />
      <stop offset="0.35" stopColor="#e8c473" />
      <stop offset="0.6" stopColor="#c19a4a" />
      <stop offset="1" stopColor="#6d5020" />
    </linearGradient>
  </defs>
);

const Label: React.FC<{text: string; x: number; y: number; at?: number; color?: string; size?: number}> = ({text, x, y, at = 0, color = '#ffcf5a', size = 56}) => {
  const f = useCurrentFrame();
  const p = lin(f, at, at + 8, 0, 1);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * p})`,
        opacity: p,
        fontFamily: F.display,
        fontSize: size,
        letterSpacing: 4,
        color,
        padding: '10px 26px',
        border: `4px solid ${color}`,
        borderRadius: 10,
        background: 'rgba(10,10,14,0.55)',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

// ---------------- the shots ----------------
const S1Volley: React.FC = () => (
  <>
    <DuskSky />
    <Lineup flashAt={[2, 3, 2, 4, 3]} />
  </>
);

const S2Barrel: React.FC = () => {
  const f = useCurrentFrame();
  const fl = interpolate(f, [7, 8, 14], [0, 1, 0], cl);
  const bx = lin(f, 8, 30, 560, 1300, false);
  return (
    <>
      <DuskSky />
      {/* distant post + sandbag wall */}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <rect x={360} y={1180} width={360} height={150} rx={20} fill="#7a6650" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={360 + i * 90} y={1180} width={86} height={50} rx={18} fill="#8d775d" stroke="#5e4c3a" strokeWidth={3} />
        ))}
        <rect x={528} y={1020} width={24} height={330} fill="#4a3424" />
        <rect x={520} y={1060} width={40} height={10} fill="#2a1d14" />
      </svg>
      {/* barrel POV */}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="bar" x1="0" x2="1">
            <stop offset="0" stopColor="#15181a" />
            <stop offset="0.45" stopColor="#3b4045" />
            <stop offset="1" stopColor="#0d0f10" />
          </linearGradient>
          <linearGradient id="stock" x1="0" x2="1">
            <stop offset="0" stopColor="#3b2414" />
            <stop offset="0.5" stopColor="#7a4e2c" />
            <stop offset="1" stopColor="#2f1c10" />
          </linearGradient>
        </defs>
        <path d="M260 1920 L500 1250 L580 1250 L820 1920 Z" fill="url(#stock)" />
        <path d="M470 1920 L528 1240 L552 1240 L610 1920 Z" fill="url(#bar)" />
        <rect x={530} y={1214} width={20} height={34} fill="#111" />
        <path d="M470 1920 L528 1240" stroke="#ffcf9a" strokeWidth={4} opacity={0.4} />
        {fl > 0 && (
          <g opacity={fl}>
            <circle cx={540} cy={1210} r={160} fill="#ffb347" opacity={0.35} />
            <path d="M540 1210 L470 1060 L540 1150 L610 1040 L560 1180 L700 1170 L560 1220 Z" fill="#fff3c4" />
          </g>
        )}
        {f > 8 && <circle cx={540} cy={bx < 1300 ? 1210 - (f - 8) * 4 : 0} r={Math.max(1, 10 - (f - 8) * 0.4)} fill="#ffd27a" />}
      </svg>
    </>
  );
};

const S3Bullets: React.FC<{ghostAt: number}> = ({ghostAt}) => {
  const f = useCurrentFrame();
  const g = lin(f, ghostAt, ghostAt + 22, 0, 1);
  const pan = f * 2.2;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#203448,#5a6878 60%,#b8875e)'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <BulletDefs />
        {/* speed streaks */}
        {new Array(14).fill(0).map((_, i) => (
          <rect key={i} x={((i * 173 - f * 30) % 1300) - 100} y={200 + i * 120} width={240} height={3} fill="#fff" opacity={0.12} />
        ))}
        {[
          [430, 520, 'real'],
          [600, 720, 'real'],
          [380, 920, 'ghost'],
          [640, 1120, 'real'],
          [470, 1320, 'real'],
        ].map(([x, y, k], i) => (
          <Bullet key={i} x={(x as number) + pan} y={y as number} kind={k as any} ghostT={g} scale={2.1} />
        ))}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: F.display, fontSize: 170, color: '#fff', opacity: lin(f, ghostAt, ghostAt + 6, 0, 1), textShadow: '0 6px 0 rgba(0,0,0,.4)'}}>
        4<span style={{color: '#7fd4ff', opacity: 0.7}}>/5</span>
      </div>
    </AbsoluteFill>
  );
};

const Cartridge: React.FC<{x: number; y: number; kind?: 'live' | 'blank' | 'wax'; s?: number}> = ({x, y, kind = 'live', s: sc = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <rect x={-34} y={0} width={68} height={300} rx={8} fill="url(#brass)" />
    <rect x={-38} y={290} width={76} height={18} rx={4} fill="url(#brass)" />
    <path d="M-34 0 L-26 -40 L26 -40 L34 0 Z" fill="url(#brass)" />
    {kind === 'live' && <path d="M-26 -40 L-24 -120 Q0 -175 24 -120 L26 -40 Z" fill="url(#cu)" />}
    {kind === 'wax' && <path d="M-26 -40 L-24 -120 Q0 -175 24 -120 L26 -40 Z" fill="url(#waxg)" />}
    {kind === 'blank' && <path d="M-26 -40 L-14 -110 L0 -128 L14 -110 L26 -40 Z" fill="url(#brass)" stroke="#5a4218" strokeWidth={3} />}
    {kind === 'blank' && [-12, 0, 12].map((d) => <path key={d} d={`M${d} -128 L${d * 2} -50`} stroke="#5a4218" strokeWidth={3} />)}
    <rect x={-24} y={10} width={10} height={270} rx={5} fill="#fff" opacity={0.35} />
  </g>
);

const S4Rounds: React.FC<{hiAt: number}> = ({hiAt}) => {
  const f = useCurrentFrame();
  const h = lin(f, hiAt, hiAt + 8, 0, 1);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 50% at 50% 50%, #5a4632 0%, #241b14 70%, #120d0a 100%)'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <BulletDefs />
        <ellipse cx={540} cy={1250} rx={520} ry={60} fill="#000" opacity={0.4} />
        {[0, 1, 2, 3, 4].map((i) => {
          const blank = i === 3;
          const lift = blank ? h * -60 : 0;
          return (
            <g key={i} opacity={blank ? 1 : 1 - h * 0.6}>
              <Cartridge x={160 + i * 190} y={880 + lift} kind={blank ? 'blank' : 'live'} s={1.0} />
            </g>
          );
        })}
      </svg>
      {h > 0 && <AbsoluteFill style={{background: `radial-gradient(circle at ${160 + 3 * 190}px 1000px, rgba(255,210,120,${0.25 * h}) 0%, rgba(0,0,0,0) 300px)`}} />}
      <Label text="BLANK" x={730} y={640} at={hiAt + 2} />
    </AbsoluteFill>
  );
};

const Rifle: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-8} y={-560} width={16} height={520} rx={4} fill="#2a2d30" />
    <path d="M-22 -340 L22 -340 L26 -40 L-26 -40 Z" fill="#6b4529" />
    <path d="M-26 -40 L26 -40 L40 180 Q0 200 -40 180 Z" fill="#5b3a22" />
    <rect x={-14} y={-300} width={6} height={460} fill="#d9b98a" opacity={0.4} />
  </g>
);

const S5Shuffle: React.FC = () => {
  const f = useCurrentFrame();
  const order = [0, 1, 2, 3, 4];
  const perm = [
    [0, 1, 2, 3, 4],
    [3, 0, 4, 1, 2],
    [1, 4, 0, 2, 3],
    [2, 3, 1, 4, 0],
  ];
  const step = Math.min(3, Math.floor(f / 11));
  const t = lin(f % 11, 0, 8, 0, 1);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#2a2f38,#15171c)'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <rect x={60} y={1360} width={960} height={40} rx={8} fill="#3b2a1c" />
        {order.map((r) => {
          const a = perm[Math.max(0, step - (step > 0 && t < 1 ? 1 : 0))].indexOf(r);
          const b = perm[step].indexOf(r);
          const pos = step > 0 ? a + (b - a) * t : b;
          return <Rifle key={r} x={160 + pos * 190} y={1220 - Math.sin(t * Math.PI) * (r % 2 ? 40 : -20)} />;
        })}
      </svg>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{position: 'absolute', left: 160 + i * 190 - 40, top: 420 + Math.sin(f / 6 + i) * 10, width: 80, textAlign: 'center', fontFamily: F.display, fontSize: 110, color: '#ffcf5a', opacity: lin(f, 4 + i * 2, 10 + i * 2, 0, 0.9)}}>
          ?
        </div>
      ))}
    </AbsoluteFill>
  );
};

const S6Home: React.FC = () => {
  const f = useCurrentFrame();
  const door = lin(f, 6, 30, 0, 1);
  const walk = lin(f, 18, 60, 0, 1, false);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#1b2638 0%,#3b4660 55%,#2a2a32 100%)'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* house facade */}
        <rect x={0} y={420} width={1080} height={1240} fill="#e8e2d6" />
        <rect x={0} y={420} width={1080} height={1240} fill="#26324a" opacity={0.45} />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map((i) => (
          <rect key={i} x={0} y={440 + i * 62} width={1080} height={4} fill="#000" opacity={0.08} />
        ))}
        <path d="M-40 430 L540 220 L1120 430 Z" fill="#2c2a2e" />
        {/* porch light */}
        <circle cx={790} cy={760} r={22} fill="#ffe3a6" />
        <circle cx={790} cy={760} r={160} fill="#ffcf7a" opacity={0.25} />
        {/* door frame + warm interior */}
        <rect x={360} y={780} width={360} height={720} fill="#2b1d14" />
        <rect x={380} y={800} width={320} height={700} fill="#ffcf8a" />
        <rect x={380} y={800} width={320} height={700} fill="url(#inside)" />
        <defs>
          <linearGradient id="inside" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ffe4b0" />
            <stop offset="1" stopColor="#c98a4a" />
          </linearGradient>
        </defs>
        {/* door leaf swinging */}
        <g transform={`translate(380 800) scale(${1 - door * 0.82} 1)`}>
          <rect x={0} y={0} width={320} height={700} fill="#5e3b26" />
          <rect x={30} y={30} width={260} height={280} fill="#4e301e" />
          <rect x={30} y={360} width={260} height={300} fill="#4e301e" />
          <circle cx={280} cy={360} r={12} fill="#d6b06a" />
        </g>
        {/* light spill on step */}
        <path d={`M380 1500 L700 1500 L${780 + door * 200} 1660 L${300 - door * 200} 1660 Z`} fill="#ffcf8a" opacity={0.35 * door} />
        <rect x={0} y={1500} width={1080} height={420} fill="#1e1c20" />
        <path d={`M380 1500 L700 1500 L${820 + door * 200} 1920 L${260 - door * 200} 1920 Z`} fill="#ffcf8a" opacity={0.18 * door} />
      </svg>
      {/* the shooter walks in, back to camera, silhouetted */}
      <div style={{position: 'absolute', left: 300, top: 1500 - 672 + 60, width: 480, height: 672, transform: `scale(${1.15 - walk * 0.55})`, transformOrigin: '50% 100%', filter: 'brightness(0) drop-shadow(0 0 14px rgba(255,190,120,0.7))', opacity: walk > 0.98 ? 0 : 1}}>
        <Bust look={LOOKS.lead} expr="neutral" id="s6" noBlink />
      </div>
    </AbsoluteFill>
  );
};

const CloseUp: React.FC<{expr: Expr; id: string; gaze?: [number, number]; warm?: boolean; desat?: boolean; tilt?: number}> = ({expr, id, gaze, warm = true, desat, tilt = -3}) => (
  <AbsoluteFill style={{background: '#000', filter: desat ? 'grayscale(0.85) contrast(1.15)' : undefined}}>
    <AbsoluteFill style={{background: warm ? 'radial-gradient(ellipse 90% 60% at 20% 40%, #e9a96a 0%, #8a5a44 35%, #2b2d3a 75%, #15161d 100%)' : 'radial-gradient(ellipse 90% 60% at 30% 40%, #5b6d8e 0%, #2b2d3a 60%, #101116 100%)'}} />
    {[[600, 420, 700], [820, 560, 560], [-160, 520, 640]].map(([x, y, h], i) => (
      <div key={i} style={{position: 'absolute', left: x, top: y, width: (h * 600) / 900, height: h, filter: 'blur(14px) brightness(0.55)'}}>
        <Aimer look={LOOKS[i === 1 ? 'c' : 'b']} id={`${id}bb${i}`} lower={1} />
      </div>
    ))}
    <div style={{position: 'absolute', left: -20, top: 330, width: 1120, height: 1568}}>
      <Bust look={LOOKS.lead} expr={expr} id={id} gaze={gaze} tilt={tilt} />
    </div>
  </AbsoluteFill>
);

const S9Recoil: React.FC = () => {
  const f = useCurrentFrame();
  const fire = 8;
  const kick = interpolate(f - fire, [0, 2, 12], [0, 1, 0], cl);
  const fl = interpolate(f - fire, [0, 1, 5], [0, 1, 0], cl);
  const Panel: React.FC<{top: number; big: boolean; label: string; col: string}> = ({top, big, label, col}) => (
    <div style={{position: 'absolute', left: 0, top, width: 1080, height: 940, overflow: 'hidden'}}>
      <DuskSky />
      <div style={{position: 'absolute', left: -260, top: -120, width: 1100, height: 1650}}>
        <Aimer look={LOOKS.lead} id={`rc${top}`} flash={fl * (big ? 1 : 0.4)} recoil={kick * (big ? 4 : 0.35)} />
      </div>
      {big && kick > 0.2 && (
        <svg width={1080} height={940} style={{position: 'absolute'}}>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${120 - i * 26} ${300 + i * 40} q-40 30 0 60`} stroke="#fff" strokeWidth={8} fill="none" opacity={kick} strokeLinecap="round" />
          ))}
        </svg>
      )}
      <Label text={label} x={820} y={140} at={2} color={col} size={60} />
    </div>
  );
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Panel top={0} big label="LIVE" col="#ffcf5a" />
      <div style={{position: 'absolute', left: 0, top: 936, width: 1080, height: 8, background: '#000'}} />
      <Panel top={944} big={false} label="BLANK" col="#7fd4ff" />
    </AbsoluteFill>
  );
};

const S11Utah: React.FC = () => {
  const f = useCurrentFrame();
  const draw = lin(f, 0, 16, 0, 1);
  const pin = lin(f, 12, 22, 0, 1);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 60% at 50% 45%, #e9dcc0 0%, #cdb991 60%, #9c8460 100%)'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g transform="translate(260 520)">
          <path d="M0 0 L330 0 L330 200 L560 200 L560 900 L0 900 Z" fill="#c4683e" opacity={0.25 + 0.6 * draw} stroke="#3a2a22" strokeWidth={10} strokeDasharray="3200" strokeDashoffset={3200 * (1 - draw)} strokeLinejoin="round" />
          <g transform={`translate(250 ${300 - (1 - pin) * 200})`} opacity={pin}>
            <ellipse cx={0} cy={40} rx={30} ry={10} fill="#000" opacity={0.3} />
            <path d="M0 40 C-50 -20 -50 -90 0 -90 C50 -90 50 -20 0 40 Z" fill="#1f2a36" />
            <circle cx={0} cy={-52} r={18} fill="#ffcf5a" />
          </g>
        </g>
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1060, textAlign: 'center', fontFamily: F.title, fontSize: 150, color: '#2a1d14', letterSpacing: 18, opacity: draw}}>UTAH</div>
    </AbsoluteFill>
  );
};

const S12Year: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 4, 7], [2.2, 0.92, 1], cl);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 60% at 50% 45%, #e9dcc0 0%, #cdb991 60%, #9c8460 100%)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', fontFamily: F.display, fontSize: 300, color: '#b8402e', transform: `scale(${p}) rotate(-6deg)`, opacity: lin(f, 0, 3, 0, 1)}}>
        <span style={{border: '14px solid #b8402e', borderRadius: 30, padding: '0 40px'}}>2010</span>
      </div>
    </AbsoluteFill>
  );
};

const S13Wax: React.FC = () => {
  const f = useCurrentFrame();
  const slide = lin(f, 4, 30, 0, 1);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 50% at 50% 50%, #4a3a2c 0%, #1c1611 75%)'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <BulletDefs />
        {/* open chamber */}
        <rect x={-40} y={1080} width={1200} height={220} rx={30} fill="#2a2d30" />
        <rect x={140} y={1110} width={520} height={160} rx={20} fill="#0d0e10" />
        <rect x={-40} y={1080} width={1200} height={20} fill="#6c7279" opacity={0.6} />
        <g transform={`translate(${880 - slide * 520} 1190) rotate(-90)`}>
          <Cartridge x={0} y={-150} kind="wax" s={0.95} />
        </g>
      </svg>
      <Label text="WAX" x={540} y={760} at={10} color="#f3e3b8" size={80} />
    </AbsoluteFill>
  );
};

const S15Wax: React.FC = () => {
  const f = useCurrentFrame();
  const pan = f * 2.4;
  const cr = lin(f, 20, 44, 0, 1);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#203448,#5a6878 60%,#b8875e)'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <BulletDefs />
        {[
          [430, 520, 'real'],
          [600, 720, 'real'],
          [380, 920, 'wax'],
          [640, 1120, 'real'],
          [470, 1320, 'real'],
        ].map(([x, y, k], i) => (
          <Bullet key={i} x={(x as number) + pan} y={y as number} kind={k as any} scale={2.1} crumble={k === 'wax' ? cr : 0} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

const S16Shoulder: React.FC = () => {
  const f = useCurrentFrame();
  const p = lin(f, 0, 80, 0, 1);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 60% at 20% 40%, #e9a96a 0%, #8a5a44 35%, #2b2d3a 75%, #15161d 100%)'}} />
      <div style={{position: 'absolute', left: -20, top: 330, width: 1120, height: 1568, transform: `scale(${2.3 - p * 1.3}) translate(${-180 + p * 180}px, ${-260 + p * 260}px)`, transformOrigin: '20% 85%'}}>
        <Bust look={LOOKS.lead} expr={f < 45 ? 'guilt' : 'doubt'} id="s16" />
      </div>
      <div style={{position: 'absolute', left: 120, top: 1180, fontFamily: F.display, fontSize: 150, color: '#ffcf5a', opacity: lin(f, 30, 40, 0, 0.9) * (1 - lin(f, 70, 80, 0, 1)), transform: `rotate(-10deg)`}}>?</div>
    </AbsoluteFill>
  );
};

const S18Windows: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#0b1020 0%,#1a2238 70%,#0e1018 100%)'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {new Array(40).fill(0).map((_, i) => (
          <circle key={i} cx={(i * 211) % 1080} cy={(i * 97) % 600 + 80} r={i % 4 === 0 ? 2.5 : 1.4} fill="#fff" opacity={0.5} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 30 + i * 206;
          const y = 900 + (i % 2) * 70;
          const off = f > 8 + i * 9;
          return (
            <g key={i}>
              <path d={`M${x} ${y} L${x + 95} ${y - 110} L${x + 190} ${y} Z`} fill="#141824" />
              <rect x={x + 10} y={y} width={170} height={360} fill="#1c2232" />
              <rect x={x + 55} y={y + 70} width={80} height={100} fill={off ? '#20283a' : '#ffcf7a'} />
              {!off && <rect x={x + 25} y={y + 40} width={140} height={160} fill="#ffcf7a" opacity={0.2} />}
              <rect x={x + 93} y={y + 70} width={4} height={100} fill="#141824" />
            </g>
          );
        })}
        <rect x={0} y={1300} width={1080} height={620} fill="#0a0c12" />
      </svg>
    </AbsoluteFill>
  );
};

const S19Bed: React.FC<{closeAt: number}> = ({closeAt}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <ExprOverride expr={f >= closeAt ? 'relief' : 'stare'}>
        <FrameCNoCap />
      </ExprOverride>
    </AbsoluteFill>
  );
};

// FrameC without its baked caption: re-built inline so expressions can change
const ExprCtx = React.createContext<Expr>('stare');
const ExprOverride: React.FC<{expr: Expr; children: React.ReactNode}> = ({expr, children}) => <ExprCtx.Provider value={expr}>{children}</ExprCtx.Provider>;
const FrameCNoCap: React.FC = () => {
  const expr = React.useContext(ExprCtx);
  return (
    <AbsoluteFill style={{background: '#10141d'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <rect x={110} y={140} width={860} height={1820} rx={30} fill="#2a2320" />
        <rect x={150} y={180} width={780} height={1780} rx={20} fill="#b9b3a8" opacity={0.4} />
        <rect x={200} y={300} width={680} height={560} rx={110} fill="#d8d2c6" opacity={0.6} />
      </svg>
      <div style={{position: 'absolute', left: 190, top: 330, width: 700, height: 980}}>
        <Bust look={LOOKS.home} expr={expr} id="s19" noBlink />
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="sheet19" x1="0" x2="1">
            <stop offset="0" stopColor="#3d4a63" />
            <stop offset="1" stopColor="#222a3a" />
          </linearGradient>
        </defs>
        <path d="M150 1120 Q540 1070 930 1130 L930 1960 L150 1960 Z" fill="url(#sheet19)" />
        <path d="M150 1120 Q540 1070 930 1130 L930 1176 Q540 1112 150 1166 Z" fill="#e6e0d4" opacity={0.55} />
      </svg>
      <AbsoluteFill style={{mixBlendMode: 'screen'}}>
        <svg width={1080} height={1920}>
          <defs>
            <filter id="bl19">
              <feGaussianBlur stdDeviation={8} />
            </filter>
          </defs>
          <g transform="rotate(-28 540 960)" filter="url(#bl19)" opacity={0.35}>
            {new Array(9).fill(0).map((_, i) => (
              <rect key={i} x={-200} y={500 + i * 90} width={1500} height={42} fill="#8fb0e6" />
            ))}
          </g>
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(20,30,60,0.35)', mixBlendMode: 'multiply'}} />
    </AbsoluteFill>
  );
};

// ---------------- captions ----------------
type W = {w: string; a: number; b: number};
const HI = ['four', 'fake', 'which', 'me', 'catch', 'blank', 'kicks', 'difference', 'utah', '2010', 'wax', 'real', 'kills', 'shoulder', 'truth', 'five', 'them'];
const groups = (() => {
  const ws = (words as W[]).map((x) => ({...x, w: x.w.replace('twenty-ten', '2010').replace('...', '…')}));
  const out: {text: string[]; a: number; b: number}[] = [];
  // split into sentences/clauses, then into chunks of <=4 words without 1-word orphans
  let clause: W[] = [];
  const flush = () => {
    const n = clause.length;
    const sizes: number[] = [];
    let left = n;
    while (left > 0) {
      let take = Math.min(4, left);
      if (left - take === 1) take = Math.max(2, take - 1);
      sizes.push(take);
      left -= take;
    }
    let i0 = 0;
    sizes.forEach((sz) => {
      const c = clause.slice(i0, i0 + sz);
      out.push({text: c.map((x) => x.w), a: c[0].a, b: c[c.length - 1].b});
      i0 += sz;
    });
    clause = [];
  };
  ws.forEach((x, i) => {
    clause.push(x);
    if (/[.,:!?…]$/.test(x.w) || i === ws.length - 1) flush();
  });
  return out.map((g, i) => ({...g, until: i < out.length - 1 ? out[i + 1].a : g.b + 0.6}));
})();

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const g = groups.find((x) => t >= x.a - 0.05 && t < x.until);
  if (!g) return null;
  const k = lin(f, s(g.a - 0.05), s(g.a - 0.05) + 4, 0.86, 1);
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        top: 1390,
        textAlign: 'center',
        fontFamily: F.display,
        fontSize: 92,
        lineHeight: 1.08,
        color: '#fff',
        textShadow: '0 5px 0 rgba(0,0,0,0.6), 0 0 34px rgba(0,0,0,0.7)',
        transform: `scale(${k})`,
        letterSpacing: -1,
      }}
    >
      {g.text.map((w, i) => {
        const bare = w.toLowerCase().replace(/[^a-z0-9]/g, '');
        return (
          <span key={i} style={{color: HI.includes(bare) ? '#ffcf5a' : '#fff'}}>
            {w}{' '}
          </span>
        );
      })}
    </div>
  );
};

// ---------------- timeline ----------------
const wt = (word: string, n = 0) => {
  const m = (words as W[]).filter((x) => x.w.toLowerCase().startsWith(word));
  return m[n]?.a ?? 0;
};

type ShotDef = {t0: number; t1: number; el: (d: number, a: number) => React.ReactNode; cam?: [number, number, number, number, number, number]; wi?: number; wo?: number; shake?: [number, number]};

export const SHOTS: ShotDef[] = [
  {t0: 0, t1: 1.15, el: () => <S1Volley />, cam: [1.12, 0, 0, 1.0, 0, 0], shake: [2, 14], wo: 1},
  {t0: 1.15, t1: 2.4, el: () => <S2Barrel />, cam: [1.0, 0, 0, 1.35, 0, 160], wi: 1, shake: [7, 16]},
  {t0: 2.4, t1: 4.55, el: (_d, a) => <S3Bullets ghostAt={s(wt('four') - a)} />, cam: [1.05, 0, 0, 1.15, -40, 0], wo: -1},
  {t0: 4.55, t1: 6.7, el: (_d, a) => <S4Rounds hiAt={s(wt('fake') - a)} />, cam: [1.25, 0, 60, 1.05, 0, 0], wi: -1},
  {t0: 6.7, t1: 8.25, el: () => <S5Shuffle />, cam: [1.0, 0, 0, 1.08, 0, -40], wo: 1},
  {t0: 8.25, t1: 10.4, el: () => <S6Home />, cam: [1.0, 0, 0, 1.12, 0, 60], wi: 1},
  {t0: 10.4, t1: 11.75, el: () => <CloseUp expr="doubt" id="c7" />, cam: [1.0, 0, 0, 1.12, 0, 40]},
  {t0: 11.75, t1: 12.9, el: () => <CloseUp expr="focus" id="c8" desat />, cam: [1.25, 0, 120, 1.32, 0, 140], shake: [0, 8]},
  {t0: 12.9, t1: 14.8, el: () => <S9Recoil />, cam: [1.0, 0, 0, 1.04, 0, 0], wi: 1, wo: -1},
  {t0: 14.8, t1: 16.95, el: () => <CloseUp expr="focus" id="c10" gaze={[-0.9, 0.8]} />, cam: [1.4, 120, 220, 1.2, 60, 120], wi: -1},
  {t0: 16.95, t1: 18.78, el: () => <S11Utah />, cam: [1.1, 0, 0, 1.0, 0, 0], wo: 1},
  {t0: 18.78, t1: 19.75, el: () => <S12Year />, cam: [1.0, 0, 0, 1.06, 0, 0]},
  {t0: 19.75, t1: 21.78, el: () => <S13Wax />, cam: [1.0, 0, 0, 1.18, 0, 0], wo: -1},
  {t0: 21.78, t1: 23.33, el: () => <><DuskSky /><Lineup flashAt={[8]} recoilAt={8} /></>, cam: [1.0, 0, 0, 1.08, 0, 0], wi: -1, shake: [8, 18]},
  {t0: 23.33, t1: 25.05, el: () => <S15Wax />, cam: [1.05, 0, 0, 1.15, -30, 0], wo: 1},
  {t0: 25.05, t1: 28.15, el: () => <S16Shoulder />, cam: [1.0, 0, 0, 1.05, 0, 0], wi: 1},
  {t0: 28.15, t1: 30.0, el: () => <><DuskSky dark={0.35} /><Lineup lower={1} walk sil /></>, cam: [1.0, 0, 0, 1.06, 0, 0], wo: -1},
  {t0: 30.0, t1: 32.15, el: () => <S18Windows />, cam: [1.0, 0, 0, 1.1, 0, 0], wi: -1},
  {t0: 32.15, t1: 34.0, el: (_d, a) => <S19Bed closeAt={s(wt('wasn', 1) - a + 0.1)} />, cam: [1.0, 0, 0, 1.12, 0, -40]},
];


// ---------------- sound design ----------------
const SFX: React.FC = () => {
  const ev: [number, string, number][] = [];
  const add = (t: number, f: string, v: number) => ev.push([t, f, v]);
  const mac = AUDIO.mac;
  // volley at frame 0 + boom
  if (mac) {
    [0.06, 0.09, 0.11, 0.14, 0.12].forEach((t, i) => add(t, 'sfx/rifle-shot.wav', i === 0 ? 0.55 : 0.32));
    add(0.1, 'sfx/rifle-reverb.mp3', 0.35);
    add(0.06, 'sfx/boom-impact.mp3', 0.4);
    add(1.38, 'sfx/rifle-shot.wav', 0.5);
  } else add(0.06, 'sfx/drum-hit.mp3', 0.6);
  // whooshes on whip transitions
  SHOTS.forEach((sh, i) => {
    if (sh.wo || SHOTS[i + 1]?.wi) add(sh.t1 - 0.18, i % 2 ? 'sfx/whoosh-dark.mp3' : 'sfx/whoosh-soft.mp3', 0.14);
  });
  add(wt('four') + 0.05, 'sfx/ping-gentle.mp3', 0.3); // ghost bullet
  add(wt('fake') + 0.05, 'sfx/ping-gentle.mp3', 0.25);
  add(11.75, mac ? 'sfx/boom-impact.mp3' : 'sfx/drum-hit.mp3', 0.45); // the catch
  if (mac) add(12.9 + 8 / 30, 'sfx/rifle-shot.wav', 0.45); // live shot in split
  add(16.95 + 0.45, 'sfx/stamp.mp3', 0.3); // utah pin
  add(18.78 + 0.05, 'sfx/stamp.mp3', 0.5); // 2010
  if (mac) add(19.75 + 0.3, 'sfx/bolt-forward.mp3', 0.5);
  if (mac) {
    [0, 0.03, 0.05, 0.07, 0.09].forEach((d, i) => add(21.78 + 8 / 30 + d, 'sfx/rifle-shot.wav', i === 0 ? 0.5 : 0.28));
    add(21.78 + 0.3, 'sfx/rifle-reverb.mp3', 0.3);
  }
  if (mac) [0, 1, 2, 3, 4].forEach((i) => add(30.0 + (8 + i * 9) / 30, 'sfx/pull-cord.mp3', 0.4));
  return (
    <>
      {ev.map(([t, f, v], i) => (
        <Sequence key={i} from={Math.max(0, s(t))}>
          <Audio src={staticFile('s04/' + f)} volume={v} />
        </Sequence>
      ))}
      <Audio src={staticFile('s04/sfx/drone-dark-rumble.mp3')} volume={(f) => interpolate(f, [0, 30, s(32), s(34)], [0, 0.08, 0.08, 0], cl)} />
    </>
  );
};

export const S04Short: React.FC = () => {
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {SHOTS.map((sh, i) => {
        const from = s(sh.t0);
        const dur = s(sh.t1) - from;
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <Shot dur={dur} cam={sh.cam} whipIn={sh.wi} whipOut={sh.wo} shake={sh.shake}>
              {sh.el(dur, sh.t0)}
            </Shot>
          </Sequence>
        );
      })}
      <Vig9 s={0.5} />
      <Grain9 opacity={0.07} />
      <Captions />
      {AUDIO.on && <Audio src={staticFile('s04/vo-tight.wav')} />}
      {AUDIO.on && AUDIO.music && <Audio src={staticFile('s04/music.mp3')} volume={(f) => interpolate(f, [0, 10, s(11.7), s(11.8), s(12.9), s(13.3), s(32.2), s(34)], [0, 0.05, 0.05, 0.012, 0.012, 0.05, 0.045, 0], cl)} />}
      {AUDIO.on && <SFX />}
    </AbsoluteFill>
  );
};
